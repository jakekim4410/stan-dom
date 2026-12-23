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
import { chart, dist, relics, type Save } from "./world";
import type { Command } from "./engine";
const terrain = [Footprints, Mountain, TentTree, Gem, Star, Anchor];
export default function Island({
  s,
  change,
  now,
  bonus,
}: {
  s: Save;
  change: (a: Command) => void;
  now: number;
  bonus: boolean;
}) {
  const t = s.trip,
    day = Math.floor((now + 32400000) / 86400000);
  const grid = chart(t.day || day, t.stage);
  const cost = (i: number) => (grid[i] === 1 ? 2 : 1);
  const step = (i: number) => change(["step", i]),
    start = (p: boolean) => change(["start", +p]),
    finish = (r: boolean) => change(["finish", +r]);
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
