import { Art } from "./strategy";
import { useEffect, useState } from "react";
import { client } from "./cloud";
import type { Notice } from "./operations/store";
import { names, type Fort } from "./siege";
import type { Command } from "./engine";
export function Inbox({
  f,
  change,
  member,
}: {
  f: Fort;
  change: (a: Command) => void;
  member: boolean;
}) {
  const [mail, set] = useState<Notice[]>([]),
    [status, msg] = useState("우편 확인 중…");
  useEffect(() => {
    fetch("/operations")
      .then((r) => r.json())
      .then((d) => {
        if (!d.mail) throw Error();
        set(d.mail);
        msg(d.mail.length ? "" : "새 공지가 없습니다.");
      })
      .catch(() => msg("우편함 연결 실패"));
  }, []);
  return (
    <details className="dispatch">
      <summary>
        <Art tile={38} /> 공지 · 이벤트 우편함 {mail.length}
      </summary>
      {status && <p>{status}</p>}
      {mail.map((n) => (
        <form
          key={n.id}
          onSubmit={(e) => {
            e.preventDefault();
            change([
              "mail",
              0,
              n.id +
                ":" +
                String(new FormData(e.currentTarget).get("code") || "")
                  .trim()
                  .toUpperCase(),
            ]);
          }}
        >
          <h3>{n.title}</h3>
          <small>{new Date(n.to).toLocaleString()}까지</small>
          <p>{n.body}</p>
          {!!n.code && (
            <input
              name="code"
              required
              maxLength={20}
              placeholder="쿠폰 코드"
            />
          )}
          {n.coins > 0 && (
            <button
              disabled={!member || f.seasonGifts.includes(n.id)}
              className="row"
            >
              {member
                ? f.seasonGifts.includes(n.id)
                  ? "수령 완료"
                  : "군량 " + n.coins + " 받기"
                : "로그인 후 수령"}
            </button>
          )}
        </form>
      ))}
    </details>
  );
}
type Dashboard = {
  oath: number;
  lostTo: number[];
  buyers: number;
  introClear: number;
  orders: number;
  ults: number;
  returned: number;
  spent: number;
  started: number;
  opening: Record<string, number>;
  pull: Record<string, number>;
  plays: number[];
  wins: number[];
  used: number[];
  victories: number[];
  army: number;
  registered: number;
  records: number;
  sampled: number;
  stages: Record<string, number>;
  draws: number;
  recent: number;
  heroes: number[];
  owned: Record<string, number>;
};
export function Operations() {
  const [stats, update] = useState<Dashboard>(),
    [notice, say] = useState(""),
    [list, show] = useState<Notice[]>([]);
  async function run(body: object) {
    say("처리 중…");
    try {
      const auth = (await client().auth.getSession()).data.session;
      if (!auth) throw Error("로그인이 필요합니다.");
      const r = await fetch("/operations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + auth.access_token,
        },
        body: JSON.stringify(body),
      });
      if (!r.ok)
        throw Error(
          r.status === 403
            ? "운영 권한이 없습니다."
            : "요청 실패 · 기간과 입력값을 확인하세요.",
        );
      const d = await r.json();
      if (d.stats) {
        update(d.stats);
        show(d.mail);
      }
      say(d.id ? "발행 완료" : "");
    } catch (e) {
      say((e as Error).message);
    }
  }
  return (
    <details>
      <summary>운영 관리</summary>
      <button className="row" onClick={() => run({ action: "report" })}>
        운영 지표 조회
      </button>
      <p>{notice}</p>
      {stats && (
        <>
          <p>
            회원 저장 폴더 {stats.army}개 (최대 1,000) · 주간 등록{" "}
            {stats.registered}명 · 전적 {stats.records}건
          </p>
          <p>
            표본 {stats.sampled}계정 중 24시간 이내 저장 {stats.recent}명 · 누적
            모집 {stats.draws}회
          </p>
          <p>
            10전 돌파 {stats.introClear}명 · 유료 상품 보유 {stats.buyers}명 ·
            합동기 {stats.oath}회
          </p>
          <p>
            패배 시 최대 피해원 · 근접 {stats.lostTo[0]} / 궁병{" "}
            {stats.lostTo[1]} / 적장 {stats.lostTo[2]}
          </p>
          <p>진행 전투별 인원 {JSON.stringify(stats.stages)}</p>
          <p>
            편성{" "}
            {stats.heroes
              .map((n, i) => (n ? names[i] + " " + n : ""))
              .filter(Boolean)
              .join(" · ")}
          </p>
          <details>
            <summary>출정 분석 · 회원 저장 표본 최대 24명</summary>
            <p>
              첫 출정 {stats.started}명 · 다음 UTC 날짜 재전투 {stats.returned}
              명 · 군령 {stats.orders}회 · 궁극기 {stats.ults}회 · 누적 군량
              사용 {stats.spent}
            </p>
            <p>
              첫 장수{" "}
              {Object.entries(stats.opening)
                .map(([id, n]) => names[+id] + " " + n)
                .join(" / ")}
              　첫 모집 시점(돌파 수) {JSON.stringify(stats.pull)}
            </p>
            {stats.plays.map(
              (n, i) =>
                n > 0 && (
                  <p key={i}>
                    {i + 1}전 · {stats.wins[i]}/{n}승 (
                    {Math.round((100 * stats.wins[i]) / n)}%)
                  </p>
                ),
            )}
            {stats.used.map(
              (n, i) =>
                n > 0 && (
                  <p key={i}>
                    {names[i]} 출전 {n}회　승률{" "}
                    {Math.round((100 * stats.victories[i]) / n)}%
                  </p>
                ),
            )}
          </details>
          <p>상품 지급 {JSON.stringify(stats.owned)}</p>
          {list.map((n) => (
            <p key={n.id}>
              {n.title} · {n.code || "전체"} · {n.coins}군량
            </p>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              if (confirm("전 이용자에게 이 공지를 발행할까요?"))
                void run({
                  action: "publish",
                  title: fields.get("title"),
                  body: fields.get("body"),
                  from: Date.parse(String(fields.get("from"))),
                  to: Date.parse(String(fields.get("to"))),
                  code: String(fields.get("code")).toUpperCase(),
                  coins: Number(fields.get("coins")),
                });
            }}
          >
            <input
              required
              name="title"
              maxLength={36}
              placeholder="이벤트 제목"
            />
            <textarea name="body" maxLength={320} placeholder="공지 본문" />
            <label>
              시작
              <input required type="datetime-local" name="from" />
            </label>
            <label>
              종료
              <input required type="datetime-local" name="to" />
            </label>
            <input name="code" placeholder="선택 · 영문 숫자 쿠폰 5~20자" />
            <label>
              군량
              <input
                name="coins"
                type="number"
                min={0}
                max={5000}
                defaultValue={0}
              />
            </label>
            <button className="row">발행</button>
          </form>
        </>
      )}
    </details>
  );
}
