import type { Fort } from "./siege";
import { names } from "./siege";
import { today } from "./heroes";
import type { Command } from "./engine";
import { capMinutes, idleFood, supply, sweepFood } from "./logistics";
import { encounter } from "./march";
export function Camp({
  f,
  now,
  change,
}: {
  f: Fort;
  now: number;
  change: (a: Command) => void;
}) {
  const eligible =
    f.stars.findLastIndex(
      (stars, i) => stars === 3 && encounter(i + 1) === "자유전투",
    ) + 1;
  const daily = f.missionDay === today(now),
    idle = idleFood(f, now);
  return (
    <div className="barracks">
      <h2>군량 {f.coins.toLocaleString()}</h2>
      <p>
        본편 진도와 별개로 이미 정복한 전장을 반복 소탕합니다. 소탕 중에는 휴식
        보급이 쌓이지 않습니다.
      </p>
      <div className="depot">
        <h3>반복 소탕　·　30초에 {supply(f, now)} 군량</h3>
        {f.patrolAt > 0 ? (
          <>
            <p>
              {f.sweepDay}전 소탕 중 · 다음 지급까지{" "}
              {30 - (Math.floor(Math.max(0, now - f.patrolAt) / 1000) % 30)}초
            </p>
            <progress
              value={Math.max(0, now - f.patrolAt) % 30000}
              max={30000}
            />
            <div className="duo">
              <button
                disabled={!sweepFood(f, now)}
                onClick={() => change(["collect", 0])}
              >
                수령 +{sweepFood(f, now)}
              </button>
              <button onClick={() => change(["return", 0])}>
                수령 후 종료
              </button>
            </div>
          </>
        ) : (
          <>
            <p>
              별 세 개를 얻은 자유전투에서 이용합니다. 시작 시 휴식 보급을 받고,
              화면을 열어 두면 30초마다 자동 반복합니다. 화면을 떠나면 진행 중인
              1회만 완료되고 이후에는 휴식 보급이 쌓입니다.
            </p>
            <button
              className="primary"
              disabled={!eligible}
              onClick={() => change(["patrol", eligible])}
            >
              {eligible ? eligible + "전 반복 소탕 시작" : "자유전투 ★★★ 필요"}
            </button>
          </>
        )}
      </div>
      <div className="depot">
        <h3>휴식 보급 · 분당 2</h3>
        <p>
          첫 승리 후 최대 {capMinutes(f) / 60}시간 적립 · 접속하지 않아도
          쌓입니다.
        </p>
        <button
          className="row"
          disabled={!idle}
          onClick={() => change(["idle", 0])}
        >
          {f.patrolAt ? "소탕 중 정지" : "보급 받기　+" + idle}
        </button>
      </div>
      <button
        className="row"
        onClick={() => change(["mission", 0])}
        disabled={!daily || f.dailyPaid || f.sorties < 3}
      >
        매일 3승 또는 소탕 {daily ? f.sorties : 0}/3{" "}
        <b>{daily && f.dailyPaid ? "완료" : "+500 군량"}</b>
      </button>
      {f.seasonUntil > now && (
        <button
          className="row"
          disabled={Math.floor(f.cleared / 10) <= f.seasonPaid}
          onClick={() => change(["season", 0])}
        >
          패스 보상 · 장별 모집권 수령
        </button>
      )}
      <h3>진형 저장</h3>
      {Array.from({ length: f.paid.includes("lord") ? 5 : 1 }, (_, i) => (
        <div className="depot" key={i}>
          <p>
            {f.formations[i]
              ?.filter(Boolean)
              .map((v) => names[v - 1])
              .join(" · ") || "빈 진형"}
          </p>
          <div className="duo">
            <button onClick={() => change(["formation", i])}>
              {i + 1}번 저장
            </button>
            <button
              disabled={!f.formations[i]}
              onClick={() => change(["deploy", i])}
            >
              편성 적용
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
