import { Art } from "./strategy";
import { useState } from "react";
import { type Board, type Entry } from "./contest";
import { company } from "./company";
import { names, type Fort } from "./siege";
import type { Command } from "./engine";
export function CompanyPanel({
  board,
  me,
  day,
  f,
  change,
  submit,
}: {
  board: Board;
  me: Entry;
  day: number;
  f: Fort;
  change: (cmd: Command) => void;
  submit: (data: object) => Promise<boolean>;
}) {
  const { members, points, level, damage, hp } = company(board, me);
  const [scope, target] = useState(me.clan ? "clan" : "nation");
  const ranking = board.players
    .filter((p) => p.nation === me.nation)
    .map((p) => ({
      p,
      score: board.records.reduce(
        (a, r) => a + (r.id === p.id && r.mode > 1 ? r.score : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  return (
    <details className="company">
      <summary>군단 · {me.clan || "미가입"}　/　국가 게시판</summary>
      {me.clan ? (
        <>
          <p>{members.map((p) => p.name).join(" · ")}</p>
          <p>
            공동 보급 연구 Lv.{level} · 출석 {points}회<br />
            군단 토벌 · 월드 보스 피해 {damage.toLocaleString()} /{" "}
            {hp.toLocaleString()}
          </p>
          <progress value={damage} max={hp} />
          <button
            className="row"
            disabled={me.stamps?.includes(day)}
            onClick={() => submit({ action: "muster" })}
          >
            오늘의 군단 출석 · 3회마다 연구 +1
          </button>
          <button
            className="row"
            disabled={
              !me.stamps?.includes(day) || f.seasonGifts.includes("guild" + day)
            }
            onClick={() => change(["guild", day])}
          >
            출석 보급 · 군량 {50 + level * 10 + (damage >= hp ? 100 : 0)}
          </button>
          <h3>
            <Art tile={7} /> 지원 장수 · 편성 공유
          </h3>
          <select
            value={me.support ?? -1}
            aria-label="지원 장수"
            onChange={(e) => submit({ action: "lend", hero: +e.target.value })}
          >
            <option value={-1} disabled>
              내 장수 등록
            </option>
            {names.map((name, i) =>
              f.owned[i] ? (
                <option key={name} value={i}>
                  {name}
                </option>
              ) : null,
            )}
          </select>
          {members
            .filter((p) => p.id !== me.id && p.support !== undefined)
            .map((p) => (
              <button
                className="row"
                key={p.id}
                disabled={f.seasonGifts.includes("aid" + day)}
                onClick={() => change(["aid", day, p.id])}
              >
                {p.name} · {names[p.support!]} 지원 받기
              </button>
            ))}
          <p>
            동료가 등록한 장수의 지원을 받아 하루 한 번 모집권 1장을 받습니다.
          </p>
        </>
      ) : (
        <p>주간 등록 때 같은 진영에서 동일한 군단명을 입력하면 합류합니다.</p>
      )}
      <h3>
        <Art tile={46} /> 국가 공헌도
      </h3>
      {ranking.slice(0, 5).map(({ p, score }, i) => (
        <p key={p.id}>
          {score ? ["황제", "승상", "대장군", "장군", "장군"][i] : "의병"}　
          {p.name} · {score}
        </p>
      ))}
      <div className="tabs">
        {["nation", "clan"].map((k) => (
          <button
            key={k}
            className={scope === k ? "marked" : ""}
            disabled={!me.clan && k === "clan"}
            onClick={() => target(k)}
          >
            {k === "nation" ? "국가" : "군단"} 대화
          </button>
        ))}
      </div>
      {(board.messages || [])
        .filter((m) => m.scope === scope)
        .slice(-15)
        .map((m) => (
          <p key={m.at + m.sender}>
            <b>{board.players.find((p) => p.id === m.sender)?.name}</b>　
            {m.text}
          </p>
        ))}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (
            await submit({
              action: "chat",
              scope,
              text: new FormData(form).get("post"),
            })
          )
            form.reset();
        }}
      >
        <input
          name="post"
          required
          maxLength={90}
          placeholder="공개 대화 · 개인정보 입력 금지"
        />
        <button className="row">보내기 · 5초 간격</button>
      </form>
    </details>
  );
}
