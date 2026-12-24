import { styles } from "./moves";
import { type Fort, construct, stats } from "./siege";
import { attributes } from "./doctrine";
import { side, tier, heroCount } from "./heroes";
export const titles = ["의병", "명장", "무성", "군신", "천하무쌍", "진 무신"];
export function threshold(f: Fort, id: number) {
  const n = f.asc[id],
    need = [1, 5, 15, 35, 60][n],
    cost = [25, 100, 300, 800, 1200][n],
    xp =
      f.merits[id] +
      (f.owned[id] - 1) * 3 +
      (f.levels[id] - 1) +
      f.gear[id] * 2;
  return {
    n,
    need,
    cost,
    xp,
    ok:
      !!f.owned[id] && n < (f.dynasty ? 5 : 4) && f.coins >= cost && xp >= need,
  };
}
export function might(f: Fort, id: number) {
  const a = attributes(f, id);
  return Math.round(
    (a.attack * 9 + a.hp * 0.6 + a.mind * 1.5) * (1 + a.defense * 0.01),
  );
}
export const strength = (f: Fort) =>
  f.towers.reduce((a, v) => a + (v ? might(f, v - 1) : 0), 0);
export const arts = [
  ["무력", "연격 · 평타 간격 −12%", "일격 · 평타 피해 +15%"],
  ["통솔", "철진 · 방어 +6%p", "의무 · 체력 +18%"],
  ["지력", "화공 · 궁극기 피해 +18%", "빙계 · 궁극기 둔화"],
  ["정치", "둔전 · 첫 승 군량 +25", "공방 · 무기 비용 −20%"],
  ["매력", "구현 · 첫 승마다 인장 +1", "결의 · 출전 무훈 2배"],
];
const newPairs = [
  [60, 16],
  [61, 27],
  [62, 7],
  [63, 41],
  [64, 32],
  [65, 62],
  [66, 6],
  [67, 5],
  [68, 6],
  [69, 49],
];
export const pairCount = 100 + newPairs.length;
export const pair = (i: number) =>
  i >= 100 ? newPairs[i - 100] : [i % 60, ((i % 60) + (i < 60 ? 1 : 7)) % 60];
export function concord(f: Fort) {
  const active: number[] = [];
  if (!f.epic || f.mode !== "normal") return active;
  for (let i = 0; i < pairCount; i++) {
    const [a, b] = pair(i);
    if (f.towers.includes(a + 1) && f.towers.includes(b + 1)) active.push(i);
  }
  return active;
}
export const gearCost = (f: Fort, i: number) =>
  Math.ceil((50 + 25 * f.gear[i]) * (f.arts[3] === 1 ? 0.8 : 1));
