import type { Fort } from "./siege";
import { today } from "./heroes";
export const capMinutes = (f: Fort) => (f.paid.includes("lord") ? 960 : 480);
export const supply = (f: Fort, now: number) => (f.supplyUntil > now ? 45 : 30);
export const idleFood = (f: Fort, now: number) =>
  !f.campAt || f.patrolAt
    ? 0
    : Math.max(
        0,
        Math.min(capMinutes(f) * 2, Math.floor((now - f.campAt) / 30000)),
      );
export const sweepCount = (f: Fort, now: number) =>
  !f.patrolAt ? 0 : Math.max(0, Math.floor((now - f.patrolAt) / 30000));
export function sweepFood(f: Fort, now: number) {
  const n = sweepCount(f, now);
  if (!n) return 0;
  // A sweep completes in the foreground. Unattended excess time earns capped rest income.
  return supply(f, f.patrolAt + 30000) + Math.min(n - 1, capMinutes(f) * 2);
}
export function markOrder(f: Fort, now: number, flag: number, casts = 0) {
  const day = today(now);
  if (day < f.ordersDay) return;
  if (f.ordersDay !== day) {
    f.ordersDay = day;
    f.ordersMask = 0;
    f.orderClaims = 0;
    f.dailyCasts = 0;
  }
  f.ordersMask |= flag;
  f.dailyCasts = Math.min(5, (f.dailyCasts || 0) + casts);
}
export function orders(f: Fort, day: number) {
  const wins = f.missionDay === day ? f.sorties : 0,
    current = f.ordersDay === day,
    mask = current ? f.ordersMask : 0,
    claims = current ? f.orderClaims : 0,
    casts = current ? f.dailyCasts : 0;
  const score = Math.min(
    100,
    (f.loginDay === day ? 25 : 0) +
      25 * wins +
      (mask & 1 ? 15 : 0) +
      (mask & 2 ? 15 : 0) +
      (casts >= 5 ? 15 : 0),
  );
  const boxes = [40, 70, 100].map((need, i) => ({
    need,
    paid: !!(claims & (1 << i)),
    ready: score >= need && !(claims & (1 << i)),
  }));
  return {
    wins,
    mask,
    casts,
    score,
    boxes,
    ready: boxes.some((b) => b.ready) || (wins >= 3 && !f.dailyPaid),
  };
}
export function mission(f: Fort, now: number, n = 1) {
  const d = today(now);
  if (f.missionDay !== d) {
    f.missionDay = d;
    f.sorties = 0;
    f.dailyPaid = false;
  }
  f.sorties = Math.min(3, f.sorties + n);
}
export function settleCamp(f: Fort, now: number, stop = false) {
  const n = sweepCount(f, now);
  f.coins += sweepFood(f, now);
  if (n) {
    mission(f, now);
    f.patrolAt += n * 30000;
  }
  if (stop) {
    f.patrolAt = 0;
    f.campAt = now;
  }
}
export function logistics(f: Fort, name: string, i: number, now: number) {
  const day = today(now);
  switch (name) {
    case "idle": {
      const food = idleFood(f, now);
      if (!food) return false;
      f.coins += food;
      f.campAt = now;
      break;
    }
    case "patrol":
      if (
        f.patrolAt ||
        f.stars[i - 1] !== 3 ||
        i > f.cleared ||
        i < 1 ||
        [0, 5, 8].includes(i % 10)
      )
        return false;
      f.coins += idleFood(f, now);
      f.campAt = 0;
      f.patrolAt = now;
      f.sweepDay = i;
      break;
    case "return":
    case "collect":
      if (!f.patrolAt || now < f.patrolAt) return false;
      settleCamp(f, now, name === "return");
      break;
    case "orderBox": {
      if (
        !Number.isInteger(i) ||
        !orders(f, day).boxes[i]?.ready ||
        day < f.ordersDay
      )
        return false;
      markOrder(f, now, 0);
      f.orderClaims |= 1 << i;
      if (i === 0) f.coins += 100;
      else f.free += i;
      break;
    }
    case "mission":
      if (f.missionDay !== day || f.sorties < 3 || f.dailyPaid) return false;
      f.dailyPaid = true;
      f.coins += 500;
      break;
    case "formation":
      if (i < 0 || i >= (f.paid.includes("lord") ? 5 : 1)) return false;
      f.formations[i] = f.towers.slice();
      break;
    case "deploy":
      if (!f.formations[i]?.every((v) => !v || f.owned[v - 1])) return false;
      f.towers = f.formations[i].slice();
      break;
    case "season":
      if (f.seasonUntil <= now || f.seasonPaid >= Math.floor(f.cleared / 10))
        return false;
      f.free += Math.floor(f.cleared / 10) - f.seasonPaid;
      f.seasonPaid = Math.floor(f.cleared / 10);
      break;
    case "costume":
      if (
        i !== 0 &&
        !(i === 1 && f.paid.includes("legend_skin")) &&
        !(i === 2 && f.paid.includes("war_god"))
      )
        return false;
      f.costume = i;
      break;
    default:
      return false;
  }
  return true;
}
