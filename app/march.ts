import { markOrder } from "./logistics";
import { scores } from "./choreography";
import { role, legends } from "./citadel";
import { stars, storyEvent, chronicle } from "./campaign";
import { applyContact, technique, bias } from "./talent";
import { concord } from "./growth";
import { bonds, stats, rankOf, type Fort } from "./siege";
import { attributes, signature } from "./doctrine";
import { bossOf, recruitment } from "./heroes";
export const six = [24, 3, 2, 25, 22, 27];
import { styles } from "./moves";
export const tints = [
  "#ffdb62",
  "#57ffaf",
  "#ff703b",
  "#63dfff",
  "#ffac46",
  "#cb91ff",
  "#ff98bc",
];
export const chapters = [
  "황건적의 난",
  "동탁의 폭정",
  "호로관",
  "복양",
  "하비성",
  "관도대전",
  "장판파",
  "적벽대전",
  "동관",
  "합비",
  "한중",
  "맥성",
  "이릉",
  "남만",
  "오장원",
  "천하통일",
];
export const years = [
  184, 189, 190, 194, 198, 200, 208, 208, 211, 215, 219, 219, 222, 225, 234,
  280,
];
export const leaders =
  "장각 화웅 여포 여포 여포 원소 조조 조조 마초 장료 하후연 여몽 육손 맹획 사마의 왕준".split(
    " ",
  );
export const battles = [
  "탁현의 봉화",
  "복숭아밭의 맹세",
  "창고 탈환",
  "청주 구원",
  "장보의 요술",
  "광종 포위",
  "성벽 위의 불화살",
  "장량의 기습",
  "거록의 결전",
  "천공장군 장각",
];
const terrain = [
  ["황건적의 난", ""],
  ["낙양의 불길", "불길에 휩싸인 적이 빠르게 진군합니다."],
  ["호로관 결투", "여포의 정예대는 체력이 두 배입니다."],
  ["복양 매복", "기병이 성문 가까이에서 기습합니다."],
  ["하비 수공", "물살이 적의 이동을 늦추지만 방패병이 늘어납니다."],
  ["오소 군량고", "보급병을 처치하면 전군 기력이 회복됩니다."],
  ["백성 호위", "피란민을 지키세요. 성문 돌파 피해가 두 배입니다."],
  ["동남풍", "바람이 불 때 돌격하면 화공으로 추가 피해를 줍니다."],
  ["서량 철기", "기병이 빠른 속도로 몰려옵니다."],
  ["소요진 기습", "전열 바로 앞에서 기병이 나타납니다."],
  ["정군산 고지", "적 궁병의 사거리가 늘어납니다."],
  ["맥성 포위", "식량이 떨어지기 전 45초 안에 돌파하세요."],
  ["이릉 화계", "적 궁병의 불화살은 두 배 피해를 줍니다."],
  ["남만 밀림", "적의 중장병이 더 자주 출전합니다."],
  ["오장원 군량전", "45초 안에 위군을 격파하세요."],
  ["마지막 결전", "적 주력의 진군 속도와 공격력이 증가합니다."],
];
const tactics = [
  "황건의 선봉을 막아 탁현 백성의 퇴로를 열어라.",
  "빠른 기병을 막고 첫 동료와 함께 복숭아밭을 지켜라.",
  "군량을 훔쳐 달아나는 도적을 먼저 처치하라.",
  "방패를 든 병사를 돌파하고 청주를 구원하라.",
  "장보의 낙뢰가 보이면 사수로 피해를 줄이거나 기절로 끊어라.",
  "세 갈래로 쏟아지는 창병을 저지하라.",
  "집중 명령으로 후방의 화살비를 멈춰라.",
  "장량의 돌격을 견디고 포위망을 뚫어라.",
  "돌격으로 거록의 방패 부대를 뚫어라.",
  "장각의 요술을 끊고 태평도의 깃발을 꺾어라.",
];
const episodes = [
  "낙양의 밤/궁문 기습/옥새의 행방/서량병 돌파/태사의 칼날/화염 속 구출/성루의 궁수/추격대장/사수관 앞",
  "연합군 집결/산길의 복병/관문 봉쇄/적토마의 자취/서량의 선봉/삼면 압박/절벽의 화살/방천화극/세 형제의 맹세",
  "빈 성의 유인/전씨의 밀서/동문 잠입/횃불의 함정/성문 봉쇄/좁은 골목/지붕 위 매복/전위의 구원/불길을 넘어",
  "기수의 둑/밤의 도하/고립된 군량/수몰된 마을/수문 쟁탈/진흙 성벽/북문의 저격/갈라진 군심/백문루 아래",
  "백마의 구원/연진의 추격/오소의 위치/토산 공방/벼락 수레/지하의 습격/횃불과 곡창/원군 차단/관도 총공세",
  "당양의 피란/흩어진 가족/빈 수레/백마의 돌파/아두 구출/장판교의 함성/건너편 궁병/끊어진 다리/마지막 피란선",
  "강동의 결의/수상 정찰/짚단의 배/연환의 계책/고육의 밤/동남풍/불붙은 함대/오림의 패주/화용도",
  "서량의 깃발/황하 도하/모래 둑/얼어붙은 성채/백포의 장수/기마 추격/강가의 활시위/갈라진 동맹/관중 진입",
  "성외의 출격/팔백 결사대/다리 확보/오군의 전진/장료의 기습/포위망 탈출/나루 사격/무너진 교각/귀환선",
  "양평관/한수의 정찰/곡창 습격/산길 확보/고지 쟁탈/북소리 셋/산등성이의 활/조조의 원군/금빛 화살",
  "번성의 장마/물에 갇힌 진영/백의의 도하/형주의 위기/끊긴 원군/좁아진 포위망/맥성의 노을/돌파 시도/마지막 깃발",
  "백제의 출정/협곡의 복병/긴 진영/산림의 더위/굳게 닫힌 영채/변하는 바람/불화살/무너진 연영/퇴로 사수",
  "남쪽의 안개/독천/밀림의 길/덩굴 방패/코끼리 부대/강변 매복/불의 골짜기/여섯 번째 약속/마지막 회담",
  "기산의 길/위수의 정찰/목우유마/둔전 사수/침묵의 진영/군량의 한계/별 아래 화살/꺼진 등불/남겨진 명령",
  "서진의 출병/상류의 전함/강을 막는 쇠사슬/불타는 뗏목/나루의 수비대/수군 돌파/건업의 성루/마지막 결사대/항복의 깃발",
].map((row) => row.split("/"));
export function chapter(n: number) {
  const c = Math.min(15, Math.floor((n - 1) / 10)),
    j = (n - 1) % 10;
  return {
    c,
    j,
    year: years[c],
    chapter: chapters[c],
    name: c
      ? j === 9
        ? chapters[c] + " · " + leaders[c]
        : episodes[c - 1][j]
      : battles[j],
    boss:
      j === 9
        ? leaders[c]
        : !c && j === 4
          ? "장보"
          : !c && j === 7
            ? "장량"
            : j === 4 || j === 7
              ? "부장"
              : "",
    story: c ? terrain[c].join(" · ") : tactics[j],
  };
}
export function enlist(f: Fort, choose = false) {
  f.reform = true;
  if (f.expedition) return;
  f.expedition = true;
  // Keep earned ranks, remapping the old 4x4 grid into contiguous attribute levels.
  const counts = [0, 0, 0, 0];
  f.learned = f.learned.map((n) => {
    const i = [2, 0, 1, 0, 0, 0, 3, 0, 3, 3, 3, 3, 1, 1, 2, 1][n] ?? n % 4;
    return counts[i]++ * 4 + i;
  });
  if (f.army) return;
  f.army = true;
  if (f.draws || f.wave > 1 || f.towers.filter(Boolean).length > 1) return;
  f.owned.fill(0);
  f.seen.fill(0);
  f.towers.fill(0);
  f.coins = 20;
  f.choosingFirst = choose;
  recruit(f, choose ? 0 : 1);
}
export function recruit(f: Fort, grade: number) {
  const all = recruitment(f.expanded)[grade],
    available = all.filter((n) => !f.owned[n]);
  const list = available.length ? available : all;
  f.seed = (f.seed * 16807) % 2147483647;
  const id = list[f.seed % list.length];
  f.owned[id]++;
  f.seen[id]++;
  f.last = id;
  const slot = [1, 4, 2, 3, 0, 5].find((i) => !f.towers[i]);
  if (!f.manualRewards && slot !== undefined && !f.towers.includes(id + 1))
    f.towers[slot] = id + 1;
}
export const recruitGrade = (w: number) =>
  w % 10 === 0 ? 3 : w === 1 ? 1 : w === 3 || w === 5 || w === 8 ? 2 : 0;
