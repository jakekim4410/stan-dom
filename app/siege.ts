import {
  side,
  tier,
  extra,
  glyphs,
  recruitment,
  heroCount,
  links,
  tactics,
  starOf,
} from "./heroes";
export const slots = [
  [17, 33],
  [41, 33],
  [66, 33],
  [28, 63],
  [51, 63],
  [75, 63],
];
export const names = [
  "관평",
  "황월영",
  "장비",
  "관우",
  "조홍",
  "견희",
  "장료",
  "조조",
  "감녕",
  "손상향",
  "황개",
  "주유",
  ...extra,
];
export const han = [
  "關平",
  "黃月英",
  "張飛",
  "關羽",
  "曹洪",
  "甄姬",
  "張遼",
  "曹操",
  "甘寧",
  "孫尚香",
  "黃蓋",
  "周瑜",
  ...glyphs,
];
export const nations = ["촉", "위", "오"];
export const camp = [...nations, "군"],
  hue = ["#73f3ae", "#7ac6ff", "#ff927c", "#d99aff"];
export const types = ["연사", "빙결", "화공", "강습"];
export const power = tactics;
export const legacyPower = [
  "병법 · 공격력 +25%",
  "매의 눈 · 사거리 +3",
  "천둥 · 충전 1초 단축",
];
export function defense(seed = 12345) {
  return {
    fourCamps: true,
    expanded: true,
    dynasty: false,
    campRules: false,
    choreography: false,
    plan: 0,
    officer: 0,
    sortieHero: 0,
    sentAt: 0,
    relicMask: 0,
    steed: 0,
    mythPity: 0,
    rareOrders: 0,
    campOrders: 0,
    weaponOrders: 0,
    reserveWishes: [] as number[],
    relayCount: 0,
    lostTo: [0, 0, 0],
    historyQuest: 0,
    dispatchWeek: -1,
    dispatchGoals: [] as number[],
    alternateSeason: -1,
    spotlightOfficer: -1,
    spotlightWeek: -1,
    lastPatron: -1,
    horse: 0,

    stage: 1,
    cleared: 0,
    army: false,
    choosingFirst: false,
    chapterPrizes: [] as number[],
    collectionPrizes: [] as number[],
    campaignSeason: -1,
    seasonTaken: [] as number[],
    seasonMarks: 0,
    reportCard: {
      plays: Array<number>(160).fill(0),
      wins: Array<number>(160).fill(0),
      used: Array<number>(heroCount).fill(0),
      victories: Array<number>(heroCount).fill(0),
      orders: 0,
      ults: 0,
      firstDay: 0,
      returned: false,
      starter: -1,
      firstPull: -1,
    },

    expedition: false,
    reform: false,
    campAt: 0,
    patrolAt: 0,
    raidRules: false,
    ordersDay: -1,
    ordersMask: 0,
    orderClaims: 0,
    dailyCasts: 0,
    missionDay: -1,
    sorties: 0,
    dailyPaid: false,
    sweepDay: -1,

    warPaid: -1,
    paid: [] as string[],
    supplyUntil: 0,
    seasonUntil: 0,
    seasonPaid: 0,
    formations: [] as number[][],
    support: 0,
    manualRewards: false,
    costume: 0,
    lessons: [] as number[],
    learned: [] as number[],
    gear: Array<number>(heroCount).fill(0),
    stars: Array<number>(160).fill(0),
    ticket: false,
    day: 0,
    legacy: false,
    spent: 0,
    peak: 0,
    gems: 0,
    cycles: 0,
    tree: [0, 0, 0],
    signup: false,
    loginDay: 0,
    signupAt: 0,
    choiceTicket: false,
    skin: false,
    title: 0,
    raidMedal: false,
    warMedal: false,
    champion: false,
    raids: 0,
    warWeek: 0,
    merchant: 0,
    treasure: false,
    mode: "normal",
    found: [] as number[],
    seen: Array<number>(heroCount).fill(0),
    free: 0,
    bonusGold: 0,
    wave: 1,
    reinforce: 0,
    coins: 150,
    towers: [0, 0, 1, 0, 0, 0],
    buff: Array<number>(10).fill(0),
    choice: false,
    history: ["roster:0:70"] as string[],
    origin: seed,
    seed,
    owned: [1, ...Array<number>(heroCount - 1).fill(0)],
    levels: Array<number>(heroCount).fill(1),
    last: -1,
    pity: 0,
    draws: 0,
    pulls: [] as number[],
    route: -1,
    epic: false,
    asc: Array<number>(heroCount).fill(0),
    merits: Array<number>(heroCount).fill(0),
    arts: [-1, -1, -1, -1, -1],
    decisions: [] as number[],
    wish: -1,
    banner: -1,
    seals: 0,
    seasonGifts: [] as string[],
    floor: 0,
    claims: [] as number[],
    days: [] as number[],
  };
}
export type Fort = ReturnType<typeof defense>;
export function normalize(old: Fort) {
  const f = { ...defense(), ...old };
  for (const k of [
    "owned",
    "seen",
    "levels",
    "buff",
    "gear",
    "asc",
    "merits",
  ] as const) {
    const arr = f[k];
    while (arr.length < (k === "buff" ? 10 : heroCount))
      arr.push(k === "levels" ? 1 : 0);
  }
  for (const row of [f.reportCard.used, f.reportCard.victories])
    while (row.length < heroCount) row.push(0);
  f.seen = f.seen.map((v, i) => Math.max(v, f.owned[i]));
  return f;
}
export function draft(f: Fort) {
  const ids = power.map((_, i) => i).filter((i) => i !== 2 || f.buff[2] < 3);
  const result: number[] = [];
  for (let j = 0; j < 3; j++)
    result.push(
      ids.splice((f.wave * 17 + f.origin + j * 31) % ids.length, 1)[0],
    );
  return result;
}
export function bonds(f: Fort) {
  const count = f.fourCamps ? [0, 0, 0, 0] : [0, 0, 0];
  let common = 0;
  for (const v of f.towers)
    if (v) {
      count[side(v - 1, f.fourCamps)]++;
      if (tier(v - 1, f.expanded) === 0) common++;
    }
  return {
    count,
    common,
    linked: links.map(
      ([, ids], i) =>
        !f.legacy &&
        (i === 8 ? common === 6 : ids.every((n) => f.towers.includes(n + 1))),
    ),
    brothers: f.towers.includes(3) && f.towers.includes(4),
    fire: f.towers.includes(11) && f.towers.includes(12),
  };
}
export const rankOf = (copies: number) =>
  [2, 4, 7, 11, 16].filter((n) => copies >= n).length;
