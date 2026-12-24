import { Art } from "./strategy";
import { useState, useEffect } from "react";
import { CompanyPanel } from "./companyPanel";
import { client } from "./cloud";
import {
  type Board,
  type Run,
  empty,
  war,
  awards,
  ranking,
  roster,
  metric,
} from "./contest";
import { nations as camp, hue, names, type Fort } from "./siege";
import { today, weekOf, bossOf, raidHP, cities, crowns } from "./heroes";
import type { Command } from "./engine";
import { Portrait } from "./portrait";
export type Duel = {
  challenge?: { name: string; time: number; life: number; damage: number };
  run: Run;
  send: boolean;
  replay: boolean;
};
export async function postLeague(body: object) {
  const session = (await client().auth.getSession()).data.session;
  if (!session) throw Error("로그인이 필요해요.");
  const res = await fetch("/league", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + session.access_token,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok)
    throw Error(
      res.status === 409
        ? "등록 조건을 확인하세요. 이름 중복 또는 기록 충돌이 있어요."
        : "연결 실패 · 다시 시도하세요.",
    );
  return (await res.json()) as { id: string; board: Board; day: number };
}
export function Season({
  initial,
  member,
  auth,
  play,
  f,
  change,
}: {
  initial: number;
  member: boolean;
  auth: () => void;
  play: (d: Duel) => void;
  f: Fort;
  change: (c: Command) => void;
}) {
  const [tab, show] = useState(initial),
    [board, set] = useState(empty),
    [me, identify] = useState(""),
    [day, date] = useState(() => today(Date.now())),
    [period, periodSet] = useState(1),
    [cat, category] = useState(0),
    [msg, say] = useState("집계 중…"),
    [refresh, reload] = useState(0);
  const [nation, choose] = useState(0),
    [city, target] = useState(7),
    [wave, level] = useState(3),
    [line, deploy] = useState([25, 4, 3, 26, 23, 28]),
    [slot, select] = useState(0);
  const p = tab === 0 ? period : 1;
  useEffect(() => {
    let current = true;
    async function load() {
      try {
        const personal = member && p === 1;
        const data = personal
          ? await postLeague({ action: "me" })
          : await fetch("/league?period=" + p, { cache: "no-store" }).then(
              async (r) => {
                if (!r.ok) throw Error();
                return r.json();
              },
            );
        if (current) {
          set(data.board);
          date(data.day);
          if (personal) identify(data.id);
          say("");
        }
      } catch {
        if (current) say("전황 수신 실패 · 새로고침해 주세요.");
      }
    }
    void load();
    const poll =
      tab === 1
        ? setInterval(() => {
            if (!document.hidden) void load();
          }, 15000)
        : undefined;
    return () => {
      clearInterval(poll);
      current = false;
    };
  }, [member, p, refresh, tab]);
  const person = (id: string) => board.players.find((a) => a.id === id);
  const player = person(me),
    week = weekOf(day),
    w = war(board, p === 4 ? day - 7 : day);
  const leaders = ranking(board.records, cat);
  const mine = leaders.findIndex((r) => r.id === me);
  const points = w.points[city].map((v, i) =>
      Math.round(v / Math.sqrt(w.army[i] || 1)),
    ),
    diff = player ? Math.max(...points) - points[player.nation] : 0;
  const mode = tab === 1 ? city + 2 : tab === 2 ? 1 : 0;
  const begin = () =>
    play({
      run: { day, mode, wave: mode === 1 ? 3 : wave, line, bolts: "" },
      replay: false,
      send: !!player,
    });
  const rankText = (r: (typeof leaders)[number]) =>
    cat === 1
      ? (r.time / 20).toFixed(2) + "초"
      : cat === 3
        ? r.wave + "전 · 비용 " + r.cost
        : cat === 6
          ? r.collection + "명"
          : cat >= 8 && cat !== 13
            ? metric(r, cat).toLocaleString() + "점"
            : r.wave + "전";
  return (
    <>
      <div className="tabs leagueArt">
        {["명예의 전당", "국가전", "월드 보스", "일일 도전"].map((t, i) => (
          <button
            className={tab === i ? "marked" : ""}
            key={t}
            onClick={() => {
              show(i);
              periodSet(1);
            }}
          >
            <Art tile={[32, 33, 34, 36][i]} />
            {t}
          </button>
        ))}
      </div>
      <div className="row">
        <b>
          {player
            ? camp[player.nation] + " · " + player.name
            : "이번 주 미등록"}
        </b>
        <button onClick={() => reload((n) => n + 1)}>새로고침</button>
      </div>
      {msg && <p>{msg}</p>}
      {tab === 0 ? (
        <>
          <div className="tabs">
            {["오늘", "이번 주", "이번 달", "역대", "지난주"].map((t, i) => (
              <button
                key={i}
                className={p === i ? "marked" : ""}
                onClick={() => periodSet(i)}
              >
                {t}
              </button>
            ))}
          </div>
          <select
            aria-label="순위 기준"
            value={cat}
            onChange={(e) => category(+e.target.value)}
          >
            {awards.map((t, i) => (
              <option key={t} value={i}>
                {t} ·{" "}
                {
                  [
                    "최고 난도",
                    "보스 최단 시간",
                    "성문 무피해",
                    "같은 난도 최소 비용",
                    "일반 장수만",
                    "한 명만",
                    "도감 발견",
                    "가입 7일 이내",
                    "최고 전공",
                    "하루 최대 피해",
                    "최대 단일 피해",
                    "최대 연속 적중",
                    "도시 전투 전공",
                    "전원 생존 최고 전투",
                  ][i]
                }
              </option>
            ))}
          </select>
          <p>
            일일 도전의 검증된 기록을 집계합니다. 이름을 누르면 전투를
            재생합니다. 도전은 해당 군주의 부대와 같은 조건에서 기록을 겨룹니다.
            도전 결과는 순위에 반영되지 않습니다.
          </p>
          <div className="signature">
            {mine < 0
              ? "아직 내 기록이 없습니다"
              : mine === 0
                ? "현재 1위 · " + rankText(leaders[0])
                : "현재 " +
                  (mine + 1) +
                  "위 · 바로 위 기록 " +
                  rankText(leaders[mine - 1])}
          </div>
          {mine > 0 && (
            <button
              className="primary"
              onClick={() => {
                const r = leaders[mine - 1];
                play({
                  run: { ...r, rules: r.rules ?? 1, bolts: "" },
                  send: false,
                  replay: false,
                  challenge: {
                    time: r.time,
                    life: r.life,
                    damage: r.score,
                    name: person(r.id)?.name || "군주",
                  },
                });
              }}
            >
              한 단계 위 기록에 도전 · 순위 미반영
            </button>
          )}
          {!leaders.length && (
            <button className="primary" onClick={() => show(3)}>
              첫 기록에 도전하기
            </button>
          )}
          {leaders.slice(0, 100).map((r, i) => (
            <div className="rivalRow" key={r.id}>
              <button
                className="row"
                key={r.id}
                onClick={() =>
                  play({
                    run: { ...r, rules: r.rules ?? 1 },
                    send: false,
                    replay: true,
                  })
                }
              >
                {i < 3 && <Art tile={32} />} {i + 1} · {person(r.id)?.name}{" "}
                <small>{crowns[person(r.id)?.title || 0]}</small>
                <b>{rankText(r)} ▶</b>
              </button>
              <button
                onClick={() =>
                  play({
                    run: { ...r, rules: r.rules ?? 1, bolts: "" },
                    send: false,
                    replay: false,
                    challenge: {
                      time: r.time,
                      life: r.life,
                      damage: r.score,
                      name: person(r.id)?.name || "군주",
                    },
                  })
                }
              >
                도전
              </button>
            </div>
          ))}
          {p === 4 && (
            <>
              <h3>지난주 천하통일</h3>
              {camp.map((c, i) => (
                <p key={c}>
                  {c} · {w.citiesWon[i]}성
                </p>
              ))}
            </>
          )}
        </>
      ) : (
        <>
          {!member ? (
            <button className="row" onClick={auth}>
              로그인 후 기록 등록 · 게스트 연습 가능
            </button>
          ) : (
            !player && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fields = new FormData(e.currentTarget);
                  try {
                    const data = await postLeague({
                      action: "join",
                      name: fields.get("name"),
                      clan: fields.get("clan"),
                      nation,
                    });
                    set(data.board);
                    identify(data.id);
                    say("참전 등록 완료");
                  } catch (err) {
                    say((err as Error).message);
                  }
                }}
              >
                <h3>주간 참전 등록</h3>
                <p>
                  같은 진영에서 군단명을 같게 쓰면 합류합니다. 군주명, 진영,
                  군단명과 전적이 공개돼요. 매주 월요일 0시(한국 시간)에 진영을
                  다시 고릅니다.
                </p>
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={10}
                  placeholder="군주명 2~10자 · 문자와 숫자"
                />
                <input
                  name="clan"
                  maxLength={8}
                  placeholder="군단 생성 또는 가입 · 8자 이내"
                />
                <div className="tabs">
                  {camp.map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      className={nation === i ? "marked" : ""}
                      onClick={() => choose(i)}
                    >
                      {c}나라
                    </button>
                  ))}
                </div>
                <button className="primary">이번 주 등록</button>
              </form>
            )
          )}
          {member && player && tab === 1 && (
            <CompanyPanel
              board={board}
              me={player}
              day={day}
              f={f}
              change={change}
              submit={async (body) => {
                try {
                  const data = await postLeague(body);
                  set(data.board);
                  say("");
                  return true;
                } catch {
                  say("전송 실패 · 중복 또는 대기 시간 확인");
                  return false;
                }
              }}
            />
          )}
          {tab === 1 ? (
            <>
              <h3>
                <Art tile={45} /> 천하통일 · 전장을 고르세요
              </h3>
              {member && (
                <button
                  className="row"
                  disabled={
                    f.warPaid === day ||
                    !board.records.some(
                      (r) => r.day === day && r.mode >= 2 && r.id === me,
                    )
                  }
                  onClick={() => change(["warFood", 0])}
                >
                  {f.warPaid === day
                    ? "참전 보급 수령 완료"
                    : "오늘 국가전 기록 등록 · 군량 300 받기"}
                </button>
              )}
              {player && (
                <div className="edictList">
                  <strong>이번 주 가장 가까운 탈환 목표</strong>
                  {cities
                    .map((name, i) => {
                      const score = w.points[i].map((n, k) =>
                        Math.round(n / Math.sqrt(w.army[k] || 1)),
                      );
                      return {
                        name,
                        i,
                        gap: Math.max(...score) - score[player.nation],
                      };
                    })
                    .filter((x) => w.owners[x.i] !== player.nation)
                    .sort((a, b) => a.gap - b.gap)
                    .slice(0, 3)
                    .map((x) => (
                      <button
                        key={x.i}
                        onClick={() => target(x.i)}
                        aria-pressed={city === x.i}
                      >
                        {x.name} ·{" "}
                        {x.gap
                          ? "환산 " + x.gap.toLocaleString() + "점 차"
                          : "동점 또는 미점령"}{" "}
                        ›
                      </button>
                    ))}
                  {w.owners.every((x) => x === player.nation) && (
                    <p>천하통일 · 아홉 성을 지켜내세요.</p>
                  )}
                </div>
              )}
              <div className="territory atlas">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M15 75L19 42 36 17 65 14 78 36 51 45 38 71 61 83 86 70 78 36 M15 75L38 71 19 42 51 45 36 17 M65 14L51 45 61 83 M51 45L86 70"
                    stroke="#efc880"
                    strokeWidth=".5"
                    strokeDasharray="1 1"
                    fill="none"
                  />
                </svg>
                {cities.map((name, i) => (
                  <button
                    key={i}
                    onClick={() => target(i)}
                    className={city === i ? "marked" : ""}
                    aria-pressed={city === i}
                    style={{
                      left: [15, 36, 65, 19, 51, 78, 38, 61, 86][i] + "%",
                      top: [75, 17, 14, 42, 45, 36, 71, 83, 70][i] + "%",
                      color: hue[w.owners[i]] || "#fff",
                    }}
                  >
                    {name}
                    <small>{camp[w.owners[i]] || "중립"}</small>
                  </button>
                ))}
              </div>
              <p>
                {cities[city]} ·{" "}
                {w.lords[city]
                  ? "성주 " + person(w.lords[city])?.name
                  : "성주 미정"}
                <br />
                {player &&
                  "내 기여 " +
                    board.records
                      .filter(
                        (r) =>
                          r.id === me &&
                          r.mode === city + 2 &&
                          weekOf(r.day) === week,
                      )
                      .reduce((s, r) => s + r.score, 0)
                      .toLocaleString() +
                    "점 · "}
                {camp
                  .map((x, i) => x + " " + w.points[city][i].toLocaleString())
                  .join(" / ")}
              </p>
              {player && Number.isFinite(diff) && (
                <div className="signature">
                  {diff > 0
                    ? "점령 환산 점수 · 선두와 " +
                      diff.toLocaleString() +
                      "점 차이"
                    : "공동 선두 또는 단독 선두"}{" "}
                  · {camp[player.nation]}
                </div>
              )}
              <p>
                점령국에서 해당 도시의 주간 기여도가 가장 높은 군주가
                성주입니다. 도시별 개인 일일 최고점만 합산합니다. 각 나라 총점을
                참여자 수의 제곱근으로 나눠 점령을 결정해요. 동점이면
                중립입니다.
              </p>
              {camp.map((c, i) => (
                <div className="row" key={i}>
                  {c} · {w.army[i]}명<b>{w.citiesWon[i]}성</b>
                </div>
              ))}
              {w.clans.slice(0, 5).map(([key, n]) => (
                <p key={key}>
                  {camp[+key[0]]} {key.slice(2)} 동맹 · {n}
                </p>
              ))}
              {member && (
                <button
                  className="row"
                  disabled={f.warWeek === week}
                  onClick={() => {
                    change(["reward", 0]);
                    say(
                      "지난주 점령 1위 진영의 참전자에게 모집권 3장이 지급됩니다.",
                    );
                  }}
                >
                  {f.warWeek === week
                    ? "수령 완료"
                    : "지난주 승전 · 모집권 3장 받기"}
                </button>
              )}
            </>
          ) : tab === 2 ? (
            <>
              <h2>
                <Art tile={34} />
                {bossOf(day)} 토벌 · 20초
              </h2>
              <progress value={w.remaining} max={raidHP} />
              <p>
                남은 체력 {w.remaining.toLocaleString()} /{" "}
                {raidHP.toLocaleString()} · 매일 최고 피해 합산
              </p>
              <p>{camp.map((x, i) => x + " " + w.damage[i]).join(" / ")}</p>
              {w.top.slice(0, 8).map(([id, n], i) => (
                <div key={id} className="row">
                  {i + 1} · {person(id)?.name}
                  <b>{n}</b>
                </div>
              ))}
              {member && (
                <button
                  className="row"
                  disabled={
                    !!w.remaining ||
                    f.raids === week ||
                    !w.top.some(([k]) => k === me)
                  }
                  onClick={() => change(["reward", 1])}
                >
                  {f.raids === week
                    ? "수령 완료"
                    : "토벌 성공 보상 · 모집권 3장"}
                </button>
              )}
            </>
          ) : (
            <>
              <h3>
                <Art tile={36} /> 같은 조건에서 겨루기
              </h3>
              <p>
                오늘의 공용 장수로 진형을 짜세요. 높은 난도, 성문 체력, 빠른
                승리가 유리합니다. 장비와 계정 강화는 적용되지 않아요.
              </p>
            </>
          )}
          {tab !== 2 && (
            <label>
              전투 난도　{wave} / 30
              <input
                type="range"
                min="1"
                max="30"
                value={wave}
                onChange={(e) => level(+e.target.value)}
              />
            </label>
          )}
          <h3>출전 위치 → 교체할 장수</h3>
          <div className="ranks">
            {line.map((v, i) => (
              <button
                key={i}
                className={slot === i ? "marked" : ""}
                onClick={() => select(i)}
              >
                {v ? <Portrait id={v - 1} /> : i + 1}
              </button>
            ))}
          </div>
          <div className="pool">
            {roster(day).map((v) => (
              <button
                key={v}
                onClick={() => {
                  const n = [...line],
                    j = n.indexOf(v);
                  if (j >= 0) n[j] = n[slot];
                  n[slot] = v;
                  deploy(n);
                }}
              >
                <Portrait id={v - 1} />
                {names[v - 1]}
              </button>
            ))}
            <button
              onClick={() => deploy(line.map((v, i) => (i === slot ? 0 : v)))}
            >
              빼기
            </button>
          </div>
          <button
            disabled={!line.some(Boolean)}
            className="primary"
            onClick={begin}
          >
            {player ? "공식전" : "연습전"} ·{" "}
            {["", "" + cities[city] + " 출정", "토벌", "도전"][tab]}
          </button>
        </>
      )}
    </>
  );
}
