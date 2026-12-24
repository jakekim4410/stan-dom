import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Anvil, Wheat, Telescope } from "lucide-react";
import { begin, chapter, supportNames } from "./march";
import type { Fort } from "./siege";
import type { Command } from "./engine";
import { land, route, steer, type Point } from "./roads";
import Pixel from "./pixel";
const posts = [
  {
    name: "병기소",
    icon: Anvil,
    x: 24,
    y: 35,
    label: 14,
    tip: "적이 많을 때 빠르게 돌파합니다.",
  },
  {
    name: "군량소",
    icon: Wheat,
    x: 68,
    y: 33,
    label: 13,
    tip: "전열이 무너질 때 오래 버팁니다.",
  },
  {
    name: "망루",
    icon: Telescope,
    x: 72,
    y: 65,
    label: 44,
    tip: "첫 궁극기를 앞당겨 적장을 압박합니다.",
  },
];
const directions: Record<string, number[]> = {
  arrowup: [0, -1],
  w: [0, -1],
  arrowdown: [0, 1],
  s: [0, 1],
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
};
export default function Outpost({
  f,
  tone,
  change,
  exit,
  town,
}: {
  f: Fort;
  tone: number;
  change: (c: Command) => void;
  exit: () => void;
  town: () => void;
}) {
  const [report] = useState(() => begin(f, true)),
    stage = chapter(f.stage);
  const best = report.boss ? 3 : report.foes.some((u) => u.k === 2) ? 2 : 1;
  const player = useRef<HTMLDivElement>(null),
    target = useRef<HTMLSpanElement>(null),
    position = useRef({ x: 49, y: 52 }),
    waypoints = useRef<Point[]>([]),
    keys = useRef(new Set<string>());
  const [near, setNear] = useState(-1),
    [destination, seek] = useState(-1);
  function go(p: { x: number; y: number }) {
    seek(posts.findIndex((s) => s === p));
    waypoints.current = route(position.current, p);
    const el = target.current!;
    el.style.left = p.x + "%";
    el.style.top = p.y + "%";
    el.hidden = false;
  }
  function aim(e: React.PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    go(
      land(
        ((e.clientX - box.left) * 100) / box.width,
        ((e.clientY - box.top) * 100) / box.height,
      ),
    );
  }
  useEffect(() => {
    const unit = player.current!,
      ring = target.current!,
      held = keys.current;
    let x = 49,
      y = 52,
      last = performance.now(),
      frame = 0,
      nearby = -1;
    function down(e: KeyboardEvent) {
      if (e.key === "Escape") {
        exit();
        return;
      }
      const key = e.key.toLowerCase();
      if (e.ctrlKey || e.altKey || e.metaKey || !Object.hasOwn(directions, key))
        return;
      e.preventDefault();
      held.add(key);
      seek(-1);
      waypoints.current = [];
      ring.hidden = true;
    }
    function up(e: KeyboardEvent) {
      held.delete(e.key.toLowerCase());
    }
    function blur() {
      held.clear();
      seek(-1);
      waypoints.current = [];
      ring.hidden = true;
    }
    function tick(t: number) {
      const step = Math.min(50, t - last) * 0.044;
      last = t;
      let dx = 0,
        dy = 0;
      for (const k of held) {
        dx += directions[k][0];
        dy += directions[k][1];
      }
      const p = waypoints.current[0];
      if (p) {
        dx = p.x - x;
        dy = (p.y - y) * 0.625;
      }
      const dist = Math.hypot(dx, dy),
        amount = p ? Math.min(step, dist) : step;
      if (dist) {
        const sx = (dx / dist) * amount,
          sy = (dy / dist) * amount * 1.6;
        const next = p ? { x: x + sx, y: y + sy } : steer({ x, y }, sx, sy);
        position.current = next;
        x = next.x;
        y = next.y;
        unit.style.left = x + "%";
        unit.style.top = y + "%";
        if (dx) unit.style.scale = dx < 0 ? "-1 1" : "1 1";
        const i = posts.findIndex(
          (s) => Math.hypot(s.x - x, (s.y - y) * 0.625) < 6,
        );
        if (i !== nearby) {
          nearby = i;
          setNear(i);
        }
      }
      unit.classList.toggle("walk", dist > 0);
      if (
        p &&
        Math.abs(p.x - x) + Math.abs(p.y - y) < 0.01 &&
        waypoints.current.shift() &&
        !waypoints.current.length
      ) {
        seek(-1);
        waypoints.current = [];
        ring.hidden = true;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("request-app-exit", exit);
    return () => {
      cancelAnimationFrame(frame);
      held.clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("request-app-exit", exit);
    };
  }, [exit]);
  const i = destination >= 0 ? destination : near < 0 ? best - 1 : near,
    post = posts[i];
  return (
    <div className="outpost">
      <div className="outpostShell">
        <div className="postTop">
          <button onClick={exit}>
            <ArrowLeft size={16} /> 진영
          </button>
          <b>전초기지</b>
          <button onClick={town}>후방 마을</button>
        </div>
        <div className="postLayout">
          <div>
            <div
              className="postMap"
              onPointerDown={(e) => {
                if (e.button !== 0 || (e.target as Element).closest("button"))
                  return;
                e.currentTarget.setPointerCapture(e.pointerId);
                aim(e);
              }}
              onPointerMove={(e) => {
                if (
                  e.currentTarget.hasPointerCapture(e.pointerId) &&
                  !(e.target as Element).closest("button")
                )
                  aim(e);
              }}
            >
              {posts.map(({ icon: Icon, x, label, name }, j) => (
                <button
                  key={name}
                  style={{ left: x + "%", top: label + "%" }}
                  aria-pressed={j === near}
                  onClick={() => go(posts[j])}
                >
                  <Icon size={15} />
                  {name}
                  {f.support === j + 1 ? " ✓" : j + 1 === best ? " ★" : ""}
                </button>
              ))}
              <span ref={target} hidden />
              <div className="runner" ref={player}>
                <Pixel tone={tone} />
              </div>
            </div>
            <p>
              땅을 누르거나 드래그해 이동 · 방향키 / WASD
              <br />
              시설을 누르면 입구까지 자동 이동합니다.
            </p>
          </div>
          <div className="postReport">
            <small>정찰 보고　·　{f.stage}전</small>
            <h2>{stage.name}</h2>
            <p>
              적군 {report.foes.length}명　
              {report.boss
                ? "적장 " + report.boss
                : "제한 시간 " + report.limit / 20 + "초"}
              <br />★ {posts[best - 1].name} 추천 ·{" "}
              {report.boss
                ? "적장 출현"
                : best === 2
                  ? "원거리 적 확인"
                  : "일반 병력 중심"}
            </p>
            <div className="postChoices">
              {posts.map((p, j) => (
                <button
                  key={p.name}
                  aria-pressed={near === j}
                  onClick={() => go(p)}
                >
                  {p.name}
                  <small>{supportNames[j + 1]}</small>
                </button>
              ))}
            </div>
            <b>
              {post.name} · {supportNames[i + 1]}
            </b>
            <p>{post.tip}</p>
            <button
              className="postAction"
              disabled={destination >= 0 || (near >= 0 && f.support === i + 1)}
              onClick={() =>
                near < 0
                  ? go(post)
                  : change(["prepare", f.stage, String(i + 1)])
              }
            >
              {destination >= 0
                ? "이동 중…"
                : near < 0
                  ? post.name + " 이동"
                  : f.support === i + 1
                    ? "지원 준비 완료"
                    : f.support
                      ? "이 지원으로 교체"
                      : "무료 지원 요청"}
            </button>
            <small>일반 전투 1회 · 중복 불가 · 전장 변경 시 해제</small>
            <button className="postReturn" onClick={exit}>
              진영 복귀　·　{supportNames[f.support || 0]} ›
            </button>
            {!!f.support && (
              <button onClick={() => change(["prepare", f.stage, "0"])}>
                지원 취소
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
