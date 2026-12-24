import type { Fort } from "./siege";
import { type Match, advance, begin, decodeEvent } from "./march";
function signature(f: Fort) {
  const {
    stage,
    origin,
    levels,
    gear,
    towers,
    asc,
    learned,
    route,
    arts,
    buff,
    owned,
    tree,
    day,
    epic,
  } = f;
  return JSON.stringify({
    ...(f.choreography ? { choreography: true } : {}),
    ...(f.campRules
      ? {
          campRules: true,
          plan: f.plan,
          officer: f.officer,
          steed: f.steed,
          relicMask: f.relicMask,
        }
      : {}),
    ...(f.dynasty ? { dynasty: true, horse: f.horse } : {}),
    ...(f.support ? { support: f.support } : {}),
    stage,
    origin,
    levels,
    gear,
    towers,
    asc,
    learned,
    route,
    arts,
    buff,
    owned,
    tree,
    day,
    epic,
  });
}
const key = (f: Fort) => "battle.v2." + f.origin;
export function discardTurn(f: Fort) {
  localStorage.removeItem(key(f));
}
export function checkpoint(f: Fort, g: Match) {
  try {
    if (g.end || !g.tick) {
      localStorage.removeItem(key(f));
      return;
    }
    localStorage.setItem(
      key(f),
      JSON.stringify({
        sig: signature(f),
        vanguard: g.vanguard,
        tick: g.tick,
        events: g.events,
      }),
    );
  } catch {}
}
export function savedTurn(f: Fort) {
  try {
    const r = JSON.parse(localStorage.getItem(key(f)) || "null");
    return r?.sig === signature(f) &&
      Number.isInteger(r.tick) &&
      r.tick > 0 &&
      r.tick <= 1200 &&
      Array.isArray(r.events) &&
      r.events.length <= 50 &&
      r.events.every(
        (v: number) =>
          Number.isInteger(v) &&
          v > 0 &&
          v < 81000 &&
          decodeEvent(v)[0] <= r.tick,
      )
      ? (r.tick as number)
      : 0;
  } catch {
    return 0;
  }
}
export function resumeBattle(f: Fort) {
  const tick = savedTurn(f),
    g = begin(
      f,
      tick ? !!JSON.parse(localStorage.getItem(key(f))!).vanguard : true,
    );
  if (!tick) return g;
  const moves = new Map<number, number>();
  for (const event of JSON.parse(localStorage.getItem(key(f))!).events)
    moves.set(...decodeEvent(event));
  while (g.tick < tick && !g.end) advance(f, g, moves.get(g.tick + 1));
  g.freeze = 0;
  return !g.end &&
    g.events.join() === JSON.parse(localStorage.getItem(key(f))!).events.join()
    ? g
    : begin(f, true);
}
