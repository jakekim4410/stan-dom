import { replayMatch } from "./march";
import { defense, type Fort } from "./siege";
import { today, weekOf, raidHP, cities, tier, heroCount } from "./heroes";
export type Entry = {
  captain?: boolean;
  notice?: string;
  approval?: boolean;
  request?: string;
  conquered?: number;
  stamps?: number[];
  support?: number;
  id: string;
  name: string;
  nation: number;
  clan: string;
  joined: number;
  title: number;
};
export type Run = {
  rules?: number;
  training?: number[][];
  day: number;
  mode: number;
  wave: number;
  line: number[];
  bolts: string;
};
export type RecordRow = Run & {
  clean?: boolean;
  peakHit?: number;
  chain?: number;
  id: string;
  score: number;
  life: number;
  time: number;
  cost: number;
  rookie: boolean;
  collection: number;
};
export type Board = {
  messages?: import("./company").Dispatch[];
  players: Entry[];
  records: RecordRow[];
};
export const empty = (): Board => ({ players: [], records: [] });
export const awards = [
  "천하제일인",
  "무쌍의 명장",
  "불패의 군주",
  "지략의 군주",
  "평민의 반란",
  "일기당천",
  "수집의 대가",
  "신흥 강자",
  "일일 도전",
  "토벌대",
  "일격필살",
  "연격왕",
  "정복자",
  "불패의 군단",
];
export function roster(day: number, expanded = true) {
  const size = expanded ? heroCount : 60;
  const ids = [1, 5, 9, 13, 29, 45, 3, 4, 25, 26, 23, 28];
  for (let i = 0; i < size; i++) {
    const id = 1 + ((day * 13 + i * 17) % size);
    if (!ids.includes(id) && ids.length < 18) ids.push(id);
  }
  return ids;
}
export function fieldTraining(f: Fort, line: number[], mode: number) {
  return line.map((v) =>
    !v
      ? [0, 0, 0]
      : [
          Math.min(f.levels[v - 1] || 1, mode >= 2 && mode <= 10 ? 6 : 30),
          Math.min(f.gear[v - 1] || 0, mode >= 2 && mode <= 10 ? 2 : 10),
          Math.min(f.asc[v - 1] || 0, mode >= 2 && mode <= 10 ? 2 : 5),
        ],
  );
}
export function scenario(run: Run) {
  const f = defense(run.day);
  f.expanded = run.rules === undefined || run.rules >= 4;
  f.fourCamps = run.rules === undefined || run.rules >= 3;
  f.epic = run.rules !== 1;
  f.wave = run.wave;
  f.towers = run.line.slice();
  f.owned.fill(0);
  for (const v of roster(run.day, f.expanded)) f.owned[v - 1] = 1;
  if (run.rules === 5 && run.mode && run.training) {
    f.towers.forEach((v, i) => {
      if (v) {
        f.owned[v - 1] = 1;
        [f.levels[v - 1], f.gear[v - 1], f.asc[v - 1]] = run.training![i];
      }
    });
  }
  f.raidRules = run.rules === 5;
  f.mode = run.mode === 1 || run.mode === 11 ? "raid" : "contest";
  f.day = run.day;
  return f;
}
export function evaluate(
  run: Run,
  player: Entry,
  now: number,
  collection: number,
  fort?: Fort,
  allies: number[] = [],
): RecordRow | null {
  const { day, mode, wave, line, bolts } = run;
  if (
    run.rules === 1 ||
    day !== today(now) ||
    !Number.isInteger(mode) ||
    mode < 0 ||
    mode > 11 ||
    (mode === 11 && (!player.clan || run.rules !== 5)) ||
    !Number.isInteger(wave) ||
    wave < 1 ||
    wave > 30 ||
    ((mode === 1 || mode === 11) && wave !== 3) ||
    !Array.isArray(line) ||
    line.length !== 6 ||
    typeof bolts !== "string" ||
    bolts.length > 300 ||
    !/^(\d{1,5}(,\d{1,5})*)?$/.test(bolts)
  )
    return null;
  if (run.rules !== undefined && ![2, 3, 4, 5].includes(run.rules)) return null;
  if (run.rules === 5) {
    if (
      !fort ||
      !mode ||
      line.filter((v) => v && !fort.owned[v - 1]).length > 1 ||
      line.some(
        (v) =>
          !Number.isInteger(v) ||
          v < 0 ||
          v > heroCount ||
          (v && !fort.owned[v - 1] && !(mode === 11 && allies.includes(v))),
      )
    )
      return null;
    if (
      JSON.stringify(run.training) !==
      JSON.stringify(fieldTraining(fort, line, mode))
    )
      return null;
  }
  const ids = line.filter((v) => v !== 0);
  if (
    !ids.length ||
    (run.rules !== 5 &&
      ids.some(
        (v) =>
          !roster(day, run.rules === undefined || run.rules >= 4).includes(v),
      )) ||
    new Set(ids).size !== ids.length
  )
    return null;
  const g = replayMatch(scenario(run), bolts);
  if (!g || (!g.won && !(g.raid && run.rules === 5 && g.damage > 0)))
    return null;
  const cost = ids.reduce(
    (v, i) =>
      v + 10 + tier(i - 1, run.rules === undefined || run.rules >= 4) * 8,
    0,
  );
  const score =
    mode === 1 || mode === 11
      ? g.damage
      : wave * 10000 + g.life * 50 + Math.max(0, 2000 - g.tick) - cost;
  return {
    day,
    mode,
    wave,
    line,
    ...(run.rules === 5 ? { training: run.training } : {}),
    rules: run.rules === 5 ? 5 : run.rules === 2 ? 2 : run.rules === 3 ? 3 : 4,
    bolts: g.events.join(","),
    id: player.id,
    score,
    peakHit: g.peakHit,
    chain: g.best,
    clean: !g.fallen.length,
    life: g.life,
    time: g.tick,
    cost,
    rookie: now - player.joined < 604800000,
    collection,
  };
}
export function metric(r: RecordRow, i: number) {
  if (i === 13) return r.mode === 0 && r.clean ? r.wave : 0;
  if (i === 12) return r.mode >= 2 && r.mode <= 10 ? r.score : 0;
  if (i === 9) return r.mode === 1 ? r.score : 0;
  if (r.mode !== 0) return 0;
  const heroes = r.line.filter(Boolean);
  return (
    [
      r.wave,
      r.wave % 3 === 0 ? 2000 - r.time : 0,
      r.life === 100 ? r.wave : 0,
      r.wave * 1000 - r.cost,
      heroes.every((v) => !tier(v - 1, (r.rules ?? 1) >= 4)) ? r.wave : 0,
      heroes.length === 1 ? r.wave : 0,
      r.collection,
      r.rookie ? r.wave : 0,
      r.score,
      0,
      r.peakHit || 0,
      r.chain || 0,
    ][i] || 0
  );
}
export function ranking(rows: RecordRow[], i: number) {
  const best = new Map<string, RecordRow>();
  for (const r of rows) {
    const prev = best.get(r.id),
      v = metric(r, i);
    if (
      v &&
      (!prev ||
        v > metric(prev, i) ||
        (v === metric(prev, i) && r.score > prev.score))
    )
      best.set(r.id, r);
  }
  return [...best.values()].sort(
    (a, b) =>
      metric(b, i) - metric(a, i) ||
      b.score - a.score ||
      a.id.localeCompare(b.id),
  );
}
export function record(b: Board, r: RecordRow) {
  const same = (p: RecordRow) =>
    p.id === r.id && p.mode === r.mode && p.day === r.day;
  const group = [...b.records.filter(same), r];
  const keep =
    r.mode === 0
      ? new Set(awards.map((_, i) => ranking(group, i)[0]))
      : new Set([group.sort((a, b) => b.score - a.score)[0]]);
  b.records = b.records
    .filter((p) => !same(p))
    .concat([...new Set(group.filter((p) => keep.has(p)))]);
}
export function war(b: Board, day: number) {
  const week = weekOf(day),
    rows = b.records.filter((r) => weekOf(r.day) === week),
    people = new Map(b.players.map((p) => [p.id, p]));
  const raid = new Map<string, number>(),
    clans = new Map<string, number>();
  const damage = [0, 0, 0],
    army = [0, 0, 0],
    participants = new Set<string>();
  const points = cities.map(() => [0, 0, 0]);
  for (const r of rows) {
    const p = people.get(r.id);
    if (!p || !r.mode || r.mode === 11) continue;
    if (r.mode === 1) {
      raid.set(r.id, (raid.get(r.id) || 0) + r.score);
      damage[p.nation] += r.score;
    } else {
      if (!participants.has(p.id)) {
        army[p.nation]++;
        participants.add(p.id);
      }
      points[r.mode - 2][p.nation] += r.score;
      if (p.clan) {
        const key = p.nation + "·" + p.clan;
        clans.set(key, (clans.get(key) || 0) + r.score);
      }
    }
  }
  const citiesWon = [0, 0, 0],
    owners = points.map((row) => {
      const norm = row.map((v, i) => Math.round(v / Math.sqrt(army[i] || 1)));
      const m = Math.max(...norm),
        id = norm.indexOf(m);
      if (!m || norm.lastIndexOf(m) !== id) return -1;
      citiesWon[id]++;
      return id;
    });
  const lords = owners.map((owner, i) => {
    const totals = new Map<string, number>();
    for (const r of rows)
      if (owner >= 0 && r.mode === i + 2 && people.get(r.id)?.nation === owner)
        totals.set(r.id, (totals.get(r.id) || 0) + r.score);
    return (
      [...totals].sort(
        (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
      )[0]?.[0] ?? ""
    );
  });
  const top = [...raid.entries()].sort((a, b) => b[1] - a[1]);
  return {
    damage,
    army,
    points,
    owners,
    lords,
    citiesWon,
    top,
    clans: [...clans.entries()].sort((a, b) => b[1] - a[1]),
    remaining: Math.max(0, raidHP - damage.reduce((a, b) => a + b, 0)),
  };
}
export function range(day: number, period: number) {
  if (period === 0) return day;
  if (period === 1) return weekOf(day);
  if (period === 2) {
    const date = new Date(day * 86400000);
    return day - date.getUTCDate() + 1;
  }
  return 0;
}
