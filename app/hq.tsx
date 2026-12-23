import { useEffect, useRef, useState } from "react";
import { previewMove } from "./paint";
import { unit, chapter, chapters, years } from "./march";
import { styles } from "./moves";
import { grade, links, side, tier, crowns, starOf, pools } from "./heroes";
import { names, han, camp, bonds, stats, type Fort } from "./siege";
import { Portrait } from "./portrait";
import type { Command } from "./engine";
function Exhibition({ id }: { id: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!,
      u = unit(id, 0, 0, 0, 100),
      low = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 62;
    const timer = setInterval(() => {
      if (previewMove(ctx, u, t, low)) {
        t++;
        if (low) clearInterval(timer);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [id]);
  return (
    <canvas
      ref={ref}
      width={230}
      height={160}
      className="exhibition"
      aria-label={names[id] + " 무예 시연"}
    />
  );
}
export function Roll({
  ids,
  f,
  exit,
}: {
  ids: number[];
  f: Fort;
  exit: () => void;
}) {
  const idx = 0,
    id = ids[idx] ?? ids[0],
    r = tier(id);
  const count = f.owned[id] - ids.slice(idx + 1).filter((v) => v === id).length;
  const colors = ["#d4f5ff", "#70baff", "#c685ff", "#ffd05a", "#ff6745"];
  return (
    <div
      className="ceremony"
      role="dialog"
      aria-label="등용 결과"
      style={{ "--aura": colors[r] } as React.CSSProperties}
    >
      {ids.length === 1 ? (
        <button className="ritual" key={idx} onClick={exit}>
          <div className="rays" />
          <div className="sigil">龍</div>
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{
                transform: "rotate(" + i * 11.25 + "deg)",
                animationDelay: (i % 7) * 0.035 + "s",
              }}
            />
          ))}
          <div className="seal">招</div>
          <div className="writ">
            <span>
              ✦ {grade[r]} · {camp[side(id)]} ✦
            </span>
            <Portrait id={id} />
            <h1>{names[id]}</h1>
            <strong>
              {han[id]}　·　{styles[id].name}
            </strong>
            <p>
              {count === 1
                ? "새 장수 합류"
                : "자동 합성 ×" +
                  count +
                  " · 기본 공격력 +" +
                  45 * (count - 1) +
                  "%"}
            </p>
          </div>
          <div className="tap">
            {idx + 1} / {ids.length}　눌러서{" "}
            {ids.length === 1 ? "돌아가기" : "계속"}
          </div>
        </button>
      ) : (
        <div className="summary">
          <div
            className="rays"
            style={
              {
                "--aura": colors[Math.max(...ids.map(tier))],
              } as React.CSSProperties
            }
          />
          <h2>✦　{ids.length}회 모집 결과　✦</h2>
          <div className="rolls">
            {ids.map((v, i) => {
              const level = tier(v),
                copies =
                  f.owned[v] - ids.slice(i + 1).filter((x) => x === v).length;
              return (
                <div
                  className={"summoned " + (level >= 3 ? "legend" : "")}
                  key={i}
                  style={
                    {
                      "--shine": colors[level],
                      animationDelay: i * 0.045 + 0.1 + "s",
                    } as React.CSSProperties
                  }
                >
                  <small>{grade[level]}</small>
                  <Portrait id={v} />
                  <b>{names[v]}</b>
                  <span>{copies <= 1 ? "신규" : "합성 ×" + copies}</span>
                </div>
              );
            })}
          </div>
          <button className="primary" onClick={exit}>
            진영으로
          </button>
        </div>
      )}
      {ids.length === 1 && (
        <button className="skip" onClick={exit}>
          연출 건너뛰기 »
        </button>
      )}
    </div>
  );
}
export function HQ({
  tab,
  f,
  slot,
  change,
  close,
  reveal,
  day,
  member,
  account,
}: {
  tab: number;
  f: Fort;
  slot: number;
  change: (c: Command) => void;
  close: () => void;
  reveal: (ids: number[]) => void;
  day: number;
  member: boolean;
  account: () => void;
}) {
  const [volume, page] = useState(Math.min(15, Math.floor((f.stage - 1) / 10))),
    [detail, inspect] = useState(Math.max(0, f.towers[slot] - 1)),
    [confirm, ask] = useState(false);
  const g = bonds(f),
    a = stats(detail + 1, f),
    owned = f.owned[detail],
    seen = f.seen[detail];
  if (tab === 4)
    return (
      <>
        <div className="tabs">
          <button disabled={!volume} onClick={() => page(volume - 1)}>
            ◀
          </button>
          <b>
            제{volume + 1}장 · {chapters[volume]} ({years[volume]}년)
          </b>
          <button disabled={volume >= 15} onClick={() => page(volume + 1)}>
            ▶
          </button>
        </div>
        {Array.from({ length: 10 }, (_, i) => volume * 10 + i + 1).map((n) => (
          <button
            key={n}
            className={"row " + (f.stage === n ? "marked" : "")}
            disabled={n > f.cleared + 1 || f.choice}
            onClick={() => {
              change(["stage", n]);
              close();
            }}
          >
            {n} · {chapter(n).name}
            <b>
              {f.stars[n - 1]
                ? "★".repeat(f.stars[n - 1])
                : n > f.cleared + 1
                  ? "잠김"
                  : "출전 준비"}
            </b>
          </button>
        ))}
        {f.cleared >= 160 && (
          <button
            className="primary"
            onClick={() => {
              change(["stage", f.cleared + 1]);
              close();
            }}
          >
            무한 방어전
          </button>
        )}
      </>
    );
  if (tab === 5)
    return (
      <>
        <div className="bio">
          <Exhibition id={detail} />
          <div>
            <small>
              {camp[a.kind]} · {grade[tier(detail)]} · {styles[detail].weapon}
            </small>
            <h2>
              {names[detail]} {han[detail]}
            </h2>
            <p>
              {
                [
                  "회복 · 쌍격",
                  "광역 · 밀치기",
                  "기절 · 충격",
                  "집중 타격",
                  "원거리 · 일제 사격",
                  "원거리 · 기절",
                ][styles[detail].role]
              }
              <br />
              {styles[detail].name} · {seen ? "누적 " + seen + "회" : "미발견"}
            </p>
          </div>
        </div>
        <button
          className="primary"
          disabled={!owned}
          onClick={() => {
            change(["build", slot, String(detail)]);
            close();
          }}
        >
          {owned ? slot + 1 + "번 자리에 편성 · Lv." + a.lv : "모집으로 획득"}
        </button>
        <h3>장수록 · {f.seen.filter(Boolean).length} / 60</h3>
        <div className="pool gallery">
          {names.map((n, i) => (
            <button
              key={n}
              onClick={() => inspect(i)}
              className={i === detail ? "marked" : !f.seen[i] ? "unknown" : ""}
            >
              <Portrait id={i} />
              {n}
            </button>
          ))}
        </div>
        <h3>인연 · 편성하면 발동</h3>
        {links.map(([name, ids, clue, reward], i) => (
          <p key={name}>
            <b>
              {g.linked[i] ? "✦ " : ""}
              {f.found.includes(i) || g.linked[i] ? name : "???"}
            </b>
            　
            {f.found.includes(i) || g.linked[i]
              ? ids.map((j) => names[j]).join(" + ") + " · " + reward
              : clue +
                " · " +
                (ids.length
                  ? ids.filter((j) => f.towers.includes(j + 1)).length +
                    "/" +
                    ids.length
                  : g.common + "/6")}
          </p>
        ))}
        <h3>모집 확률</h3>
        <p>
          일반 45% · 희귀 30% · 영웅 18% · 전설 6% · 신화 1%. 각 등급 내 확률은
          같아요. 9회 연속 전설 미만이면 다음은 전설 99%, 신화 1%입니다. 같은
          장수는 자동 합성으로 기본 공격력이 장당 45% 증가합니다.
        </p>
      </>
    );
  if (tab === 6)
    return (
      <>
        <h2>
          군주 Lv.{1 + Math.floor(f.peak / 3) + f.cycles} · {crowns[f.title]}
        </h2>
        <p>
          최고 {f.peak}전 · 환생 {f.cycles}회 · 천명석 {f.gems}개
        </p>
        {!member && (
          <button className="primary" onClick={account}>
            Google로 이어하기 · 영웅 선택권 받기
          </button>
        )}
        <button
          className="row"
          disabled={f.loginDay >= day}
          onClick={() => change(["daily", day])}
        >
          오늘의 장수 · {names[starOf(day)]}
          <b>{f.loginDay >= day ? "공격 +50%" : "출석 · 모집권 +1"}</b>
        </button>
        {[
          [f.ticket, 2],
          [f.peak >= 30 && !f.choiceTicket, 3],
        ].map(
          ([ok, n]) =>
            !!ok && (
              <div key={+n}>
                <h3>{grade[+n]} 선택권 · 1명 선택</h3>
                <div className="pool">
                  {pools[+n].map((id) => (
                    <button
                      key={id}
                      onClick={() => {
                        change([n === 2 ? "gift" : "legend", id]);
                        reveal([id]);
                      }}
                    >
                      {names[id]}
                    </button>
                  ))}
                </div>
              </div>
            ),
        )}
        <h3>칭호 · 최고 전투 기록으로 해금</h3>
        <div className="pool">
          {crowns.map((t, i) => (
            <button
              key={t}
              className={i === f.title ? "marked" : ""}
              disabled={
                ![
                  true,
                  f.peak >= 3,
                  f.peak >= 30,
                  f.peak >= 100,
                  f.raidMedal,
                  f.warMedal,
                ][i]
              }
              onClick={() => change(["title", i])}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          className="row"
          disabled={f.peak < 10}
          onClick={() => change(["skin"])}
        >
          10전 보상 · 황금 진형 테두리<b>{f.skin ? "해제" : "착용"}</b>
        </button>
        <h3>본성 보급 · 마을에서 재료 수집</h3>
        {[
          "당근 4 + 멸치 2 → 군량 25",
          "철 8 + 은 2 → 모집권 1",
          "유리 부표 + 나침반 → 군량 50",
        ].map((t, i) => (
          <button className="row" key={t} onClick={() => change(["supply", i])}>
            {t}
          </button>
        ))}
        <h3>영구 특성</h3>
        {["전군 공격 +10%", "모집비 2 감소", "궁극기 비례 피해 +2%"].map(
          (t, i) => (
            <button
              className="row"
              key={i}
              disabled={f.gems <= f.tree[i] || f.tree[i] >= 7}
              onClick={() => change(["trait", i])}
            >
              {t} Lv.{f.tree[i]}
              <b>◆ {f.tree[i] + 1}</b>
            </button>
          ),
        )}
        <button
          className="row"
          disabled={f.wave < 11}
          onClick={() => ask(true)}
        >
          10승 이후 환생 · 천명석 {Math.floor((f.wave - 1) / 3)}개
        </button>
        {confirm && (
          <>
            <p>
              도감, 칭호, 영구 특성은 유지됩니다. 보유 장수와 장비, 배치, 군량,
              진행 전투와 전투 보너스는 초기화되고 병법 트리와 별은 유지돼요.
            </p>
            <button
              className="primary"
              onClick={() => {
                change(["reincarnate", f.wave]);
                close();
              }}
            >
              초기화하고 환생
            </button>
            <button className="row" onClick={() => ask(false)}>
              취소
            </button>
          </>
        )}
      </>
    );
  return (
    <>
      <p>
        장수는 배치한 자리를 지킵니다. 각 길을 지킬 근접 장수와 후방 원거리
        장수를 섞어 배치하세요.
      </p>
      <p>
        공격은 자동입니다. 전투 중 아래 장수를 눌러 궁극기를 사용하세요. 장비와
        제갈량은 낙뢰 시전을 끊고, 유비는 아군 체력을 회복합니다.
      </p>
      <p>
        성문 체력이 0이 되거나 60초가 지나면 패배합니다. 쓰러진 아군은 약 6초 뒤
        복귀합니다. 패배할 때마다 해당 전투의 지원군 보너스가 생깁니다.
      </p>
      <p>
        장수 모집은 군량과 무료 모집권만 사용합니다. 계정에 연결하기 전까지는
        기기에 자동 저장돼요.
      </p>
      <p>
        일일 도전에서 명예의 전당에 도전하거나 국가전에서 도시를 점령하세요.
        경쟁 모드는 모든 군주에게 같은 편성 조건을 적용합니다.
      </p>
    </>
  );
}