export function stats(v: number, f: Fort) {
  const id = Math.max(0, v - 1),
    kind = side(id, f.fourCamps),
    lv = f.levels[id],
    b = f.buff,
    group = bonds(f),
    num = group.count[kind];
  const mult =
    (f.reform
      ? num >= 6
        ? 1.35
        : num >= 3
          ? 1.2
          : num === 2
            ? 1.1
            : 1
      : num >= 3
        ? 2
        : num >= 2
          ? 1.4
          : 1) *
    (tier(id, f.expanded) === 0 &&
    ((f.legacy && group.common === 3) ||
      (group.linked[0] && [0, 4, 8].includes(id)))
      ? 3
      : 1) *
    (group.linked[8] ? 3 : 1) *
    (kind === 2 && group.linked[5] ? 2 : 1) *
    (tier(id, f.expanded) === 0 ? 1 + b[7] * 0.65 : 1) *
    (1 + f.tree[0] * 0.1) *
    (f.day && starOf(f.day, f.expanded) === id ? 1.5 : 1) *
    (f.expanded
      ? group.linked
          .slice(10)
          .reduce(
            (m, on, j) =>
              on && links[j + 10][1].includes(id)
                ? m * [1.25, 1.3, 1.2, 1.2, 1.3][j]
                : m,
            1,
          )
      : 1) *
    (group.brothers && (id === 2 || id === 3) ? 1.5 : 1);
  const damage = Math.round(
    [8, 10, 17, 14][kind] *
      [1, 1.25, 1.65, 2.15, 3.2][tier(id, f.expanded)] *
      (f.reform ? 1 + 0.1 * (lv - 1) : Math.pow(1.36, lv - 1)) *
      (1 + 0.25 * b[0]) *
      mult *
      (f.reform ? 1 : 1 + f.reinforce * 0.25) *
      (f.reform
        ? 1 + rankOf(f.owned[id]) * 0.15
        : 1 + Math.max(0, f.owned[id] - 1) * 0.45),
  );
  return {
    kind,
    lv,
    range: [25, 25, 28, 27][kind] + b[1] * 3 + Math.min(6, lv - 1),
    damage,
    delay: Math.max(
      1,
      Math.round(
        ([4, 7, 12, 8][kind] * (kind === 1 && group.linked[4] ? 0.6 : 1)) /
          (1 + b[4] * 0.18),
      ),
    ),
    cost: lv * 25 + 10,
    splash: (group.fire ? 25 : 15) + 8 * b[3],
    chain: kind === 0 ? Math.min(5, (group.linked[1] ? 2 : 0) + b[9]) : 0,
    execute: group.linked[7],
  };
}
export function construct(f: Fort, i: number, action: string) {
  if (i < 0 || i > 5 || !Number.isInteger(i)) return false;
  const v = f.towers[i],
    a = stats(v, f);
  const cost = Math.max(25, 40 - f.tree[1] * 2);
  if (
    ((action === "draw" || action === "reserve") &&
      (f.coins >= cost || f.free > 0)) ||
    (f.dynasty &&
      ((action === "rareOrder" && f.rareOrders > 0) ||
        (action === "campOrder" && f.banner >= 0 && f.campOrders > 0)))
  ) {
    if (f.reportCard?.firstPull < 0) f.reportCard.firstPull = f.cleared;
    const rand = (n: number) => {
      f.seed = (f.seed * 16807) % 2147483647;
      return f.seed % n;
    };
    const roll = rand(100),
      baseTier = f.legacy
        ? f.pity >= 9 || roll < 6
          ? 3
          : roll < 21
            ? 2
            : roll < 50
              ? 1
              : 0
        : roll < 1
          ? 4
          : f.pity >= 9 || roll < 7
            ? 3
            : roll < 25
              ? 2
              : roll < 55
                ? 1
                : 0;
    const rarity =
      f.dynasty && f.mythPity >= 79
        ? 4
        : action === "rareOrder"
          ? Math.max(1, baseTier)
          : baseTier;
    if (f.dynasty) f.mythPity = rarity === 4 ? 0 : f.mythPity + 1;
    const pools = recruitment(f.expanded);
    const themed = pools[rarity].filter(
      (x) => side(x, f.fourCamps) === f.banner,
    );
    const pool = f.epic && themed.length ? themed : pools[rarity],
      id = f.legacy ? rand(3) * 4 + rarity : pool[rand(pool.length)];
    if (f.epic) f.seals++;
    if (f.dynasty && f.asc[id] >= 5) f.seals += 5;
    if (action === "rareOrder") f.rareOrders--;
    else if (action === "campOrder") f.campOrders--;
    else if (f.free > 0) f.free--;
    else {
      f.coins -= cost;
      f.spent += cost;
    }
    f.pity = rarity >= 3 ? 0 : f.pity + 1;
    f.last = id;
    f.draws++;
    f.pulls = [id, ...(f.pulls || [])].slice(0, 30);
    f.owned[id]++;
    f.seen[id]++;
    const spot = [2, 3, 1, 5, 0, 4].find((k) => !f.towers[k]);
    if (action === "draw" && spot !== undefined && !f.towers.includes(id + 1))
      f.towers[spot] = id + 1;
  } else if (action === "up" && v && a.lv < 15 && f.coins >= a.cost) {
    f.coins -= a.cost;
    f.spent += a.cost;
    f.levels[v - 1]++;
  } else if (/^([0-9]|[1-6][0-9])$/.test(action) && f.owned[+action]) {
    const other = f.towers.indexOf(+action + 1);
    if (other === i) return false;
    if (other >= 0) f.towers[other] = v;
    f.towers[i] = +action + 1;
  } else return false;
  return true;
}
export function pos(n: number) {
  return n < 80
    ? [n, 18]
    : n < 110
      ? [80, 18 + n - 80]
      : n < 178
        ? [190 - n, 48]
        : n < 208
          ? [12, 48 + n - 178]
          : [12 + n - 208, 78];
}
export const cooldown = (f: Fort) => Math.max(60, 120 - 20 * f.buff[2]);
export function battle(f: Fort) {
  const w = f.wave,
    count = Math.min(10 + w, 32);
  const enemies = Array.from({ length: count }, (_, i) => {
    const boss = w % 3 === 0 && i === count - 1,
      fast = !boss && w > 1 && i % 4 === 1,
      armor = !boss && !fast && w >= 4 && i % 5 === 2;
    const hp = Math.round(
      (17 + 11 * w + 14 * Math.max(0, w - 2)) *
        1.155 ** Math.min(w - 1, 80) *
        (boss ? 10 : armor ? 1.7 : fast ? 0.7 : 1),
    );
    return {
      thief: !f.legacy && i === 4 && w % 4 === 2,
      i,
      boss,
      fast,
      armor,
      hp,
      max: hp,
      p: -5 - i * (w % 3 === 2 ? 10 : 14),
      ice: 0,
      flash: 0,
    };
  });
  if (f.mode === "raid") {
    enemies.splice(0, enemies.length - 1);
    Object.assign(enemies[0], {
      p: 1,
      hp: 100000,
      max: 100000,
      boss: true,
      armor: false,
      fast: false,
    });
  }
  return {
    enemies,
    damage: 0,
    loot: 0,
    fx: [] as number[][],
    bonuses: bonds(f).linked,
    tick: 0,
    life: 5,
    kills: 0,
    bolts: [] as number[],
    cd: 0,
    delay: slots.map(() => 0),
    shots: [] as number[][],
    end: false,
    earned: 0,
  };
}
export type Fight = ReturnType<typeof battle>;
export function tick(f: Fort, g: Fight, bolt = false) {
  if (g.end) return;
  g.fx = g.fx.filter((a) => --a[4] > 0);
  g.shots = g.shots.filter((a) => --a[5] > 0);
  if (bolt && g.cd <= 0 && g.enemies.some((e) => e.p >= 0)) {
    g.bolts.push(g.tick);
    g.cd = cooldown(f);
    for (const e of g.enemies)
      if (e.p >= 0) {
        const impact = Math.ceil(
          (f.mode === "raid" ? 2500 : e.max) *
            Math.min(
              0.7,
              0.21 +
                0.05 * f.buff[8] +
                0.02 * f.tree[2] +
                (g.bonuses[3] ? 0.12 : 0),
            ),
        );
        g.damage += Math.min(e.hp, impact);
        e.hp -= impact;
        g.fx.push([...pos(e.p), impact, 3, 12]);
        e.flash = 4;
        g.shots.push([pos(e.p)[0], 0, ...pos(e.p), 3, 5]);
      }
  }
  g.cd = Math.max(0, g.cd - 1);
  g.tick++;
  for (const e of g.enemies) {
    e.flash = Math.max(0, e.flash - 1);
    if (f.mode === "raid") e.p = 40 + g.tick * 0.48;
    else
      e.p +=
        e.p < 0
          ? 1.12
          : (e.thief ? 1.95 : e.fast ? 1.65 : e.armor || e.boss ? 0.82 : 1.12) *
            (e.ice > 0 ? 0.48 : 1);
    if (e.ice > 0) e.ice--;
  }
  g.enemies.sort((a, b) => b.p - a.p);
  f.towers.forEach((v, i) => {
    if (!v || --g.delay[i] > 0) return;
    const a = stats(v, f),
      [x, y] = slots[i];
    const target = g.enemies.find((e) => {
      if (e.hp <= 0 || e.p < 0) return false;
      const [u, v] = pos(e.p);
      return Math.hypot(x - u, y - v) <= a.range;
    });
    if (!target) return;
    g.delay[i] = a.delay;
    const [u, z] = pos(target.p);
    g.shots.push([x, y - 3, u, z, a.kind, 4]);
    let chain = a.chain;
    for (const e of g.enemies)
      if (
        e.hp > 0 &&
        (e === target ||
          (chain > 0 && e.p >= 0 && chain-- > 0) ||
          (a.kind === 2 && e.p >= 0 && Math.abs(e.p - target.p) < a.splash))
      ) {
        const hit =
          a.execute && e.armor && e.hp / e.max < 0.35 ? e.hp : a.damage;
        g.damage += Math.min(e.hp, hit);
        e.hp -= hit;
        if (e !== target && a.kind === 0)
          g.shots.push([u, z, ...pos(e.p), 0, 4]);
        if (g.bonuses[2] && v === 44) e.p = Math.max(0, e.p - 4);
        g.fx.push([...pos(e.p), hit, a.kind, 11]);
        e.flash = 2;
        if (a.kind === 1) e.ice = 52 + 40 * f.buff[5];
      }
  });
  g.enemies = g.enemies.filter((e) => {
    if (e.hp <= 0) {
      g.kills++;
      g.fx.push([...pos(e.p), 0, 4, 9]);
      if (e.thief) g.loot += 35;
      return false;
    }
    if (e.p >= 285) {
      g.life = Math.max(0, g.life - (e.boss ? 5 : 1));
      return false;
    }
    return true;
  });
  if (f.mode === "raid" && g.tick >= 400) g.end = true;
  g.end = g.end || !g.life || !g.enemies.length;
  if (g.end && g.life)
    g.earned = Math.round(
      (45 +
        g.kills * 2 +
        (f.wave % 3 === 0 ? 60 : 0) +
        g.loot +
        (g.bonuses[6] ? (f.wave % 2 ? 60 : -20) : 0)) *
        (1 + 0.35 * f.buff[6]),
    );
}
export function settle(f: Fort, w: number, bolts: string) {
  if (
    w !== f.wave ||
    f.choice ||
    bolts.length > 125 ||
    !/^(\d{1,4}(,\d{1,4})*)?$/.test(bolts)
  )
    return 0;
  const g = battle(f),
    hits = new Set(bolts ? bolts.split(",").map(Number) : []);
  while (!g.end && g.tick < 2000) tick(f, g, hits.has(g.tick));
  if (!g.end) return 0;
  if (!g.life) {
    f.reinforce++;
    return -1;
  }
  f.reinforce = 0;
  f.coins += g.earned;
  f.peak = Math.max(f.peak, f.wave);
  f.bonusGold += g.loot;
  f.treasure ||= g.loot > 0;
  f.wave++;
  f.choice = w % 3 === 0;

  return g.earned;
}
export function defend(f: Fort, name: string, i: number, arg: string) {
  let reward = 0;
  if (name === "build" && construct(f, i, arg)) reward = 1;
  if (
    name === "perk" &&
    f.choice &&
    i >= 0 &&
    (f.legacy ? i <= 2 : draft(f).includes(i)) &&
    (i !== 2 || f.buff[2] < 3) &&
    Number.isInteger(i)
  ) {
    f.buff[i]++;
    f.choice = false;
    reward = 1;
  }
  if (name === "clear") reward = settle(f, i, arg);
  if (reward)
    bonds(f).linked.forEach((ok, j) => {
      if (ok && !f.found.includes(j)) f.found.push(j);
    });
  if (reward) f.history.push([name, i, arg].join(":"));
  return reward;
}