export function kind(id: number) {
  return styles[id]?.role ?? 0;
}
export function unit(
  id: number,
  i: number,
  x: number,
  y: number,
  max: number,
  enemy = false,
) {
  return {
    id,
    i,
    x,
    y,
    max,
    hp: max,
    enemy,
    dealt: 0,
    swings: 0,
    ward: 0,
    resolved: false,
    home: x,
    base: y,
    k: enemy ? id : kind(id),
    walk: 0,
    wind: 0,
    stun: 0,
    delay: 0,
    flash: 0,
    dead: 0,
    ice: 0,
    skill: 0,
    motion: 0,
    facing: enemy ? -1 : 1,
    dx: 0,
    target: -1,
    slow: 0,
    kills: 0,
    assist: -1,
    hurt: 0,
    block: 0,
    volleys: 0,
    parry: 0,
    shot: 0,
    energy: 100,
    lock: 0,
  };
}
export type Unit = ReturnType<typeof unit>;
export type FX = {
  kind: number;
  x: number;
  y: number;
  u: number;
  v: number;
  time: number;
  life: number;
  damage: number;
  crit: boolean;
  style: number;
};
export const lanes = [239, 339, 438];
export const spots = [
  [229, 215],
  [355, 328],
  [456, 439],
  [466, 214],
  [227, 438],
  [111, 326],
];
export function encounter(w: number) {
  return w % 10 === 0
    ? "결전"
    : [5, 8].includes(w % 10)
      ? "전술전"
      : "자유전투";
}
export const supportNames = [
  "지원 없음",
  "공격력 +10%",
  "체력 +15%",
  "시작 기력 +20",
];
import { partner, combine, firstSpoils, oaths } from "./oath";
export function begin(f: Fort, vanguard = false) {
  vanguard = vanguard && f.mode === "normal";
  const w = f.mode === "normal" ? f.stage : f.wave,
    stage = chapter(w),
    raid = f.mode === "raid";
  const dynasty = !!(vanguard && f.dynasty);
  const modernCamp = !!(dynasty && f.campRules),
    command = modernCamp && f.officer ? role(f.officer - 1) : -1;
  const group = bonds(f);
  const harmony = concord(f).length;
  const support = vanguard ? f.support || 0 : 0;
  const bonuses = f.towers.map((v) => {
    const a = attributes(f, Math.max(0, v - 1));
    if (dynasty && v && f.horse && f.horse === v) {
      if (!modernCamp || !f.steed) a.hp = Math.round(a.hp * 1.08);
      else if (f.steed === 1) a.attack = Math.round(a.attack * 1.08);
    }
    if (v && command === 1) a.attack = Math.round(a.attack * 1.05);
    if (v && command === 2) a.hp = Math.round(a.hp * 1.07);
    if (v && support === 1) a.attack = Math.round(a.attack * 1.1);
    if (v && support === 2) a.hp = Math.round(a.hp * 1.15);
    return a;
  });
  const event = vanguard ? storyEvent(f, stage.c) : "";
  const heroes = f.towers.map((v, i) => {
    const u = unit(
      v - 1,
      i,
      ...(spots[i] as [number, number]),
      v ? bonuses[i].hp : 0,
    );
    if (!v) u.hp = 0;
    u.energy = f.epic ? 35 : 100;
    if (vanguard && v) u.energy += (event ? 15 : 0) + (w === 2 ? 32 : 0);
    if (v && support === 3) u.energy = Math.min(100, u.energy + 20);
    if (v && command === 0) u.energy = Math.min(100, u.energy + 10);
    if (v && modernCamp && f.steed === 2 && v === f.horse)
      u.energy = Math.min(100, u.energy + 25);
    return u;
  });
  const count = raid
    ? 1
    : f.mode === "normal"
      ? Math.min(40, 6 + w * 2 + stage.c)
      : Math.min(14 + w + stage.c, 40);
  const boss = raid
    ? bossOf(f.day)
    : f.mode === "contest"
      ? w % 3 === 0
        ? "황건 대장"
        : ""
      : !f.reform && w > 10 && stage.j === 7
        ? ""
        : stage.boss;
  const foes = Array.from({ length: count }, (_, i) => {
    const k =
      boss && i === count - 1
        ? 5
        : i === 4 && stage.j === 2
          ? 6
          : i % 5 === 2 && w >= 2
            ? 1
            : i % 4 === 3 && w >= 3
              ? 2
              : i % 5 === 4 && w >= 4
                ? 3
                : i % 4 === 1 && w >= 6
                  ? 4
                  : 0;
    const hp = raid
      ? 1e7
      : Math.round(
          (f.mode === "normal"
            ? [0, 16, 31, 48, 74, 103, 146, 200, 249, 310, 384][
                Math.min(10, w)
              ] *
              (f.reform
                ? w < 10
                  ? w === 5
                    ? 1.09
                    : w === 8
                      ? 0.98
                      : w === 9
                        ? 0.75
                        : w >= 6
                          ? 0.87
                          : 1
                  : w === 10
                    ? 0.77
                    : (0.58 + 0.035 * (w - 10) + 0.00041 * (w - 10) ** 2) *
                      (w % 10 === 0
                        ? 1.22 + Math.min(2.6, Math.max(0, w - 30) * 0.025)
                        : w % 10 === 5 || w % 10 === 8
                          ? 1 + Math.min(1.35, Math.max(0, w - 20) * 0.013)
                          : 0.75)
                : 1.036 ** Math.min(160, Math.max(0, w - 10)))
            : 46 * 1.18 ** (w - 1)) *
            (k === 5 ? (w === 10 ? 9 : 7) : k === 3 ? 1.7 : k === 1 ? 0.72 : 1),
        );
    const u = unit(
      k,
      i,
      raid ? 740 : (i < 3 ? 637 : 839) + (i % 3) * 47,
      raid ? 350 : lanes[(i + w) % 3] + ((i % 3) - 1) * 9,
      hp,
      true,
    );
    if (f.mode === "normal") {
      const c = stage.c;
      if (k !== 5) {
        if (([4, 13].includes(c) && i % 3 === 0) || (w === 9 && i % 4 === 0))
          u.k = u.id = 3;
        if ((c === 8 && i % 3 === 0) || (w === 6 && i % 4 === 0))
          u.k = u.id = 1;
        if (([10, 12].includes(c) && i % 4 === 0) || (w === 7 && i % 3 === 0))
          u.k = u.id = 2;
        if (c === 5 && i % 8 === 0) u.k = u.id = 6;
        if ([3, 9].includes(c) && i % 6 === 3) {
          u.x = 515;
          u.k = u.id = 1;
        }
        if (c === 2 && u.k === 3) u.max = u.hp *= 2;
      }
    }
    u.delay = i * (f.mode === "normal" && w <= 3 ? 24 : 14);
    if (vanguard) {
      if (dynasty && w === 8)
        u.max = u.hp = Math.round(u.max * (k === 5 ? 0.85 : 0.97));
      if (w === 4 && k === 2) u.delay = Math.max(0, u.delay - 36);
      if (w === 5 && k !== 5) u.max = u.hp = Math.round(u.max * 0.88);
      if (w === 5 && k === 5) u.max = u.hp = Math.round(u.max * 0.84);
      if (w === 7 && i === 2) u.id = u.k = 2;
      if (w === 10 && [count - 2, count - 3].includes(i)) u.delay = 9999;
    }
    return u;
  });
  return {
    dynasty,
    modernCamp,
    plan: modernCamp ? f.plan : 0,
    planTick: 0,
    planMarks: [] as { x: number; y: number }[],
    mountStyle: modernCamp ? f.steed : 0,
    aimId: -1,
    waves: [] as {
      due: number;
      victim: number;
      power: number;
      force: number;
    }[],
    mount: dynasty ? f.horse : 0,
    oath: -1,
    oathUsed: false,
    injury: [0, 0, 0],
    finalBlow: 0,
    fireUntil: 0,
    fireX: 0,
    linkedUntil: 0,
    vanguard,
    support,
    event,
    casts: 0,
    charged: false,
    focused: false,
    perfect: 0,
    parries: 0,
    crits: 0,
    heroes,
    foes,
    w,
    newRaid: raid && !!f.raidRules,
    campaign: f.mode === "normal",
    region: f.mode === "normal" ? stage.c : 0,
    limit: raid
      ? 400
      : f.mode === "normal" && [11, 14].includes(stage.c)
        ? 900
        : 1200,
    raid,
    boss,
    group,
    attrs: f.towers.map((v, i) => ({
      ...stats(v, f),
      asc: v ? f.asc[v - 1] || 0 : 0,
      rank: f.reform && v ? rankOf(f.owned[v - 1]) : 0,
      reach: f.reform && v ? f.gear[v - 1] * 4 : 0,
      ...bonuses[i],
    })),
    costume: f.mode === "normal" ? f.costume : 0,
    modern: f.reform && f.mode === "normal",
    counter: 0,
    ordersUsed: 0,
    blocked: 0,
    order: 0,
    orderUntil: 0,
    nextOrder: 0,
    focus: -1,
    boon: -1,
    options: [
      0,
      1 + ((f.origin + w * 3 + f.reinforce) % 2),
      3 + ((Math.floor(f.origin / 2) + w + f.reinforce) % 2),
    ],
    boltsTaken: 0,
    bossHits: 0,
    firstLoss: 0,
    tick: 0,
    life: 100,
    peakHit: 0,
    hits: 0,
    strike: 0,
    combo: 0,
    best: 0,
    lastHit: 0,
    damage: 0,
    kills: 0,
    loot: 0,
    fallen: [] as number[],
    lanternUsed: false,
    lantern: 0,
    events: [] as number[],
    effects: [] as FX[],
    end: false,
    won: false,
    harmony,
    epic: f.epic,
    impact: 0,
    impactX: 0,
    impactY: 0,
    impactCount: 0,
    contacts: [] as { at?: number; i: number; x: number; y: number }[],
    breaks: 0,
    shake: 0,
    freeze: 0,
    banner: 0,
    caster: 0,
    casterId: 0,
    origin: 0,
    incoming: [] as {
      a: Unit;
      b: Unit;
      style: number;
      damage: number;
      type: number;
      ice: boolean;
      force: number;
      chill: number;
      interrupt: number;
      left: number;
      time: number;
    }[],
    cool: 0,
    warning: 0,
    thunder: 0,
    score: 0,
  };
}
export type Match = ReturnType<typeof begin>;
function fx(
  g: Match,
  k: number,
  a: Unit,
  b: Unit,
  t: number,
  style: number,
  damage = 0,
  crit = false,
) {
  g.effects.push({
    kind: k,
    x: a.x,
    y: a.y - 44,
    u: b.x,
    v: b.y - 43,
    time: t,
    life: t,
    damage,
    crit,
    style,
  });
}
function ultimateContact(
  f: Fort,
  g: Match,
  a: Unit,
  e: Unit,
  power: number,
  force: number,
) {
  const k = g.caster,
    combo = k === 6,
    has = (key: string) => signature(a.id).includes(key);
  fx(g, 2, a, e, 9, k);
  if (has("빙") || f.arts[2] === 1) e.ice = 60;
  if (g.dynasty && a.id === 27) e.ice = Math.max(e.ice, 45);
  if (g.oath === 2 || g.oath === 7) e.stun = 60;
  if (
    k === 2 ||
    k === 5 ||
    combo ||
    g.oath === 2 ||
    g.oath === 6 ||
    (g.dynasty && a.id === 38)
  ) {
    if (g.modern && e.k === 5 && e.wind) {
      g.blocked++;
      g.counter = 85;
    }
    e.stun = Math.max(e.stun, has("봉") ? 64 : 44);
    e.wind = 0;
    g.warning = 0;
  }

  hit(g, a, e, power, k, force);
}
export function raidWeakness(boss: string, role: number) {
  return boss === "여포"
    ? role === 2
    : boss === "동탁"
      ? role >= 4
      : boss === "장각"
        ? role < 2
        : role === 3;
}
function hit(
  g: Match,
  a: Unit,
  b: Unit,
  value: number,
  style: number,
  force = 0,
) {
  if (b.hp <= 0) return;
  if (g.newRaid && b.enemy && !a.enemy) {
    const weak = raidWeakness(g.boss, a.k);
    if (weak) value *= 1.25;
  }
  if (g.dynasty && !a.enemy && b.enemy) {
    if (g.order === 10 && b.i === g.focus) value *= b.k === 2 ? 1.65 : 1.22;
    if (g.order === 8 && b.k === 3) value *= 1.4;
    if (g.fireUntil > g.tick && Math.abs(b.x - g.fireX) < 145) value *= 1.25;
    if (g.linkedUntil > g.tick) value *= 1.18;
  }
  const crit = !a.enemy && (g.tick * 13 + a.i * 7 + b.i) % 7 === 0;
  if (b.enemy && b.k === 5 && g.campaign && b.wind > 0)
    value *= g.modern ? 0.25 : 0.4;
  if (
    g.epic &&
    !a.enemy &&
    b.enemy &&
    b.k === 5 &&
    g.breaks < 2 &&
    b.hp > 0 &&
    b.hp - value <= b.max * (0.66 - 0.33 * g.breaks)
  ) {
    g.breaks++;
    if (g.vanguard) {
      if (g.w === 10) {
        const add = g.foes[g.foes.length - 1 - g.breaks];
        add.delay = 1;
        add.x = 865;
      }
      if ([1, 4, 10].includes(g.region)) b.ward = 48;
      if ([2, 3, 8].includes(g.region)) b.dx = -32;
      if ([5, 13].includes(g.region))
        for (const h of g.foes)
          if (h.hp && h.k !== 5)
            h.hp = Math.min(h.max, h.hp + Math.round(h.max * 0.3));
      if ([7, 12].includes(g.region))
        for (const h of g.heroes) if (h.hp) h.slow += 14;
      if (g.region === 14) b.ice = 0;
    }
    b.stun = Math.max(b.stun, 18);
    g.counter = Math.max(g.counter, 35);
  }
  if (g.modern && b.enemy && b.k === 5) {
    if (g.counter > 0) value *= 2.2;
    else if (g.w > 10 && g.limit > 900) value *= g.w >= 60 ? 0.68 : 0.88;
  }
  if (!b.enemy) {
    value *= g.region === 12 && a.k === 2 ? 2 : g.region === 15 ? 1.3 : 1;
    value *=
      (1 - g.attrs[b.i].defense / 100) *
      (g.heroes.some((h) => h.hp > 0 && h.id === 24) ? 0.9 : 1) *
      (g.order === 9 ? 0.45 : g.order === 8 ? 1.25 : 1) *
      (g.boon === 1 ? 0.65 : 1);
    if (g.plan === 3 && a.k === 2) value *= 0.55;
    if (g.dynasty && a.k === 2 && g.focus === a.i) value *= 0.45;
    if (a.k === 5) {
      g.bossHits++;
      if (b.id === 38) value *= 0.5;
    }
    if (a.k === 2) g.boltsTaken++;
  } else if (!a.enemy)
    value *=
      (g.order === 8
        ? g.region === 7 && g.tick % 200 < 100
          ? 2.5
          : 1.65
        : g.order === 9
          ? 0.75
          : 1) * (g.boon === 0 ? 1.4 : 1);
  if (g.vanguard && b.ward > 0) {
    value *= 0.48;
    b.ward = 0;
    b.parry = 12;
    b.block = 1;
    g.parries++;
  }
  const n = Math.max(1, Math.round(value * (crit ? 1.65 : 1)));
  if (!a.enemy) {
    g.peakHit = Math.max(g.peakHit, Math.min(b.hp, n));
    a.dealt += Math.min(b.hp, n);
    g.damage += Math.min(b.hp, n);
    g.hits++;
    if (crit) g.crits++;
    g.strike = styles[a.id]?.role === 4 ? 3 : crit ? 2 : a.id % 2;
    g.combo = g.tick - g.lastHit < 34 ? g.combo + 1 : 1;
    g.lastHit = g.tick;
    g.best = Math.max(g.combo, g.best);
  }
  if (a.enemy && !b.enemy)
    g.injury[a.k === 5 ? 2 : a.k === 2 ? 1 : 0] += Math.min(n, b.hp);
  b.hp = Math.max(0, b.hp - n);
  b.hurt += n;
  b.flash = 3;
  if (b.k !== 5 || !b.enemy) {
    b.dx = (b.enemy ? 1 : -1) * (force || 2);
    if (force) b.stun = Math.max(b.stun, 8);
  }
  fx(g, 0, a, b, 14, style, n, crit);
  if (crit && !a.enemy && g.tick - g.thunder > 10) {
    g.freeze = Math.max(g.freeze, g.vanguard && force ? 2 : 1);
    g.thunder = g.tick;
  }
  if (crit || force) g.shake = Math.max(g.shake, force ? 6 : 3);
  if (!b.hp) {
    if (g.dynasty && b.enemy && b.k === 5) {
      g.finalBlow = 12;
      g.freeze = Math.max(5, g.freeze);
    }
    b.dead = b.enemy ? 16 : 1;
    if (!b.enemy) {
      if (!g.fallen.length) g.firstLoss = g.tick;
      g.fallen.push(b.i);
      b.energy = 0;
    }
    b.shot = 0;
    b.wind = 0;
    b.stun = 0;
    b.skill = 0;
    b.block = 0;
    b.parry = 0;
    if (b.enemy) fx(g, 3, a, b, 14, style);
    if (b.enemy) {
      g.kills++;
      a.kills++;
      if (g.vanguard && (a.id === 7 || a.id === 3))
        for (const h of g.heroes)
          if (h.hp && (a.id === 7 || a === h))
            h.energy = Math.min(
              h.lock ? 99 : 100,
              h.energy + (a.id === 7 ? 4 : 6),
            );
      if (g.vanguard && b.k === 5 && g.w === 10)
        for (const h of g.foes) if (h.delay > 1200) h.delay = 1;
      if (a.id === 7) a.energy = Math.min(100, a.energy + (g.epic ? 8 : 25));
      if (b.k === 6) {
        g.loot += 35;
        if (g.region === 5)
          for (const h of g.heroes)
            if (h.hp > 0)
              h.energy = g.epic ? Math.min(100, h.energy + 18) : 100;
      }
    }
  }
}
const alive = (u: Unit) => u.hp > 0 && (!u.enemy || u.delay <= 0);
export function lanternTarget(g: Match) {
  if (
    !g.campaign ||
    g.w % 10 !== 0 ||
    g.end ||
    g.cool ||
    g.lanternUsed ||
    !g.foes.some((e) => e.k === 5 && alive(e))
  )
    return;
  const survivors = g.heroes.filter(alive),
    last = g.heroes[g.fallen.at(-1) ?? -1];
  if (
    survivors.length === 1 &&
    survivors[0].id === 27 &&
    survivors[0].energy >= 100 &&
    last?.dead &&
    !last.hp
  )
    return last;
}
const priority = (u: Unit) =>
  u.k === 5 ? 4 : u.k === 2 ? 3 : u.k === 6 ? 2 : 0;
