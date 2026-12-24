import { Art } from "./strategy";
import { PactList } from "./council";
import { oaths } from "./oath";
import { talents } from "./talent";
import { weekOf, grade, pools, today as gameDay } from "./heroes";
import { useState, useEffect, useRef } from "react";
import { type Fort, names, han, camp } from "./siege";
import { type Command } from "./engine";
import { Portrait } from "./portrait";
import { lines } from "./lines";
import { unit } from "./march";
import { previewMove } from "./paint";
import { styles } from "./moves";
import { type Match, chapters, years } from "./march";
import {
  arts,
  concord,
  pair,
  pairCount,
  threshold,
  titles,
  strength,
  might,
} from "./growth";
import { attributes } from "./doctrine";
import { fx, speak, canHear } from "./mixer";
type Props = { f: Fort; change: (a: Command) => void };
export function PowerDelta({ value }: { value: number }) {
  const old = useRef(value),
    [diff, set] = useState(0);
  useEffect(() => {
    const d = value - old.current;
    old.current = value;
    const id = requestAnimationFrame(() => set(d));
    const end = setTimeout(() => set(0), 1900);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(end);
    };
  }, [value]);
  return diff > 0 ? (
    <b className="powerDelta" key={value}>
      전투력 +{diff.toLocaleString()}
    </b>
  ) : null;
}
export function CutIn({ g }: { g: Match }) {
  if (!g.banner || !g.epic) return null;
  const id = g.casterId,
    s = styles[id],
    rank = g.attrs[g.origin].asc;
  return g.banner > 12 ? (
    <div
      className="limitArt"
      style={{ "--tint": s.color } as React.CSSProperties}
    >
      <Art
        tile={
          id >= 60
            ? id - 40
            : ((
                {
                  3: 13,
                  43: 14,
                  27: 15,
                  11: 8,
                  38: 22,
                  25: 20,
                  2: 24,
                  49: 21,
                } as Record<number, number>
              )[id] ?? [4, 10, 8, 12, 15, 21, 7][g.caster])
        }
      />
      <Portrait id={id} asc={rank} />
      <div>
        <small>
          {names[id]} {han[id]}　·　{titles[rank]} {"✦".repeat(rank)}
        </small>
        <b>
          {g.oath >= 0
            ? oaths[g.oath].skill
            : g.caster === 6
              ? "도원결의"
              : (rank === 5 ? "진 · " : "") + s.name}
        </b>
      </div>
    </div>
  ) : g.impactCount ? (
    <div className="totalHit">
      <small>
        {rank > 0 ? rank + "각 · " : ""}
        {g.impactCount}명 적중　·　
        {g.oath >= 0
          ? oaths[g.oath].skill
          : g.caster === 6
            ? "도원결의"
            : (rank === 5 ? "진 · " : "") + s.name}
      </small>
      <b>{g.impact.toLocaleString()}</b>
    </div>
  ) : null;
}
export function Showcase({ id, n }: { id: number; n: number }) {
  const [rank, choose] = useState(n),
    [iteration, reset] = useState(0),
    ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!,
      u = unit(id, 0, 0, 0, 100);
    const low =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("lowMotion");
    let phase = 0;
    const timer = setInterval(() => {
      if (previewMove(c, u, phase, low, rank)) {
        phase++;
        if (low) clearInterval(timer);
      }
    }, 66);
    return () => clearInterval(timer);
  }, [id, rank, iteration]);
  return (
    <div className="showcase">
      <canvas
        width={360}
        height={180}
        ref={ref}
        aria-label={names[id] + " " + styles[id].name + " 시연"}
      />
      <div className="ranks">
        {titles.map((title, i) => (
          <button
            key={i}
            aria-pressed={i === rank}
            onClick={() => {
              choose(i);
              reset((t) => t + 1);
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <small>
        {styles[id].name} · 공격 계수 ×{(1.8 + rank * 0.18).toFixed(2)} ·{" "}
        {
          ["기본", "충격 불꽃", "강화 연출", "광역 연출", "광륜", "진 궁극기"][
            rank
          ]
        }
      </small>
      <button
        className="voiceLine"
        onClick={() => {
          reset((t) => t + 1);
          speak(id, true);
        }}
      >
        ▷ {!canHear(id) ? "자막 · " : ""}
        {lines[id]}
      </button>
    </div>
  );
}
export function Demo({ id, n }: { id: number; n: number }) {
  const [visible, toggle] = useState(false);
  return (
    <details
      className="trySkill"
      onToggle={(e) => toggle(e.currentTarget.open)}
    >
      <summary>{styles[id].name} · 기본부터 4각까지 시연</summary>
      {visible && <Showcase id={id} n={n} />}
    </details>
  );
}
export function Awakening({ f, change, id }: { id: number } & Props) {
  const [reveal, open] = useState(false),
    { n, cost, ok, xp, need } = threshold(f, id);
  const next = structuredClone(f);
  next.asc[id] = Math.min(5, n + 1);
  const a = attributes(f, id),
    b = attributes(next, id);
  return (
    <div className="ascPanel">
      <div className="heroFace" key={id + "-" + n} data-rank={n}>
        <Portrait id={id} asc={n} />
        <div>
          <small>
            {styles[id].weapon} +{f.gear[id]}　·　무훈 {f.merits[id]}
          </small>
          <h2>
            {titles[n]} {names[id]}
          </h2>
          <strong>
            {"✦".repeat(n)}
            {"◇".repeat(5 - n)}
          </strong>
          <p>
            전투력 {might(f, id).toLocaleString()}
            {n < 5 ? " → " + might(next, id).toLocaleString() : ""}
          </p>
        </div>
      </div>
      <Demo key={id + "_" + n} id={id} n={n} />
      {n < 5 ? (
        <>
          <div className="ascTrack">
            <b>
              각성치 {xp} / {need}
            </b>
            <progress value={xp} max={need} />
          </div>
          <p>
            첫 돌파 +1 · 중복 +3 · 레벨 +1 · 무기 +2
            <br />
            공격 {a.attack} → {b.attack}　체력 {a.hp} → {b.hp}
            <br />
            {
              [
                "전장의 비단 깃",
                "금빛 후광",
                "삼색 깃과 진영 군마 · 이동 시 탑승",
                "천상의 광륜",
                "진 궁극기 · 추가 대상 3명과 금룡 인장",
              ][n]
            }{" "}
            해금 · 궁극기 배율 +0.18
          </p>
          <button
            className="primary"
            disabled={!ok}
            onClick={() => {
              change(["ascend", id, String(n)]);
              open(true);
              fx("seal");
              speak(id, true);
            }}
          >
            {titles[n + 1]} 각성 · 군량 {cost}
          </button>
        </>
      ) : (
        <h3>최종 각성 · 진 무신</h3>
      )}
      {reveal && (
        <button className="ascReveal" onClick={() => open(false)}>
          <small>覺　醒</small>
          <Portrait id={id} asc={n} />
          <strong>
            {titles[n]} {names[id]}
          </strong>
          <b>
            공격 {a.attack}　체력 {a.hp}
          </b>
          <span>눌러서 계속</span>
        </button>
      )}
    </div>
  );
}
export function Skills({ f, change }: Props) {
  return (
    <details className="school">
      <summary>병법 5계열 · 전술 선택</summary>
      <p>각 계열에서 한 가지를 선택합니다. 변경은 무료입니다.</p>
      {arts.map(([name, a, b], i) => (
        <div key={name}>
          <h3>
            {name} · {i * 3 + 1}전 해금
          </h3>
          <div className="duo">
            {[a, b].map((x, j) => (
              <button
                key={x}
                aria-pressed={f.arts[i] === j}
                disabled={f.cleared < 1 + i * 3}
                onClick={() => change(["art", 2 * i + j])}
              >
                <Art tile={[28, 14, 10, 6, 8, 26, 6, 1, 25, 7][2 * i + j]} />{" "}
                {x}
              </button>
            ))}
          </div>
        </div>
      ))}
    </details>
  );
}
const events = [
  "탁현을 지킨 밤, 황건군에 끌려갔던 농민들이 창고 앞에 모였다.",
  "불타는 낙양에서 수레 한 대가 빠져나왔다. 황실의 인장이 찍혀 있다.",
  "호로관의 문이 닫혔다. 흩어진 연합군이 새 지휘관을 기다린다.",
  "복양의 골목에서 길을 안내하겠다는 상인이 나타났다.",
  "물이 빠진 하비성 아래 버려진 군선이 드러났다.",
  "오소에서 돌아온 정찰대가 적의 군량 수레를 붙잡았다.",
  "장판교를 건넌 피란민들이 의병으로 나서겠다 한다.",
  "적벽의 불길이 잦아들었다. 강변에 배 부품이 쌓였다.",
  "동관의 말들이 주인을 잃고 평원을 달린다.",
  "합비의 성문에서 밀서를 든 전령이 붙잡혔다.",
  "한중의 산길에서 사라진 보급대를 찾았다.",
  "맥성의 포위망 사이로 마지막 길이 열렸다.",
  "이릉의 숲에서 화재를 피한 부대가 합류했다.",
  "남만의 마을에서 산길을 아는 이들이 찾아왔다.",
  "오장원의 가을밤, 장수들이 군막에 모였다.",
  "천하를 통일한 날, 마지막 봉화가 꺼졌다.",
];
export function Chronicle({ f, change }: Props) {
  const k = f.decisions.length,
    active = concord(f);
  return (
    <>
      <h3>
        전투력 {strength(f).toLocaleString()} · 군량 {f.coins}
      </h3>
      <PactList f={f} change={change} />
      {k < 16 && (
        <div className="chapterEvent">
          <small>
            {years[k]}년 · {chapters[k]}
          </small>
          <h3>{events[k]}</h3>
          {f.cleared < k * 10 + 3 ? (
            <p>{k * 10 + 3}전 돌파 시 선택</p>
          ) : (
            [
              "물자 확보 · 군량 120",
              "의병 모집 · 모집권 2장",
              "훈련 지원 · 출전 무훈 +3",
            ].map((title, j) => (
              <button
                className="row"
                key={title}
                onClick={() => change(["decision", k, String(j)])}
              >
                <Art tile={[6, 7, 4][j]} /> {title}
              </button>
            ))
          )}
        </div>
      )}
      <details>
        <summary>군주의 기록 · {k}/16</summary>
        {f.decisions.map((v, i) => (
          <p key={i}>
            {chapters[i]} · {["물자 확보", "의병 모집", "훈련 지원"][v]}
          </p>
        ))}
      </details>
      <details>
        <summary>기본 인연 더보기</summary>
        <h3>전우 인연 · {active.length}쌍 발동</h3>
        <p>
          기존 인연 외에 전우 한 쌍마다 전군 평타 피해 +4%. 현재 +
          {4 * active.length}%
        </p>
        {Array.from({ length: pairCount }, (_, i) => i)
          .sort(
            (a, b) => Number(active.includes(b)) - Number(active.includes(a)),
          )
          .map((i) => {
            const [a, b] = pair(i);
            return (
              <p key={i}>
                {active.includes(i) ? "✦" : "◇"} {names[a]} × {names[b]}　
                {[a, b].filter((id) => f.owned[id]).length}/2
              </p>
            );
          })}
      </details>
    </>
  );
}
export function Wish({ f, change }: Props) {
  const [featured] = useState(
    () =>
      pools[3][Math.floor(weekOf(gameDay(Date.now())) / 7) % pools[3].length],
  );
  const target = f.wish >= 0 ? f.wish : featured;
  const allies = Array.from({ length: pairCount }, (_, i) => pair(i))
    .filter((p) => p.includes(target))
    .map((p) => p.find((n) => n !== target)!)
    .filter((n) => f.owned[n]);
  return (
    <>
      <div className="tabs">
        {["전체", ...camp].map((x, i) => (
          <button
            className={f.banner === i - 1 ? "marked" : ""}
            key={x}
            onClick={() => change(["banner", i])}
          >
            {x}
          </button>
        ))}
      </div>
      <p>
        촉·위·오는 모든 등급에서 지정 국가의 장수가 나옵니다. 군의 희귀 등급은
        전체 국가에서 모집합니다.
      </p>
      <div className="signature">
        <b>
          {f.wish < 0 ? "이번 주 추천" : "희망 장수"} · {names[target]}
        </b>
        　{talents[target]}
        <br />
        보유 전우 · {allies.map((i) => names[i]).join(" · ") || "없음"}
        <br />
        희망 명단은 일반 모집 확률에 영향을 주지 않습니다. 이번 주{" "}
        {names[featured]} 확률 상승은 천하의 주간 열전 1승 보상에만 적용됩니다.
      </div>
      <div className="pact">
        <select
          aria-label="희망 장수"
          value={f.wish}
          onChange={(e) => change(["wish", +e.target.value])}
        >
          <option value={-1} disabled>
            희망 장수 선택
          </option>
          {[4, 3, 2, 1, 0].map((r) => (
            <optgroup key={r} label={grade[r]}>
              {pools[r].map((i) => (
                <option key={i} value={i}>
                  {grade[r]} · {names[i]}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button
          disabled={f.wish < 0 || f.seals < 80}
          onClick={() => {
            change(["selectHero", f.wish]);
            fx("seal");
          }}
        >
          확정 영입 · {f.seals}/80
        </button>
      </div>
      <details className="edictList">
        <summary>희망 명단 · 대표 1명과 후보 2명</summary>
        <p>
          후보를 누르면 대표와 교체합니다. 확정 영입은 대표 장수에게 적용됩니다.
        </p>
        {f.reserveWishes.map((i) => (
          <div className="commandGrid" key={i}>
            <button onClick={() => change(["wish", i])}>
              {names[i]} · 대표로
            </button>
            <button onClick={() => change(["pinWish", i])}>후보 해제</button>
          </div>
        ))}
        <select
          aria-label="희망 후보 추가"
          value=""
          disabled={f.reserveWishes.length >= 2}
          onChange={(e) =>
            e.target.value && change(["pinWish", +e.target.value])
          }
        >
          <option value="">후보 추가</option>
          {names.map((n, i) =>
            i !== f.wish && !f.reserveWishes.includes(i) ? (
              <option key={i} value={i}>
                {n}
              </option>
            ) : null,
          )}
        </select>
      </details>
      <small>모집 1회당 인장 1개 · 80개로 선택한 장수를 추가 영입</small>
    </>
  );
}
