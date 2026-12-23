import { useEffect, useRef, useState } from "react";
import {
  Star,
  Heart,
  Mountain,
  Ship,
  Gift,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Command } from "./engine";
import type { Save } from "./world";
import { waves, replay } from "./race";
const symbols: Record<string, typeof Star> = {
  star: Star,
  heart: Heart,
  rock: Mountain,
  chest: Gift,
};
export default function Regatta({
  s,
  change,
}: {
  s: Save;
  change: (c: Command) => void;
}) {
  const [phase, setPhase] = useState("ready"),
    [path, trace] = useState(""),
    [lane, steer] = useState(2),
    [run, start] = useState(0);
  const at = useRef(2),
    track = useRef<HTMLDivElement>(null),
    trail = useRef("");
  const rows = waves(run),
    r = replay(run, path, s.hull),
    round = Math.min(2, Math.floor(path.length / 10));
  function turn(i: number) {
    at.current = Math.min(4, Math.max(0, i));
    steer(at.current);
  }
  function play() {
    if (phase === "paused") {
      setPhase("go");
      return;
    }
    if (phase !== "dock") {
      start(s.run + 1);
      change(["launch"]);
      turn(2);
      trace("");
      trail.current = "";
    }
    setPhase("go");
  }
  useEffect(() => {
    if (phase !== "go") return;
    const n = trail.current.length,
      ms = [820, 640, 490][Math.floor(n / 10)],
      t0 = performance.now();
    let id = 0;
    function frame(t: number) {
      const progress = (t - t0) / ms - 1.7;
      track.current?.style.setProperty("--flow", String(progress + (n % 10)));
      if (progress >= trail.current.length - n) {
        const p = (trail.current += at.current);
        trace(p);
        if (!replay(run, p, s.hull).hp) {
          setPhase("lost");
          return;
        }
        if (p.length % 10 === 0) {
          setPhase("dock");
          return;
        }
      }
      id = requestAnimationFrame(frame);
    }
    id = requestAnimationFrame(frame);
    function key(e: KeyboardEvent) {
      if (["ArrowLeft", "a", "ArrowRight", "d"].includes(e.key)) {
        e.preventDefault();
        turn(at.current + (["ArrowLeft", "a"].includes(e.key) ? -1 : 1));
      }
    }
    function pause() {
      if (document.hidden) setPhase("paused");
    }
    document.addEventListener("visibilitychange", pause);
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [phase, run, s.hull]);
  const running = phase === "go",
    docked = phase === "dock";
  const base = Math.floor(path.length / 10) * 10;
  return (
    <>
      <div className="stats">
        <span>{"♥".repeat(r.hp) || "침몰"}</span>
        <strong>{r.gold} G</strong>
        <span>콤보 ×{Math.min(5, r.combo)}</span>
      </div>
      <div
        className="sea"
        ref={track}
        onPointerDown={(e) => {
          if (running) {
            const b = e.currentTarget.getBoundingClientRect();
            turn(Math.floor((5 * (e.clientX - b.left)) / b.width));
          }
        }}
      >
        {running &&
          rows.slice(base, base + 10).map((line, j) => (
            <div
              className="wave"
              key={base + j}
              style={{
                top: "calc(82% + (var(--flow, -1.7) - " + j + ") * 20%)",
              }}
            >
              {line.map((name, i) => {
                const I = symbols[name];
                return (
                  <div key={i} className={name}>
                    {I && <I />}
                  </div>
                );
              })}
            </div>
          ))}
        <div className="boat" style={{ left: lane * 20 + 10 + "%" }}>
          <Ship />
        </div>
        {running && path && (
          <b className="pop" key={path}>
            {r.hit === "rock"
              ? "충돌!"
              : r.hit === "heart"
                ? "+1 ♥"
                : r.hit
                  ? "★ " + r.combo
                  : ""}
          </b>
        )}
        {!running && (
          <div className="brief">
            <small>STAR TIDE · 최고 {s.best} G</small>
            <h2>
              {phase === "lost"
                ? "난파! 화물을 잃었습니다"
                : phase === "paid"
                  ? "항구에 도착했어요"
                  : docked
                    ? path.length / 10 + "해역 돌파!"
                    : phase === "paused"
                      ? "일시 정지"
                      : "별똥별을 쫓아라"}
            </h2>
            <p>
              {docked
                ? "귀환하면 " +
                  r.gold +
                  " G 확정. " +
                  (path.length === 30
                    ? "고래의 노래를 찾았어요!"
                    : "다음 해역은 더 빠르고 위험해요.")
                : phase === "paid"
                  ? "최고 기록에 다시 도전해 보세요."
                  : "원하는 물길을 터치하거나 ← → 로 이동해요. 암초를 피하고 별을 연속으로 모으세요."}
            </p>
            {docked && (
              <button
                className="primary"
                onClick={() => {
                  change(["bank", run, path]);
                  setPhase("paid");
                }}
              >
                귀환 · {r.gold} G 받기
              </button>
            )}
            {(!docked || path.length < 30) && (
              <button className={docked ? "row" : "primary"} onClick={play}>
                {docked
                  ? "계속 도전 · 보상 ×" + (round + 1)
                  : phase === "paused"
                    ? "이어가기"
                    : "출항하기"}
              </button>
            )}
          </div>
        )}
      </div>
      {running ? (
        <div className="steer">
          <button onClick={() => turn(lane - 1)}>
            <ChevronLeft />
            왼쪽
          </button>
          <b>
            {round + 1}해역 · {path.length % 10}/10
          </b>
          <button onClick={() => turn(lane + 1)}>
            오른쪽
            <ChevronRight />
          </button>
        </div>
      ) : (
        <>
          <p className="legend">
            별 4개로 부표 획득 · 2해역 나침반 · 3해역 고래의 노래
          </p>
          <button
            className="row"
            disabled={docked || s.hull >= 2 || s.bag[0] < 5 || s.bag[1] < 2}
            onClick={() => change(["hull"])}
          >
            선체 강화 +♥
            <b>
              {s.hull === 2
                ? "최대"
                : "철광석 " + s.bag[0] + "/5 · 은 " + s.bag[1] + "/2"}
            </b>
          </button>
        </>
      )}
    </>
  );
}
