import { DailyOrders } from "./commandDesk";
import { orders } from "./logistics";
import { Art, Plans } from "./strategy";
import {
  legends,
  unlocked,
  role,
  appointments,
  steeds,
  postRank,
  stages,
  levels,
} from "./citadel";
import { idleFood } from "./logistics";
import Field from "./field";
import { loadedArt } from "./paint";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Shield,
  Swords,
  Trophy,
  Map as MapIcon,
  Castle,
  Gift,
  Users,
} from "lucide-react";
import { type Fort, names, stats } from "./siege";
import { type Command } from "./engine";
import { forms, oaths, scenarios } from "./oath";
import { today, weekOf, recruitment } from "./heroes";
import { attributes, points } from "./doctrine";
import { threshold, gearCost, recommend, strength } from "./growth";
import { Portrait } from "./portrait";
import { begin, advance, automatic } from "./march";
import { feats } from "./rewards";
import {
  chapterStars,
  thresholds,
  collections,
  seasonGoals,
  seasonNo,
} from "./campaign";
type Props = { f: Fort; change: (cmd: Command) => void };
type Menu = Props & { show: (n: number) => void; now: number };

export function Council({
  f,
  change,
  show,
  now,
  visit,
}: { visit: () => void } & Menu) {
  const day = today(now);
  const grants: Command[] = [];
  if (f.loginDay < day) grants.push(["daily", day]);
  if (f.cleared && f.days.length < 7 && !f.days.includes(day))
    grants.push(["checkin", day]);
  feats(f).forEach(([, a, b], i) => {
    if (a >= b && !f.claims.includes(i)) grants.push(["feat", i]);
  });
  collections.forEach((n, i) => {
    if (f.seen.filter(Boolean).length >= n && !f.collectionPrizes.includes(i))
      grants.push(["collectionChest", i]);
  });
  for (let j = 0; j < 16; j++)
    thresholds.forEach((n, i) => {
      if (chapterStars(f, j) >= n && !f.chapterPrizes.includes(j * 3 + i))
        grants.push(["chest", j * 3 + i]);
    });
  if (f.campaignSeason === seasonNo(now))
    seasonGoals.forEach((n, i) => {
      if (f.seasonMarks >= n && !f.seasonTaken.includes(i))
        grants.push(["seasonChest", i]);
    });
  if (idleFood(f, now) > 0) grants.push(["idle"]);
  if (f.sortieHero && now - f.sentAt >= 1800000) grants.push(["receiveScout"]);
  const o = orders(f, day);
  if (o.wins >= 3 && !f.dailyPaid) grants.push(["mission", 0]);
  o.boxes.forEach((b, i) => {
    if (b.ready) grants.push(["orderBox", i]);
  });
  const next = f.towers.find((v) => v && threshold(f, v - 1).ok);
  return (
    <div className="council">
      <div className="commandBanner">
        <small>출정 준비　·　{f.cleared}전 돌파</small>
        <h2>전투력 {strength(f).toLocaleString()}</h2>
        <span>
          군량 {f.coins}　모집권 {f.free}　훈련 {points(f)}점
        </span>
      </div>
      <button
        className="primary"
        disabled={!grants.length}
        onClick={() => grants.forEach(change)}
      >
        <Gift />
        {grants.length
          ? "군영 보상 " + grants.length + "건 한 번에 받기"
          : "일괄 수령 완료"}
      </button>
      <DailyOrders f={f} now={now} change={change} show={show} />
      <h3>군영 관리</h3>
      <div className="commandGrid">
        {(
          [
            ["출정 지도", 4, MapIcon],
            ["진형 편성", 17, Users],
            ["전군 훈련", 8, Shield],
            ["군영", -2, Castle],
            ["합동기 · 열전", 16, Swords],
            ["전공 · 시즌", 19, Trophy],
            ["우편 · 보급", 13, Gift],
            ["군주 · 가입 선물", 6, BookOpen],
          ] as const
        ).map(([t, i, I], j) => (
          <button key={i} onClick={() => (i === -2 ? visit() : show(i))}>
            <Art tile={[5, 7, 4, 0, 13, 19, 6, 3][j]} />
            <I size={18} />
            {t}
          </button>
        ))}
      </div>
      {next && <p>각성 가능 · {names[next - 1]} 외형과 궁극기 강화</p>}
      <Weekly f={f} change={change} now={now} />
    </div>
  );
}
export function Weekly({ f, change, now }: Props & { now: number }) {
  const week = weekOf(today(now)),
    pool = recruitment(true)[3],
    id = pool[Math.floor(week / 7) % pool.length],
    won = f.dispatchWeek === week ? f.dispatchGoals : [],
    paid = f.lastPatron === week,
    season = seasonNo(now),
    scenario = scenarios[season % scenarios.length];
  return (
    <div className="edict">
      <Portrait id={id} />
      <div>
        <small>주간 열전 · 월요일 0시 갱신</small>
        <h3>전설 {names[id]} 영입전</h3>한 진영 장수만 3명 이상 편성해 서로 다른
        전투 3승 · 재도전 가능
        <p>
          {won.length
            ? won.slice(0, 3).join(" · ") + "전 승리"
            : "이번 주 첫 승에 도전하세요"}
        </p>
        <details>
          <summary>1승 · 주간 전설 모집</summary>
          <p>
            이번 주 {names[id]} 50% · 나머지 전설 {pool.length - 1}명 합계 50%
            균등. 일반 모집 보장 횟수와 별개입니다.
          </p>
          <button
            className="row"
            disabled={!won.length || f.spotlightWeek === week}
            onClick={() => change(["spotlight", week])}
          >
            {f.spotlightWeek === week
              ? "영입 완료 · " + names[f.spotlightOfficer]
              : "무료 전설 모집"}
          </button>
        </details>
        <button
          className="row"
          disabled={paid || won.length < 3}
          onClick={() => change(["weeklyGuest", week])}
        >
          {paid ? "영입 완료" : "영입 " + Math.min(3, won.length) + "/3"}
        </button>
        <details className="seasonTale">
          <summary>가상 열전 · {scenario.name}</summary>
          <p>{scenario.story}</p>
          <p>
            <span className="storyParty">
              {scenario.ids.map((i) => (
                <span key={i}>
                  <Portrait id={i} asc={f.asc[i]} />
                  {names[i]}
                </span>
              ))}
            </span>{" "}
            전원 생존으로 5의 배수 전투 승리
          </p>
          <strong>
            {f.alternateSeason === season
              ? "시즌 보상 지급 완료"
              : "28일 시즌 1회 · 인장 15 + 모집권 3장 자동 지급"}
          </strong>
        </details>
      </div>
    </div>
  );
}
export function PactList({ f, change }: Props) {
  const [message, set] = useState("");
  return (
    <details className="edictList" open>
      <summary>
        합동 궁극기　{forms(f).length} / {oaths.length} 준비
      </summary>
      <p>
        일반 전투당 한 번, 전원이 생존했을 때 구성원의 궁극기를 쓰면 자동
        발동합니다. 여러 조합이 겹치면 위쪽 조합이 우선입니다.
      </p>
      {message && <p role="status">{message}</p>}
      {oaths.map((o) => {
        const missing = o.ids.filter((i) => !f.owned[i]),
          ready = o.ids.every((i) => f.towers.includes(i + 1));
        const slots = [...f.towers];
        for (const i of o.ids)
          if (!slots.includes(i + 1)) {
            const k = slots.includes(0)
              ? slots.indexOf(0)
              : slots.findIndex((v) => !o.ids.includes(v - 1));
            slots[k] = i + 1;
          }
        return (
          <div className="pactEntry" key={o.name}>
            <strong>
              {o.name} · {o.skill}
            </strong>
            <div>
              {o.ids.map((i) => (
                <span key={i} style={{ opacity: f.owned[i] ? 1 : 0.56 }}>
                  <Portrait id={i} />
                  {names[i]}
                </span>
              ))}
            </div>
            <small>{o.effect}</small>
            <button
              className="row"
              disabled={ready || !!missing.length || f.choosingFirst}
              onClick={() => {
                change(["manualLineup", 0, slots.join(",")]);
                set(o.name + " 편성 완료");
              }}
            >
              {ready
                ? "출전 중"
                : missing.length
                  ? "미보유 · " + missing.map((i) => names[i]).join(" / ")
                  : "현재 진형에 편성 · 전투력 " +
                    strength({ ...f, towers: slots }).toLocaleString()}
            </button>
          </div>
        );
      })}
    </details>
  );
}
export function Triage({ f, change, show }: Omit<Menu, "now">) {
  const best = recommend(f),
    same = best.join() === f.towers.join(),
    missing = best.filter((v) => v && !f.towers.includes(v));
  return (
    <div className="triage">
      <small>
        추천 진형 · 전투력 {strength(f)} → {strength({ ...f, towers: best })}
      </small>
      <p>
        {missing.length
          ? "교체 투입 · " + missing.map((v) => names[v - 1]).join(" · ")
          : same
            ? "현재 추천 진형입니다"
            : "수비 장수는 전열로, 사수는 후열로"}
      </p>
      <div className="commandGrid">
        <button
          disabled={same}
          onClick={() => change(["manualLineup", 0, best.join(",")])}
        >
          {same ? "적용 완료" : "추천 진형 적용"}
        </button>
        <button onClick={() => show(8)}>전군 훈련 {points(f)}점 ›</button>
      </div>
    </div>
  );
}
function Practice({ f }: { f: Fort }) {
  const [g] = useState(() => begin(f, true)),
    skill = useRef(-1),
    [turn, step] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden || (!g.tick && !loadedArt(g))) return;
      if (g.end) {
        clearInterval(timer);
        return;
      }
      if (g.freeze > 0) {
        g.freeze--;
        return;
      }
      advance(f, g, skill.current < 0 ? automatic(g) : skill.current);
      skill.current = -1;
      step(g.tick);
    }, 50);
    return () => clearInterval(timer);
  }, [f, g]);
  return (
    <>
      <Field match={g} selected={-1} preview={false} />
      <p>
        {g.end
          ? g.won
            ? "모의전 승리"
            : "모의전 패배"
          : "연습 중 · 장수를 눌러 궁극기 발동"}{" "}
        · {(turn / 20).toFixed(1)}초 · 성문 {g.life}%
      </p>
      <div className="heroRail">
        {g.heroes.map(
          (h) =>
            h.id >= 0 && (
              <button
                key={h.i}
                disabled={g.end || !!g.banner || !h.hp}
                onClick={() => {
                  g.cool = 0;
                  h.lock = 0;
                  h.energy = 100;
                  skill.current = h.i;
                }}
              >
                <Portrait id={h.id} asc={f.asc[h.id]} />
                {names[h.id]}
              </button>
            ),
        )}
      </div>
    </>
  );
}
export function Headquarters({
  f,
  change,
  facility: j,
  now,
}: Props & { facility: number; now: number }) {
  const [session, restart] = useState(0),
    [sel, pick] = useState(f.towers.find(Boolean) || 1);
  const id = sel - 1,
    cost = gearCost(f, id),
    need = [3, 7, 10][f.historyQuest],
    a = attributes(f, id),
    upgrade = { ...f, gear: [...f.gear] };
  upgrade.gear[id]++;
  const rank = postRank(f),
    remain = Math.ceil((f.sentAt + 1800000 - now) / 60000);
  return (
    <div className="campDesk">
      {j === 0 && (
        <>
          <div
            className="campView"
            style={
              rank
                ? {
                    backgroundImage: "url(/citadel" + rank + ".webp)",
                    backgroundSize: "cover",
                    backgroundPosition: "50% 8%",
                  }
                : {}
            }
          >
            <b>
              {stages[rank]} · {f.cleared}전 돌파
            </b>
          </div>
          <div className="levelTrack">
            {stages.map((v, k) => (
              <span key={k} data-on={rank >= k}>
                <Art tile={k ? 15 + k : 0} />
                {v}
                <small>{levels[k]}전</small>
              </span>
            ))}
          </div>
          <p>
            {f.officer
              ? names[f.officer - 1] + " · " + appointments[role(f.officer - 1)]
              : "장수를 임명하면 일반 전투마다 전군에 적용됩니다."}
          </p>
        </>
      )}
      {[0, 1, 2, 7].includes(j) && (
        <div className="heroRail">
          {f.owned.map(
            (v, k) =>
              v > 0 && (
                <button
                  key={k}
                  aria-pressed={k === id}
                  onClick={() => pick(k + 1)}
                >
                  <Portrait id={k} asc={f.asc[k]} />
                  {names[k]}
                  <small>{f.towers.includes(k + 1) ? "출전" : "대기"}</small>
                </button>
              ),
          )}
        </div>
      )}
      {j === 0 && (
        <button
          onClick={() => change(["appoint", f.officer === sel ? 0 : sel])}
        >
          {names[id]}{" "}
          {f.officer === sel ? "해임" : "임명 · " + appointments[role(id)]}
        </button>
      )}
      {j === 1 && (
        <>
          <p>
            무훈 {f.merits[id]} ·{" "}
            {(
              {
                3: "청룡언월도",
                2: "장팔사모",
                43: "방천화극",
                24: "쌍고검",
                60: "호두금창",
                27: "백우선",
              } as Record<number, string>
            )[id] || "무기"}{" "}
            +{f.gear[id]} · 군량 {f.coins}
          </p>
          <button
            disabled={stats(sel, f).lv >= 15 || stats(sel, f).cost > f.coins}
            onClick={() => change(["levelHero", id])}
          >
            {stats(sel, f).lv >= 15
              ? "군영 · 최고 레벨"
              : "군영 훈련 · Lv." +
                (stats(sel, f).lv + 1) +
                " · 군량 " +
                stats(sel, f).cost}
          </button>
          <button
            disabled={f.gear[id] >= 5 || (!f.weaponOrders && f.coins < cost)}
            onClick={() => change([f.weaponOrders ? "equipOrder" : "gear", id])}
          >
            {f.gear[id] >= 5
              ? "무기 최고 단계"
              : "대장간 · 공격 " +
                a.attack +
                " → " +
                attributes(upgrade, id).attack +
                (f.weaponOrders ? " · 강화권 1장" : " · 군량 " + cost)}
          </button>
        </>
      )}
      {j === 2 && (
        <>
          <div className="steedGrid">
            {steeds.map((name, k) => (
              <button
                key={name}
                disabled={f.cleared < [5, 10, 20][k]}
                aria-pressed={f.steed === k}
                onClick={() => change(["steed", k])}
              >
                <Art tile={[2, 31, 30][k]} />
                {name}
                <small>
                  {f.cleared < [5, 10, 20][k]
                    ? [5, 10, 20][k] + "전 개방"
                    : ["체력 +8%", "공격 +8%", "기력 +25"][k]}
                </small>
              </button>
            ))}
          </div>
          <button
            disabled={f.cleared < 5}
            onClick={() => change(["mount", f.horse === sel ? 0 : sel])}
          >
            {f.cleared < 5
              ? "마구간 · 5전 돌파 시 개방"
              : (f.horse ? names[f.horse - 1] + " 탑승 · " : "") +
                (f.horse === sel
                  ? "하마"
                  : steeds[f.steed] + " → " + names[id] + " 배정")}
          </button>
        </>
      )}
      {j === 4 && (
        <>
          <Practice key={session} f={f} />
          <button onClick={() => restart(session + 1)}>
            다시 연습 · 지원 소모 및 전적 반영 없음
          </button>
        </>
      )}
      {j === 5 && (
        <Plans
          f={f}
          change={change}
          archers={begin(f, true).foes.some((e) => e.k === 2)}
        />
      )}
      {j === 6 && (
        <>
          <h3>
            군량 {f.coins} · 비축 +{idleFood(f, now)}
          </h3>
          <p>
            {f.patrolAt
              ? "소탕 중에는 비축이 중단됩니다."
              : "첫 출전 후 30초마다 군량 +1 · " +
                (f.paid.includes("lord") ? 16 : 8) +
                "시간까지 비축"}
          </p>
          <button disabled={!idleFood(f, now)} onClick={() => change(["idle"])}>
            군량 수령
          </button>
        </>
      )}
      {j === 7 && (
        <>
          <p>대기 장수 1명 · 30분 정찰 · 무훈 +2 · 군량 +60</p>
          {f.sortieHero ? (
            <button
              disabled={remain > 0}
              onClick={() => change(["receiveScout"])}
            >
              {names[f.sortieHero - 1]} ·{" "}
              {remain > 0 ? remain + "분 후 복귀" : "원정 보상 수령"}
            </button>
          ) : (
            <button
              disabled={f.towers.includes(sel)}
              onClick={() => change(["sendScout", id])}
            >
              {names[id]} ·{" "}
              {f.towers.includes(sel)
                ? "출전 중 · 대기 장수를 선택하세요"
                : "정찰 파견"}
            </button>
          )}
        </>
      )}
      {j === 3 && (
        <>
          <Portrait id={27} asc={f.asc[27]} />
          <strong>주막　삼고초려 {f.historyQuest}/3</strong>
          <p>
            {
              [
                "융중에서 와룡의 소문을 들었다. 초당으로 찾아가자.",
                "눈 내리는 초당에서 공명의 동생을 만났다. 편지를 남기자.",
                "세 번째 방문에 공명이 천하삼분의 계책을 펼친다.",
                "제갈량이 출사했다. 방통과 함께 와룡봉추를 완성해 보자.",
              ][f.historyQuest]
            }
          </p>
          {need && (
            <button
              disabled={f.cleared < need}
              onClick={() => change(["visitor", f.historyQuest])}
            >
              {need}전 돌파 ·{" "}
              {["군량 80", "모집권 1장", "신화 제갈량 영입"][f.historyQuest]}
            </button>
          )}
          <h3>인연 열전</h3>
          <p>
            등장 장수 전원 보유 시 무훈 +3 · 강화권 1장 · 해당 장수 궁극기 +10%
            (중첩 없음)
          </p>
          {legends.map((l, i) => (
            <button
              key={i}
              disabled={!unlocked(f, i)}
              onClick={() => change(["chronicleGift", i])}
            >
              <span className="legendFaces">
                {l.ids.map((k) => (
                  <span key={k} style={{ opacity: f.owned[k] ? 1 : 0.45 }}>
                    <Portrait id={k} asc={f.asc[k]} />
                    {names[k]}
                  </span>
                ))}
              </span>
              {l.name} ·{" "}
              {f.relicMask & (1 << i)
                ? "완료"
                : unlocked(f, i)
                  ? "보상 수령"
                  : l.need + "전 돌파"}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
