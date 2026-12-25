import { orders } from "./logistics";
import { bossOf as weeklyBoss } from "./heroes";
import { Council, Triage, Weekly } from "./council";
import { battleAdvice, forms, opening } from "./oath";
import { Castle, Flag } from "lucide-react";
import { ranking } from "./contest";
import { talents } from "./talent";
import {
  collections,
  phases,
  stars,
  achieved,
  goal,
  lessons,
  tales,
  chapterStars,
  thresholds,
  seasonNo,
  seasonGoals,
} from "./campaign";
import { might, levelHero } from "./growth";
import { supportNames } from "./march";
import { Formation } from "./formation";
import { Dispatch, Journal } from "./dispatch";
import { useText } from "./lang";
import { useEffect, useRef, useState, useMemo } from "react";
import {
  Power,
  RotateCcw,
  Crosshair,
  Star,
  Wheat,
  Timer,
  Target,
  Heart,
  Zap,
  Cloud,
  Gift,
  Settings,
  Users,
  MapIcon,
  Trophy,
  Swords,
  BookOpen,
  Pause,
  Play,
  FastForward,
  X,
  Shield,
  Coins,
  HelpCircle,
  Crown,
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
import {
  begin,
  trialTeam,
  advance,
  boonReady,
  automatic,
  encounter,
  decodeEvent,
  recruitGrade,
  lanternTarget,
  chapter,
  type Match,
} from "./march";
import {
  quality,
  histories,
  grade,
  tier,
  today,
  side,
  cities,
  bossOf,
  links,
} from "./heroes";
import { type Command } from "./engine";
import { Inbox, Operations } from "./post";
import { useStage, Mail, Recruit } from "./presentation";
import { fx, pulse, speak, hush, prepareSpeech } from "./mixer";
import { lines } from "./lines";
import { feats } from "./rewards";
import { cue } from "./sound";
import { Season, type Duel, postLeague } from "./season";
import { scenario } from "./contest";
import { styles } from "./moves";
import { points, attributes, passive } from "./doctrine";
import { Boutique, useBoutique } from "./boutique";
import { Camp } from "./camp";
import { idleFood, sweepFood } from "./logistics";
import { Manual } from "./manual";
import { ground } from "./ground";
import { summonReady } from "./signature";
import { compact } from "./mobileArt";
import { loadedArt, retryArt } from "./paint";

import { SessionDialog } from "./sessionDialog";
import Field from "./field";
import { HQ, Roll } from "./hq";
import { checkpoint, resumeBattle, savedTurn } from "./checkpoint";
import { PowerDelta, CutIn, Awakening, Chronicle } from "./chronicle";
import { threshold, gearCost, strength, titles } from "./growth";
import { Art, Plans } from "./strategy";
import { plans } from "./citadel";
import { Portrait } from "./portrait";
const tactics = [
  [Swords, "맹공", "피해 +40%", "모든 아군의 공격 강화", "지속", "#ff936e"],
  [
    Shield,
    "철벽",
    "피해 −35%",
    "모든 아군이 받는 피해 감소",
    "지속",
    "#82beff",
  ],
  [Zap, "고무", "기력 2배", "궁극기 충전 속도 증가", "지속", "#ffda74"],
  [
    Heart,
    "군의",
    "체력 +55%",
    "생존한 아군의 최대 체력 기준",
    "즉시",
    "#63e6bf",
  ],
  [
    Crosshair,
    "매복",
    "3초 기절",
    "현재 전장의 적 전체 무력화",
    "즉시",
    "#c5a3ff",
  ],
] as const;
const labels = [
  "명예의 전당",
  "국가전",
  "월드 보스",
  "일일 전략전",
  "출정 지도",
  "장수 도감",
  "군주와 보상",
  "전투 안내",
  "전군 능력치",
  "상점",
  "군량과 소탕",
  "장수 모집",
  "게임 설정",
  "보급과 공적",
  "천하 쟁패",
  "장수 각성",
  "전우와 열전",
  "장수 배치",
  "장수 성장",
  "전공과 시즌",
  "본진 · 오늘의 군령",
  "군단",
];
type Play = { trial?: boolean; f: Fort; g: Match; duel?: Duel };
function starPlayer(g: Match) {
  const h = g.heroes.reduce((a, b) => (a.dealt > b.dealt ? a : b));
  return h.dealt
    ? names[h.id] +
        " · " +
        h.dealt.toLocaleString() +
        " 피해 · " +
        h.kills +
        " 처치"
    : "";
}
type Result = {
  leader: string;
  task: string;
  chapterName: string;
  stage: number;
  stars: number;
  food: number | null;
  report: string;
  advice: string;
  reward: boolean;
  won: boolean;
  summary: string;
  run?: Duel;
  normal: boolean;
};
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
  village,
  finishGame,
  f,
  change,

  account,
  member,
  status,
  loaded,

  now,
}: {
  f: Fort;
  change: (c: Command) => void;

  finishGame: (reset: boolean) => Promise<void>;
  village: () => void;
  account: () => void;
  member: boolean;
  ping: () => void;
  status: string;
  loaded: boolean;

  now: number;
}) {
  const tr = useText();
  const [auto, setAuto] = useState(false),
    [chain, setChain] = useState(false),
    [continuing, proceed] = useState(false);
  const [tab, show] = useState(-1),
    [picked, select] = useState(1),
    [detail, inspect] = useState(-1),
    [smart, setSmart] = useState(false),
    [rolled, reveal] = useState<number[]>([]),
    [speed, rate] = useState(1),
    [paused, pause] = useState(false);
  const [session, setSession] = useState<"reset" | "exit" | null>(null);
  const audio = true;
  const free = encounter(f.stage) === "자유전투";
  const [loadingArt, setLoadingArt] = useState(false);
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
    const m = begin(f, true);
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
  const outlook = useMemo(() => {
    if (!loaded || free || f.choice) return "";
    if (compact) return "군영 연병장에서 모의전 가능";
    const trial = begin(f, true);
    while (!trial.end) advance(f, trial, automatic(trial));
    if (trial.won)
      return "자동 모의전 승리 · " + (trial.tick / 20).toFixed(1) + "초";
    const left = trial.foes.find((e) => e.k === 5 && e.hp > 0);
    return (
      "자동 모의전 패배 · " +
      (left
        ? "적장 체력 " + Math.ceil((left.hp / left.max) * 100) + "% 남음"
        : "직접 지휘 추천")
    );
  }, [loaded, free, f]);
  const [hud, update] = useState(() => readout(idle));
  const slot = f.towers[picked]
    ? picked
    : Math.max(0, f.towers.findIndex(Boolean));
  const current = play?.f || f,
    g = play?.g || idle,
    stage = chapter(current.stage),
    group = bonds(current),
    id =
      (tab === 18 || tab === 15) && detail >= 0 && f.owned[detail]
        ? detail
        : f.towers[slot] - 1,
    stat = stats(id + 1, f),
    ability = attributes(f, Math.max(0, id));
  const skill = useRef(-1),
    callback = useRef(change),
    pending = useRef(0);
  useEffect(() => {
    if (!loaded || !f.patrolAt || now - f.patrolAt < 30000 || document.hidden)
      return;
    callback.current(["collect", 0]);
  }, [now, f.patrolAt, loaded]);
  const cost = Math.max(25, 40 - f.tree[1] * 2);
  const day = today(now);
  const canDraw = f.free + Math.floor(f.coins / cost);
  const mode = play?.duel?.run.mode;
  const tasks = orders(f, day);
  const available =
    tasks.ready ||
    f.loginDay < day ||
    (!!f.cleared &&
      ((f.days.length < 7 && !f.days.includes(day)) ||
        feats(f).some(([, n, t], i) => n >= t && !f.claims.includes(i))));
  const track = rolled.length
    ? rolled.some((x) => tier(x) === 4)
      ? "mythic"
      : rolled.some((x) => tier(x) === 3)
        ? "legend"
        : "ritual"
    : result && !continuing
      ? result.won
        ? "win"
        : "loss"
      : play
        ? play.trial
          ? "tower"
          : hud.life <= 40
            ? "crisis"
            : mode !== undefined
              ? "war"
              : !free
                ? "duel"
                : "march"
        : tab === 11
          ? "ritual"
          : tab === 14 || tab === 1
            ? "war"
            : tab === 4
              ? "tower"
              : tab === 6 || tab === 5
                ? "oath"
                : "lobby";
  const stageUI = useStage(loaded, f, member, track, change);
  const [position, setPosition] = useState(1);
  function grow(n: number) {
    inspect(n);
    sayLine(n);
    show(18);
  }
  function arrange(i: number, auto = false) {
    setSmart(auto);
    invite(false);
    setPosition(i);
    show(17);
  }
  const [ask, invite] = useState(false),
    [shout, subtitle] = useState("");
  const lineTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(lineTimer.current), []);
  function sayLine(n: number, action: "select" | "start" | "skill" = "select") {
    if (n < 0) return;
    if (action === "skill") speak(n);
    const text =
      action === "skill"
        ? lines[n]
        : action === "start"
          ? "출진!"
          : styles[n].weapon + " · " + styles[n].name;
    subtitle(names[n] + " · " + text);
    window.clearTimeout(lineTimer.current);
    lineTimer.current = window.setTimeout(() => subtitle(""), 2800);
  }
  useEffect(() => {
    if (
      !loaded ||
      play ||
      result ||
      continuing ||
      tab >= 0 ||
      rolled.length ||
      stageUI.intro !== 3
    )
      return;
    if (
      member &&
      f.ticket &&
      !f.choosingFirst &&
      !localStorage.getItem("stan.gift")
    ) {
      const id = requestAnimationFrame(() => {
        localStorage.setItem("stan.gift", "1");
        show(6);
      });
      return () => cancelAnimationFrame(id);
    }
    if (
      member ||
      (f.cleared < 3 && !f.owned.some((v, i) => v && tier(i) >= 3)) ||
      Number(localStorage.getItem("stan.skips")) >= 2 ||
      Number(localStorage.getItem("stan.next")) > Date.now()
    )
      return;
    const id = setTimeout(() => {
      localStorage.setItem("stan.next", String(Date.now() + 86400000));
      invite(true);
    }, 500);
    return () => clearTimeout(id);
  }, [
    member,
    loaded,
    f.ticket,
    f.choosingFirst,
    f.cleared,
    f.owned,
    play,
    result,
    continuing,
    tab,
    rolled.length,
    stageUI.intro,
  ]);
  const mission =
    mode === undefined
      ? stage.name
      : mode === 0
        ? "일일 전략전"
        : mode === 1
          ? bossOf(play!.duel!.run.day) + " 토벌"
          : mode === 11
            ? "군단 토벌"
            : cities[mode - 2] + " 공방전";
  useEffect(() => {
    callback.current = change;
  }, [change]);
  useEffect(() => {
    function stop() {
      if (document.hidden) {
        pause(true);
        setChain(false);
        proceed(false);
      }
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
    invite(false);
    show(-1);
    end(null);
    account();
  }
  function roll(ids: number[]) {
    if (!ids.length) return;
    show(-1);
    fx("seal");
    reveal(ids);
    if (audio) cue(ids.some((x) => tier(x) >= 3) ? "rare" : "summon");
  }
  function special(action: string) {
    const copy = structuredClone(f);
    if (construct(copy, slot, action)) {
      change(["build", slot, action]);
      roll([copy.last]);
    }
  }
  function draw(n: number) {
    const copy = structuredClone(f),
      out: number[] = [];
    for (let j = 0; j < n; j++)
      if (construct(copy, slot, "reserve")) {
        out.push(copy.last);
        change(["build", slot, "reserve"]);
      }
    roll(out);
  }
  const [saved, setSaved] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setSaved(loaded && !play ? savedTurn(f) : 0),
    );
    return () => cancelAnimationFrame(frame);
  }, [loaded, play, f]);
  useEffect(() => {
    if (!play || play.trial || play.duel) return;
    let written = -1;
    const flush = () => {
      if (play.g.tick !== written) {
        checkpoint(play.f, play.g);
        written = play.g.tick;
      }
    };
    const id = setInterval(flush, 1200);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      clearInterval(id);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [play]);
  function launch(duel?: Duel, trial = false, resume = false) {
    if (!loaded || play) return;
    if (
      !trial &&
      !duel &&
      !resume &&
      savedTurn(f) &&
      !window.confirm("저장된 전투를 지우고 다시 시작할까요?")
    )
      return;
    const team = trial
      ? trialTeam(structuredClone(f))
      : duel
        ? scenario(duel.run)
        : structuredClone(f);
    hush();
    subtitle("");
    fx("hooves", 0.38);
    const match = resume ? resumeBattle(team) : begin(team, !trial && !duel);
    prepareSpeech(match.heroes.map((h) => h.id));
    const leader = match.heroes[slot]?.hp
      ? match.heroes[slot]
      : match.heroes.find((h) => h.hp > 0);
    if (leader) sayLine(leader.id, "start");
    if (!trial && !duel && !resume) checkpoint(team, match);
    skill.current = -1;
    show(-1);
    end(null);
    posted("");
    say("");
    pause(false);
    update(readout(match));
    setPlay({ f: team, g: match, duel, trial });
    if (audio) cue("tap");
  }
  useEffect(() => {
    if (!continuing || play || tab >= 0 || !chain || !loaded) return;
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      if (f.choice) {
        callback.current(["perk", draft(f)[0]]);
        return;
      }
      proceed(false);
      if (!free) return;
      const team = structuredClone(f),
        match = begin(team, true);
      prepareSpeech(match.heroes.map((h) => h.id));
      skill.current = -1;
      end(null);
      pause(false);
      update(readout(match));
      setPlay({ f: team, g: match });
    }, 800);
    return () => clearTimeout(timer);
  }, [continuing, play, tab, chain, loaded, f, free]);
  async function publish(d: Duel) {
    posted("전투 검증 중…");
    try {
      const { id, board } = await postLeague({ action: "score", run: d.run });
      if (d.run.mode === 11) {
        posted("군단 토벌 피해 등록 완료");
        return;
      }
      if (d.run.mode === 1) {
        const byMe = board.records.filter((x) => x.mode === 1 && x.id === id);
        const daily = byMe.find((x) => x.day === d.run.day)?.score || 0;
        const total = byMe.reduce((n, x) => n + x.score, 0);
        posted(
          "오늘 최고 " +
            daily.toLocaleString() +
            " · 이번 주 누적 " +
            total.toLocaleString(),
        );
        return;
      }
      const top = ranking(
        board.records,
        d.run.mode === 0 ? 0 : d.run.mode === 1 ? 9 : 12,
      );
      const position = top.findIndex((r) => r.id === id);
      posted(
        "서버 검증 완료" +
          (position < 0
            ? ""
            : " · " +
              ["일일 전략전", "월드 보스", "국가전"][Math.min(2, d.run.mode)] +
              " " +
              (position + 1) +
              "위"),
      );
    } catch (e) {
      posted("등록 실패 · " + (e as Error).message);
    }
  }
  useEffect(() => {
    if (!play || paused) return;
    const { g, f: initial, duel, trial } = play;
    const moves = new Map(
      duel?.replay
        ? duel.run.bolts.split(",").map(Number).map(decodeEvent)
        : [],
    );
    let frames = 0,
      waiting = 0,
      linger = 0;
    let slowFrame = 0;
    let waitingForUnits = true;
    const timer = setInterval(() => {
      if (document.hidden) return;
      if (
        g.epic &&
        g.banner > 0 &&
        slowFrame++ %
          (speed * (g.banner > 12 || (g.banner < 12 && g.banner >= 6) ? 2 : 1))
      )
        return;
      if (g.finalBlow > 0 && !g.end && slowFrame++ % 2) return;
      if (waitingForUnits && !loadedArt(g, waiting >= 20 * speed)) {
        if (++waiting === 6 * speed) setLoadingArt(true);

        return;
      }
      if (waitingForUnits) {
        if (waiting >= 20 * speed) retryArt();
        waitingForUnits = false;
        setLoadingArt(false);
      }
      if (compact && g.tick >= 10 && g.tick <= 60 && g.tick % 10 === 0) {
        const fighter = g.heroes[g.tick / 10 - 1];
        if (fighter && fighter.id >= 0) summonReady(fighter.id);
      }
      if (g.freeze > 0) {
        g.freeze--;
        return;
      }
      if (!duel && auto && skill.current === -1) skill.current = automatic(g);
      if (!duel?.replay && boonReady(g) && skill.current < 11) {
        skill.current = -1;
        return;
      }
      const before = g.hits,
        blocked = g.parries,
        critical = g.crits;
      if (!g.end)
        advance(
          initial,
          g,
          duel?.replay ? moves.get(g.tick + 1) : skill.current,
        );
      skill.current = -1;
      if (!linger && g.banner === 22 && g.heroes[g.origin])
        sayLine(g.heroes[g.origin].id, "skill");
      if (audio && !linger) {
        if (g.lantern === 24 || (g.banner === 12 && g.impactCount)) {
          cue("skill", 0.45);
          fx(
            [3, 25, 60].includes(g.casterId)
              ? "slice"
              : [27, 38, 11, 49].includes(g.casterId)
                ? "thunder"
                : "sunder",
            0.68,
          );
          if ([2, 43].includes(g.casterId)) fx("heavy", 0.58);
          if (g.caster === 5 || g.caster === 6) fx("thunder", 0.33);
          pulse();
        } else if (
          g.banner > 0 &&
          g.banner < 12 &&
          g.contacts.some((v) => v.at === g.banner)
        )
          fx(g.casterId === 43 ? "heavy" : "slice", 0.39);
        else if (g.banner === 22) {
          fx("unsheathe", 0.44);
        } else if (g.parries > blocked) fx("parry", 0.52);
        else if (g.vanguard && g.crits > critical) fx("heavy", 0.52);
        else if (g.vanguard && g.hits !== before && frames++ % 3 === 0)
          fx("slice", 0.32);
        else if (g.hits !== before && frames++ % 2 === 0)
          fx("hit" + g.strike, 0.55);
      }
      if (
        !compact ||
        g.end ||
        !g.tick ||
        g.tick % 2 === 0 ||
        g.banner ||
        g.warning ||
        boonReady(g) ||
        g.hits !== before
      )
        update(readout(g));
      if (!g.end) return;
      if (g.banner > 12) {
        g.banner = 0;
        g.freeze = 0;
      }
      if (!duel && !trial) checkpoint(initial, g);
      if (linger++ < (g.epic && g.impactCount && g.banner ? 12 : 8)) {
        if (g.epic && g.banner > 0 && g.banner <= 12)
          g.banner = Math.max(1, g.banner - 1);
        g.effects = g.effects.filter((e) => --e.life > 0);
        for (const u of g.foes) if (u.dead) u.dead--;
        return;
      }
      clearInterval(timer);
      if (audio) cue(g.won ? "win" : "hit");
      const run = duel
        ? { ...duel, run: { ...duel.run, bolts: g.events.join(",") } }
        : undefined;
      if (run?.send && (g.won || (g.raid && g.damage > 0))) void publish(run);
      if (trial) {
        if (g.won)
          callback.current(["trial", initial.floor + 1, g.events.join(",")]);
      } else if (!duel)
        callback.current([
          g.vanguard ? "campaign" : "march",
          initial.stage,
          g.events.join(","),
        ]);
      const text =
        !g.raid && !g.heroes.some((u) => u.hp > 0)
          ? "아군 전멸 · 전투 패배"
          : g.raid
            ? "누적 피해 " + g.damage.toLocaleString()
            : g.won
              ? trial
                ? "시련 " +
                  (initial.floor + 1) +
                  "층 · 군량 +" +
                  (60 + initial.floor * 10) +
                  (initial.floor % 2 ? " · 모집권 1장" : "")
                : duel
                  ? "성문 " + g.life + "%"
                  : initial.stage <= initial.cleared
                    ? "재도전 완료 · 별 갱신"
                    : "군량 +" + g.score + " · 훈련 기회 획득"
              : "진형과 훈련을 확인하세요";
      const first = g.heroes[g.fallen[0]],
        report =
          (first
            ? "첫 전사 " +
              names[first.id] +
              " · " +
              (g.firstLoss / 20).toFixed(1) +
              "초　"
            : "전원 생존　") +
          (g.raid
            ? duel?.replay
              ? "기록 재생"
              : duel?.send
                ? "공식 토벌"
                : "연습 토벌 · 순위와 보상 미반영"
            : g.won
              ? "성문 " + g.life + "%"
              : g.bossHits
                ? "낙뢰 " + g.bossHits + "회 피격 · 예고에 맞춰 사수"
                : g.boltsTaken
                  ? "화살 " + g.boltsTaken + "회 피격 · 집중으로 궁병부터 제거"
                  : !g.life
                    ? "성문 함락 · 적이 몰릴 때 광역기 사용"
                    : g.tick >= g.limit
                      ? "시간 초과 · 공격 훈련 추천"
                      : "위험할 때 사수로 피해를 줄이세요");
      end({
        chapterName: chapter(initial.stage).chapter,
        stage: initial.stage,
        leader: starPlayer(g),
        stars: stars(g),
        task:
          g.vanguard && g.w <= 160
            ? (achieved(g) ? "달성 · " : "미달 · ") + goal(g.w)
            : "",
        food:
          !trial && !duel && g.won && initial.stage > initial.cleared
            ? g.score +
              (g.dynasty ? (g.w === 2 ? 50 : g.w === 3 ? 60 : 0) : 0) +
              (initial.epic && initial.arts[3] === 0 ? 25 : 0) +
              (initial.stage % 10 === 0 &&
              initial.stage <= 100 &&
              initial.paid.includes("journey")
                ? 600
                : 0)
            : null,
        report,
        advice: battleAdvice(g),
        reward:
          !trial &&
          !duel &&
          g.won &&
          initial.stage > initial.cleared &&
          !!recruitGrade(initial.stage),
        won: g.won,
        summary: duel?.challenge
          ? duel.challenge.name +
            "의 기록 · " +
            (g.raid
              ? duel.challenge.damage + " 피해"
              : duel.challenge.life +
                "% / " +
                (duel.challenge.time / 20).toFixed(1) +
                "초") +
            " · " +
            (g.won &&
            (g.raid
              ? g.damage > duel.challenge.damage
              : g.life > duel.challenge.life ||
                (g.life === duel.challenge.life &&
                  g.tick < duel.challenge.time))
              ? "기록 경신"
              : "재도전") +
            "　" +
            text
          : text,
        normal: !trial && !duel,
        run,
      });
      if (
        !trial &&
        !duel &&
        chain &&
        g.won &&
        encounter(initial.stage) === "자유전투" &&
        encounter(initial.stage + 1) === "자유전투" &&
        initial.stage > initial.cleared
      )
        proceed(true);
      setPlay(null);
    }, 50 / speed);
    return () => clearInterval(timer);
  }, [play, paused, speed, audio, auto, chain]);
  function cast(i: number) {
    if (!play || paused || play.duel?.replay || (i < 8 && g.cool) || g.end)
      return;
    skill.current = i;
  }
  const rescue = lanternTarget(g);
  const gates =
    group.linked[1] &&
    [24, 2, 3].every((n) =>
      g.heroes.some(
        (u) => u.id === n && u.hp > 0 && !u.lock && u.energy >= 100,
      ),
    );
  const isReplay = play?.duel?.replay;
  const enemyBoss =
    play && g.foes.find((u) => u.k === 5 && u.delay <= 0 && u.hp > 0);
  const shop = useBoutique(member, loaded, change, f.paid);
  const purchased = rolled.length > 0;
  useEffect(() => {
    if (session) return;
    function back() {
      if (tab >= 0) {
        show(-1);
        return;
      }
      if (purchased) {
        reveal([]);
        return;
      }
      if (continuing) {
        proceed(false);
        setChain(false);
        return;
      }
      if (result) {
        end(null);
        return;
      }
      if (!loaded) return;
      if (play) pause(true);
      setSession("exit");
    }
    window.addEventListener("request-app-exit", back);
    return () => window.removeEventListener("request-app-exit", back);
  }, [session, tab, purchased, continuing, result, loaded, play]);
  const preview = {
    ...f,
    coins: Math.max(f.coins, stat.cost),
    levels: [...f.levels],
  };
  const canPreview = levelHero(preview, id),
    upgradeReady = canPreview && f.coins >= stat.cost;
  const better = canPreview ? attributes(preview, id) : ability;
  const prize =
    collections.some(
      (n, i) =>
        !f.collectionPrizes.includes(i) && f.seen.filter(Boolean).length >= n,
    ) ||
    thresholds.some((n, i) => chaptersReady(i, n)) ||
    (seasonNo(now) === f.campaignSeason &&
      seasonGoals.some(
        (n, i) => f.seasonMarks >= n && !f.seasonTaken.includes(i),
      ));
  function chaptersReady(i: number, n: number) {
    return tales.some(
      (_, c) => !f.chapterPrizes.includes(c * 3 + i) && chapterStars(f, c) >= n,
    );
  }
  const nextReady =
    result?.normal &&
    result.won &&
    f.stage === result.stage + 1 &&
    !f.choice &&
    loaded;
  const recruitId =
    result?.reward && f.stage === result.stage + 1 ? f.last : -1;
  return (
    <div
      className={
        "campaign " +
        (play ? "fighting " : "") +
        (shop.active ? "palace " : "") +
        (f.skin ? "regal" : "")
      }
    >
      <div
        className="warapp"
        inert={
          stageUI.intro < 3 ||
          tab >= 0 ||
          purchased ||
          !!(result && !continuing)
        }
      >
        <div className="mast">
          <strong>
            <i className="dragonMark" aria-hidden="true" />
            <span className="dragonName">삼국지 용장난무</span>
          </strong>
          <button disabled={!!play} onClick={() => show(20)}>
            <Gift />
            {tr("군령")}
            {available ? " •" : ""}
          </button>
          <button
            className="shopLink"
            disabled={!!play}
            onClick={() => show(4)}
          >
            지도
          </button>

          <button
            className="lordShortcut"
            disabled={!!play}
            onClick={() => show(6)}
          >
            <Crown />
            {tr("군주")}
            {member && f.ticket ? " ✦" : ""}
          </button>
          <button disabled={!!play} onClick={accountOpen}>
            <Cloud />
            {tr(status)}
          </button>
          <button
            aria-label="소리와 화면 설정"
            disabled={!!play}
            onClick={() => show(12)}
          >
            <Settings />
          </button>
          <button
            aria-label="전투 안내"
            disabled={!!play}
            onClick={() => show(7)}
          >
            <HelpCircle />
          </button>
        </div>
        {!play && (
          <div
            role="navigation"
            className="quickMarch"
            aria-label="오늘의 활동"
          >
            <button onClick={() => show(20)}>
              <Art tile={39} />
              <span>
                오늘의 군령{available ? " •" : ""}
                <small>
                  {tasks.ready ? "보상 받기" : tasks.score + "/100점"}
                </small>
              </span>
            </button>
            <button onClick={() => show(2)}>
              <Art tile={34} />
              <span>
                월드보스<small>{weeklyBoss(day)} · 20초</small>
              </span>
            </button>
            <button onClick={() => show(9)}>
              <Art tile={37} />
              <span>
                상점<small>상품 보기</small>
              </span>
            </button>
          </div>
        )}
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
              {play && !paused && !g.tick && loadingArt && (
                <span className="marchWait" role="status">
                  전투 병력 준비 중…
                </span>
              )}
              <Field
                match={g}
                preview={!play}
                selected={slot}
                suspended={
                  !!(
                    stageUI.intro < 3 ||
                    tab >= 0 ||
                    session ||
                    (play && paused) ||
                    purchased ||
                    result ||
                    (!isReplay && boonReady(g) && play && !auto)
                  )
                }
              />
              {!play &&
                g.heroes.map(
                  (h, i) =>
                    h.id >= 0 && (
                      <button
                        className="placeHero"
                        key={i}
                        aria-label={names[h.id] + " 성장"}
                        style={{
                          left: h.x / 9.6 + "%",
                          top: ground(h.y) / 4.8 + "%",
                        }}
                        onClick={() => {
                          select(i);
                          grow(h.id);
                        }}
                      />
                    ),
                )}
              {play &&
                !paused &&
                !isReplay &&
                g.tick >= g.nextOrder &&
                g.foes.map(
                  (e) =>
                    e.hp > 0 &&
                    e.delay <= 0 && (
                      <button
                        className="aim"
                        aria-label={
                          "집중 공격 · " +
                          [
                            "보병",
                            "기병",
                            "궁병",
                            "방패병",
                            "창병",
                            g.boss || "적장",
                            "보급병",
                          ][e.k] +
                          " " +
                          (e.i + 1)
                        }
                        key={e.i}
                        style={{
                          left: (100 * e.x) / 960 + "%",
                          top: (100 * ground(e.y)) / 480 + "%",
                          height: e.k === 5 ? "29%" : "18%",
                        }}
                        onClick={() => cast(20 + e.i)}
                      />
                    ),
                )}
              <div className="stagepill">
                <span>
                  {play?.trial
                    ? "시련 " + (f.floor + 1) + "층"
                    : play?.duel
                      ? isReplay
                        ? "다시 보기"
                        : "쟁패전"
                      : "제 " +
                        (stage.c + 1) +
                        "장　" +
                        (stage.j + 1) +
                        " / 10"}
                </span>
                {mission}
              </div>
              <div className="gate">
                <Shield size={18} /> {play ? hud.life : 100}%
                <progress value={play ? hud.life : 100} max={100} />
              </div>
              {play && (
                <div className="timer">
                  {g.limit - hud.tick > 0
                    ? Math.ceil((g.limit - hud.tick) / 20)
                    : 0}
                  초
                </div>
              )}
              {play && (
                <div className="marchline">
                  <div
                    style={{ width: (100 * g.kills) / g.foes.length + "%" }}
                  />
                </div>
              )}
              {play && g.region === 7 && g.tick % 200 < 100 && (
                <div className="callout">동남풍 · 돌격 피해 ×2.5</div>
              )}
              {enemyBoss && (
                <div className="enemy">
                  {g.raid ? mission : g.boss}{" "}
                  {g.epic && !g.raid
                    ? "◆".repeat(Math.max(0, 2 - g.breaks))
                    : ""}
                  <progress value={enemyBoss.hp} max={enemyBoss.max} />
                </div>
              )}
              {play &&
                g.vanguard &&
                !g.counter &&
                !g.warning &&
                !g.banner &&
                !shout && (
                  <div className="fieldTask">
                    {g.event && g.tick < 85
                      ? g.event
                      : g.w === 7
                        ? "화살 피격 " + g.boltsTaken + " / 14"
                        : g.w % 10 === 0
                          ? phases[g.region] +
                            " " +
                            g.breaks +
                            " / 2 · " +
                            goal(g.w)
                          : g.w === 4 && !g.focused
                            ? "궁병을 눌러 집중"
                            : goal(g.w)}
                  </div>
                )}
              {play && g.counter > 0 && (
                <div className="callout">
                  {g.counter > 85
                    ? "완벽 방어"
                    : g.breaks
                      ? "적장 균열"
                      : "반격"}{" "}
                  · 적장 피해 ×2.2　{Math.ceil(g.counter / 20)}초
                </div>
              )}
              {play &&
                !g.banner &&
                hud.combo > 1 &&
                g.tick - g.lastHit < 30 && (
                  <div className="combo" key={hud.combo}>
                    {hud.combo} <i>HIT</i>
                  </div>
                )}
              {paused && play && (
                <div className="resume pauseMenu">
                  <button onClick={() => pause(false)}>▶ 이어하기</button>
                  <button onClick={() => setSession("exit")}>
                    <Power size={16} />
                    게임 종료
                  </button>
                </div>
              )}
              {play ? <CutIn g={g} /> : <PowerDelta value={strength(f)} />}
              {shout && tab < 0 && <div className="shout">{shout}</div>}
              {hint && !play && <div className="callout">{hint}</div>}
            </div>
            <div className="squadtitle">
              <b>{tr(play ? "궁극기" : "출전 장수")}</b>{" "}
              <span>
                {play
                  ? g.cool
                    ? "전군 재사용 " + (g.cool / 20).toFixed(1) + "초"
                    : "금색 기력 100 · 눌러 발동"
                  : tr("전투력") + " " + strength(f).toLocaleString()}
              </span>
              {!play && (
                <>
                  <button className="editTeam" onClick={() => arrange(slot)}>
                    <Users size={15} />
                    배치 변경
                  </button>
                  <button onClick={() => show(5)}>
                    장수록 {f.seen.filter(Boolean).length}/{names.length}{" "}
                    <ChevronRight size={14} />
                  </button>
                </>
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
                      (play ? (u.hp ? styles[n]?.name : "전사") : "성장")
                    }
                    style={{ "--camp": hue[side(n)] } as React.CSSProperties}
                    className={
                      play
                        ? u.energy >= 100 && u.hp > 0 && !g.cool && !u.lock
                          ? "charged"
                          : ""
                        : slot === i
                          ? "picked"
                          : ""
                    }
                    disabled={
                      !!play &&
                      (u.energy < 100 ||
                        !!u.lock ||
                        !u.hp ||
                        !!g.cool ||
                        paused ||
                        isReplay)
                    }
                    onClick={() => {
                      if (play) cast(i);
                      else {
                        select(i);
                        grow(n);
                      }
                    }}
                  >
                    <Portrait id={n} asc={current.asc[n]} />
                    <strong>{names[n]}</strong>
                    <small className="slotMeta">
                      {play ? (
                        u.hp ? (
                          u.lock ? (
                            Math.ceil(u.lock / 20) + "초"
                          ) : u.energy >= 100 ? (
                            styles[n]?.name
                          ) : (
                            "기력 " + Math.floor(u.energy) + "%"
                          )
                        ) : (
                          "전사"
                        )
                      ) : (
                        <>
                          {"Lv." + current.levels[n]}
                          {current.asc[n] ? <em>{current.asc[n]}각</em> : null}
                        </>
                      )}
                    </small>
                    {play && (
                      <>
                        <progress value={u.hp ? u.energy : 0} max={100} />
                        <progress className="health" value={u.hp} max={u.max} />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-label={"빈자리 " + (i + 1) + " · 배치 변경"}
                    disabled={!!play}
                    onClick={() => arrange(i)}
                    style={{ order: 9 }}
                    className="vacancy"
                    key={i}
                  >
                    {play ? "" : "＋"}
                    <small>{play ? "" : "빈자리"}</small>
                  </button>
                );
              })}
            </div>
            {!play && (
              <div className="links">
                {g.harmony > 0 && <span>전우 +{4 * g.harmony}%</span>}
                <button className="chron" onClick={() => show(16)}>
                  전우 · 열전{" "}
                  {f.cleared >= f.decisions.length * 10 + 3 &&
                  f.decisions.length < 16
                    ? "✦"
                    : "›"}
                </button>
                {group.count.map(
                  (n, i) =>
                    n > 0 && (
                      <span key={i} style={{ color: hue[i] }}>
                        {camp[i]} {n}명{" "}
                        {n >= 6
                          ? "+35%"
                          : n >= 3
                            ? "+20%"
                            : n >= 2
                              ? "+10%"
                              : ""}
                      </span>
                    ),
                )}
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
                  : stage.year +
                    "년 · " +
                    encounter(f.stage) +
                    " · " +
                    f.stage +
                    "전"}
              </span>
              <b>
                <Coins size={18} /> {f.coins}
              </b>
            </div>
            <h2>{mission}</h2>
            {play && g.planTick > 0 && g.tick - g.planTick < 32 && (
              <div className="planCast">
                <Art tile={7 + g.plan} />
                {plans[g.plan]} 발동
              </div>
            )}
            {play && !!g.support && (
              <small className="supportActive">
                군영 · {supportNames[g.support]}
              </small>
            )}
            {play ? (
              <>
                <p>
                  {g.raid
                    ? "20초 동안 최대한 많은 피해를 입히세요."
                    : g.vanguard
                      ? lessons[g.w - 1] || goal(g.w)
                      : "자동 진군 · 아군 지원. 군령은 4초 지속됩니다. 돌격 시 받는 피해 +25%, 사수 시 공격 −25%."}
                </p>
                <div className="numbers">
                  <b>{hud.kills} 처치</b>
                  <b>피해 {hud.damage.toLocaleString()}</b>
                </div>
                {!play.duel && (
                  <button
                    className="autoMode"
                    aria-pressed={auto}
                    onClick={() => {
                      setAuto(!auto);
                      if (auto) setChain(false);
                    }}
                  >
                    {tr("자동 궁극기")} · {auto ? "켜짐" : "꺼짐"}
                  </button>
                )}
                <div className="commands">
                  {["돌격", "사수", "집중"].map((s, i) => (
                    <button
                      key={i}
                      className={
                        ((g.warning && i === 1) ||
                          (g.vanguard &&
                            ((g.w === 6 && !g.charged && i === 0) ||
                              (g.w === 4 &&
                                !g.focused &&
                                i === 2 &&
                                g.foes.some(
                                  (e) => !e.delay && e.hp && e.k === 2,
                                ))))) &&
                        g.tick >= g.nextOrder
                          ? "brace"
                          : ""
                      }
                      aria-pressed={g.order === 8 + i}
                      disabled={
                        paused || isReplay || g.tick < g.nextOrder || !g.tick
                      }
                      onClick={() => cast(8 + i)}
                    >
                      <span>
                        <Art tile={[20, 10, 4][i]} />
                        {g.warning && i === 1 ? tr("사수") + "!" : tr(s)}
                      </span>
                      <small>
                        {g.warning && i === 1
                          ? (g.warning / 20).toFixed(1) + "초"
                          : [
                              "공격 +65%",
                              "피해 −55%",
                              g.dynasty ? "궁병 +65%" : "적장·궁병",
                            ][i]}
                      </small>
                    </button>
                  ))}
                </div>
                <small>
                  {g.order
                    ? ["돌격", "사수", "집중"][g.order - 8] +
                      " 발동 중 · " +
                      Math.ceil((g.orderUntil - g.tick) / 20) +
                      "초"
                    : g.tick < g.nextOrder
                      ? "군령 대기 " +
                        Math.ceil((g.nextOrder - g.tick) / 20) +
                        "초"
                      : "적을 누르면 해당 적에게 집중 공격"}
                </small>
                {g.dynasty && !g.oathUsed && forms(current).length > 0 && (
                  <small className="relayState">
                    합동 준비 ·{" "}
                    {forms(current)
                      .filter((o) =>
                        o.ids.every((i) =>
                          g.heroes.some((h) => h.id === i && h.hp > 0),
                        ),
                      )
                      .map((o) => o.skill)
                      .join(" / ") || "전사로 해제"}
                  </small>
                )}
                {(rescue || (group.linked[1] && !g.dynasty)) && (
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
                )}
                <div className="duo pace">
                  <button onClick={() => pause(!paused)}>
                    {paused ? <Play /> : <Pause />}
                    {paused ? "계속" : "정지"}
                  </button>
                  <button onClick={() => rate(speed === 1 ? 2 : 1)}>
                    <FastForward />
                    {speed}배속
                  </button>
                </div>
                {g.vanguard && (
                  <div className="intel">
                    <b>★ {goal(g.w)}</b>
                    <div>{lessons[g.w - 1] || stage.story}</div>
                    <small>{starPlayer(g)}</small>
                  </div>
                )}
                <button
                  className="retreat"
                  onClick={() => {
                    if (!play.duel && !play.trial)
                      checkpoint(play.f, begin(play.f));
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
                <Dispatch f={f} c={stage.c} show={show} />
                <p>{g.event || lessons[f.stage - 1] || stage.story}</p>
                {stage.j === 0 && (
                  <div className="scrollArt chapterScene">
                    <Portrait id={id} asc={f.asc[id]} />
                    <b>{tales[stage.c][0]}</b>　{tales[stage.c][1]}
                  </div>
                )}
                {f.stage > f.cleared && (
                  <small className="victoryLoot">
                    첫 승 ·{" "}
                    {opening[f.stage] ||
                      (recruitGrade(f.stage)
                        ? grade[recruitGrade(f.stage)] + " 장수 영입"
                        : "무훈과 훈련점")}
                  </small>
                )}
                {forms(f).length > 0 && (
                  <button className="oathBadge" onClick={() => show(16)}>
                    합동기 ·{" "}
                    {forms(f)
                      .map((o) => o.skill)
                      .join(" / ")}{" "}
                    ›
                  </button>
                )}
                {!!saved && (
                  <small>
                    진형·성장·군영 지원을 변경하면 중단한 전투를 이어갈 수
                    없습니다.
                  </small>
                )}
                {!!saved && (
                  <button
                    className="goldbtn"
                    onClick={() => launch(undefined, false, true)}
                  >
                    중단한 전투 이어하기 · {Math.floor(saved / 20)}초
                  </button>
                )}
                {!saved && !f.choice && (
                  <Plans
                    f={f}
                    change={change}
                    archers={begin(f, true).foes.some((e) => e.k === 2)}
                  />
                )}
                <button className="supplyLink" onClick={village}>
                  <Art tile={0} /> 군영　
                  {f.support ? supportNames[f.support] : "장비 · 무료 지원"} ›
                </button>
                <div className="expControls">
                  {(f.cleared >= 8 || !!f.patrolAt) && (
                    <button onClick={() => show(10)}>
                      {tr("군량 · 소탕")}{" "}
                      {f.patrolAt
                        ? "+" + sweepFood(f, now)
                        : idleFood(f, now)
                          ? "+" + idleFood(f, now)
                          : ""}
                    </button>
                  )}
                  <button
                    aria-pressed={auto}
                    onClick={() => {
                      setAuto(!auto);
                      if (auto) setChain(false);
                    }}
                  >
                    {tr("자동 궁극기")} {auto ? "ON" : "OFF"}
                  </button>
                  {free && (
                    <button
                      aria-pressed={chain}
                      onClick={() => {
                        setChain(!chain);
                        if (!chain) setAuto(true);
                      }}
                    >
                      {tr("연속")} {chain ? "ON" : "OFF"}
                    </button>
                  )}
                </div>
                {chain && free && (
                  <small>
                    자동 특성 · 첫 전술 선택 · 전술전과 결전 앞에서 정지
                  </small>
                )}
                {!free && (
                  <>
                    <div className="outlook">{outlook}</div>
                    <small>
                      {f.stage === 8
                        ? "추천 · 망루 기력 +20 → 약점 노출에 궁극기"
                        : f.stage === 10
                          ? "장각 · 사수 직후 궁극기로 반격 ×2.2"
                          : "낙뢰 직전에 사수 → 적장 반격 피해 ×2.2"}
                    </small>
                  </>
                )}
                {loaded && member && f.ticket && (
                  <button className="study" onClick={() => show(6)}>
                    가입 선물 · 원하는 장수 선택
                  </button>
                )}
                {f.choice ? (
                  <>
                    <h3>다음 전투부터 적용할 전술 선택</h3>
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
                      className="goldbtn sortie"
                      disabled={!loaded}
                      onClick={() => launch()}
                    >
                      <Swords />
                      {loaded ? tr("출진") : "기록 확인 중…"}
                      <ChevronRight />
                    </button>
                  </>
                )}
                <div className="campTools">
                  <button onClick={() => grow(f.towers[slot] - 1)}>
                    {names[id]} 강화 {upgradeReady ? "↑" : ""}
                  </button>
                  {(f.cleared >= 1 || points(f) > 0) && (
                    <button onClick={() => show(8)}>
                      전군 훈련 {points(f)}점
                    </button>
                  )}
                  <button onClick={() => arrange(slot)}>진형 편성</button>
                  <button onClick={() => show(16)}>합동기 · 열전</button>
                </div>
                {!f.choice && (
                  <button
                    className="marshalTip"
                    onClick={() =>
                      points(f)
                        ? show(8)
                        : f.free
                          ? show(11)
                          : upgradeReady
                            ? grow(id)
                            : show(4)
                    }
                  >
                    {points(f)
                      ? "추천 · 전군 훈련 " + points(f) + "점 사용"
                      : f.free
                        ? "무료 모집 " + f.free + "회"
                        : upgradeReady
                          ? names[id] +
                            " 공격 " +
                            ability.attack +
                            " → " +
                            better.attack
                          : "출정 지도 · 별 보상 확인"}{" "}
                    ›
                  </button>
                )}
                {prize && (
                  <button onClick={() => show(19)}>전공 보상 받기 ›</button>
                )}
                {f.wave % 4 === 0 && f.merchant !== f.wave && (
                  <button
                    disabled={f.coins < 25}
                    onClick={() => {
                      change(["trade", f.wave, "reserve"]);
                      hintFor("상인이 영웅을 영입했어요. 장수록을 확인하세요.");
                    }}
                  >
                    행운 상인 · 영웅 25
                  </button>
                )}
                {!f.reform && f.reinforce > 0 && (
                  <small>지원군 공격 +{25 * f.reinforce}%</small>
                )}
              </>
            )}
          </div>
        </div>
        <div className="portals">
          {(
            [
              ["본진", 20, Castle],
              ["장수", 5, Users],
              ["모집", 11, Gift],
              ["군단", 21, Flag],
              ["천하", 14, MapIcon],
            ] as const
          ).map(([name, i, I]) => (
            <button key={i} disabled={!!play} onClick={() => show(i)}>
              <I />
              {name}
              {i === 11 && f.free > 0 ? " · " + f.free : ""}
            </button>
          ))}
        </div>
      </div>
      {tab >= 0 && (
        <div className="shade" onClick={() => show(-1)}>
          <section
            role="dialog"
            aria-label={tr(labels[tab])}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="title">
              <Art
                tile={
                  [
                    32, 33, 34, 36, 45, 25, 39, 38, 4, 37, 6, 3, 44, 38, 46, 27,
                    13, 7, 40, 47, 0, 33,
                  ][tab] ?? 0
                }
              />
              {tr(labels[tab])}
              <b className="dialogBrand">용장난무</b>
              <button aria-label="닫기" onClick={() => show(-1)}>
                <X />
              </button>
            </div>
            <article key={tab}>
              {tab === 20 ? (
                <Council
                  f={f}
                  now={now}
                  change={change}
                  visit={village}
                  show={(i) => (i === 17 ? arrange(slot) : show(i))}
                />
              ) : tab === 19 ? (
                <Journal f={f} now={now} change={change} show={show} />
              ) : tab === 18 ? (
                <div className="upgradeSheet">
                  <button onClick={() => show(5)}>
                    ‹ 장수록　·　
                    {f.towers.includes(id + 1) ? "출전 중" : "대기 중"}
                  </button>
                  <Portrait id={id} asc={f.asc[id]} />
                  <h2>
                    {names[id]}　Lv.{stat.lv}
                  </h2>
                  <small style={{ color: quality[tier(id)] }}>
                    {camp[side(id)]} · {grade[tier(id)]} · {styles[id].name}
                  </small>
                  <p>보유 군량 {f.coins}</p>
                  {hint && (
                    <div role="status" className="signature">
                      {hint}
                    </div>
                  )}{" "}
                  <button className="ascButton" onClick={() => show(15)}>
                    {names[id]} 각성　
                    {threshold(f, id).ok
                      ? "✦ 각성 가능"
                      : titles[f.asc[id]] + " · " + threshold(f, id).xp + "점"}
                    　›
                  </button>
                  <div className="officer">
                    <b>기본 능력</b>
                    <span>
                      {styles[id]?.weapon} · 공격 {ability.attack}
                    </span>
                  </div>
                  <div className="statline">
                    방어 {ability.defense}%　체력 {ability.hp}　지력{" "}
                    {ability.mind}%
                  </div>
                  <p>{passive(id)}</p>
                  <div className="signature">
                    <b>{talents[id]?.split("|")[0]}</b>{" "}
                    {talents[id]?.split("|")[1]}
                  </div>
                  {canPreview && (
                    <p className="comparePower">
                      강화 후 공격 {ability.attack} → {better.attack}　체력{" "}
                      {ability.hp} → {better.hp}　개인 전투력 +
                      {might(preview, id) - might(f, id)}
                    </p>
                  )}
                  <div className="duo">
                    <button
                      disabled={stat.lv >= 15 || f.coins < stat.cost}
                      onClick={() => {
                        change(["levelHero", id]);
                        hintFor(
                          names[id] +
                            " Lv." +
                            (stat.lv + 1) +
                            " · 개인 전투력 +" +
                            (might(preview, id) - might(f, id)),
                        );
                        if (audio) cue("win");
                      }}
                    >
                      {tr("강화")} {stat.lv >= 15 ? "최대" : stat.cost}
                    </button>
                    <button
                      disabled={f.gear[id] >= 5 || f.coins < gearCost(f, id)}
                      onClick={() => {
                        change(["gear", id]);
                        hintFor(
                          "무기 +" +
                            (f.gear[id] + 1) +
                            " · 피해와 체력, 사거리 상승",
                        );
                      }}
                    >
                      무기 +{f.gear[id]} ·{" "}
                      {f.gear[id] === 5 ? "최대" : gearCost(f, id)}
                    </button>
                  </div>
                  {histories[id] && <p>{histories[id]}</p>}
                  <button onClick={() => show(16)}>전우와 열전 ›</button>
                </div>
              ) : tab === 17 ? (
                <Formation
                  f={f}
                  start={position}
                  smart={smart}
                  change={change}
                  done={(saved) => {
                    show(-1);
                    if (saved) hintFor("진형을 적용했습니다");
                  }}
                />
              ) : tab === 16 ? (
                <Chronicle f={f} change={change} />
              ) : tab === 15 ? (
                <Awakening f={f} change={change} id={id} />
              ) : tab === 14 ? (
                <div className="worldMenu">
                  <Weekly f={f} now={now} change={change} />
                  <button
                    className="row"
                    disabled={f.cleared < 3 || f.floor >= 32}
                    onClick={() => launch(undefined, true)}
                  >
                    <Art tile={35} />
                    시련의 탑
                    <b>
                      {f.floor >= 32
                        ? "정상 정복"
                        : f.cleared < 3
                          ? "3전 돌파 시 개방"
                          : f.floor + 1 + "층 도전 ›"}
                    </b>
                  </button>
                  <p>
                    1층은 5전, 2층은 10전의 적이 등장합니다. 첫 돌파 군량{" "}
                    {60 + f.floor * 10} · 짝수 층 모집권 1장
                  </p>
                  {[0, 1, 2, 3].map((i) => {
                    return (
                      <button className="row" key={i} onClick={() => show(i)}>
                        <Art tile={[32, 33, 34, 36][i]} />
                        {tr(labels[i])}
                        <b>
                          {
                            [
                              "최고 기록",
                              "영토 쟁탈",
                              "합동 토벌",
                              "동일 조건",
                            ][i]
                          }{" "}
                          ›
                        </b>
                      </button>
                    );
                  })}
                </div>
              ) : tab === 13 ? (
                <>
                  <Inbox f={f} change={change} member={member} />
                  <Mail now={now} f={f} change={change} />
                </>
              ) : tab === 12 ? (
                <>
                  <div className="sessionTools">
                    <button onClick={() => setSession("exit")}>
                      <Power size={17} />
                      게임 종료
                    </button>
                    <button onClick={() => setSession("reset")}>
                      <RotateCcw size={17} />
                      완전 초기화
                    </button>
                  </div>
                  <a
                    href="/privacy"
                    style={{
                      display: "block",
                      padding: "14px 4px",
                      color: "#8ee9dc",
                      textAlign: "center",
                    }}
                  >
                    개인정보처리방침 · 계정 및 데이터 삭제
                  </a>
                  {stageUI.settings}
                  {member && <Operations />}
                  <button className="row" onClick={village}>
                    군영 · 장비와 원정
                  </button>
                </>
              ) : tab === 11 ? (
                <>
                  {!!(f.rareOrders + f.campOrders) && (
                    <div className="commandGrid">
                      {f.rareOrders > 0 && (
                        <button onClick={() => special("rareOrder")}>
                          <Art tile={37} />
                          희귀 이상 모집 ×{f.rareOrders}
                        </button>
                      )}
                      {f.campOrders > 0 && (
                        <button
                          disabled={f.banner < 0}
                          onClick={() => special("campOrder")}
                        >
                          <Art tile={46} />
                          {f.banner < 0
                            ? "아래 국가 선택"
                            : camp[f.banner] + " 모집 ×" + f.campOrders}
                        </button>
                      )}
                    </div>
                  )}
                  <Recruit
                    f={f}
                    cost={cost}
                    can={canDraw}
                    draw={draw}
                    change={change}
                  />
                </>
              ) : tab === 10 ? (
                <Camp f={f} now={now} change={change} />
              ) : tab === 9 ? (
                <Boutique
                  f={f}
                  now={now}
                  change={change}
                  shop={shop}
                  member={member}
                  account={accountOpen}
                  allow={status === "동기화됨"}
                />
              ) : tab === 8 ? (
                <Manual f={f} change={change} />
              ) : tab < 4 || tab === 21 ? (
                <Season
                  initial={tab === 21 ? 4 : tab}
                  openTab={(i) => show(i === 4 ? 21 : i)}
                  now={now}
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
                  grow={grow}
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
      {play &&
        (!auto || !!play.duel) &&
        !isReplay &&
        !paused &&
        boonReady(g) && (
          <div className="shade">
            <section className="tactics" role="dialog" aria-label="전장의 기회">
              <article>
                <small>전투 일시 정지</small>
                <h1>전장의 기회</h1>
                <p>이번 전투에 사용할 전술 하나를 선택하세요</p>
                <div className="tacticCards">
                  {g.options.map((i) => {
                    const [Icon, name, value, desc, tag, tone] = tactics[i];
                    return (
                      <button
                        key={i}
                        style={{ "--tone": tone } as React.CSSProperties}
                        onClick={() => cast(11 + i)}
                      >
                        <Art tile={[14, 10, 15, 6, 9][i]} />
                        <span>
                          <Icon />
                        </span>
                        <b>{name}</b>
                        <strong>{value}</strong>
                        <small>{desc}</small>
                        <em>{tag}</em>
                      </button>
                    );
                  })}
                </div>
              </article>
            </section>
          </div>
        )}
      {continuing && (
        <div className="shade">
          <button
            className="primary"
            onClick={() => {
              setChain(false);
              proceed(false);
            }}
          >
            다음 자유전투 준비 중 · 멈추기
          </button>
        </div>
      )}
      {result && !continuing && !purchased && (
        <div className="shade outcomeShade">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="outcomeTitle"
            className="victory outcome"
            data-won={result.won}
          >
            <article>
              <div className="outcomeBanner">
                <small>
                  {result.run?.replay
                    ? "다시 보기 종료"
                    : result.normal
                      ? result.chapterName + "　·　" + result.stage + "전"
                      : result.run
                        ? "천하 쟁패"
                        : "시련의 탑"}
                </small>
                <h1 id="outcomeTitle">
                  {result.run && [1, 11].includes(result.run.run.mode)
                    ? "토벌 결과"
                    : tr(result.won ? "전투 승리" : "전열 재정비")}
                </h1>
                {result.normal && result.stars > 0 && (
                  <div
                    className="battleStars"
                    aria-label={"별 " + result.stars + "개"}
                  >
                    {[0, 1, 2].map((i) => (
                      <Star
                        key={i}
                        aria-hidden="true"
                        fill={i < result.stars ? "currentColor" : "none"}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div className="outcomeBody">
                <div className="battleNumbers">
                  <span>
                    <Target />
                    {hud.kills} 처치
                  </span>
                  <span>
                    <Flame />
                    {hud.best} 연타
                  </span>
                  <span>
                    <Timer />
                    {(hud.tick / 20).toFixed(1)}초
                  </span>
                </div>
                {result.leader && result.stage > 2 && (
                  <div className="ace">최다 피해　{result.leader}</div>
                )}
                <div className="battleReport">
                  {result.report}
                  {result.normal &&
                    result.won &&
                    result.food !== null &&
                    opening[result.stage] && (
                      <div>첫 승 · {opening[result.stage]}</div>
                    )}
                  {result.run &&
                    !result.run.send &&
                    !result.run.replay &&
                    ![1, 11].includes(result.run.run.mode) && (
                      <div>연습전 · 순위와 보상에 반영되지 않습니다.</div>
                    )}
                  {result.normal && !result.won && <div>{result.advice}</div>}
                  {result.normal && (
                    <button
                      className="outcomeLink"
                      onClick={() => {
                        end(null);
                        show(result.won ? 20 : 17);
                      }}
                    >
                      {result.won
                        ? "오늘의 군령 · " +
                          tasks.score +
                          "점" +
                          (tasks.ready ? " 보상 받기" : " 확인")
                        : "진형 다시 배치"}{" "}
                      ›
                    </button>
                  )}
                  {result.task && <div>{result.task}</div>}
                </div>
                {result.normal &&
                  result.won &&
                  result.stage % 10 === 0 &&
                  result.stage <= 160 && (
                    <div className="scrollArt chapterScene ending">
                      <Portrait id={id} asc={f.asc[id]} />
                      {tales[result.stage / 10 - 1][2]}
                    </div>
                  )}
                {result.normal &&
                  result.won &&
                  result.stage === 2 &&
                  f.free > 0 && (
                    <button
                      className="study"
                      onClick={() => {
                        end(null);
                        show(11);
                      }}
                    >
                      무료 모집 · 동료 맞이하기 ›
                    </button>
                  )}
                {result.food === null && (
                  <div className="battleSummary">{result.summary}</div>
                )}
                {recruitId >= 0 && (
                  <button
                    className="joinedOfficer"
                    onClick={() => roll([recruitId])}
                    style={
                      { "--camp": hue[side(recruitId)] } as React.CSSProperties
                    }
                  >
                    <Portrait id={recruitId} asc={f.asc[recruitId]} />
                    <span>
                      <small>
                        {grade[tier(recruitId)]} 장수 영입 ·{" "}
                        {camp[side(recruitId)]}
                      </small>
                      <b>{names[recruitId]}</b>{" "}
                      {f.towers.includes(recruitId + 1) ? "출전 중" : "대기 중"}
                    </span>
                    <strong>영입 보기</strong>
                    <ChevronRight />
                  </button>
                )}
                {result.normal && (result.food !== null || points(f) > 0) && (
                  <div className="spoils">
                    {result.food !== null && (
                      <div>
                        <Art tile={6} />
                        군량 <b>+{result.food.toLocaleString()}</b>
                      </div>
                    )}
                    {points(f) > 0 && (
                      <button
                        onClick={() => {
                          end(null);
                          show(8);
                        }}
                      >
                        <BookOpen />
                        전군 훈련 <b>{points(f)}점</b>
                        <ChevronRight />
                      </button>
                    )}
                  </div>
                )}
                {result.normal &&
                  upgradeReady &&
                  (!result.won || result.stage === 1) && (
                    <button
                      className="outcomeLink"
                      onClick={() => {
                        end(null);
                        grow(f.towers[slot] - 1);
                      }}
                    >
                      <Zap />
                      {names[id]} 강화 · 공격 {ability.attack} → {better.attack}
                      <ChevronRight />
                    </button>
                  )}
                {result.normal && !result.won && (
                  <>
                    <Triage
                      f={f}
                      change={change}
                      show={(i) => {
                        end(null);
                        show(i);
                      }}
                    />
                    <button
                      className="outcomeLink"
                      onClick={() => {
                        end(null);
                        show(10);
                      }}
                    >
                      <Wheat />
                      군량 모으기
                      <ChevronRight />
                    </button>
                  </>
                )}
                {commit && result.run && <p>{commit}</p>}
                {result.run && commit.startsWith("등록 실패") && (
                  <button
                    className="outcomeLink"
                    onClick={() => publish(result.run!)}
                  >
                    기록 등록 재시도
                  </button>
                )}
                {result.normal && result.won && !member && f.peak >= 1 && (
                  <button className="outcomeLink" onClick={accountOpen}>
                    <Cloud />
                    간편 저장 <span>신화 포함 장수 1명 선택</span>
                    <ChevronRight />
                  </button>
                )}
                {result.run && (
                  <button
                    className="outcomeLink"
                    onClick={() => {
                      show(
                        result.run!.run.mode === 11
                          ? 21
                          : result.run!.run.mode > 1
                            ? 1
                            : result.run!.run.mode === 1
                              ? 2
                              : 0,
                      );
                      end(null);
                    }}
                  >
                    <Trophy />
                    전황과 순위 확인
                    <ChevronRight />
                  </button>
                )}
              </div>
              <footer className="outcomeActions">
                <button
                  className={result.normal ? "campReturn" : "primary"}
                  onClick={() => end(null)}
                >
                  {tr("진영으로")}
                </button>
                {result.normal && (
                  <button
                    className="primary"
                    onClick={() => {
                      if (result.won && !nextReady) end(null);
                      else launch();
                    }}
                  >
                    <Swords />
                    <span>
                      {!result.won
                        ? "바로 재도전"
                        : f.choice
                          ? "전술 선택"
                          : nextReady
                            ? "다음 전투"
                            : "전투 준비"}
                      {nextReady && (
                        <small>
                          {f.stage}전 · {stage.name}
                        </small>
                      )}
                    </span>
                    <ChevronRight />
                  </button>
                )}
              </footer>
            </article>
          </section>
        </div>
      )}
      {session && (
        <SessionDialog
          reset={session === "reset"}
          member={member}
          f={f}
          battle={
            !play ? "none" : play.duel || play.trial ? "special" : "normal"
          }
          close={() => setSession(null)}
          finish={async () => {
            if (
              play &&
              !play.duel &&
              !play.trial &&
              play.g.tick &&
              !play.g.end
            ) {
              checkpoint(play.f, play.g);
              if (savedTurn(play.f) !== play.g.tick)
                throw Error(
                  "전투를 저장하지 못했습니다. 기기 저장 공간을 확인하세요.",
                );
            }
            await finishGame(session === "reset");
          }}
        />
      )}
      {stageUI.overlay}
      {stageUI.intro === 0 && (
        <button
          className="resumeAccount"
          onClick={() => {
            accountOpen();
          }}
        >
          {tr("저장한 계정으로 시작")}
        </button>
      )}
      {ask && !play && !result && !member && tab < 0 && !rolled.length && (
        <aside className="saveAsk">
          <b>
            {f.cleared ? f.cleared + "전 돌파 · " : ""}장수{" "}
            {f.owned.filter(Boolean).length}명 보유
          </b>
          <p>첫 가입 시 원하는 장수 한 명을 지명하세요.</p>
          <button onClick={accountOpen}>기록 저장하기</button>
          <button
            onClick={() => {
              invite(false);
              localStorage.setItem(
                "stan.skips",
                String(Number(localStorage.getItem("stan.skips")) + 1),
              );
            }}
          >
            나중에
          </button>
        </aside>
      )}
      {purchased && (
        <Roll
          deploy={() => {
            end(null);
            reveal([]);
            arrange(slot, true);
          }}
          ids={rolled}
          f={f}
          exit={() => reveal([])}
        />
      )}
    </div>
  );
}
