import { useEffect, useRef, useState, useMemo } from "react";
import {
  Cloud,
  Volume2,
  VolumeX,
  Trophy,
  Swords,
  Castle,
  ScrollText,
  BookOpen,
  Pause,
  Play,
  FastForward,
  X,
  Shield,
  Coins,
  HelpCircle,
  Crown,
  Skull,
  Flame,
  ChevronRight,
  Undo2,
} from "lucide-react";
import {
  names,
  bonds,
  stats,
  draft,
  construct,
  power,
  camp,
  hue,
  type Fort,
} from "./siege";
import { begin, advance, lanternTarget, chapter, type Match } from "./march";
import { grade, tier, today, side, cities, bossOf, links } from "./heroes";
import { type Command } from "./engine";
import { cue } from "./sound";
import { Season, type Duel, postLeague } from "./season";
import { scenario } from "./contest";
import { styles } from "./moves";
import { points } from "./doctrine";
import { Boutique, useBoutique } from "./boutique";
import { Manual } from "./manual";
import { loadedArt } from "./paint";
import Field from "./field";
import { HQ, Roll } from "./hq";
import { Portrait } from "./portrait";
const labels = [
  "명예의 전당",
  "국가전",
  "월드 보스",
  "일일 도전",
  "출정 지도",
  "장수 도감",
  "군주와 보상",
  "전투 안내",
  "병법 트리",
  "상점",
];
const icons = [
  Trophy,
  Swords,
  Skull,
  Flame,
  ScrollText,
  BookOpen,
  Crown,
  HelpCircle,
];
type Play = { f: Fort; g: Match; duel?: Duel };
type Result = { won: boolean; summary: string; run?: Duel; normal: boolean };
function readout(g: Match) {
  return {
    tick: g.tick,
    life: g.life,
    combo: g.combo,
    kills: g.kills,
    best: g.best,
    damage: g.damage,
  };
}
export default function Defense({
  f,
  change,
  village,
  account,
  member,
  status,
  loaded,
  online,
  now,
}: {
  f: Fort;
  change: (c: Command) => void;
  village: () => void;
  account: () => void;
  member: boolean;
  ping: () => void;
  status: string;
  loaded: boolean;
  online: number;
  now: number;
}) {
  const [tab, show] = useState(-1),
    [slot, select] = useState(1),
    [rolled, reveal] = useState<number[]>([]),
    [audio, sound] = useState(true),
    [speed, rate] = useState(1),
    [paused, pause] = useState(false);
  const [play, setPlay] = useState<Play | null>(null),
    [result, end] = useState<Result | null>(null),
    [commit, posted] = useState(""),
    [hint, say] = useState("");
  useEffect(() => {
    if (new URLSearchParams(location.search).has("palace")) {
      const frame = requestAnimationFrame(() => show(9));
      return () => cancelAnimationFrame(frame);
    }
  }, []);
  const idle = useMemo(() => {
    const m = begin(f);
    m.foes = [...m.foes.slice(0, 5), m.foes[m.foes.length - 1]];
    const places = [
      [730, 240],
      [856, 261],
      [616, 320],
      [875, 390],
      [685, 428],
      [774, 348],
    ];
    m.foes.forEach((u, i) => {
      u.delay = 0;
      [u.x, u.y] = places[i];
    });
    return m;
  }, [f]);
  const [hud, update] = useState(() => readout(idle));
  const current = play?.f || f,
    g = play?.g || idle,
    stage = chapter(f.stage),
    group = bonds(current),
    id = f.towers[slot] - 1,
    stat = stats(id + 1, f);
  const skill = useRef(-1),
    callback = useRef(change),
    pending = useRef(0);
  const cost = Math.max(25, 40 - f.tree[1] * 2);
  const day = today(now);
  const canDraw = f.free + Math.floor(f.coins / cost);
  const mode = play?.duel?.run.mode;
  const mission =
    mode === undefined
      ? stage.name
      : mode === 0
        ? "일일 도전"
        : mode === 1
          ? bossOf(play!.duel!.run.day) + " 토벌"
          : cities[mode - 2] + " 공방전";
  useEffect(() => {
    callback.current = change;
  }, [change]);
  useEffect(() => {
    function stop() {
      if (document.hidden) pause(true);
    }
    document.addEventListener("visibilitychange", stop);
    return () => {
      clearTimeout(pending.current);
      document.removeEventListener("visibilitychange", stop);
    };
  }, []);
  function hintFor(t: string) {
    say(t);
    clearTimeout(pending.current);
    pending.current = window.setTimeout(() => say(""), 2300);
  }
  function accountOpen() {
    show(-1);
    end(null);
    account();
  }
  function roll(ids: number[]) {
    if (!ids.length) return;
    show(-1);
    reveal(ids);
    if (audio) cue(ids.some((x) => tier(x) >= 3) ? "rare" : "summon");
  }
  function draw(n: number) {
    const copy = structuredClone(f),
      out: number[] = [];
    for (let j = 0; j < n; j++)
      if (construct(copy, slot, "draw")) {
        out.push(copy.last);
        change(["build", slot, "draw"]);
      }
    roll(out);
  }
  function launch(duel?: Duel) {
    if (!loaded || play) return;
    const team = duel ? scenario(duel.run) : structuredClone(f);
    const match = begin(team);
    skill.current = -1;
    show(-1);
    end(null);
    posted("");
    say("");
    pause(false);
    update(readout(match));
    setPlay({ f: team, g: match, duel });
    if (audio) cue("tap");
  }
  async function publish(d: Duel) {
    posted("전투 검증 중…");
    try {
      await postLeague({ action: "score", run: d.run });
      posted("서버 검증 완료 · 최고 기록 반영");
    } catch (e) {
      posted("등록 실패 · " + (e as Error).message);
    }
  }
  useEffect(() => {
    if (!play || paused) return;
    const { g, f: initial, duel } = play;
    const moves = new Map(
      duel?.replay
        ? duel.run.bolts
            .split(",")
            .map(Number)
            .map((n) => [Math.floor(n / 10), n % 10])
        : [],
    );
    let frames = 0,
      waiting = 0,
      linger = 0;
    const timer = setInterval(() => {
      if (!g.tick && !loadedArt(g)) {
        if (++waiting > 400 * speed) {
          clearInterval(timer);
          setPlay(null);
          hintFor("전투 그림을 불러오지 못했어요. 새로고침해 주세요.");
        }
        return;
      }
      if (g.freeze > 0) {
        g.freeze--;
        return;
      }
      const before = g.hits;
      if (!g.end)
        advance(
          initial,
          g,
          duel?.replay ? moves.get(g.tick + 1) : skill.current,
        );
      skill.current = -1;
      if (audio && !linger) {
        if (g.lantern === 24 || g.banner === 12) cue("skill");
        else if (g.banner === 22) cue("wind");
        else if (g.hits !== before && frames++ % 2 === 0) cue("hit", 0.38);
      }
      update(readout(g));
      if (!g.end) return;
      if (linger++ < 8) {
        g.effects = g.effects.filter((e) => --e.life > 0);
        for (const u of g.foes) if (u.dead) u.dead--;
        return;
      }
      clearInterval(timer);
      if (audio) cue(g.won ? "win" : "hit");
      const run = duel
        ? { ...duel, run: { ...duel.run, bolts: g.events.join(",") } }
        : undefined;
      if (run?.send && g.won) void publish(run);
      if (!duel) callback.current(["march", initial.stage, g.events.join(",")]);
      const text = !g.heroes.some((u) => u.hp > 0)
        ? "아군 전멸 · 전투 패배"
        : g.raid
          ? "누적 피해 " + g.damage.toLocaleString()
          : g.won
            ? duel
              ? "성문 " + g.life + "%"
              : "군량 +" + g.score + " · 마을 +20 G"
            : "지원군과 다시 도전하세요";
      end({ won: g.won, summary: text, normal: !duel, run });
      setPlay(null);
    }, 50 / speed);
    return () => clearInterval(timer);
  }, [play, paused, speed, audio]);
  function cast(i: number) {
    if (!play || paused || play.duel?.replay || g.cool || g.end) return;
    skill.current = i;
  }
  const rescue = lanternTarget(g);
  const gates =
    group.linked[1] &&
    [24, 2, 3].every((n) =>
      g.heroes.some((u) => u.id === n && u.hp > 0 && u.energy >= 100),
    );
  const isReplay = play?.duel?.replay;
  const enemyBoss =
    play && g.foes.find((u) => u.k === 5 && u.delay <= 0 && u.hp > 0);
  const shop = useBoutique(member, loaded);
  const purchased = rolled.length > 0;
  return (
    <div
      className={
        "campaign " + (shop.active ? "palace " : "") + (f.skin ? "regal" : "")
      }
    >
      <div className="warapp">
        <div className="mast">
          <strong>
            <span>戰</span> STAN<i>_</i>DOM
          </strong>
          <button disabled={!!play} onClick={village}>
            <Castle />
            본성 <small>{online}명</small>
          </button>
          <button
            className="shopLink"
            disabled={!!play}
            onClick={() => show(9)}
          >
            상점
          </button>
          <button disabled={!!play} onClick={() => show(6)}>
            <Crown />
            군주{member && f.ticket ? " ✦" : ""}
          </button>
          <button disabled={!!play} onClick={accountOpen}>
            <Cloud />
            {status}
          </button>
          <button
            aria-label="전투 효과음"
            onClick={() => {
              if (!audio) cue("tap");
              sound(!audio);
            }}
          >
            {audio ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            aria-label="전투 안내"
            disabled={!!play}
            onClick={() => show(7)}
          >
            <HelpCircle />
          </button>
        </div>
        <div className="playgrid">
          <div className="mainfield">
            <div
              className="land"
              style={
                {
                  "--sky": ((stage.c * 17) % 70) - 5 + "deg",
                } as React.CSSProperties
              }
            >
              <Field match={g} preview={!play} />
              <div className="stagepill">
                <span>
                  {play?.duel
                    ? isReplay
                      ? "다시 보기"
                      : "쟁패전"
                    : "제 " + (stage.c + 1) + "장　" + (stage.j + 1) + " / 10"}
                </span>
                {mission}
              </div>
              <div className="gate">
                <Shield size={18} /> {play ? hud.life : 100}%
                <progress value={play ? hud.life : 100} max={100} />
              </div>
              {play && (
                <div className="timer">
                  {(g.raid ? 400 : 1200) - hud.tick > 0
                    ? Math.ceil(((g.raid ? 400 : 1200) - hud.tick) / 20)
                    : 0}
                  초
                </div>
              )}
              {enemyBoss && (
                <div className="enemy">
                  {g.raid ? mission : g.boss}
                  <progress value={enemyBoss.hp} max={enemyBoss.max} />
                </div>
              )}
              {play && hud.combo > 1 && g.tick - g.lastHit < 30 && (
                <div className="combo" key={hud.combo}>
                  {hud.combo} <i>HIT</i>
                </div>
              )}
              {paused && play && (
                <button className="resume" onClick={() => pause(false)}>
                  ▶ 이어하기
                </button>
              )}
              {hint && !play && <div className="callout">{hint}</div>}
            </div>
            <div className="squadtitle">
              <b>{play ? "궁극기" : "출전 장수"}</b>{" "}
              <span>
                {play ? "빛나는 장수를 눌러 발동" : "장수를 눌러 강화 · 교체"}
              </span>
              {!play && (
                <button onClick={() => show(5)}>
                  장수록 {f.seen.filter(Boolean).length}/60{" "}
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
            <div className="squad">
              {current.towers.map((v, i) => {
                const n = v - 1,
                  u = g.heroes[i];
                return v ? (
                  <button
                    key={i}
                    aria-label={
                      names[n] +
                      " " +
                      (play ? (u.hp ? styles[n]?.name : "전사") : "선택")
                    }
                    style={{ "--camp": hue[side(n)] } as React.CSSProperties}
                    className={
                      play
                        ? u.energy >= 100 && u.hp > 0 && !g.cool
                          ? "charged"
                          : ""
                        : slot === i
                          ? "picked"
                          : ""
                    }
                    disabled={
                      !!play &&
                      (u.energy < 100 ||
                        !u.hp ||
                        !!g.cool ||
                        paused ||
                        isReplay)
                    }
                    onClick={() => {
                      if (play) cast(i);
                      else {
                        select(i);
                        if (audio) cue("tap");
                      }
                    }}
                  >
                    <Portrait id={n} />
                    <strong>{names[n]}</strong>
                    <small>
                      {play
                        ? u.hp
                          ? styles[n]?.name
                          : "전사"
                        : "Lv." + current.levels[n] + " · " + grade[tier(n)]}
                    </small>
                    {play && <progress value={u.hp ? u.energy : 0} max={100} />}
                  </button>
                ) : (
                  <div key={i} />
                );
              })}
            </div>
            {!play && (
              <div className="links">
                {group.count.map((n, i) => (
                  <span key={i} style={{ color: hue[i] }}>
                    {camp[i]} {n}명 {n >= 3 ? "×2" : n >= 2 ? "×1.4" : ""}
                  </span>
                ))}
                {group.linked.map(
                  (on, i) => on && <span key={i}>✦ {links[i][0]}</span>,
                )}
              </div>
            )}
          </div>
          <div className="orders">
            <div className="eyebrow">
              <span>
                {play
                  ? hud.tick
                    ? "전투 중"
                    : "전투 준비 중…"
                  : stage.year + "년 · " + stage.chapter}
              </span>
              <b>
                <Coins size={18} /> {f.coins}
              </b>
            </div>
            <h2>{mission}</h2>
            {play ? (
              <>
                <p>
                  {g.raid
                    ? "20초 동안 최대한 많은 피해를 입히세요."
                    : "적의 진격을 막아 성문을 지키세요. 유비는 회복, 장비와 제갈량은 시전 방해를 맡습니다."}
                </p>
                <div className="numbers">
                  <b>{hud.kills} 처치</b>
                  <b>피해 {hud.damage.toLocaleString()}</b>
                </div>
                <button
                  className="goldbtn"
                  disabled={
                    (!rescue && !gates) || !!g.cool || paused || isReplay
                  }
                  onClick={() => cast(rescue ? 7 : 6)}
                >
                  {rescue
                    ? `칠성등 · ${names[rescue.id]} 소생 (기력 100)`
                    : "도원결의 · 합동기"}
                </button>
                <div className="duo">
                  <button onClick={() => pause(!paused)}>
                    {paused ? <Play /> : <Pause />}
                    {paused ? "계속" : "정지"}
                  </button>
                  <button onClick={() => rate(speed === 1 ? 2 : 1)}>
                    <FastForward />
                    {speed}배속
                  </button>
                </div>
                <button
                  onClick={() => {
                    setPlay(null);
                    end(null);
                  }}
                >
                  <Undo2 size={15} />{" "}
                  {isReplay ? "다시 보기 종료" : "퇴각 · 보상 포기"}
                </button>
              </>
            ) : (
              <>
                <p>{stage.story}</p>
                {loaded && member && f.ticket && (
                  <button className="study" onClick={() => show(6)}>
                    가입 선물 · 원하는 장수 선택
                  </button>
                )}
                <button className="study" onClick={() => show(8)}>
                  병법 트리　✦ {points(f)}점　›
                </button>
                {f.choice ? (
                  <>
                    <h3>병법 하나를 선택하세요</h3>
                    {draft(f).map((i) => (
                      <button
                        key={i}
                        className="row"
                        onClick={() => change(["perk", i])}
                      >
                        {power[i]}
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    <button
                      className="goldbtn"
                      disabled={!loaded}
                      onClick={() => launch()}
                    >
                      <Swords />
                      {loaded ? "전투 시작" : "기록 확인 중…"}
                      <ChevronRight />
                    </button>
                    <div className="officer">
                      <b>
                        {names[id]} <small>Lv.{stat.lv}</small>
                      </b>
                      <span>
                        {styles[id]?.weapon} · 공격{" "}
                        {Math.round(stat.damage * (1 + f.gear[id] * 0.16))}
                      </span>
                    </div>
                    <div className="duo">
                      <button
                        disabled={stat.lv >= 15 || f.coins < stat.cost}
                        onClick={() => {
                          change(["build", slot, "up"]);
                          hintFor(
                            names[id] +
                              " Lv." +
                              (stat.lv + 1) +
                              " · 공격력 상승",
                          );
                          if (audio) cue("win");
                        }}
                      >
                        강화 {stat.lv >= 15 ? "최대" : stat.cost}
                      </button>
                      <button
                        disabled={
                          f.gear[id] >= 5 || f.coins < 50 + 25 * f.gear[id]
                        }
                        onClick={() => {
                          change(["gear", id]);
                          hintFor(
                            "무기 +" + (f.gear[id] + 1) + " · 피해와 체력 상승",
                          );
                        }}
                      >
                        무기 +{f.gear[id]} ·{" "}
                        {f.gear[id] === 5 ? "최대" : 50 + 25 * f.gear[id]}
                      </button>
                    </div>
                    <div className="duo">
                      <button
                        className="redbtn"
                        disabled={!loaded || !canDraw}
                        onClick={() => draw(1)}
                      >
                        장수 모집 · {f.free ? "무료" : cost}
                      </button>
                      <button disabled={canDraw < 10} onClick={() => draw(10)}>
                        10회 모집
                      </button>
                    </div>
                    <small>
                      전설 이상 확정까지 {10 - f.pity}회 · 모집권 {f.free}장
                    </small>
                    {f.wave % 4 === 0 && f.merchant !== f.wave && (
                      <button
                        disabled={f.coins < 25}
                        onClick={() => {
                          change(["trade", f.wave]);
                          hintFor(
                            "상인이 영웅을 영입했어요. 장수록을 확인하세요.",
                          );
                        }}
                      >
                        행운 상인 · 영웅 25
                      </button>
                    )}
                    {f.reinforce > 0 && (
                      <small>지원군 공격 +{25 * f.reinforce}%</small>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
        <div className="portals">
          {[4, 0, 1, 2, 3, 5].map((i) => {
            const I = icons[i];
            return (
              <button key={i} onClick={() => show(i)} disabled={!!play}>
                <I />
                {labels[i]}
              </button>
            );
          })}
        </div>
      </div>
      {tab >= 0 && (
        <div className="shade" onClick={() => show(-1)}>
          <section
            role="dialog"
            aria-label={labels[tab]}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="title">
              {labels[tab]}
              <b>STAN_DOM</b>
              <button aria-label="닫기" onClick={() => show(-1)}>
                <X />
              </button>
            </div>
            <article>
              {tab === 9 ? (
                <Boutique
                  shop={shop}
                  member={member}
                  account={accountOpen}
                  allow={status === "동기화됨"}
                />
              ) : tab === 8 ? (
                <Manual f={f} change={change} />
              ) : tab < 4 ? (
                <Season
                  initial={tab}
                  member={member}
                  auth={accountOpen}
                  play={launch}
                  f={f}
                  change={change}
                />
              ) : (
                <HQ
                  tab={tab}
                  f={f}
                  slot={slot}
                  change={change}
                  close={() => show(-1)}
                  reveal={roll}
                  day={day}
                  member={member}
                  account={accountOpen}
                />
              )}
            </article>
          </section>
        </div>
      )}
      {result && (
        <div className="shade">
          <section role="dialog" className="victory">
            <article>
              <small>
                {result.run?.replay
                  ? "다시 보기 종료"
                  : result.normal
                    ? "황건 전기"
                    : "천하 쟁패"}
              </small>
              <h1>{result.won ? "전투 승리" : "전열 재정비"}</h1>
              <h3>{result.summary}</h3>
              <p>
                최대 {hud.best}연타 · {hud.kills}명 처치 ·{" "}
                {(hud.tick / 20).toFixed(1)}초
              </p>
              {result.normal && points(f) > 0 && (
                <button
                  className="study"
                  onClick={() => {
                    end(null);
                    show(8);
                  }}
                >
                  병법 익히기 · {points(f)}점　›
                </button>
              )}
              {commit && <p>{commit}</p>}
              {result.run && commit.startsWith("등록 실패") && (
                <button className="row" onClick={() => publish(result.run!)}>
                  기록 등록 재시도
                </button>
              )}
              {result.normal && result.won && !member && f.peak >= 1 && (
                <button className="row" onClick={accountOpen}>
                  Google로 저장 · 신화 포함 1명 선택
                </button>
              )}
              {result.run && (
                <button
                  className="row"
                  onClick={() => {
                    show(
                      result.run!.run.mode > 1
                        ? 1
                        : result.run!.run.mode === 1
                          ? 2
                          : 0,
                    );
                    end(null);
                  }}
                >
                  전황과 순위 확인
                </button>
              )}
              <button className="primary" onClick={() => end(null)}>
                진영으로
              </button>
            </article>
          </section>
        </div>
      )}
      {purchased && <Roll ids={rolled} f={f} exit={() => reveal([])} />}
    </div>
  );
}
