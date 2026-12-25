import { raidWeakness } from "./march";
import { styles } from "./moves";
import { useState } from "react";
import { Art } from "./strategy";
import { orders } from "./logistics";
import type { Fort } from "./siege";
import { names, nations } from "./siege";
import { bossOf, today, weekOf, raidHP } from "./heroes";
import type { Command } from "./engine";
import { company } from "./company";
import { war, type Board, type Entry } from "./contest";
import { Portrait } from "./portrait";
export function Countdown({
  now,
  weekly = false,
}: {
  now: number;
  weekly?: boolean;
}) {
  const day = today(now),
    minutes = Math.ceil(
      ((weekly ? weekOf(day) + 7 : day + 1) * 86400000 - 32400000 - now) /
        60000,
    );
  return (
    <small>
      {weekly ? "월요일" : "매일"} 0시 갱신 · {Math.floor(minutes / 60)}시간{" "}
      {minutes % 60}분 남음
    </small>
  );
}
type Desk = {
  f: Fort;
  now: number;
  show: (i: number) => void;
  change: (c: Command) => void;
};
export function DailyOrders({ f, now, show, change }: Desk) {
  const day = today(now),
    o = orders(f, day);
  const jobs: [number, string, number, number, number, string][] = [
    [39, "오늘 출석", +(f.loginDay >= day), 1, 20, "모집권 1장"],
    [32, "승리 또는 소탕", o.wins, 3, -1, "군량 500"],
    [3, "장수 모집", +!!(o.mask & 1), 1, 11, "15점"],
    [4, "훈련 또는 강화", +!!(o.mask & 2), 1, 8, "15점"],
    [13, "일반전 궁극기", o.casts, 5, -1, "15점"],
  ];
  return (
    <div className="dailyOrders">
      <div className="commandBanner">
        <Countdown now={now} />
        <h2>오늘의 군령　{o.score} / 100</h2>
        <progress max={100} value={o.score} />
        <p>출석 25점 · 승리나 소탕 1회당 25점</p>
      </div>
      <div className="lootSteps">
        {o.boxes.map((b, i) => (
          <button
            key={b.need}
            disabled={!b.ready}
            onClick={() => change(["orderBox", i])}
          >
            <Art tile={[6, 3, 37][i]} />
            <strong>
              {b.paid ? "수령 완료" : b.ready ? "받기" : b.need + "점"}
            </strong>
            <small>{i ? "모집권 " + i + "장" : "군량 100"}</small>
          </button>
        ))}
      </div>
      {jobs.map(([tile, title, num, max, link, gift], i) => (
        <button
          className="row"
          key={title}
          disabled={num >= max && (i !== 1 || f.dailyPaid)}
          onClick={() =>
            i === 0
              ? change(["daily", day])
              : i === 1 && num >= max
                ? change(["mission", 0])
                : show(link)
          }
        >
          <Art tile={tile} />
          <span>
            {title}　{num}/{max}
            <small>{gift}</small>
          </span>
          <b>
            {(i === 0 && !num) || (i === 1 && num >= max && !f.dailyPaid)
              ? "받기"
              : num >= max
                ? "완료"
                : link === -1
                  ? "진영 ›"
                  : "이동 ›"}
          </b>
        </button>
      ))}
      <button className="row" onClick={() => show(10)}>
        <Art tile={6} />
        자동 소탕 · 군량 수령 ›
      </button>
      <h3>선택 임무 · 공식전 보상</h3>
      {(
        [
          [2, 34, "월드보스", "최고 피해 보상"],
          [21, 33, "군단 출석", "공동 보급"],
          [1, 45, "국가전", "군량 300"],
        ] as const
      ).map(([i, t, a, b]) => (
        <button className="row" key={t} onClick={() => show(i)}>
          <Art tile={t} />
          {a}
          <b>{b} ›</b>
        </button>
      ))}
    </div>
  );
}
export function ClanPicker({
  board,
  nation,
  select,
}: {
  board: Board;
  nation: number;
  select: (name: string, create: boolean) => void;
}) {
  const [query, search] = useState(""),
    [mode, switchTo] = useState(0);
  const groups = [
    ...new Set(
      board.players
        .filter((p) => p.nation === nation && p.clan)
        .map((p) => p.clan),
    ),
  ]
    .map((name) => ({
      name,
      ...company(
        board,
        board.players.find((p) => p.nation === nation && p.clan === name)!,
      ),
    }))
    .sort((a, b) => b.points - a.points || b.damage - a.damage);
  return (
    <div className="clanDirectory">
      <div className="tabs">
        {["추천 군단", "검색", "창설"].map((s, i) => (
          <button
            type="button"
            key={s}
            className={i === mode ? "marked" : ""}
            onClick={() => {
              switchTo(i);
              search("");
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <p>
        {nations[nation]}나라 · 주간 소속 1곳 · 최대 30명
        <br />
        출석마다 공동 연구 진척 · 동료 지원으로 하루 모집권 1장
      </p>
      {mode > 0 && (
        <input
          aria-label="군단 이름"
          maxLength={8}
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder={
            mode === 1 ? "군단 이름 검색" : "새 군단 이름 · 문자와 숫자 1~8자"
          }
        />
      )}
      {mode === 2 ? (
        <button
          type="button"
          className="primary"
          disabled={
            !/^[가-힣a-zA-Z0-9一-龥ぁ-ヿ]{1,8}$/.test(query) ||
            groups.some((g) => g.name.toLowerCase() === query.toLowerCase())
          }
          onClick={() => select(query, true)}
        >
          군단 창설 · 무료
        </button>
      ) : (
        <>
          {groups
            .filter((g) => g.name.toLowerCase().includes(query.toLowerCase()))
            .map((g) => (
              <button
                type="button"
                className="row"
                key={g.name}
                disabled={g.members.length >= 30}
                onClick={() => select(g.name, false)}
              >
                <Art tile={33} />
                <span>
                  {g.name} · Lv.{g.level}
                  <small>
                    {g.members.length}/30명 · 주간 출석 {g.points}회
                  </small>
                </span>
                <b>
                  {g.members.length >= 30
                    ? "정원 마감"
                    : g.members.some((p) => p.approval)
                      ? "가입 신청"
                      : "즉시 가입"}
                </b>
              </button>
            ))}
          {!groups.some((g) =>
            g.name.toLowerCase().includes(query.toLowerCase()),
          ) && (
            <button className="row" type="button" onClick={() => switchTo(2)}>
              가입할 군단이 없어요 · 첫 군단 창설 ›
            </button>
          )}
        </>
      )}
    </div>
  );
}
export function RaidCard({
  board,
  day,
  me,
  change,
  f,
  now,
}: {
  board: Board;
  day: number;
  me?: Entry;
  now: number;
  change: Desk["change"];
  f: Fort;
}) {
  const w = war(board, day),
    mine = board.records.filter((r) => r.id === me?.id && r.mode === 1),
    best = Math.max(0, ...mine.map((r) => r.score)),
    todayBest = mine.find((r) => r.day === day)?.score || 0,
    rank = w.top.findIndex(([id]) => id === me?.id),
    boss = bossOf(day),
    steps = [1000, 3000, 5000, 10000],
    next = steps.find((n) => n > best);
  const ix = names.indexOf(boss);
  const good = names
    .map((n, i) => ({ n, i }))
    .filter(({ i }) => raidWeakness(boss, styles[i].role))
    .sort((a, b) => Number(!!f.owned[b.i]) - Number(!!f.owned[a.i]))
    .slice(0, 3);
  return (
    <>
      <div className="raidScene">
        {ix >= 0 ? <Portrait id={ix} /> : <Art tile={34} />}
        <div>
          <Countdown weekly now={now} />
          <h2>{boss} 토벌 · 20초</h2>
          <progress value={w.remaining} max={raidHP} />
          <strong>
            {w.remaining.toLocaleString()} / {raidHP.toLocaleString()}
          </strong>
        </div>
      </div>
      <p className="raidHint">
        {boss === "여포"
          ? "강력한 일격 · 무력"
          : boss === "동탁"
            ? "공격 후 보호막 · 원거리"
            : boss === "장각"
              ? "둔화 공격 · 근접 선봉"
              : "후반 공격 강화 · 돌격"}{" "}
        계열의 공격 피해 +25%
        <br />
        추천　
        {good.map(({ n, i }) => (f.owned[i] ? n + "(보유)" : n)).join(" · ")}
      </p>
      <div className="myDamage">
        <span>
          오늘 최고<b>{todayBest.toLocaleString()}</b>
        </span>
        <span>
          주간 누적<b>{rank < 0 ? "—" : w.top[rank][1].toLocaleString()}</b>
        </span>
        <span>
          내 순위<b>{rank < 0 ? "미참여" : rank + 1 + "위"}</b>
        </span>
      </div>
      <p>
        매일 최고 피해만 합산 · 한 번에 준 피해 {best.toLocaleString()}{" "}
        {next
          ? " · 다음 보상까지 " + (next - best).toLocaleString()
          : " · 전 구간 달성"}
      </p>
      <div className="lootSteps">
        {steps.map((n) => {
          const got = f.seasonGifts.includes(
            "raidStep-" + weekOf(day) + "-" + n,
          );
          return (
            <button
              key={n}
              disabled={got || best < n || !me}
              onClick={() => change(["raidStep", n])}
            >
              <Art tile={3} />
              {n.toLocaleString()}
              <small>
                {got ? "수령 완료" : best >= n ? "1장 받기" : "모집권 1장"}
              </small>
            </button>
          );
        })}
      </div>
      <p>
        {!me
          ? "연습전은 순위와 보상에 반영되지 않아요."
          : w.remaining
            ? "전체 체력을 소진하면 참여자에게 모집권 3장"
            : "토벌 성공 · 공식전 참여 기록이 필요합니다."}
      </p>
    </>
  );
}
