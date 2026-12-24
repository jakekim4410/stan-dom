import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Anvil,
  Wheat,
  TowerControl,
  ChevronRight,
  Swords,
  MapPin,
  Tent,
  Clock3,
  Flag,
  Check,
  Castle,
} from "lucide-react";
import { Headquarters } from "./council";
import { begin, chapter, supportNames } from "./march";
import type { Fort } from "./siege";
import type { Command } from "./engine";
import { land, route, steer, type Point } from "./roads";
import { drawCommander } from "./paint";
import { Portrait } from "./portrait";
import { names } from "./siege";
const posts = [
  {
    name: "병기소",
    icon: Anvil,
    x: 24,
    y: 46,
    left: 18,
    label: 11,
    tip: "전군의 무기를 벼려 적진을 빠르게 돌파합니다.",
  },
  {
    name: "군량소",
    icon: Wheat,
    x: 76,
    y: 43,
    left: 81,
    label: 11,
    tip: "군량을 보급해 전열이 오래 버티도록 합니다.",
  },
  {
    name: "망루",
    icon: TowerControl,
    x: 70,
    y: 72,
    left: 84,
    label: 54,
    tip: "봉화를 올려 첫 궁극기 발동을 앞당깁니다.",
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
  change,
  exit,
  town,
}: {
  f: Fort;
  change: (c: Command) => void;
  exit: () => void;
  town: () => void;
}) {
  const [report] = useState(() => begin(f, true)),
    stage = chapter(f.stage);
  const best = report.boss ? 3 : report.foes.some((u) => u.k === 2) ? 2 : 1;
  const army = f.towers.filter(Boolean).map((v) => v - 1);
  const [index, cycle] = useState(0);
  const leader = army[index % army.length] ?? 0;
  const sprite = useRef<HTMLCanvasElement>(null);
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
    const x = ((e.clientX - box.left) * 100) / box.width,
      y = ((e.clientY - box.top) * 100) / box.height;
    if (e.type === "pointerdown") {
      if (x < 33 && y < 37) return go(posts[0]);
      if (x > 67 && y < 33) return go(posts[1]);
      if (x > 81 && y >= 33 && y < 74) return go(posts[2]);
    }
    go(land(x, y));
  }
  useEffect(() => {
    const ctx = sprite.current!.getContext("2d")!;
    let drawn = -1;
    const unit = player.current!,
      ring = target.current!,
      held = keys.current;
    let { x, y } = position.current;
    let last = performance.now(),
      frame = 0,
      nearby = -2;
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
        dy = (p.y - y) * (2 / 3);
      }
      const dist = Math.hypot(dx, dy),
        amount = p ? Math.min(step, dist) : step;
      if (dist) {
        const sx = (dx / dist) * amount,
          sy = (dy / dist) * amount * 1.5;
        const next = p ? { x: x + sx, y: y + sy } : steer({ x, y }, sx, sy);
        position.current = next;
        x = next.x;
        y = next.y;
        unit.style.left = x + "%";
        unit.style.top = y + "%";
        if (Math.abs(dx) > 0.001) unit.style.scale = dx < 0 ? "-1 1" : "1 1";
        const i = posts.findIndex(
          (s) => Math.hypot(s.x - x, (s.y - y) * (2 / 3)) < 6,
        );
        if (i !== nearby) {
          nearby = i;
          setNear(i);
        }
      }
      const pose = dist > 0 ? Math.floor(t / 135) % 4 : 4;
      if (pose !== drawn && drawCommander(ctx, leader, dist > 0, t))
        drawn = pose;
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
  }, [exit, leader]);
  const i = destination >= 0 ? destination : near < 0 ? best - 1 : near,
    post = posts[i];
  const troops = [
    "보병",
    "기병",
    "궁병",
    "방패병",
    "창병",
    report.boss || "적장",
    "보급병",
  ]
    .map((label, k) => ({
      label,
      count: report.foes.filter((e) => e.k === k).length,
    }))
    .filter((a) => a.count);
  return (
    <div className="outpost">
      <div className="outpostShell">
        <div className="postTop">
          <button onClick={exit}>
            <ArrowLeft size={16} /> 진영
          </button>
          <b>
            <Tent size={23} />
            전초기지
          </b>
          <button onClick={town}>
            <Castle size={16} />
            후방 마을
          </button>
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
              {[
                [12, 30],
                [91, 43],
                [38, 81],
                [61, 81],
                [36, 28],
                [64, 27],
              ].map(([x, y], k) => (
                <i
                  className="postFire"
                  key={k}
                  style={{
                    left: x + "%",
                    top: y + "%",
                    animationDelay: -k * 0.37 + "s",
                  }}
                />
              ))}
              {posts.map(({ icon: Icon, left, label, name }, j) => (
                <button
                  key={name}
                  className="postMarker"
                  style={{ left: left + "%", top: label + "%" }}
                  aria-pressed={j === (destination >= 0 ? destination : near)}
                  onClick={() => go(posts[j])}
                >
                  <Icon size={17} />
                  {name}
                  {f.support === j + 1 ? (
                    <Check size={16} />
                  ) : j + 1 === best ? (
                    <em>★</em>
                  ) : null}
                </button>
              ))}
              <span ref={target} hidden />
              <div className="runner" ref={player}>
                <canvas
                  width={256}
                  height={160}
                  ref={sprite}
                  aria-label={names[leader]}
                />
              </div>
              <div className="postRoster">
                <button
                  disabled={army.length < 2}
                  onClick={() => cycle((index + 1) % army.length)}
                  aria-label={
                    army.length > 1
                      ? "군영에서 이동할 장수 변경"
                      : names[leader]
                  }
                >
                  <Portrait id={leader} asc={f.asc[leader]} />
                  <span>
                    <small>{army.length > 1 ? "장수 교체" : "출전 장수"}</small>
                    {names[leader]}
                  </span>
                  {army.length > 1 && <ChevronRight size={14} />}
                </button>
              </div>
            </div>
            <div className="postHint">
              <MapPin size={15} />
              시설을 누르면 자동 이동　·　바닥 터치 또는 드래그
              <span>방향키 / WASD</span>
            </div>
          </div>
          <div className="postReport">
            <div className="postIntel">
              <div className="reportLine">
                <Flag size={15} /> 정찰 보고{" "}
                <span>
                  {stage.year}년　·　제{stage.c + 1}장 {stage.j + 1}전
                </span>
              </div>
              <h2>{stage.name}</h2>
              <div className="enemyLine">
                <Swords size={17} /> 적군 {report.foes.length}명{" "}
                <Clock3 size={15} /> {report.limit / 20}초
              </div>
              <div className="troopList">
                {troops.map(({ label, count }) => (
                  <span key={label}>
                    {label} <b>{count}</b>
                  </span>
                ))}
              </div>
            </div>
            <div className="postOrders">
              <div className="reportLine">
                출전 지원 <span>무료 · 일반 전투 1회</span>
              </div>
              <div className="postChoices">
                {posts.map(({ name, icon: Icon }, j) => (
                  <button
                    key={name}
                    aria-pressed={i === j}
                    onClick={() => go(posts[j])}
                  >
                    <Icon size={23} />
                    <b>{name}</b>
                    <small>{supportNames[j + 1]}</small>
                    {f.support === j + 1 ? (
                      <Check size={15} />
                    ) : j + 1 === best ? (
                      <em>★</em>
                    ) : null}
                  </button>
                ))}
              </div>
              <div className="postTip" aria-live="polite">
                <b>
                  {i + 1 === best
                    ? "★ 추천 · " +
                      (report.boss
                        ? "적장 출현"
                        : best === 2
                          ? "궁병 배치"
                          : "일반 병력 중심")
                    : post.name + " · " + supportNames[i + 1]}
                </b>
                <p>{post.tip}</p>
              </div>
              <button
                className="postAction"
                disabled={
                  destination >= 0 || (near >= 0 && f.support === i + 1)
                }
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
              <small>한 가지 선택 · 전장 변경 시 해제</small>
              <button className="postReturn" onClick={exit}>
                {f.support ? supportNames[f.support] + " 적용 · " : ""}진영 복귀{" "}
                <ChevronRight size={16} />
              </button>
              <Headquarters f={f} change={change} />
              {!!f.support && (
                <button
                  className="postCancel"
                  onClick={() => change(["prepare", f.stage, "0"])}
                >
                  지원 취소
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
