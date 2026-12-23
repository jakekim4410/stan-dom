import { useRef, useState, useEffect } from "react";
import {
  Zap,
  Coins,
  Heart,
  Plus,
  Flag,
  FastForward,
  ArrowUp,
  Cloud,
  Shield,
  Swords,
  Anchor,
  Pause,
  Play,
} from "lucide-react";
import {
  names,
  han,
  camp,
  hue,
  bonds,
  construct,
  slots,
  pos,
  types,
  stats,
  battle,
  tick,
  power,
  type Fight,
  type Fort,
} from "./siege";
import type { Command } from "./engine";
const colors = ["#ffbd52", "#70edff", "#ff8050", "#fff38b"];
const crab = [
  ".....kkk.....",
  "....krkrk....",
  "...kkkkkkk...",
  "..kccwwwcck..",
  "..kkkkkkkkk..",
  "..kwskkswwk..",
  "k..kkkkkkk..k",
  "k.kccwwwcck.k",
  "kkkdddddddkkk",
  "..kdk...kdk..",
  "..kkk...kkk..",
];
function sprite(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  x: number,
  y: number,
  scale: number,
  col: string,
  flash = false,
) {
  const pal: Record<string, string> = {
    k: "#251d31",
    d: "#79414a",
    w: "#fff6d6",
    r: "#e43937",
    s: "#ffc879",
    c: col,
  };
  rows.forEach((line, j) =>
    [...line.replaceAll(" ", "d")].forEach((c, i) => {
      if (pal[c]) {
        ctx.fillStyle = flash && c !== "k" ? "white" : pal[c];
        ctx.fillRect(
          Math.round(x + (i - 6.5) * scale),
          Math.round(y + (j - rows.length / 2) * scale),
          scale,
          scale,
        );
      }
    }),
  );
}
function paint(c: HTMLCanvasElement, f: Fort, g: Fight | null, slot: number) {
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 600, 600);
  slots.forEach(([u, v], i) => {
    const value = f.towers[i],
      x = u * 6,
      y = v * 6;
    if (!value) return;
    const a = stats(value, f);
    if (i === slot && !g) {
      ctx.beginPath();
      ctx.arc(x, y, 6 * a.range, 0, Math.PI * 2);
      ctx.fillStyle = "#8cedff44";
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });
  if (!g) return;
  for (const e of g.enemies) {
    if (e.p < -3) continue;
    const [u, v] = pos(e.p),
      x = u * 6,
      y = v * 6 + Math.round(2 * Math.sin(g.tick * 0.7 + e.i)),
      size = e.boss ? 6 : e.fast ? 2 : e.armor ? 4 : 3;
    ctx.fillStyle = "#4f292a66";
    ctx.fillRect(x - size * 5, y + size * 3, size * 10, 7);
    sprite(
      ctx,
      crab,
      x,
      y,
      size,
      e.ice
        ? "#70edff"
        : e.boss
          ? "#d688ff"
          : e.fast
            ? "#ffab28"
            : e.armor
              ? "#a1a8c7"
              : "#ff453c",
      !!e.flash,
    );
    ctx.fillStyle = "#251d31";
    ctx.fillRect(x - size * 6, y - size * 6 - 7, size * 12, 7);
    ctx.fillStyle = e.boss ? "#f868df" : "#73ec89";
    ctx.fillRect(
      x - size * 6 + 1,
      y - size * 6 - 6,
      ((size * 12 - 2) * e.hp) / e.max,
      5,
    );
  }
  for (const [x, y, u, v, k, t] of g.shots) {
    ctx.beginPath();
    ctx.moveTo(x * 6, y * 6);
    if (k === 3) ctx.lineTo(u * 6 + 10, v * 3);
    ctx.lineTo(u * 6, v * 6);
    ctx.strokeStyle = colors[k];
    ctx.lineWidth = t;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(u * 6, v * 6, k === 2 ? 16 : t + 2, 0, 7);
    ctx.fillStyle = colors[k] + "bb";
    ctx.fill();
  }
}
function Portrait({ id }: { id: number }) {
  return (
    <span
      className="portrait"
      style={{
        backgroundPosition:
          ((id % 4) * 100) / 3 + "% " + Math.floor(id / 4) * 50 + "%",
        borderColor: hue[Math.floor(id / 4)],
      }}
    />
  );
}
const story = [
  [
    "적벽의 안개",
    "적벽에 불길이 치솟던 밤, 세 나라의 장수들이 낯선 항구에 떠밀려 왔다. 밀려오는 망령군을 막아 피란선을 지켜라.",
  ],
  [
    "사라진 군기",
    "거센 파도가 조조의 군기를 해안으로 밀어 올렸다. 어제의 적과 손을 잡고 잃어버린 병사들을 찾아라.",
  ],
  [
    "동남풍",
    "주유가 바람을 읽고 황개가 화선을 띄운다. 망령들이 길목에 모일 때 천둥을 내려 포위를 뚫어라.",
  ],
  [
    "돌아갈 강",
    "관우가 청룡도를 거두고 마지막 아이를 배에 태웠다. 해가 뜨기 전까지 등대의 불을 지켜라.",
  ],
  [
    "세 나라의 맹세",
    "끝내 살아남은 세 군대가 별물항에 깃발을 꽂았다. 이제 이곳을 찾아오는 모든 배를 지키기로 했다.",
  ],
];
const grade = ["일반", "희귀", "영웅", "전설"];
export default function Defense({
  f,
  change,
  village,
  account,
  member,
  ping,
  status,
  loaded,
  online,
}: {
  loaded: boolean;
  online: number;
  f: Fort;
  change: (c: Command) => void;
  village: () => void;
  account: () => void;
  member: boolean;
  ping: () => void;
  status: string;
}) {
  const [slot, select] = useState(2),
    [speed, rate] = useState(1),
    [paused, pause] = useState(false),
    [active, run] = useState(false),
    [result, finish] = useState(""),
    [hud, update] = useState({ left: 0, life: 5, kills: 0, cd: 0 }),
    [book, library] = useState(false),
    [show, summon] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    game = useRef<Fight | null>(null),
    bolt = useRef(false);
  const v = f.towers[slot],
    a = stats(v, f),
    boss = f.wave % 3 === 0,
    group = bonds(f),
    arc = story[Math.min(4, Math.floor((f.wave - 1) / 3))];
  const chosen = v - 1;
  const fight = useRef(f);
  function launch() {
    if (!loaded || active || f.choice) return;
    fight.current = f;
    finish("");
    summon(false);
    game.current = battle(f);
    bolt.current = false;
    run(true);
    pause(false);
    ping();
  }
  const callback = useRef(change);
  useEffect(() => {
    callback.current = change;
  }, [change]);
  useEffect(() => {
    if (!active) {
      if (canvas.current) paint(canvas.current, f, null, slot);
      return;
    }
    if (paused) return;
    const g = game.current!,
      initial = fight.current;
    const id = setInterval(() => {
      if (f.wave !== initial.wave) {
        clearInterval(id);
        run(false);
        finish("다른 기기의 전투 기록을 불러왔어요.");
        return;
      }
      tick(initial, g, bolt.current);
      bolt.current = false;
      if (canvas.current) paint(canvas.current, initial, g, slot);
      update({
        left: g.enemies.length,
        life: g.life,
        kills: g.kills,
        cd: g.cd,
      });
      if (g.end) {
        clearInterval(id);
        run(false);
        game.current = null;
        if (g.life) {
          finish("제" + initial.wave + "전 승리 · +" + g.earned + " 군량");
          callback.current(["clear", initial.wave, g.bolts.join(",")]);
        } else {
          callback.current(["clear", initial.wave, g.bolts.join(",")]);
          finish("지원군 도착! 이번 전투 공격력 +25%");
        }
      }
    }, 50 / speed);
    return () => clearInterval(id);
  }, [active, paused, speed, f, slot]);
  useEffect(() => {
    function visibility() {
      if (document.hidden) pause(true);
    }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  function build(code: string) {
    finish("");
    summon(code === "draw");
    if (code === "draw") {
      const next = structuredClone(f);
      construct(next, slot, code);
      const ix = next.towers.indexOf(next.last + 1);
      if (ix >= 0) select(ix);
    }
    if (code === "up" && v)
      finish(
        names[v - 1] +
          " 강화! 공격 " +
          a.damage +
          " → " +
          stats(v, {
            ...f,
            levels: f.levels.map((l, j) => (j === v - 1 ? l + 1 : l)),
          }).damage,
      );
    change(["build", slot, code]);
  }
  return (
    <div className="siege">
      <div className="arena">
        <div className="board">
          <canvas ref={canvas} width="600" height="600" />
          <div className="maptag">
            <Shield size={17} />
            적벽의 맹세 · 제{f.wave}전
          </div>
          <div className="lives">
            <Heart fill="#ff5b68" size={18} />
            {active ? hud.life : 5} / 5
          </div>
          {slots.map(([x, y], i) => {
            const n = f.towers[i] - 1;
            return (
              <button
                key={i}
                disabled={active}
                className={
                  "pad " +
                  (slot === i && !active ? "selected " : "") +
                  (n >= 0 ? "built" : "")
                }
                aria-label={"진지 " + (i + 1)}
                style={{ left: x + "%", top: y + "%" }}
                onClick={() => {
                  select(i);
                  summon(false);
                  ping();
                }}
              >
                {n < 0 ? (
                  <Plus />
                ) : (
                  <>
                    <Portrait id={n} />
                    <b>
                      {names[n]} {f.levels[n]}
                    </b>
                  </>
                )}
              </button>
            );
          })}
          <div className="bottomtag">
            {active
              ? paused
                ? "일시 정지"
                : hud.kills + " 처치 · " + hud.left + " 남음"
              : f.choice
                ? "보스 격파! 영구 병법을 선택하세요"
                : result || "망령군 → 등대까지 오기 전에 막으세요"}
          </div>
          {show && f.last >= 0 && (
            <button
              className={"pull grade" + (f.last % 4)}
              key={f.draws}
              onClick={() => summon(false)}
            >
              <Portrait id={f.last} />
              <div>
                <small>
                  {grade[f.last % 4]} · {han[f.last]}
                </small>
                {names[f.last]}{" "}
                {f.owned[f.last] > 1
                  ? "합성 ×" + f.owned[f.last]
                  : f.towers.includes(f.last + 1)
                    ? "출전!"
                    : "합류!"}
              </div>
            </button>
          )}
        </div>
        <div className="console hud">
          {!active && (
            <div className="scene">
              {f.reinforce
                ? "지원군 · 승리할 때까지 공격력 +" + f.reinforce * 25 + "%"
                : arc[1]}
            </div>
          )}
          <div className="bar">
            <b>
              STAN<span>_</span>DOM
            </b>
            <button disabled={active} onClick={village}>
              <Anchor size={16} />
              마을 {online}
            </button>
            <button disabled={active} onClick={account}>
              <Cloud size={16} />
              {status}
            </button>
          </div>
          <div className="round">
            <div>
              <small>
                {boss
                  ? "BOSS · 망령 대장"
                  : arc[0] + " · 보스까지 " + (3 - (f.wave % 3)) + "전"}
              </small>
              WAVE {String(f.wave).padStart(2, "0")}
            </div>
            <b>
              <Coins />
              {f.coins} 군량
            </b>
          </div>
          <div className="bonds">
            {camp.map((c, i) => (
              <button
                key={c}
                disabled={active}
                onClick={() => library(true)}
                style={{ color: hue[i] }}
              >
                {c} {group.count[i]} ·{" "}
                {group.count[i] >= 3
                  ? "×2"
                  : group.count[i] === 2
                    ? "×1.4"
                    : types[i]}
              </button>
            ))}
          </div>
          {group.common === 3 && (
            <small>삼국 선봉 · 일반 장수 공격력 3배</small>
          )}
          {group.brothers && <small>도원결의 · 관우와 장비 피해 +50%</small>}
          {group.fire && <small>적벽대화재 · 오나라 폭발 범위 확대</small>}
          {active ? (
            <>
              <div className="info">
                <Swords />
                적이 몰리면 천둥으로 한 번에 공격!
              </div>
              <button
                className="primary"
                disabled={paused || hud.cd > 0}
                onClick={() => {
                  bolt.current = true;
                  ping();
                }}
              >
                <Zap />
                {hud.cd
                  ? "충전 중 " + (hud.cd / 20).toFixed(1) + "초"
                  : "천둥 · 적 전체 체력 −21%"}
              </button>
              <div className="pair">
                <button onClick={() => pause(!paused)}>
                  {paused ? <Play /> : <Pause />}
                  {paused ? "계속" : "정지"}
                </button>
                <button onClick={() => rate(speed === 1 ? 2 : 1)}>
                  <FastForward />
                  {speed}배속
                </button>
              </div>
            </>
          ) : f.choice ? (
            <>
              <h3>영구 병법 선택</h3>
              {power.map((t, i) => (
                <button
                  key={i}
                  className="row"
                  disabled={i === 2 && f.buff[2] >= 3}
                  onClick={() => change(["perk", i])}
                >
                  {t}
                  <b>Lv.{f.buff[i]}</b>
                </button>
              ))}
            </>
          ) : (
            <>
              <div className="pair">
                <button
                  className="recruit"
                  disabled={!loaded || f.coins < 40}
                  onClick={() => build("draw")}
                >
                  장수 모집 · 40
                </button>
                <button onClick={() => library(true)}>
                  도감 {f.owned.filter(Boolean).length}/12
                </button>
              </div>
              <div className="lineup">
                {f.owned.map(
                  (n, i) =>
                    !!n && (
                      <button
                        key={i}
                        className={f.towers.includes(i + 1) ? "on" : ""}
                        onClick={() => build(String(i))}
                      >
                        <Portrait id={i} />
                        <b>
                          {names[i]}
                          {n > 1 ? " ×" + n : ""}
                        </b>
                      </button>
                    ),
                )}
              </div>
              <div className="info">
                {chosen >= 0 ? (
                  <>
                    <b style={{ color: hue[Math.floor(chosen / 4)] }}>
                      {names[chosen]} Lv.{f.levels[chosen]}
                    </b>
                    공격 {stats(chosen + 1, f).damage} ·{" "}
                    {types[Math.floor(chosen / 4)]}
                  </>
                ) : (
                  "진지 선택 완료 · 위 장수를 눌러 배치"
                )}
              </div>
              <div className="pair">
                <button
                  disabled={!v || a.lv >= 15 || f.coins < a.cost}
                  onClick={() => build("up")}
                >
                  <ArrowUp size={16} />
                  {v ? names[v - 1] + " 강화 " + a.cost : "강화"}
                </button>
                <button className="primary" disabled={!loaded} onClick={launch}>
                  <Flag size={16} />
                  {f.wave === 1 ? "전투 시작" : "출전 · " + f.wave + "전"}
                </button>
              </div>
            </>
          )}
          {!member && f.wave === 4 && (
            <button className="cloudtip" disabled={active} onClick={account}>
              첫 보스 격파! Google로 기록 간직하기 →
            </button>
          )}
          {!active && (
            <div className="tip">
              {f.draws === 0
                ? "모집하면 자동 배치! 같은 장수는 합성돼요."
                : f.draws < 3
                  ? "일반 장수 관평·조홍·감녕을 모으면 공격력 3배!"
                  : "진지 → 장수 순으로 눌러 이동 · 교체"}
              <br />
              전설 확정까지 최대 {10 - f.pity}회 ·{" "}
              {member ? "계정 자동 저장" : "이 기기에 자동 저장"}
            </div>
          )}
        </div>
      </div>
      {book && (
        <div className="shade" onClick={() => library(false)}>
          <section onClick={(e) => e.stopPropagation()}>
            <div className="title">
              삼국 장수록<b>赤壁</b>
              <button onClick={() => library(false)}>닫기</button>
            </div>
            <article>
              <h2>{arc[0]}</h2>
              <p>{arc[1]}</p>
              <div className="codex">
                {names.map((name, i) => (
                  <div key={i} style={{ color: hue[Math.floor(i / 4)] }}>
                    <Portrait id={i} />
                    {name} {f.owned[i] ? "×" + f.owned[i] : ""}
                    <small>{han[i]}</small>
                  </div>
                ))}
              </div>
              <h3>함께 출전하면</h3>
              <p>
                같은 나라 2명은 공격력 1.4배, 3명 이상은 2배. 촉은 연사, 위는
                감속, 오는 범위 공격을 합니다.
              </p>
              <p>
                삼국 선봉 · 관평 + 조홍 + 감녕 → 세 장수 공격력 3배
                <br />
                도원결의 · 관우 + 장비 → 둘의 공격력 +50%
                <br />
                적벽대화재 · 주유 + 황개 → 오나라 폭발 범위 확대
              </p>
              <h3>모집 확률 · 유료 결제 없음</h3>
              <p>
                각 줄 왼쪽부터 일반 50% · 희귀 29% · 영웅 15% · 전설 6%. 등급별
                세 나라는 같은 확률입니다. 9회 연속 전설이 없으면 다음은
                전설입니다. 같은 장수는 자동 합성되어 장당 기본 공격력이 45%
                늘어납니다.
              </p>
              <p>전투 승리마다 마을에 철광석 2개와 20 G가 쌓입니다.</p>
            </article>
          </section>
        </div>
      )}
    </div>
  );
}
