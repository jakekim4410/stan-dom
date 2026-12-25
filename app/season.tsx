import { ClanPicker, RaidCard, Countdown } from "./commandDesk";
import { fieldTraining } from "./contest";
import { company } from "./company";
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
import { today, weekOf, cities, crowns } from "./heroes";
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
  openTab,
  now,
  member,
  auth,
  play,
  f,
  change,
}: {
  initial: number;
  openTab: (i: number) => void;
  now: number;
  member: boolean;
  auth: () => void;
  play: (d: Duel) => void;
  f: Fort;
  change: (c: Command) => void;
}) {
  const tab = initial,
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
    [line, deploy] = useState(
      initial === 3 ? [25, 4, 3, 26, 23, 28] : f.towers.slice(),
    ),
    [slot, select] = useState(0);
  function show(i: number) {
    openTab(i);
    select(0);
    deploy(i === 3 ? [25, 4, 3, 26, 23, 28] : f.towers.slice());
  }
  const currentDay = today(now);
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
      tab === 1 || tab === 4 || tab === 2
        ? setInterval(() => {
            if (!document.hidden) void load();
          }, 15000)
        : undefined;
    return () => {
      clearInterval(poll);
      current = false;
    };
  }, [member, p, refresh, tab, currentDay]);
  const person = (id: string) => board.players.find((a) => a.id === id);
  const player = person(me),
    week = weekOf(day),
    w = war(board, p === 4 ? day - 7 : day);
  const [podium, boardMode] = useState(0);
  const leaders = ranking(board.records, cat);
  const mine = leaders.findIndex((r) => r.id === me);
  const points = w.points[city].map((v, i) =>
      Math.round(v / Math.sqrt(w.army[i] || 1)),
    ),
    diff = player ? Math.max(...points) - points[player.nation] : 0;
  const mode = tab === 4 ? 11 : tab === 1 ? city + 2 : tab === 2 ? 1 : 0;
  const begin = () => {
    if (
      member &&
      (!me || !player) &&
      !window.confirm(
        "주간 공식전 등록 전입니다. 순위와 보상이 없는 연습전을 시작할까요?",
      )
    )
      return;
    play({
      run: {
        day,
        mode,
        wave: mode === 1 || mode === 11 ? 3 : wave,
        line,
        bolts: "",
        ...(mode ? { rules: 5, training: fieldTraining(f, line, mode) } : {}),
      },
      replay: false,
      send: !!player,
    });
  };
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
        {["명예의 전당", "국가전", "월드보스", "일일 전략전", "군단"].map(
          (t, i) => (
            <button
              className={tab === i ? "marked" : ""}
              key={t}
              onClick={() => {
                show(i);
                periodSet(1);
              }}
            >
              <Art tile={[32, 33, 34, 36, 33][i]} />
              {t}
            </button>
          ),
        )}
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
                onClick={() => {
                  periodSet(i);
                  boardMode(0);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="rankShortcuts">
            {["천하제일", "무신", "정복왕", "최강 군단", "전략전"].map(
              (label, i) => (
                <button
                  key={label}
                  className={
                    (
                      i === 0
                        ? podium === 1
                        : i === 3
                          ? podium === 2
                          : !podium && cat === [0, 9, 12, 0, 8][i]
                    )
                      ? "marked"
                      : ""
                  }
                  onClick={() => {
                    boardMode(i === 0 ? 1 : i === 3 ? 2 : 0);
                    category([0, 9, 12, 0, 8][i]);
                    if (i === 0 || i === 3) periodSet(1);
                  }}
                >
                  <Art tile={[32, 34, 45, 33, 36][i]} />
                  {label}
                </button>
              ),
            )}
          </div>
          {podium === 1 ? (
            <>
              <h3>공식전 등록 군주 · 등록 및 출전 시 갱신</h3>
              {board.players
                .slice()
                .sort((a, b) => (b.conquered || 0) - (a.conquered || 0))
                .map((a, i) => (
                  <div key={a.id} className="row">
                    {i + 1}위 · {a.name}
                    {a.id === me ? " (나)" : ""}
                    <b>{a.conquered || 0}전 돌파</b>
                  </div>
                ))}
              {!board.players.length && <p>등록된 군주가 없습니다.</p>}
            </>
          ) : podium === 2 ? (
            <>
              <h3>국가전 전공 합산 · 주간 군단 순위</h3>
              {w.clans.map(([name, n], i) => (
                <div className="row" key={name}>
                  {i + 1}위 · {camp[+name[0]]} {name.slice(2)}
                  <b>{n.toLocaleString()}점</b>
                </div>
              ))}
              {!w.clans.length && <p>군단의 국가전 기록이 없습니다.</p>}
            </>
          ) : (
            <>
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
                공식전의 검증된 기록을 집계합니다. 이름을 누르면 전투를
                재생합니다. 도전은 해당 군주의 부대와 같은 조건에서 기록을
                겨룹니다. 도전 결과는 순위에 반영되지 않습니다.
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
                    {i < 3 && <Portrait id={(r.line.find(Boolean) || 1) - 1} />}{" "}
                    {i + 1} · {person(r.id)?.name}{" "}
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
            </>
          )}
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
                      clan: "",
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
                <h3>공식전 등록 · 군주명과 국가만 선택</h3>
                <p>
                  공식전은 주 1회 등록 · 군단 가입은 선택입니다. 군주명과 진영,
                  군단, 전적은 공개됩니다.
                </p>
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={10}
                  placeholder="공개할 군주명 · 문자와 숫자 2~10자"
                />
                <strong>이번 주 소속 국가 선택</strong>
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
                <button className="primary">
                  공식전 등록 · 군단 없이 시작 가능
                </button>
              </form>
            )
          )}
          {tab === 4 && player?.request && (
            <button
              className="row"
              onClick={async () => {
                try {
                  set((await postLeague({ action: "withdraw" })).board);
                } catch {
                  say("새로고침 후 다시 확인하세요.");
                }
              }}
            >
              {player.request} 승인 대기 · 신청 취소
            </button>
          )}
          {tab === 4 && (
            <>
              <div className="commandBanner">
                <Countdown weekly now={now} />
                <h2>{player?.clan || "군단 찾기"}</h2>
                <p>
                  출석으로 보급 연구 · 토벌 피해 30,000 달성 시 출석 군량 +100
                </p>
              </div>
              {player?.clan ? (
                <>
                  <button
                    className="primary"
                    disabled={!line.some(Boolean)}
                    onClick={begin}
                  >
                    군단 토벌 · 20초 출진
                  </button>
                  <p>
                    주간 공동 피해{" "}
                    {company(board, player).damage.toLocaleString()} / 30,000 ·
                    각자 매일 최고 기록 반영
                  </p>
                </>
              ) : (
                <>
                  {!player && (
                    <p>
                      로그인 후 군주명과 국가를 등록하면 가입할 수 있습니다.
                      국가를 바꾸면 해당 국가의 목록을 볼 수 있습니다.
                    </p>
                  )}
                  <ClanPicker
                    board={board}
                    nation={player?.nation ?? nation}
                    select={async (clan, create) => {
                      if (!player) {
                        say("먼저 위에서 군주명과 국가를 등록하세요.");
                        return;
                      }
                      try {
                        const d = await postLeague({
                          action: "clan",
                          clan,
                          create,
                        });
                        set(d.board);
                        say(
                          clan +
                            (d.board.players.find((x) => x.id === me)?.request
                              ? " · 가입 신청 완료"
                              : " · 합류 완료"),
                        );
                      } catch {
                        say(
                          "중복 이름 또는 정원 마감 · 새로고침 후 다시 선택하세요.",
                        );
                      }
                    }}
                  />
                </>
              )}
            </>
          )}
          {member && player && tab === 4 && !!player.clan && (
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
          {tab === 4 ? null : tab === 1 ? (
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
                      (r) =>
                        r.day === day &&
                        r.mode >= 2 &&
                        r.mode <= 10 &&
                        r.id === me,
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
              <div className="cityGauge">
                <Countdown weekly now={now} />
                <h3>
                  {cities[city]} · {camp[w.owners[city]] || "중립"}{" "}
                  {player && w.owners[city] === player.nation ? "방어" : "공략"}
                </h3>
                <div className="shares">
                  {points.map((n, i) => (
                    <i key={i} style={{ background: hue[i], flex: n }} />
                  ))}
                </div>
                <p>
                  {points
                    .map(
                      (n, i) =>
                        camp[i] +
                        " " +
                        Math.round(
                          (n * 100) / (points.reduce((a, b) => a + b, 0) || 1),
                        ) +
                        "%",
                    )
                    .join("　")}
                </p>
                <button
                  className="primary"
                  onClick={begin}
                  disabled={!line.some(Boolean)}
                >
                  {player ? "공식" : "연습"} · {cities[city]} 출전
                </button>
              </div>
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
              <details>
                <summary>점령 기준과 성주 선정</summary>
                <p>
                  점령국에서 해당 도시의 주간 기여도가 가장 높은 군주가
                  성주입니다. 도시별 개인 일일 최고점만 합산합니다. 각 나라
                  총점을 참여자 수의 제곱근으로 나눠 점령을 결정해요. 동점이면
                  중립입니다.
                </p>
              </details>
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
              <RaidCard
                board={board}
                day={day}
                me={player}
                now={now}
                f={f}
                change={change}
              />
              <button
                className="primary"
                disabled={!line.some(Boolean)}
                onClick={begin}
              >
                {player ? "공식" : "연습"} 토벌 · 내 부대 출진
              </button>
              <details>
                <summary>진영별 피해 · 상위 8명</summary>
                <p>{camp.map((x, i) => x + " " + w.damage[i]).join(" / ")}</p>
                {w.top.slice(0, 8).map(([id, n], i) => (
                  <div key={id} className="row">
                    {i + 1} · {person(id)?.name}
                    <b>{n}</b>
                  </div>
                ))}
              </details>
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
          {tab !== 2 && tab !== 4 && (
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
          {(tab !== 4 || player?.clan) && (
            <>
              <h3>
                {tab === 3 ? "공용 장수" : "내 부대"} · 위치 선택 후 장수 교체
              </h3>
              {tab !== 3 && (
                <p>
                  {tab === 1
                    ? "국가전 보정 · 최대 Lv.6 / 장비 2 / 각성 2"
                    : "토벌 · 내 장수 레벨과 장비, 각성 적용"}{" "}
                  · 전군 훈련 제외
                </p>
              )}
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
              {tab === 4 && player && (
                <>
                  <h3>동료 지원 · 미보유 장수 한 명 대여</h3>
                  {company(board, player)
                    .members.filter(
                      (x) =>
                        x.id !== me &&
                        x.support !== undefined &&
                        !f.owned[x.support],
                    )
                    .map((x) => (
                      <button
                        key={x.id}
                        className="row"
                        onClick={() =>
                          deploy(
                            line.map((v, i) =>
                              i === slot
                                ? x.support! + 1
                                : v && !f.owned[v - 1]
                                  ? 0
                                  : v,
                            ),
                          )
                        }
                      >
                        <Portrait id={x.support!} />
                        {x.name} · {names[x.support!]} Lv.1 배치
                      </button>
                    ))}
                  <p>
                    동료가 미보유 장수를 등록하면 여기에서 선택할 수 있습니다.
                  </p>
                </>
              )}
              <div className="pool">
                {(tab === 3
                  ? roster(day)
                  : f.owned.flatMap((n, i) => (n ? [i + 1] : []))
                ).map((v) => (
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
                  onClick={() =>
                    deploy(line.map((v, i) => (i === slot ? 0 : v)))
                  }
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
                {
                  [
                    "",
                    "" + cities[city] + " 출정",
                    "토벌",
                    "도전",
                    "군단 토벌",
                  ][tab]
                }
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}