export function evolve(f: Fort, name: string, i: number, path: string) {
  if (!f.epic || !Number.isInteger(i) || i < 0) return false;
  if (
    f.dynasty &&
    name === "equipOrder" &&
    i < heroCount &&
    f.owned[i] &&
    f.gear[i] < 5 &&
    f.weaponOrders > 0
  ) {
    f.gear[i]++;
    f.weaponOrders--;
  } else if (f.dynasty && name === "pinWish" && i < heroCount) {
    if (f.reserveWishes.includes(i))
      f.reserveWishes = f.reserveWishes.filter((n) => n !== i);
    else if (f.reserveWishes.length < 2 && i !== f.wish)
      f.reserveWishes.push(i);
    else return false;
  } else if (name === "prepare") {
    if (
      i !== f.stage ||
      f.mode !== "normal" ||
      !f.army ||
      f.choice ||
      !["0", "1", "2", "3"].includes(path) ||
      f.support === +path
    )
      return false;
    f.support = +path;
  } else if (name === "lineup" || name === "manualLineup") {
    if (
      i > (f.paid.includes("lord") ? 5 : 1) ||
      !/^\d{1,2}(,\d{1,2}){5}$/.test(path)
    )
      return false;
    const slots = path.split(",").map(Number),
      used = slots.filter(Boolean);
    if (
      !used.length ||
      new Set(used).size !== used.length ||
      used.some((v) => !f.owned[v - 1])
    )
      return false;
    if (i) f.formations[i - 1] = slots;
    else {
      f.towers = slots;
      f.manualRewards = name === "manualLineup";
    }
  } else if (name === "levelHero") {
    if (!levelHero(f, i)) return false;
  } else if (name === "ascend" && i < heroCount) {
    const { ok, cost, n } = threshold(f, i);
    if (!ok || path !== String(n)) return false;
    f.coins -= cost;
    f.asc[i]++;
  } else if (name === "art" && i < 10 && f.cleared >= 1 + Math.floor(i / 2) * 3)
    f.arts[Math.floor(i / 2)] = i % 2;
  else if (name === "banner" && i <= (f.fourCamps ? 4 : 3)) f.banner = i - 1;
  else if (name === "wish" && i < heroCount) {
    if (f.reserveWishes.includes(i))
      f.reserveWishes = f.reserveWishes
        .map((n) => (n === i ? f.wish : n))
        .filter((n) => n >= 0);
    f.wish = i;
  } else if (
    name === "selectHero" &&
    i === f.wish &&
    i < heroCount &&
    f.seals >= 80
  ) {
    f.seals -= 80;
    f.owned[i]++;
    f.seen[i]++;
    f.last = i;
    f.pulls = [i, ...f.pulls].slice(0, 30);
  } else if (name === "formationSmart") {
    if (!f.owned.some(Boolean)) return false;
    f.towers = recommend(f);
  } else if (name === "formationBest") {
    const list = f.owned
      .map((v, k) => (v ? k + 1 : 0))
      .filter(Boolean)
      .sort((a, b) => might(f, b - 1) - might(f, a - 1));
    if (!list.length) return false;
    const score = (v: number) =>
      tier(v - 1, f.expanded) + side(v - 1, f.fourCamps) * 0.01;
    f.towers = [
      ...list.slice(0, 6).sort((a, b) => score(b) - score(a)),
      0,
      0,
      0,
      0,
      0,
    ].slice(0, 6);
  } else if (name === "trainAll") {
    if (
      !f.towers.some((v) => v && f.levels[v - 1] < 15) ||
      f.coins < trainCost(f)
    )
      return false;
    f.towers.forEach((v, k) => {
      if (v) construct(f, k, "up");
    });
  } else if (
    name === "decision" &&
    i === f.decisions.length &&
    i < 16 &&
    f.cleared >= i * 10 + 3 &&
    ["0", "1", "2"].includes(path)
  ) {
    f.decisions.push(+path);
    if (path === "0") f.coins += 120;
    else if (path === "1") f.free += 2;
    else
      f.towers.forEach((v) => {
        if (v) f.merits[v - 1] += 3;
      });
  } else return false;
  return true;
}
export function trainCost(f: Fort) {
  return f.towers.reduce(
    (sum, v) => sum + (v && f.levels[v - 1] < 15 ? stats(v, f).cost : 0),
    0,
  );
}

export function recommend(f: Fort) {
  const list = f.owned
    .map((v, i) => (v ? i + 1 : 0))
    .filter(Boolean)
    .sort((a, b) => might(f, b - 1) - might(f, a - 1))
    .slice(0, 6);
  const slots = list.concat([0, 0, 0, 0, 0, 0]).slice(0, 6);
  // Evaluate the complete formation because changing a general can remove faction bonuses.
  const best =
    strength({ ...f, towers: slots }) >= strength(f)
      ? [...slots]
      : [...f.towers];
  let score = strength({ ...f, towers: best });
  for (let i = 0; i < best.length; i++) {
    if (!best[i]) continue;
    for (let id = 0; id < f.owned.length; id++) {
      if (!f.owned[id] || best.includes(id + 1)) continue;
      const candidate = [...best];
      candidate[i] = id + 1;
      const next = strength({ ...f, towers: candidate });
      if (next > score) {
        best[i] = id + 1;
        score = next;
      }
    }
  }
  slots.fill(0);
  for (const v of best.filter(Boolean)) {
    const order =
      styles[v - 1].role >= 4 ? [5, 0, 4, 1, 3, 2] : [1, 3, 2, 0, 4, 5];
    slots[order.find((i) => !slots[i])!] = v;
  }
  return slots;
}

export function levelHero(f: Fort, id: number) {
  if (!Number.isInteger(id) || !f.owned[id]) return false;
  const { lv, cost } = stats(id + 1, f);
  if (lv >= 15 || f.coins < cost) return false;
  f.coins -= cost;
  f.spent += cost;
  f.levels[id]++;
  return true;
}
