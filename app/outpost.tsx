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
} from "lucide-react";
import { Art, Plans } from "./strategy";
import { postRank, stages, levels } from "./citadel";
import { Headquarters } from "./council";
import { begin, chapter, supportNames } from "./march";
import type { Fort } from "./siege";
import type { Command } from "./engine";
import { land, route, steer, type Point } from "./roads";
import { drawCommander } from "./paint";
import { Portrait } from "./portrait";
import { names } from "./siege";
const buildings = [
  "대장군부",
  "대장간",
  "마구간",
  "주막",
  "연병장",
  "군사부",
  "군량고",
  "원정대",
];
const purposes = [
  "관직 임명",
  "무기 강화",
  "명마 배정",
  "영입 · 열전",
  "모의전",
  "계략 선택",
  "군량 수령",
  "장수 파견",
];
const posts = [
  { name: "병기소", icon: Anvil },
  { name: "군량소", icon: Wheat },
  { name: "망루", icon: TowerControl },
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
  now,
}: {
  f: Fort;
  change: (c: Command) => void;
  exit: () => void;
  now: number;
}) {
  const [facility, open] = useState(-1);
  const rank = postRank(f);
  const selectSupport = (i: number) => {
    if (f.support !== i + 1) change(["prepare", f.stage, String(i + 1)]);
  };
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
  function go(p: { x: number; y: number }) {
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
      if (x < 33 && y < 37) return open(1);
      if (x > 67 && y < 33) return open(6);
      if (x > 81 && y >= 33 && y < 74) return open(5);
      if (x < 30 && y > 48 && y < 80) return open(2);
      if (x > 36 && x < 63 && y < 27) return open(0);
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
      frame = 0;
    function down(e: KeyboardEvent) {
      if (facility >= 0) {
        if (e.key === "Escape") open(-1);
        return;
      }
      if (e.key === "Escape") {
        exit();
        return;
      }
      const key = e.key.toLowerCase();
      if (e.ctrlKey || e.altKey || e.metaKey || !Object.hasOwn(directions, key))
        return;
      e.preventDefault();
      held.add(key);

      waypoints.current = [];
      ring.hidden = true;
    }
    function up(e: KeyboardEvent) {
      held.delete(e.key.toLowerCase());
    }
    function blur() {
      held.clear();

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
        waypoints.current = [];
        ring.hidden = true;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const back = () => (facility >= 0 ? open(-1) : exit());
    window.addEventListener("request-app-exit", back);
    return () => {
      cancelAnimationFrame(frame);
      held.clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("request-app-exit", back);
    };
  }, [exit, leader, facility]);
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
      {facility >= 0 && (
        <div
          className="campShade"
          onClick={(e) => {
            if (e.target === e.currentTarget) open(-1);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={buildings[facility]}
          >
            <header>
              <Art tile={facility} />
              <h2>{buildings[facility]}</h2>
              <button onClick={() => open(-1)}>닫기 ✕</button>
            </header>
            <Headquarters f={f} change={change} facility={facility} now={now} />
          </section>
        </div>
      )}
      <div className="outpostShell" inert={facility >= 0}>
        <div className="postTop">
          <button onClick={exit}>
            <ArrowLeft size={16} /> 진영
          </button>
          <b>
            {rank ? <Art tile={15 + rank} /> : <Tent size={23} />}
            군영 · {stages[rank]}
          </b>
          <small>
            {levels[rank + 1]
              ? levels[rank + 1] + "전 돌파 시 " + stages[rank + 1]
              : "최고 단계"}
          </small>
        </div>
        <div className="postLayout">
          <div>
            <div
              className="postMap"
              data-rank={rank}
              style={{
                backgroundImage: rank
                  ? "url(/citadel" + rank + ".webp)"
                  : "url(/outpost.png)",
              }}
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
              {(rank
                ? [
                    [1, 15, 16],
                    [0, 50, 11],
                    [6, 81, 15],
                    [2, 12, 56],
                    [5, 88, 48],
                  ]
                : [
                    [1, 18, 15],
                    [0, 50, 13],
                    [6, 81, 15],
                    [2, 16, 62],
                    [5, 86, 53],
                  ]
              ).map(([j, x, y]) => (
                <button
                  key={j}
                  className="postMarker"
                  style={{ left: x + "%", top: y + "%" }}
                  onClick={() => open(j)}
                >
                  {buildings[j]}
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
            <div className="facilityGrid">
              {buildings.map((name, j) => (
                <button key={j} onClick={() => open(j)}>
                  <Art tile={j} />
                  <b>{name}</b>
                  <small>{purposes[j]}</small>
                </button>
              ))}
            </div>
            <div className="postHint">
              <MapPin size={15} />
              건물 터치 · 즉시 이용　·　바닥 터치 또는 드래그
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
                    aria-pressed={f.support === j + 1}
                    onClick={() => selectSupport(j)}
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
              <Plans
                f={f}
                change={change}
                archers={report.foes.some((e) => e.k === 2)}
              />
              <button className="postReturn" onClick={exit}>
                {f.support ? supportNames[f.support] + " 적용 · " : ""}진영 복귀{" "}
                <ChevronRight size={16} />
              </button>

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
