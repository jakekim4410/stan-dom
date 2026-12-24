import { Art } from "./strategy";
import { names, type Fort } from "./siege";
import { chapters } from "./march";
import {
  bannerTitle,
  collections,
  thresholds,
  chapterStars,
  seasonGoals,
  seasonNo,
  tales,
  goal,
} from "./campaign";
import { type Command } from "./engine";
import { Star, ChevronRight } from "lucide-react";
export const milestones: [
  [number, string, number],
  ...[number, string, number][],
] = [
  [1, "전군 훈련", 8],
  [2, "장수 모집", 11],
  [3, "진형과 전우", 16],
  [5, "장수 각성", 15],
  [8, "순찰과 소탕", 10],
  [10, "명예의 전당 · 국가전", 14],
  [20, "월드 보스 · 시련의 탑", 14],
];
export function Dispatch({
  f,
  c,
  show,
}: {
  f: Fort;
  c: number;
  show: (i: number) => void;
}) {
  const stars = chapterStars(f, c),
    next = milestones.find(([n]) => n > f.cleared);
  return (
    <div className="dispatch">
      <button onClick={() => show(19)}>
        <b>
          제{c + 1}장　{chapters[c]}
        </b>
        <span>
          ★ {stars}/30 <ChevronRight size={14} />
        </span>
      </button>
      <div className="routeLine">
        {Array.from({ length: 10 }, (_, i) => {
          const w = c * 10 + i + 1;
          return (
            <span key={i} data-now={f.stage === w} data-done={!!f.stars[w - 1]}>
              {i + 1}
            </span>
          );
        })}
      </div>
      <div className="starTask">
        <Star size={15} fill="currentColor" /> {goal(f.stage)}
      </div>
      {next && (
        <small>
          {next[0]}전 승리 후 추천 · {next[1]}
        </small>
      )}
    </div>
  );
}
export function Journal({
  f,
  now,
  change,
  show,
}: {
  f: Fort;
  now: number;
  change: (c: Command) => void;
  show: (n: number) => void;
}) {
  const total = f.seen.filter(Boolean).length,
    s = seasonNo(now),
    live = s === f.campaignSeason;
  const prizes = (count: number, c = -1) => (
    <div className="prizeRow">
      {(c < 0 ? seasonGoals : thresholds).map((v, i) => {
        const done =
          c < 0
            ? live && f.seasonTaken.includes(i)
            : f.chapterPrizes.includes(c * 3 + i);
        return (
          <button
            key={i}
            disabled={count < v || done}
            onClick={() =>
              change(c < 0 ? ["seasonChest", i] : ["chest", 3 * c + i])
            }
          >
            <Art tile={37} />
            {v}★ <b>{done ? "지급 완료" : "모집권 " + (i + 1) + "장"}</b>
          </button>
        );
      })}
    </div>
  );
  return (
    <div className="journal">
      <div className="scrollArt">
        <small>
          시즌 {(s % 13) + 1}　·　{Math.ceil((s + 1) * 28 - now / 86400000)}일
          남음
        </small>
        <h2>
          {["청룡의 서약", "백호의 진격", "주작의 봉화", "현무의 성채"][s % 4]}
          　★ {live ? f.seasonMarks : 0}
        </h2>
        <p>28일 동안 출정에서 얻은 별을 모으세요. 재도전도 포함됩니다.</p>
      </div>
      {prizes(live ? f.seasonMarks : 0)}
      <h3>
        {bannerTitle(total)}　·　{total}/{names.length}명 수집
      </h3>
      <div className="prizeRow">
        {collections.map((n, i) => (
          <button
            key={n}
            disabled={total < n || f.collectionPrizes.includes(i)}
            onClick={() => change(["collectionChest", i])}
          >
            <Art tile={39} />
            <span>{n}명</span>
            <small>{bannerTitle(n)}</small>
            <b>
              {f.collectionPrizes.includes(i)
                ? "지급 완료"
                : "모집권 " + (i + 1) + "장"}
            </b>
          </button>
        ))}
      </div>
      <h3>장별 전공</h3>
      <p>
        승리, 전원 생존, 특별 목표마다 별 하나씩. 각 전투의 최고 기록만
        합산합니다.
      </p>
      {chapters.map((name, c) => {
        const n = chapterStars(f, c);
        return (
          c * 10 <= f.cleared && (
            <details key={c} open={Math.floor((f.stage - 1) / 10) === c}>
              <summary>
                제{c + 1}장　{name}　★ {n}/30
              </summary>
              <p>
                {tales[c][1]} {f.cleared >= (c + 1) * 10 && tales[c][2]}
              </p>
              {prizes(n, c)}
              <button onClick={() => show(4)}>지도에서 재도전 ›</button>
            </details>
          )
        );
      })}
      <h3>진군 길잡이</h3>
      {milestones.map(([n, t, i]) => (
        <button className="row" key={n} onClick={() => show(i)}>
          <Art tile={i === 4 ? 45 : i === 8 ? 40 : i === 11 ? 37 : 46} />
          {n}전　{t}
          <b>{f.cleared >= n ? "도달" : "미리 보기"} ›</b>
        </button>
      ))}
    </div>
  );
}
