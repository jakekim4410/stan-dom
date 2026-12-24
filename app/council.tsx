import { useState } from "react";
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
          ? "출석·공적·전공 " + grants.length + "건 한 번에 받기"
          : "일괄 수령 완료"}
      </button>
      <div className="commandGrid">
        {(
          [
            ["출정 지도", 4, MapIcon],
            ["진형 편성", 17, Users],
            ["전군 훈련", 8, Shield],
            ["전초기지", -2, Castle],
            ["합동기 · 열전", 16, Swords],
            ["전공 · 시즌", 19, Trophy],
            ["우편 · 보급", 13, Gift],
            ["군주 · 가입 선물", 6, BookOpen],
          ] as const
        ).map(([t, i, I]) => (
          <button key={i} onClick={() => (i === -2 ? visit() : show(i))}>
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
            {scenario.ids.map((i) => names[i]).join(" · ")} 전원 생존으로 5의
            배수 전투 승리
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
export function Headquarters({ f, change }: Props) {
  const [result, report] = useState(""),
    [sel, pick] = useState(f.towers.find(Boolean) || 1);
  const id = sel - 1,
    cost = gearCost(f, id),
    need = [3, 7, 10][f.historyQuest],
    a = attributes(f, id),
    upgrade = { ...f, gear: [...f.gear] };
  upgrade.gear[id]++;
  function drill() {
    const g = begin(f, true);
    while (!g.end) advance(f, g, automatic(g));
    report(
      (g.won ? "승리" : "패배") +
        " · " +
        (g.tick / 20).toFixed(1) +
        "초 · 성문 " +
        g.life +
        "% · " +
        g.fallen.length +
        "명 전사",
    );
  }
  return (
    <details className="edictList">
      <summary>군영 · 대장간 · 주막 · 연병장</summary>
      <select
        value={sel}
        aria-label="군영 장수 선택"
        onChange={(e) => pick(+e.target.value)}
      >
        {f.owned.map((v, i) =>
          v ? (
            <option key={i} value={i + 1}>
              {names[i]} · Lv.{stats(i + 1, f).lv}
            </option>
          ) : null,
        )}
      </select>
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
      <button
        disabled={f.cleared < 5}
        onClick={() => change(["mount", f.horse === sel ? 0 : sel])}
      >
        {f.cleared < 5
          ? "마구간 · 5전 돌파 시 개방"
          : (f.horse ? names[f.horse - 1] + " 탑승 · " : "") +
            (f.horse === sel ? "하마" : "적토마 배정 · 체력 +8%")}
      </button>
      <button onClick={drill}>연병장 · 이번 전투 자동 모의전</button>
      <p role="status">{result || "지원 소모 및 전적 반영 없음"}</p>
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
    </details>
  );
}
