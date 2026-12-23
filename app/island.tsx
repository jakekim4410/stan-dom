import {
  Anchor,
  Mountain,
  Footprints,
  Star,
  TentTree,
  Gem,
  Flag,
  Compass,
  CloudFog,
} from "lucide-react";
import type { Save } from "./world";
import { pay, give } from "./world";
const relics = [
  "조개 왕관",
  "푸른 해시계",
  "인어의 빗",
  "노을 유리병",
  "달팽이 우편함",
  "여우별 지도",
  "구름 종",
  "파도 오르골",
  "바다의 심장",
];
const terrain = [Footprints, Mountain, TentTree, Gem, Star, Anchor];
const dist = (a: number, b: number) =>
  Math.abs((a % 7) - (b % 7)) + Math.abs(Math.floor(a / 7) - Math.floor(b / 7));
function chart(day: number, stage: number) {
  let seed = day * 173 + stage * 301;
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  }
  const grid: number[] = Array.from({ length: 49 }, () => {
    const r = rand(100);
    return r < 18 ? 1 : r < 27 ? 2 : r < 48 ? 3 : 0;
  });
  grid[45] = 5;
  grid[rand(7)] = 4;
  grid[14 + rand(7)] = 4;
  grid[28 + rand(7)] = 4;
  return grid;
}
import { initialTrip } from "./world";
export default function Island({
  s,
  change,
  now,
  bonus,
}: {
  s: Save;
  change: (f: (d: Save) => string) => void;
  now: number;
  bonus: boolean;
}) {
  const t = s.trip,
    day = Math.floor((now + 32400000) / 86400000);
  const grid = chart(t.day || day, t.stage);
  const cost = (i: number) => (grid[i] === 1 ? 2 : 1);
  function step(i: number) {
    change((d) => {
      const a = d.trip;
      if (dist(i, a.at) !== 1 || a.food < cost(i)) return "";
      a.at = i;
      a.food -= cost(i);
      if (!a.visited.includes(i)) {
        a.visited.push(i);
        if (grid[i] === 2) {
          a.food += 4;
          return "야영지 · 식량 +4";
        }
        if (grid[i] === 3) {
          a.gems++;
          return "보석을 주웠어요.";
        }
        if (grid[i] === 4) {
          a.stars++;
          return "별 조각 발견!";
        }
      }
      return "";
    });
  }
  const start = (packed: boolean) =>
    change((d) => {
      if (
        packed &&
        !pay(d, [
          [3, 2],
          [6, 2],
        ])
      )
        return "";
      d.trip = {
        ...initialTrip(),
        day,
        stage: t.stage,
        record: t.record,
        food: (packed ? 26 : 18) + (bonus ? 2 : 0),
      };
      return "섬 남쪽에 상륙했어요.";
    });
  const finish = (rescue: boolean) =>
    change((d) => {
      const a = d.trip;
      if (!rescue && a.at !== 45) return "";
      const win = !rescue && a.stars === 3;
      const gold = rescue ? 0 : a.gems * 30 + a.stars * 40 + (win ? 150 : 0);
      d.gold += gold;
      d.xp += gold;
      if (!rescue && a.gems) give(d, 1, a.gems);
      d.trip = {
        ...initialTrip(),
        stage: t.stage + Number(win),
        record: Math.max(t.record, gold),
      };
      return rescue
        ? "구조선이 도착했어요. 짐은 두고 왔어요."
        : (win ? relics[t.stage % 9] + " 복원! " : "귀항 완료 ") +
            "+" +
            gold +
            " G";
    });
  return (
    <>
      <small>
        탐사 {t.stage + 1} · 최고 수익 {t.record} G
      </small>
      <h2>{relics[t.stage % 9]}의 섬</h2>
      {!t.day ? (
        <>
          <p>
            모두가 같은 지도를 받습니다. 매일 자정에 새 지형이 나타나요. 섬에서
            별 세 개를 모아 남쪽 닻으로 돌아오면 유물을 복원하고 다음 섬으로
            떠날 수 있어요.
          </p>
          <p>
            항구 신호가 최근 1시간 안에 들어오면 모든 탐험대에 식량 2개가
            추가됩니다. {bonus ? "지금 지원 중!" : ""}
          </p>
          <button className="primary" onClick={() => start(false)}>
            가볍게 출발 · 식량 {bonus ? 20 : 18}
          </button>
          <button
            className="row"
            disabled={s.bag[3] < 2 || s.bag[6] < 2}
            onClick={() => start(true)}
          >
            도시락 출발 · 식량 {bonus ? 28 : 26}
            <b>당근 2 · 멸치 2</b>
          </button>
          <h3>유물 전시실 · {Math.min(9, t.stage)} / 9</h3>
          {relics.map((r, i) => (
            <div className="row" key={r}>
              <Gem color={i < t.stage ? "gold" : "gray"} />
              {i < t.stage ? r : "미발견 유물 " + (i + 1)}
            </div>
          ))}
        </>
      ) : (
        <>
          <div className="row">
            <Compass />
            식량 {t.food}
            <b>
              별 {t.stars}/3 · 보석 {t.gems}
            </b>
          </div>
          <div className="island">
            {grid.map((v, i) => {
              const seen = t.visited.includes(i),
                near = dist(i, t.at) === 1,
                visible =
                  t.visited.some((x) => dist(x, i) <= 1) || v === 4 || v === 5;
              const I =
                t.at === i
                  ? Flag
                  : !visible
                    ? CloudFog
                    : seen && v !== 5 && v !== 1
                      ? Footprints
                      : terrain[v];
              return (
                <button
                  key={i}
                  aria-label={"칸 " + i}
                  disabled={!near || t.food < cost(i)}
                  className={
                    t.at === i
                      ? "here"
                      : seen
                        ? "visited"
                        : visible
                          ? "known"
                          : ""
                  }
                  onClick={() => step(i)}
                >
                  <I
                    size={19}
                    color={
                      v === 4 && !seen
                        ? "gold"
                        : v === 2 && !seen
                          ? "lightgreen"
                          : "currentColor"
                    }
                  />
                </button>
              );
            })}
          </div>
          <p>
            깃발 옆 밝은 칸을 눌러 한 칸씩 이동하세요. 산은 식량 2개, 평지는
            1개를 써요. 텐트는 첫 방문 때 식량 4개를 줘요. 귀환까지 최소{" "}
            {dist(t.at, 45)}칸 남았어요.
          </p>
          {t.at === 45 ? (
            <button className="primary" onClick={() => finish(false)}>
              닻 올리기 · 정산 후 귀항
            </button>
          ) : (
            <button className="row" onClick={() => finish(true)}>
              구조 요청 · 이번 탐험 보상 포기
            </button>
          )}
        </>
      )}
    </>
  );
}