const distance = (a: Unit, b: Unit) =>
  Math.hypot(a.x - b.x, (a.y - b.y) * 1.35);
export function decodeEvent(n: number): [number, number] {
  // Explicit focus uses a separate range, with up to 40 enemies per encounter.
  if (n >= 33000)
    return [Math.floor((n - 33000) / 40), 20 + ((n - 33000) % 40)];
  return [Math.floor((n % 20000) / 10), Math.floor(n / 20000) * 10 + (n % 10)];
}
export function automatic(g: Match) {
  if (boonReady(g)) return 11;
  if (g.cool || g.warning || g.tick < 38 || !g.foes.some(alive)) return -1;
  const prev = g.events
    .map(decodeEvent)
    .reverse()
    .find(([, i]) => i <= 6);
  if (
    prev &&
    g.tick - prev[0] < (g.epic ? (g.boss ? 235 : 150) : g.boss ? 190 : 116)
  )
    return -1;
  const u = g.heroes
    .filter((u) => alive(u) && !u.lock && u.energy >= 100)
    .sort((a, b) => g.attrs[b.i].attack - g.attrs[a.i].attack)[0];
  return u?.i ?? -1;
}
export function boonReady(g: Match) {
  return (
    !g.end &&
    g.campaign &&
    g.w >= 3 &&
    g.boon < 0 &&
    (!g.epic || !g.banner) &&
    g.events.length < 50 &&
    g.kills >= Math.ceil(g.foes.length / 3)
  );
}
function teamHasCommander(g: Match) {
  return g.heroes.some((h) => h.id === 7 && alive(h));
}
export function advance(f: Fort, g: Match, skill = -1) {
  if (g.end) return;
  if (g.events.length >= 50) skill = -1;
  const rescue = skill === 7 ? lanternTarget(g) : undefined;
  g.tick++;
  if (g.counter > 0) g.counter--;
  g.lantern = Math.max(0, g.lantern - 1);
  g.shake *= 0.69;
  g.cool = Math.max(0, g.cool - 1);
  g.finalBlow = Math.max(0, g.finalBlow - 1);
  g.banner = Math.max(0, g.banner - 1);
  g.effects = g.effects.filter((e) => --e.life > 0);
  for (const e of g.foes) if (e.delay > 0) e.delay--;
  const enemies = g.foes.filter(alive);
  function queue(
    a: Unit,
    b: Unit,
    style: number,
    damage: number,
    type: number,
    ice = false,
    force = 0,
    interrupt = 0,
    chill = 0,
  ) {
    const time = style === 4 ? Math.max(4, Math.ceil(distance(a, b) / 85)) : 5;
    g.incoming.push({
      a,
      b,
      style,
      damage,
      type,
      ice,
      force,
      interrupt,
      chill,
      time,
      left: time,
    });
  }
  if (g.tick >= g.orderUntil) {
    g.order = 0;
    g.focus = -1;
  }
  if (g.order === 10 && !enemies.some((e) => e.i === g.focus))
    g.focus =
      [...enemies].sort((a, b) => priority(b) - priority(a) || a.x - b.x)[0]
        ?.i ?? -1;
  const marked =
    skill >= 20 ? enemies.find((e) => e.i === skill - 20) : undefined;
  if (
    ((skill >= 8 && skill <= 10) || marked) &&
    g.tick >= g.nextOrder &&
    enemies.length
  ) {
    g.ordersUsed++;
    if (skill === 8) g.charged = true;

    g.order = marked ? 10 : skill;
    g.orderUntil = g.tick + 80;
    g.nextOrder = g.tick + (g.dynasty && teamHasCommander(g) ? 150 : 180);
    if (g.dynasty && skill === 8 && g.counter > 0)
      g.counter = Math.max(100, g.counter);
    if (g.dynasty && skill === 8 && g.w === 10 && g.breaks > 0)
      g.counter = Math.max(75, g.counter);
    if (g.dynasty && skill === 8 && g.w === 6)
      for (const h of g.heroes.filter(alive)) h.ward = 65;
    if (g.dynasty && skill === 8)
      for (const h of g.heroes.filter(alive)) h.slow = 0;
    if (skill === 10)
      g.focus = [...enemies].sort(
        (a, b) => priority(b) - priority(a) || a.x - b.x,
      )[0].i;
    if (skill === 10 || marked)
      g.focused ||=
        g.w !== 4 || (marked ?? enemies.find((e) => e.i === g.focus))?.k === 2;
    if (marked) {
      g.focus = marked.i;
      g.events.push(33000 + g.tick * 40 + marked.i);
    } else
      g.events.push(g.tick * 10 + (skill % 10) + (skill >= 10 ? 20000 : 0));
  }
  if (skill >= 11 && g.options.includes(skill - 11) && boonReady(g)) {
    g.boon = skill - 11;
    if (g.boon === 3)
      for (const h of g.heroes.filter(alive))
        h.hp = Math.min(h.max, h.hp + Math.round(h.max * 0.55));
    if (g.boon === 4)
      for (const e of enemies) {
        e.wind = 0;
        e.stun = 60;
        if (e.k === 5) g.warning = 0;
      }
    g.events.push(20000 + g.tick * 10 + (skill % 10));
  }

  g.incoming = g.incoming.filter((s) => {
    if (!alive(s.b)) return false;
    if (--s.left > 0) return true;
    fx(g, s.type, s.a, s.b, 6, s.style);
    if (s.ice) s.b.ice = 45 + f.buff[5] * 40;
    const defend = s.a.enemy && s.style === 4 && s.b.k < 4;
    if (defend) {
      g.parries++;
      s.b.parry = 12;
      s.b.block = 1;
    }
    applyContact(g, s.b, s.interrupt, s.chill);
    hit(
      g,
      s.a,
      s.b,
      s.damage * (defend ? 0.35 : 1),
      s.style,
      g.vanguard && !s.a.enemy && s.a.id === 46 && distance(s.a, s.b) > 300
        ? 3
        : s.force,
    );
    if (s.type === 2) g.shake = 6;
    return false;
  });
  if (rescue && lanternTarget(g) === rescue) {
    const sage = g.heroes.find(alive)!;
    sage.energy = 0;
    g.lanternUsed = true;
    g.lantern = g.cool = 24;
    rescue.hp = Math.ceil(rescue.max * 0.3);
    rescue.dead = rescue.ice = rescue.flash = rescue.slow = 0;
    g.events.push(g.tick * 10 + 7);
  }
  const team = g.heroes.filter(alive);
  if (g.plan && !g.planTick && team.length && enemies.some(alive)) {
    const aliveFoes = enemies.filter(alive);
    let marks = aliveFoes.filter((e) => e.k === (g.plan === 4 ? 1 : 2));
    if (g.plan === 1 || g.plan === 4) {
      if (
        !marks.length &&
        !g.foes.some((e) => e.hp && e.k === (g.plan === 4 ? 1 : 2))
      )
        marks = aliveFoes.slice(0, 2);
    } else if (g.plan === 2)
      marks =
        g.tick >= 160 ? aliveFoes.sort((a, b) => b.x - a.x).slice(0, 3) : [];
    else if (g.plan === 5)
      marks = [aliveFoes.find((e) => e.k === 5) ?? marks[0] ?? aliveFoes[0]];
    else marks = aliveFoes;
    if (marks.length) {
      g.planTick = g.tick;
      g.planMarks = (g.plan === 3 ? team : marks).map((e) => ({
        x: e.x,
        y: e.y,
      }));
      for (const e of marks) {
        if (g.plan === 3) continue;
        if (g.plan === 1) {
          g.fireX = e.x;
          g.fireUntil = g.tick + 45;
        }
        if (g.plan === 4) e.x = Math.max(260, e.x - 150);
        if (g.plan !== 1) {
          e.stun = g.plan === 4 ? 60 : 40;
          e.wind = 0;
        }
        if (g.plan !== 4) {
          fx(g, 2, team[0], e, 9, 2);
          hit(
            g,
            team[0],
            e,
            e.max *
              (e.k === 5
                ? 0.06
                : g.plan === 1
                  ? 0.32
                  : g.plan === 2
                    ? 0.22
                    : 0.4),
            2,
            6,
          );
        }
      }
    }
  }
  for (const wave of g.waves.filter((w) => w.due === g.tick)) {
    const e = g.foes[wave.victim],
      a = g.heroes[g.origin];
    if (!alive(e)) continue;
    const before = g.damage;
    g.contacts.push({ i: e.i, x: e.x, y: e.y - 48, at: g.banner });
    g.impactCount = g.contacts.length;
    ultimateContact(f, g, a, e, wave.power, wave.force);
    g.impact += g.damage - before;
  }
  if (g.waves.length) g.waves = g.waves.filter((w) => w.due > g.tick);

  const actor = g.heroes[skill],
    combo =
      skill === 6 &&
      !g.dynasty &&
      g.group.linked[1] &&
      [24, 2, 3].every((id) =>
        team.some((u) => u.id === id && !u.lock && u.energy >= 100),
      );
  if (
    !g.cool &&
    enemies.some(alive) &&
    (combo || (actor && alive(actor) && !actor.lock && actor.energy >= 100))
  ) {
    const a = combo ? team.find((u) => u.id === 24)! : actor;
    const k = combo ? 6 : a.k;
    if (combo)
      team
        .filter((u) => [24, 2, 3].includes(u.id))
        .forEach((u) => {
          u.energy = 0;
          u.skill = 22;
        });
    g.oath = g.dynasty ? (combo ? 1 : partner(g, a, team)) : -1;
    if (g.oath >= 0) {
      g.oathUsed = true;
      for (const h of team)
        if (oaths[g.oath].ids.includes(h.id) && h !== a) {
          h.skill = 21;
          h.wind = 0;
        }
    }
    a.energy = 0;
    a.skill = 22;
    g.events.push(g.tick * 10 + skill);
    g.casts++;
    g.caster = k;
    g.banner = 22;
    g.cool = g.epic ? (g.boss ? 160 : 120) : g.modern && g.boss ? 92 : 24;
    g.impact = 0;
    g.impactCount = 0;
    g.contacts = [];
    g.aimId = g.modernCamp
      ? (enemies
          .filter(alive)
          .sort(
            (b, c) =>
              Number(c.i === g.focus || (c.k === 5 && c.wind > 0)) -
                Number(b.i === g.focus || (b.k === 5 && b.wind > 0)) ||
              distance(a, b) - distance(a, c),
          )[0]?.i ?? -1)
      : -1;
    g.casterId = a.id;
    a.facing = 1;
    g.origin = a.i;
    for (const h of team)
      if (h.skill === 22) {
        if (g.epic) h.lock = 260;
        h.wind = 0;
        h.shot = 0;
      }
  }
  // The finisher lands on the first contact pose, after the wind-up.
  if (
    g.modernCamp &&
    g.banner === 12 &&
    (!alive(g.heroes[g.origin]) || !enemies.some(alive))
  ) {
    const hero = g.heroes[g.origin];
    if (alive(hero)) {
      hero.energy = 100;
      hero.lock = 0;
    }
    if (g.oath >= 0) g.oathUsed = false;
    for (const h of team) h.skill = 0;
    g.banner = 0;
    g.cool = 0;
    g.oath = -1;
  }
  if (g.banner === 12 && alive(g.heroes[g.origin])) {
    const a = g.heroes[g.origin],
      k = g.caster,
      combo = k === 6;
    g.shake = 6;
    g.freeze = 2;
    const effects = signature(a.id),
      has = (effect: string) => effects.includes(effect);
    if (g.attrs[a.i].rank >= 3) a.energy = Math.min(100, a.energy + 15);
    if (g.attrs[a.i].rank >= 5)
      for (const ally of team)
        ally.hp = Math.min(ally.max, ally.hp + Math.round(ally.max * 0.1));
    if (has("속")) a.slow = 0;
    if (has("방")) a.block = 1;
    if (has("기")) a.energy = Math.min(100, a.energy + 15);
    if (has("보")) g.life = Math.min(100, g.life + 5);
    for (const h of team) {
      if (has("령")) h.energy = Math.min(100, h.energy + 8);
      if (has("유")) h.hp = Math.min(h.max, h.hp + Math.ceil(h.max * 0.08));
    }
    if (g.oath >= 0 && !combo) combine(g, team);
    if (g.dynasty) {
      if (a.id === 61) g.linkedUntil = g.tick + 100;
      if (a.id === 25) {
        const weak = team
          .slice()
          .sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
        weak.ward = 100;
        weak.hp = Math.min(weak.max, weak.hp + Math.ceil(weak.max * 0.2));
      }
      if (a.id === 38) {
        g.counter = 100;
        for (const h of team) h.ward = 60;
      }
    }
    const victims = enemies
      .filter(alive)
      .sort(
        (b, c) =>
          Number(c.i === g.aimId) - Number(b.i === g.aimId) ||
          Number(c.i === g.focus || (c.k === 5 && c.wind > 0)) -
            Number(b.i === g.focus || (b.k === 5 && b.wind > 0)) ||
          distance(a, b) - distance(a, c),
      )
      .slice(
        0,
        g.oath >= 0
          ? 40
          : (g.attrs[a.i].asc >= 5 ? 3 : 0) +
              [5, 7, 6, 4, 14, 12, 30][k] +
              (has("광") ? 2 : 0),
      );
    const before = g.damage;
    const dmg =
      ((g.epic
        ? g.attrs[a.i].attack *
          (f.arts[2] === 0 ? 1.18 : 1) *
          (1.8 + g.attrs[a.i].asc * 0.18)
        : g.attrs[a.i].damage) *
        g.attrs[a.i].mind) /
      100;
    const path = g.modernCamp && f.choreography ? scores[a.id][9] : -1;
    const stagger =
      g.modernCamp &&
      (path >= 0
        ? path > 0
        : [2, 3, 25, 43, 60, 27, 38, 11, 49].includes(a.id)) &&
      !has("화");
    if (g.epic && victims.length) {
      if (g.dynasty && (a.id === 11 || a.id === 49 || g.oath === 3)) {
        g.fireX = victims[0].x;
        g.fireUntil = g.tick + 100;
      }
      g.impactX = victims[0].x;
      g.impactY = victims[0].y - 48;
      g.contacts = (stagger ? victims.slice(0, 1) : victims).map((e) => ({
        i: e.i,
        x: e.x,
        y: e.y - 48,
      }));
      g.impactCount = g.contacts.length;
      g.freeze = 4;
      g.shake = 12;
    }
    if (k === 0 || combo) {
      for (const h of team) h.hp = Math.min(h.max, h.hp + h.max * 0.32);
      g.life = Math.min(100, g.life + 10);
    }
    for (const e of victims) {
      const scale =
        (g.oath === 0 && e.k === 5
          ? 1.55
          : g.oath === 3
            ? 1.35
            : g.oath >= 0 && !combo
              ? 1.15
              : 1) *
        (g.dynasty && a.id === 43 ? 1 + 0.12 * (6 - team.length) : 1) *
        (has("장") && e.k === 5 ? 1.4 : 1) *
        (has("궁") && e.k === 2 ? 2 : 1) *
        (has("수") && e.k === 3 ? 2 : 1) *
        (has("적") && e === victims[0] ? 1.5 : 1) *
        (has("격") && e.hp <= e.max * 0.5 ? 1.35 : 1) *
        (has("배") && a.hp <= a.max * 0.5 ? 1.5 : 1);

      const relic =
        g.modernCamp &&
        legends.some((l, i) => f.relicMask & (1 << i) && l.ids.includes(a.id));
      const power =
        (relic ? 1.1 : 1) *
        scale *
        (dmg * [4, 6, 5, 8, 4, 4, 12][k] +
          e.max *
            (g.raid
              ? 0
              : 0.08 +
                f.buff[8] * 0.03 +
                f.tree[2] * 0.01 +
                (g.group.linked[3] ? 0.08 : 0)));
      const force = has("밀") ? 20 : k === 2 ? 15 : k === 1 ? 9 : 4;
      if (stagger && e !== victims[0]) {
        const gap = distance(victims[0], e);
        const delay =
          path === 1
            ? Math.min(6, 1 + Math.floor(Math.abs(e.x - victims[0].x) / 65))
            : path === 2
              ? Math.min(5, 1 + Math.floor(gap / 95))
              : path === 3
                ? 1 + Math.min(4, Math.floor(Math.abs(e.y - victims[0].y) / 41))
                : path === 4
                  ? Math.min(6, victims.indexOf(e))
                  : a.id === 25
                    ? Math.min(6, victims.indexOf(e))
                    : a.id === 43
                      ? 1 + Math.min(3, Math.floor(gap / 110))
                      : Math.min(6, 1 + Math.floor(gap / 75));
        g.waves.push({ due: g.tick + delay, victim: e.i, power, force });
      } else ultimateContact(f, g, a, e, power, force);
    }
    if (has("화") && victims.length)
      for (const e of enemies)
        if (alive(e) && distance(e, victims[0]) < 175) {
          if (g.epic && !g.contacts.some((p) => p.i === e.i)) {
            g.contacts.push({ i: e.i, x: e.x, y: e.y - 48 });
            g.impactCount = g.contacts.length;
          }
          fx(g, 2, a, e, 9, 1);
          hit(g, a, e, dmg * 2, 1);
        }
    g.impact = g.damage - before;
  }
  for (const u of [...g.foes, ...g.heroes]) {
    if (u.id < 0 || (u.enemy && u.delay > 0)) continue;
    if (u.ward > 0) u.ward--;
    u.walk = 0;
    u.parry = Math.max(0, u.parry - 1);
    u.flash = Math.max(0, u.flash - 1);
    u.skill = Math.max(0, u.skill - 1);
    u.shot = Math.max(0, u.shot - 1);
    if (u.hp <= 0) {
      if (u.enemy && u.dead > 0) u.dead--;
      continue;
    }
    if (!u.enemy && g.epic) {
      u.lock = Math.max(0, u.lock - 1);
      const rate = Math.min(
        0.34,
        (0.245 + 0.012 * f.buff[2]) * (g.attrs[u.i].mind / 100),
      );
      u.energy = Math.min(
        u.lock ? 99 : 100,
        u.energy + (u.skill ? 0 : rate * (g.boon === 2 ? 2 : 1)),
      );
    } else if (!u.enemy)
      u.energy = Math.min(
        100,
        u.energy +
          (0.46 + 0.04 * f.buff[2]) *
            (g.attrs[u.i].mind / 100) *
            (g.boon === 2 ? 2 : 1),
      );
    u.x = Math.max(50, Math.min(935, u.x + u.dx));
    u.dx *= 0.56;
    if (u.stun > 0) {
      u.stun--;
      continue;
    }
    if (u.ice > 0) u.ice--;
    if (u.skill > 0) continue;
    const k = u.k,
      all = u.enemy ? team : enemies;
    const boss = u.enemy && k === 5;
    const ranged = u.enemy ? k === 2 || boss : k >= 4;
    const press = u.enemy && ranged && u.volleys >= (boss ? 1 : 2);
    const range = u.enemy
      ? boss
        ? 285
        : ranged
          ? g.region === 10
            ? 505
            : 375
          : 83
      : ranged
        ? 625 + f.buff[1] * 25 + g.attrs[u.i].reach
        : 96 + f.buff[1] * 3 + g.attrs[u.i].reach;
    const inReach = (v: Unit) =>
      alive(v) &&
      (ranged && !press
        ? distance(u, v) <= range
        : Math.abs(u.y - v.y) <= 49 &&
          Math.abs(u.x - v.x) <= (press ? 80 : range));
    const dest = !u.enemy
      ? all.filter(alive).sort((a, b) => threat(a) - threat(b))[0]
      : undefined;
    function threat(e: Unit) {
      const ally = team.find(
        (h) => h.i === e.target && h.i !== u.i && alive(h),
      );
      return (
        (g.vanguard ? bias(u, e) : 0) +
        (e.i === g.focus ? -5000 : 0) +
        (e.x < 155 ? -1800 : 0) +
        (u.id === 25 && e.k === 2 ? -850 : 0) +
        (ally && ally.hp < ally.max * 0.5 ? -450 : 0) +
        distance(u, e) * 0.6 +
        e.x * 0.4
      );
    }
    const targets = all
      .filter(inReach)
      .sort((a, b) => (u.enemy ? distance(u, a) - distance(u, b) : a.x - b.x));
    const target = u.enemy
      ? targets[0]
      : dest && inReach(dest)
        ? dest
        : g.dynasty &&
            !u.enemy &&
            g.order === 10 &&
            targets.length &&
            (ranged || dest?.k !== 2 || u.id !== 25)
          ? targets[0]
          : dest &&
              (dest.i === g.focus ||
                (g.vanguard && bias(u, dest) < -500) ||
                dest.x < 155 ||
                team.some(
                  (h) =>
                    h !== u &&
                    h.i === dest.target &&
                    alive(h) &&
                    h.hp < h.max * 0.5,
                ) ||
                (u.id === 25 && dest.k === 2))
            ? undefined
            : targets[0];
    if (u.wind > 0) {
      if (--u.wind > 0) continue;
      const v = targets.find((x) => x.i === u.target);
      if (!v) {
        if (boss) g.warning = 0;
        continue;
      }
      u.shot = 8;
      u.facing = v.x < u.x ? -1 : 1;
      if (u.enemy) {
        const value =
          (g.newRaid && boss
            ? g.boss === "여포"
              ? 1.35
              : g.boss === "화웅" && g.tick > 200
                ? 1.5
                : 1
            : 1) *
          (9 + Math.min(70, g.w * 2)) *
          (boss
            ? g.campaign && g.w % 10 === 0
              ? 6.9
              : g.w === 5
                ? 4.7
                : 3.6
            : k === 3
              ? 1.4
              : 1);
        if (g.modern && boss && g.order === 9) {
          g.blocked++;
          g.counter = g.epic && g.orderUntil - g.tick > 66 ? 125 : 85;
          if (g.vanguard && g.counter === 125) {
            g.perfect++;
            g.freeze = 4;
            g.parries++;
          }
        }
        if (ranged) u.volleys++;
        if (g.newRaid && boss && g.boss === "동탁") u.ward = 20;
        for (const h of boss ? team : [v]) {
          if (g.newRaid && boss && g.boss === "장각" && alive(h))
            h.slow = Math.max(h.slow, 14);
          if (!alive(h)) continue;
          if (ranged)
            queue(
              u,
              h,
              boss ? 5 : 4,
              value *
                (g.modern && boss
                  ? g.order === 9
                    ? 0.48
                    : g.w > 10
                      ? 1.28 + Math.min(1.8, Math.max(0, g.w - 40) * 0.017)
                      : 1
                  : 1),
              boss ? 2 : 1,
            );
          else {
            fx(g, 1, u, h, 6, 1);
            hit(g, u, h, value, 2);
            if (h.id === 2 && alive(h)) {
              fx(g, 1, h, u, 6, 3);
              hit(g, h, u, value * 0.6, 3);
            }
          }
        }
        if (boss) g.warning = 0;
        u.slow = boss ? (g.w === 10 ? 43 : 57) : 31;
      } else {
        const attr = g.attrs[u.i];
        const move = g.vanguard
          ? technique(g, u, v, f.fourCamps)
          : { extra: 0, force: 0, haste: 1, power: 1, chill: 0, interrupt: 0 };
        const impact =
          (g.dynasty && u.id === 60 && u.swings % 3 === 1
            ? 1.45
            : g.dynasty && u.id === 22 && distance(u, v) > 420
              ? 1.4
              : 1) *
          move.power *
          attr.attack *
          (1 + 0.04 * g.harmony) *
          (u.block ? 1.6 : 1) *
          (u.id === 3
            ? 1 + Math.min(5, u.kills) * 0.12
            : u.id === 25 && v.k === 2
              ? 2
              : u.id === 22
                ? 1 + Math.min(0.8, distance(u, v) / 780)
                : u.id === 43 && team.filter(alive).length === 1
                  ? 2
                  : 1);
        u.block = 0;
        const extra =
          move.extra + (attr.kind === 2 ? 5 : attr.chain + (k === 1 ? 1 : 0));
        const others = all
          .filter(
            (x) =>
              alive(x) &&
              x !== v &&
              distance(x, v) < (attr.kind === 2 ? attr.splash * 7 : 123),
          )
          .slice(0, extra);
        for (const b of [v, ...others]) {
          const damage =
            attr.execute && b.k === 3 && b.hp < b.max * 0.35
              ? b.hp
              : impact * (b === v || u.id === 11 ? 1 : 0.62);
          if (ranged)
            queue(
              u,
              b,
              k,
              damage,
              1,
              attr.kind === 1,
              move.force,
              b === v ? move.interrupt : 0,
              b === v ? move.chill : 0,
            );
          else {
            fx(g, 1, u, b, 6, k);
            if (attr.kind === 1) b.ice = 45 + f.buff[5] * 40;
            if (b === v) applyContact(g, b, move.interrupt, move.chill);
            hit(
              g,
              u,
              b,
              damage,
              k,
              g.group.linked[2] && u.id === 43 ? 9 : move.force,
            );
          }
        }
        u.slow = Math.max(
          5,
          Math.round(
            move.haste *
              (f.arts[0] === 0 ? 0.88 : 1) *
              (attr.delay * 2 + [1, 5, 2, -2, 4, 6][k]) *
              (u.id === 9 ? 0.8 : 1),
          ),
        );
        u.energy = Math.min(u.lock ? 99 : 100, u.energy + (g.epic ? 2.5 : 5));
      }
      continue;
    }
    u.slow = Math.max(0, u.slow - 1);
    if (target) {
      if (!u.enemy) u.assist = -1;
      if (!u.slow) {
        u.wind = boss
          ? g.modern
            ? 44
            : 29
          : u.enemy
            ? 8
            : [6, 9, 6, 4, 8, 10][k];
        u.motion = u.wind;
        u.facing = target.x < u.x ? -1 : 1;
        u.target = target.i;
        if (boss) g.warning = u.wind;
      }
      continue;
    }
    if (!u.enemy) {
      u.assist = -1;
      if (!dest || u.shot > 3) continue;
      const ally = team.find((h) => h.i === dest.target && h !== u && alive(h));
      if (ally) u.assist = ally.i;
      const dx = dest.x - u.x,
        dy = dest.y - u.y;
      const gap = Math.abs(dx) > 74 ? dx - Math.sign(dx) * 65 : 0;
      const len = Math.hypot(gap, dy);
      if (len > 0) {
        const step = Math.min(
          len,
          (g.order === 8 ? 10 : ally ? 8 : 6.4) * (u.id === 25 ? 1.4 : 1),
        );
        u.walk = step;
        u.facing = dx < 0 ? -1 : 1;
        u.x += (gap * step) / len;
        u.y += (dy * step) / len;
      }
      continue;
    }
    const speed =
      (k === 1 || k === 6 ? 5.6 : k === 3 ? 2 : 3.1) *
      (u.ice ? 0.45 : 1) *
      (g.region === 4 ? 0.75 : [1, 8, 15].includes(g.region) ? 1.35 : 1);
    if (press && u.shot > 0) continue;
    const nearest = team
      .filter(alive)
      .sort((a, b) => distance(u, a) - distance(u, b))[0];
    if (
      nearest &&
      Math.abs(nearest.x - u.x) < 165 &&
      Math.abs(nearest.y - u.y) > 45
    )
      u.y += Math.sign(nearest.y - u.y) * Math.min(speed, 2.7);
    u.x -= speed;
    u.walk = speed;
    u.facing = -1;
    if (u.x <= 55 && !g.raid) {
      u.hp = 0;
      g.life = Math.max(0, g.life - (boss ? 100 : g.region === 6 ? 40 : 20));
    }
  }
  if (g.warning && !g.foes.some((e) => alive(e) && e.k === 5 && e.wind > 0))
    g.warning = 0;
  else if (g.warning) g.warning--;
  for (const a of team)
    for (const b of team) {
      if (!alive(a) || !alive(b) || a.i >= b.i) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y;
      if (Math.abs(dx) > 54 || Math.abs(dy) > 38) continue;
      const sign = Math.sign(dy) || Math.sign(b.base - a.base) || 1;
      a.y = Math.max(195, Math.min(444, a.y - sign * 1.7));
      b.y = Math.max(195, Math.min(444, b.y + sign * 1.7));
      if (Math.abs(dx) < 38) {
        a.x = Math.max(65, a.x - 1);
        b.x = Math.min(905, b.x + 1);
      }
    }

  for (const a of enemies)
    for (const b of enemies)
      if (
        a.i < b.i &&
        alive(a) &&
        alive(b) &&
        Math.abs(a.y - b.y) < 49 &&
        Math.abs(a.x - b.x) < 45
      )
        b.x = Math.min(935, Math.max(a.x + 43, b.x));
  const routed = !g.heroes.some(alive);
  g.end =
    routed ||
    (g.raid
      ? g.tick >= 400
      : !g.life || g.foes.every((e) => e.hp <= 0) || g.tick >= g.limit);
  if (g.end) {
    g.won =
      !routed && (g.raid || (g.life > 0 && g.foes.every((e) => e.hp <= 0)));
    g.score = g.won
      ? Math.floor(
          ((g.modern && g.w % 10 === 0 ? 435 : 15) +
            g.kills * 2 +
            g.loot +
            (g.boss ? 50 : 0) +
            (g.group.linked[6] ? (g.w % 2 ? 60 : -20) : 0)) *
            (1 + 0.35 * f.buff[6]),
        )
      : 0;
  }
}
export function trialTeam(f: Fort) {
  return {
    ...f,
    stage: Math.min(160, 5 * (f.floor + 1)),
    reinforce: 0,
    choice: false,
  };
}
export function replayMatch(f: Fort, log: string, vanguard = false) {
  if (
    typeof log !== "string" ||
    log.length > 300 ||
    !/^(\d{1,5}(,\d{1,5})*)?$/.test(log)
  )
    return null;
  const g = begin(f, vanguard),
    keys = new Map<number, number>();
  if (log)
    for (const n of log.split(",").map(Number)) keys.set(...decodeEvent(n));
  while (!g.end) advance(f, g, keys.get(g.tick + 1));
  return g.events.join(",") === log ? g : null;
}
export function complete(
  f: Fort,
  index: number,
  log: string,
  campaignTime?: number,
) {
  if (index !== f.stage || f.choice || !f.army) return false;
  const first = index > f.cleared;
  const g = replayMatch(f, log, campaignTime !== undefined);
  if (!g) return false;
  if (g.dynasty) {
    if (g.oathUsed) f.relayCount++;
    if (!g.won && Math.max(...g.injury) > 0)
      f.lostTo[g.injury.indexOf(Math.max(...g.injury))]++;
    if (first && g.won && index <= 10) firstSpoils(f, index);
  }
  if (g.vanguard) f.support = 0;
  if (campaignTime !== undefined) {
    chronicle(f, g, campaignTime);
    markOrder(f, campaignTime, 0, g.casts);
  }
  if (!g.won) {
    if (!f.lessons.includes(index) && f.lessons.length < 160)
      f.lessons.push(index);
    f.reinforce = f.reform ? 0 : Math.min(3, f.reinforce + 1);
    return true;
  }
  if (first && index === 2 && g.vanguard) f.free++;
  if (f.epic && first) {
    for (const v of f.towers) if (v) f.merits[v - 1] += f.arts[4] === 1 ? 2 : 1;
    if (f.arts[3] === 0) f.coins += 25;
    if (f.arts[4] === 0) f.seals++;
  }
  if (first && index % 10 === 0 && index <= 100 && f.paid.includes("journey")) {
    f.coins += 600;
    f.free += 2;
  }
  if (index > f.cleared && recruitGrade(index)) recruit(f, recruitGrade(index));
  f.coins += f.reform && index <= f.cleared ? 0 : g.score;
  f.peak = Math.max(f.peak, index);
  f.reinforce = 0;
  if (!f.reform || index > f.cleared) f.wave++;
  f.cleared = Math.max(f.cleared, index);
  f.treasure ||= !!g.loot;
  if (index <= 160) f.stars[index - 1] = Math.max(f.stars[index - 1], stars(g));
  f.choice = (!f.reform || first) && (index % 3 === 0 || index % 10 === 0);
  f.stage++;
  return true;
}
