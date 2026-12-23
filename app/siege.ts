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
];
export const camp = ["촉", "위", "오"],
  hue = ["#73f3ae", "#7ac6ff", "#ff927c"];
export const types = ["연사", "빙결", "화공"];
export const power = [
  "병법 · 공격력 +25%",
  "매의 눈 · 사거리 +3",
  "천둥 · 충전 1초 단축",
];
export function defense(seed = 12345) {
  return {
    wave: 1,
    reinforce: 0,
    coins: 150,
    towers: [0, 0, 1, 0, 0, 0],
    buff: [0, 0, 0],
    choice: false,
    history: [] as string[],
    origin: seed,
    seed,
    owned: [1, ...Array<number>(11).fill(0)],
    levels: Array<number>(12).fill(1),
    last: -1,
    pity: 0,
    draws: 0,
  };
}
export type Fort = ReturnType<typeof defense>;
export function bonds(f: Fort) {
  const count = [0, 0, 0];
  let common = 0;
  for (const v of f.towers)
    if (v) {
      count[Math.floor((v - 1) / 4)]++;
      if ((v - 1) % 4 === 0) common++;
    }
  return {
    count,
    common,
    brothers: f.towers.includes(3) && f.towers.includes(4),
    fire: f.towers.includes(11) && f.towers.includes(12),
  };
}
export function stats(v: number, f: Fort) {
  const id = Math.max(0, v - 1),
    kind = Math.floor(id / 4),
    lv = f.levels[id],
    b = f.buff,
    group = bonds(f),
    num = group.count[kind];
  const mult =
    (num >= 3 ? 2 : num >= 2 ? 1.4 : 1) *
    (id % 4 === 0 && group.common === 3 ? 3 : 1) *
    (group.brothers && (id === 2 || id === 3) ? 1.5 : 1);
  const damage = Math.round(
    [8, 10, 17][kind] *
      [1, 1.25, 1.65, 2.15][id % 4] *
      Math.pow(1.36, lv - 1) *
      (1 + 0.25 * b[0]) *
      mult *
      (1 + f.reinforce * 0.25) *
      (1 + Math.max(0, f.owned[id] - 1) * 0.45),
  );
  return {
    kind,
    lv,
    range: [25, 25, 28][kind] + b[1] * 3 + Math.min(6, lv - 1),
    damage,
    delay: [4, 7, 12][kind],
    cost: lv * 25 + 10,
    splash: group.fire ? 25 : 15,
  };
}
export function construct(f: Fort, i: number, action: string) {
  if (i < 0 || i > 5 || !Number.isInteger(i)) return false;
  const v = f.towers[i],
    a = stats(v, f);
  if (action === "draw" && f.coins >= 40) {
    const rand = (n: number) => {
      f.seed = (f.seed * 16807) % 2147483647;
      return f.seed % n;
    };
    const roll = rand(100),
      rarity = f.pity >= 9 || roll < 6 ? 3 : roll < 21 ? 2 : roll < 50 ? 1 : 0;
    const id = rand(3) * 4 + rarity;
    f.coins -= 40;
    f.pity = rarity === 3 ? 0 : f.pity + 1;
    f.last = id;
    f.draws++;
    f.owned[id]++;
    const spot = [2, 3, 1, 5, 0, 4].find((k) => !f.towers[k]);
    if (spot !== undefined && !f.towers.includes(id + 1))
      f.towers[spot] = id + 1;
  } else if (action === "up" && v && a.lv < 15 && f.coins >= a.cost) {
    f.coins -= a.cost;
    f.levels[v - 1]++;
  } else if (/^([0-9]|1[01])$/.test(action) && f.owned[+action]) {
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
  return {
    enemies,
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
  g.shots = g.shots.filter((a) => --a[5] > 0);
  if (bolt && g.cd <= 0 && g.enemies.some((e) => e.p >= 0)) {
    g.bolts.push(g.tick);
    g.cd = cooldown(f);
    for (const e of g.enemies)
      if (e.p >= 0) {
        e.hp -= Math.ceil(e.max * 0.21);
        e.flash = 4;
        g.shots.push([pos(e.p)[0], 0, ...pos(e.p), 3, 5]);
      }
  }
  g.cd = Math.max(0, g.cd - 1);
  g.tick++;
  for (const e of g.enemies) {
    e.flash = Math.max(0, e.flash - 1);
    e.p +=
      e.p < 0
        ? 1.12
        : (e.fast ? 1.65 : e.armor || e.boss ? 0.82 : 1.12) *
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
    for (const e of g.enemies)
      if (
        e === target ||
        (a.kind === 2 && e.p >= 0 && Math.abs(e.p - target.p) < a.splash)
      ) {
        e.hp -= a.damage;
        e.flash = 2;
        if (a.kind === 1) e.ice = 52;
      }
  });
  g.enemies = g.enemies.filter((e) => {
    if (e.hp <= 0) {
      g.kills++;
      return false;
    }
    if (e.p >= 285) {
      g.life = Math.max(0, g.life - (e.boss ? 5 : 1));
      return false;
    }
    return true;
  });
  g.end = !g.life || !g.enemies.length;
  if (g.end && g.life)
    g.earned = 45 + g.kills * 2 + (f.wave % 3 === 0 ? 60 : 0);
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
    i <= 2 &&
    (i !== 2 || f.buff[2] < 3) &&
    Number.isInteger(i)
  ) {
    f.buff[i]++;
    f.choice = false;
    reward = 1;
  }
  if (name === "clear") reward = settle(f, i, arg);
  if (reward) f.history.push([name, i, arg].join(":"));
  return reward;
}
