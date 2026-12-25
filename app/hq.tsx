import { Art } from "./strategy";
import { goal } from "./campaign";
import { talents } from "./talent";
import { recommend, strength as linePower } from "./growth";
import { Awakening, Demo } from "./chronicle";
import { fx, speak, canHear } from "./mixer";
import { lines } from "./lines";
import { useEffect, useMemo, useRef, useState } from "react";
import { passive, attributes, explain } from "./doctrine";
import { previewMove } from "./paint";
import { unit, chapter, chapters, years } from "./march";
import { styles } from "./moves";
import {
  histories,
  quality,
  grade,
  links,
  side,
  tier,
  crowns,
  starOf,
  pools,
} from "./heroes";
import { names, han, camp, bonds, stats, rankOf, type Fort } from "./siege";
import { Portrait } from "./portrait";
import type { Command } from "./engine";
function Exhibition({ id, rank = 0 }: { id: number; rank?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current!.getContext("2d")!,
      u = unit(id, 0, 0, 0, 100),
      low = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 62;
    const timer = setInterval(() => {
      if (document.hidden || !ctx.canvas.getClientRects().length) return;
      if (previewMove(ctx, u, t, low, rank)) {
        t++;
        if (low) clearInterval(timer);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [id, rank]);
  return (
    <canvas
      ref={ref}
      width={360}
      height={180}
      className="exhibition"
      aria-label={names[id] + " 무예 시연"}
    />
  );
}
export function Roll({
  deploy,
  ids,
  f,
  exit,
}: {
  deploy: () => void;
  ids: number[];
  f: Fort;
  exit: () => void;
}) {
  const slots = useMemo(() => recommend(f), [f]),
    delta = linePower({ ...f, towers: slots }) - linePower(f);
  const arrange = slots.join() !== f.towers.join() && (
    <button className="rollTeam" onClick={deploy}>
      추천 배치 확인 {delta > 0 ? "· 전투력 +" + delta : "· 전열과 후열 정리"}
    </button>
  );
  const highest = ids.reduce((a, b) => (tier(a) >= tier(b) ? a : b));
  useEffect(() => {
    if (tier(highest) < 2) return;
    const timer = setTimeout(() => {
      if (tier(highest) >= 3) fx("sunder", 0.48);
      speak(highest, true);
    }, 700);
    return () => clearTimeout(timer);
  }, [highest]);
  const idx = 0,
    id = ids[idx] ?? ids[0],
    r = tier(id);
  const count = f.owned[id] - ids.slice(idx + 1).filter((v) => v === id).length;
  const colors = quality;
  return (
    <div
      className="ceremony"
      data-tier={tier(highest)}
      role="dialog"
      aria-label="등용 결과"
      style={{ "--aura": colors[tier(highest)] } as React.CSSProperties}
    >
      <div className="sealBreak" aria-hidden="true">
        <span>{["令", "將", "英", "天", "神"][tier(highest)]}</span>
      </div>
      {tier(highest) >= 3 && (
        <div className="heaven" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 137) % 100) + "%",
                animationDelay: (i % 7) * 0.17 + "s",
                animationDuration: 1.8 + (i % 5) * 0.31 + "s",
              }}
            />
          ))}
        </div>
      )}
      {ids.length === 1 ? (
        <button className="ritual" key={idx} onClick={exit}>
          <div className="rays" />
          <div className="sigil">{["竹", "水", "雷", "龍", "神"][r]}</div>
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{
                transform: "rotate(" + i * 11.25 + "deg)",
                animationDelay: (i % 7) * 0.035 + "s",
              }}
            />
          ))}
          <div className="seal">{han[id]}</div>
          <div className="writ">
            <span>
              ✦ {grade[r]} · {camp[side(id)]} ✦
            </span>
            <Portrait id={id} />
            <h1>{names[id]}</h1>
            <strong>
              {han[id]}　·　{styles[id].name}
              <br />
              {talents[id]}
            </strong>
            <p>
              {count === 1
                ? f.towers.includes(id + 1)
                  ? "새 장수 합류 · 출전 중"
                  : "대기 중 · 진형에서 배치"
                : "자동 합성 ×" +
                  count +
                  " · 기본 공격력 +" +
                  15 * rankOf(count) +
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
                "--aura": colors[Math.max(...ids.map((id) => tier(id)))],
              } as React.CSSProperties
            }
          />
          <h2>✦　{ids.length}회 모집 결과　✦</h2>
          <small>
            {grade[tier(highest)]} · {names[highest]} 합류
          </small>
          <div className="rolls">
            {ids.map((v, i) => {
              const level = tier(v),
                copies =
                  f.owned[v] - ids.slice(i + 1).filter((x) => x === v).length;
              return (
                <div
                  data-rarity={level}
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
          <div className="rollActions">
            {arrange}
            <button className="primary" onClick={exit}>
              진영으로
            </button>
          </div>
        </div>
      )}
      {ids.length === 1 && arrange}
      {ids.length === 1 && (
        <button className="skip" onClick={exit}>
          연출 건너뛰기 »
        </button>
      )}
    </div>
  );
}
export function GradeGrid({
  f,
  faction,
  picked,
  pick,
}: {
  f: Fort;
  faction?: number;
  picked: number;
  pick: (id: number) => void;
}) {
  const [filter, setFilter] = useState(-1),
    [country, setCountry] = useState(-1),
    [ownedOnly, setOwned] = useState(false),
    [query, search] = useState("");
  const selected = faction ?? country;
  const story = links.find(
    ([name, ids]) => ids.length && name === query.trim(),
  );
  const eligible = (id: number) =>
    (!ownedOnly || !!f.owned[id]) &&
    (!query.trim() ||
      (names[id] + han[id]).includes(query.trim()) ||
      links.some(
        ([name, ids]) => name.includes(query.trim()) && ids.includes(id),
      ));
  const matches = (id: number) =>
    (selected < 0 || side(id) === selected) && eligible(id);
  const visible = names
    .map((_, i) => i)
    .filter((i) => matches(i) && (filter < 0 || tier(i) === filter));

  return (
    <div className="grades">
      {faction === undefined && (
        <>
          <div className="rosterSearch">
            <input
              type="search"
              aria-label="장수 검색"
              placeholder="이름 · 한자 · 인연 검색"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <button
              aria-pressed={ownedOnly}
              onClick={() => setOwned(!ownedOnly)}
            >
              보유만 {ownedOnly ? "✓" : ""}
            </button>
          </div>
          <div className="gradeFilters nations" aria-label="국가별 보기">
            {["전체", ...camp].map((name, k) => (
              <button
                key={name}
                aria-pressed={country === k - 1}
                onClick={() => setCountry(k - 1)}
              >
                {name}
                <small>
                  {
                    names.filter(
                      (_, id) =>
                        eligible(id) &&
                        (k === 0 || side(id) === k - 1) &&
                        (filter < 0 || tier(id) === filter),
                    ).length
                  }
                </small>
              </button>
            ))}
          </div>
        </>
      )}
      <div className="gradeFilters" aria-label="등급별 보기">
        {[-1, 4, 3, 2, 1, 0].map((r) => (
          <button
            key={r}
            aria-pressed={filter === r}
            onClick={() => setFilter(r)}
            style={{ color: quality[r] || "#fff" }}
          >
            {grade[r] || "전체"}
          </button>
        ))}
      </div>
      {faction === undefined && (
        <>
          <div className="storyButtons">
            {[10, 11, 14, 13].map((j) => (
              <button
                key={j}
                aria-pressed={story === links[j]}
                onClick={() => {
                  search(story === links[j] ? "" : links[j][0]);
                  setCountry(-1);
                  setFilter(-1);
                  setOwned(false);
                }}
              >
                {links[j][0]}
              </button>
            ))}
          </div>
          {story && (
            <div className="bondStory">
              <b>
                {story[0]}　·　
                {story[1].every((id) => f.towers.includes(id + 1))
                  ? "발동 중"
                  : "함께 출전 시 발동"}
              </b>
              <br />
              {story[2]}
              <br />
              {story[3]}
            </div>
          )}
        </>
      )}
      {faction === undefined && (
        <div className="catalogCount">
          <b>
            {camp[selected] ?? "모든 국가"} · {grade[filter] ?? "모든 등급"}
          </b>
          <span>
            보유 {visible.filter((n) => f.owned[n]).length} / {visible.length}명
          </span>
        </div>
      )}
      {(story ? [-1] : [4, 3, 2, 1, 0]).map((r) => {
        if (!story && filter >= 0 && filter !== r) return null;
        const members = story
          ? story[1].filter((id) => visible.includes(id))
          : pools[r].filter(matches).sort((a, b) => side(a) - side(b));
        if (!members.length) return null;
        return (
          <div
            className="gradeGroup"
            key={r}
            style={{ "--rank-color": quality[r] } as React.CSSProperties}
          >
            {!story && (
              <div className="gradeHeader">
                {grade[r]}　{"★".repeat(r + 1)}{" "}
                <small>{members.length}명</small>
              </div>
            )}
            <div className={"pool gallery" + (story ? " storyCast" : "")}>
              {members.map((i) => (
                <button
                  key={i}
                  style={
                    { "--rank-color": quality[tier(i)] } as React.CSSProperties
                  }
                  aria-pressed={picked === i}
                  onClick={(e) => {
                    pick(i);
                    if (faction === undefined)
                      e.currentTarget.closest("article")?.scrollTo({ top: 0 });
                    else
                      e.currentTarget
                        .closest(".recruit")
                        ?.scrollIntoView({ block: "start" });
                  }}
                >
                  <Portrait id={i} asc={f.asc[i]} />
                  <b>{names[i]}</b>
                  <small>
                    {faction === undefined && !story
                      ? camp[side(i)] + " · "
                      : ""}
                    {grade[tier(i)]}
                  </small>
                  {f.owned[i] > 0 && (
                    <em>
                      {faction !== undefined
                        ? "보유"
                        : f.towers.includes(i + 1)
                          ? "출전"
                          : "대기"}
                    </em>
                  )}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {!visible.length && <p>조건에 맞는 장수가 없습니다.</p>}
    </div>
  );
}
function Recruit({
  f,
  change,
  reveal,
}: {
  f: Fort;
  change: (c: Command) => void;
  reveal: (ids: number[]) => void;
}) {
  const [picked, pick] = useState(-1);
  const [faction, setFaction] = useState(0);
  return (
    <div className="recruit">
      <h3>가입 선물 · {names.length}명 중 한 명을 선택하세요</h3>
      <p>
        신화 포함 · 1명 선택. 완전 초기화하면 다시 선택할 수 있습니다. 보유
        장수는 자동 합성됩니다.
      </p>
      <div className="tabs">
        {camp.map((v, i) => (
          <button
            key={v}
            className={faction === i ? "active" : ""}
            onClick={() => {
              setFaction(i);
              pick(-1);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {picked >= 0 && (
        <div className="bio">
          <Exhibition id={picked} />
          <div>
            <small>
              {grade[tier(picked)]} · {styles[picked].weapon}
            </small>
            <h2>{names[picked]}</h2>
            <small>{histories[picked]}</small>
            {picked === 59 && (
              <small>황제에 오른 손권 · 전설 손권과 별도 성장</small>
            )}
            <p>
              {styles[picked].name} ·{" "}
              {f.owned[picked] ? "합성 ×" + (f.owned[picked] + 1) : "신규"}
            </p>
          </div>
        </div>
      )}
      <button
        className="primary"
        disabled={picked < 0}
        onClick={() => {
          change(["gift", picked, "reserve"]);
          reveal([picked]);
        }}
      >
        {picked < 0
          ? "장수를 눌러 미리보기"
          : names[picked] + " 선택 확정 · 변경 불가"}
      </button>
      <GradeGrid
        key={faction}
        faction={faction}
        picked={picked}
        f={f}
        pick={pick}
      />
    </div>
  );
}
export function HQ({
  tab,
  f,
  slot,
  grow,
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
  grow: (id: number) => void;
  change: (c: Command) => void;
  close: () => void;
  reveal: (ids: number[]) => void;
  day: number;
  member: boolean;
  account: () => void;
}) {
  const preview = useRef<HTMLDetailsElement>(null);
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
            className={"row campaignStop " + (f.stage === n ? "marked" : "")}
            disabled={n > f.cleared + 1 || f.choice}
            onClick={() => {
              change(["stage", n]);
              close();
            }}
          >
            <Art
              tile={
                n % 10 === 0
                  ? 34
                  : [46, 7, 6, 4, 33, 20, 8, 35, 11][(n % 10) - 1]
              }
            />
            <span>
              {n} · {chapter(n).name}
              <br />
              <small>{goal(n)}</small>
            </span>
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
        <details
          ref={preview}
          className="officerPreview"
          key={detail}
          open={!owned}
        >
          <summary>{names[detail]} · 무예와 열전</summary>{" "}
          {owned > 0 ? (
            <Awakening id={detail} f={f} change={change} />
          ) : (
            <Demo key={detail} id={detail} n={0} />
          )}
          <div className="bio">
            <Exhibition id={detail} rank={f.asc[detail]} />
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
                승급 {rankOf(owned)}/5 · {passive(detail)}
                <br />
                {detail === 59 && (
                  <>
                    황제에 오른 손권 · 전설 손권과 별도 성장
                    <br />
                  </>
                )}
                {histories[detail] && (
                  <>
                    {histories[detail]}
                    <br />
                  </>
                )}{" "}
                {talents[detail]}
                <br />
                {explain(detail)}
                <br />
                공격 {attributes(f, detail).attack} · 체력{" "}
                {attributes(f, detail).hp}
                <br />
                {styles[detail].name} ·{" "}
                {seen ? "누적 " + seen + "회" : "미발견"}
              </p>
            </div>
          </div>
          <button
            className="primary"
            disabled={!owned}
            onClick={() => {
              grow(detail);
            }}
          >
            {owned ? "개인 성장 · Lv." + a.lv : "모집으로 획득"}
          </button>
          <button
            className="row"
            disabled={!canHear(detail)}
            onClick={() => speak(detail, true)}
          >
            {!canHear(detail) ? "자막" : "▷"} {names[detail]}　“{lines[detail]}”
          </button>
        </details>{" "}
        <h3>
          장수록 · {f.seen.filter(Boolean).length} / {names.length}
        </h3>
        <GradeGrid
          picked={detail}
          f={f}
          pick={(n) => {
            if (f.owned[n]) grow(n);
            else {
              inspect(n);
              if (preview.current) preview.current.open = true;
            }
          }}
        />
        <h3>인연 · 편성하면 발동</h3>
        {links.map(([name, ids, clue, reward], i) => (
          <p key={name}>
            <b>
              {g.linked[i] ? "✦ " : ""}
              {i >= 10 || f.found.includes(i) || g.linked[i] ? name : "???"}
            </b>
            　
            {i >= 10 || f.found.includes(i) || g.linked[i]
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
          같아요. 9회 연속 전설 미만이면 다음은 전설 99%, 신화 1%입니다. 신화
          없이 79회 모집하면 다음은 신화 100%로 우선 적용됩니다. 희귀 이상
          모집권은 일반을 희귀로 바꿉니다. 같은 장수는 총 2·4·7·11·16장에 자동
          승급합니다. 단계마다 기본 공격력 +15%, 3단계부터 궁극기 사용 시 기력
          15 회복, 5단계는 생존 아군 체력 10%도 회복합니다.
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
            간편 저장 · 신화 포함 1명 선택
          </button>
        )}
        <button
          className="row"
          disabled={f.loginDay >= day}
          onClick={() => change(["daily", day])}
        >
          <Portrait id={starOf(day)} />
          오늘의 장수 · {names[starOf(day)]}
          <b>{f.loginDay >= day ? "공격 +50%" : "출석 · 모집권 +1"}</b>
        </button>
        {member && f.ticket && (
          <Recruit f={f} change={change} reveal={reveal} />
        )}
        {f.peak >= 30 && !f.choiceTicket && (
          <div>
            <h3>전설 선택권 · 1명 선택</h3>
            <div className="pool">
              {pools[3].map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    change(["legend", id, "reserve"]);
                    reveal([id]);
                  }}
                >
                  <Portrait id={id} />
                  {names[id]}
                </button>
              ))}
            </div>
          </div>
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
              <Art tile={[46, 40, 33, 32, 34, 39][i]} />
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
        <h3>영구 특성</h3>
        {["전군 공격 +10%", "모집비 2 감소", "궁극기 비례 피해 +2%"].map(
          (t, i) => (
            <button
              className="row"
              key={i}
              disabled={f.gems <= f.tree[i] || f.tree[i] >= 7}
              onClick={() => change(["trait", i])}
            >
              <Art tile={[40, 37, 43][i]} />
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
              도감, 칭호, 영구 특성은 유지됩니다. 보유 장수와 장비, 배치는
              유지됩니다. 군량, 진행 전투와 전투 보너스는 초기화되고 훈련과 별은
              유지돼요.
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
      <div className="warLessons">
        {[
          [
            7,
            "배치",
            "오른쪽이 전열",
            "근접 장수는 오른쪽, 원거리는 왼쪽에 배치하세요.",
          ],
          [
            4,
            "집중",
            "적을 눌러 4초간 집중",
            "궁병을 먼저 지정하면 후열의 화살을 줄일 수 있습니다.",
          ],
          [
            13,
            "궁극기",
            "금색 기력 100",
            "아래 장수 카드를 눌러 발동합니다. 조합이 갖춰지면 첫 합동기가 자동으로 이어집니다.",
          ],
          [
            10,
            "사수",
            "낙뢰 직전에 발동",
            "받는 피해 −55% · 공격 −25%. 적장의 시전을 막으면 반격 기회가 생깁니다.",
          ],
          [
            20,
            "돌격",
            "공격 +65%",
            "받는 피해도 25% 늘어납니다. 사수와 돌격은 재사용 시간을 공유합니다.",
          ],
          [
            5,
            "출전 준비",
            "계략은 유지 · 지원은 1회",
            "계략은 같은 카드를 다시 누르면 해제됩니다. 군영에서 지원을 한 가지 고르세요.",
          ],
          [
            32,
            "천하",
            "동일 조건으로 경쟁",
            "일일 전략전에서 기록을 남기거나 국가전에서 도시를 점령하세요.",
          ],
        ].map(([tile, name, tip, desc]) => (
          <div key={name}>
            <Art tile={+tile} />
            <div>
              <b>{name}</b>
              <strong>{tip}</strong>
              <p>{desc}</p>
            </div>
          </div>
        ))}
      </div>
      <details>
        <summary>전투 규칙 · 영입과 저장</summary>
        <p>
          첫 장수는 일반 등급의 왕평·조홍·정봉 중 한 명을 선택합니다. 적은
          오른쪽에서 옵니다. 오른쪽 전열에는 근접 장수를, 왼쪽 후열에는 원거리
          장수를 배치하세요. 1·3·5·8전과 각 장 마지막 전투의 첫 승리로 장수를
          모으세요. 모집과 선물로 받은 장수는 진형에서 배치합니다. 장수를 누르면
          개인 성장, 병법은 전군 훈련입니다. 군영의 무료 지원은 일반 전투 한
          판에만 적용됩니다. 장수는 줄을 넘어 진군하며 동료를 지원합니다.
        </p>
        <p>
          적을 누르면 4초간 해당 적을 집중 공격합니다. 돌격은 공격 +65%, 받는
          피해 +25%, 사수는 받는 피해 −55%, 공격 −25%입니다. 군령은 9초마다
          사용합니다. 공격은 자동입니다. 전투 중 아래 장수를 눌러 궁극기를
          사용하세요. 장비와 제갈량은 낙뢰 시전을 끊고, 유비는 아군 체력을
          회복합니다.
        </p>
        <p>
          성문 체력이 0이 되거나 60초가 지나면 패배합니다. 전사한 장수는 다음
          전투부터 다시 출전합니다. 전멸하면 즉시 패배합니다. 각 장 최종 보스와
          싸울 때 제갈량만 살아 있다면 기력 100을 써서 칠성등으로 마지막 전사자
          한 명을 체력 30%로 한 번만 살릴 수 있습니다. 첫 패배에는 훈련 점수
          1점을 받습니다. 낙뢰 예고에 사수하거나 시전을 끊으면 적장에게 4초간
          추가 피해를 줍니다.
        </p>
        <p>
          적 궁병은 두 번 쏜 뒤 전진합니다. 근접 장수는 화살 피해를 65% 막고
          다음 기본 공격이 60% 강해집니다. 원거리 보스는 첫 시전 후 접근합니다.
        </p>
        <p>
          장수 모집은 군량과 무료 모집권만 사용합니다. 계정에 연결하기 전까지는
          기기에 자동 저장돼요.
        </p>
        <p>
          일일 전략전에서 명예의 전당에 도전하거나 국가전에서 도시를 점령하세요.
          경쟁 모드는 모든 군주에게 같은 편성 조건을 적용합니다.
        </p>
      </details>
    </>
  );
}
