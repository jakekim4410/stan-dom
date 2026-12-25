import { createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { empty, type Board, war } from "../contest";
import { weekOf } from "../heroes";
export const playerKey = (id: string) =>
  createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!)
    .update("player-v1/" + id)
    .digest("hex")
    .slice(0, 16);
function bucket(db: SupabaseClient) {
  return db.storage.from("harbor-league-v1");
}
export async function read(db: SupabaseClient, week: number) {
  const b = bucket(db),
    dir = "week-" + week;
  const list = await b.list(dir, {
    limit: 8,
    sortBy: { column: "name", order: "desc" },
  });
  if (list.error) throw list.error;
  const files = list.data.map((f) => f.name);
  const board = empty();
  if (files.length) {
    const blob = await b.download(dir + "/" + files[0]);
    if (blob.error) throw blob.error;
    Object.assign(board, JSON.parse(await blob.data.text()));
  }
  return { board, dir, files };
}
export async function archive(
  db: SupabaseClient,
  from: number,
  current: number,
) {
  const b = bucket(db),
    out = empty();
  const list = await b.list("", { limit: 1000 });
  if (list.error) throw list.error;
  const weeks = list.data
    .map((x) => Number(x.name.split("-")[1]))
    .filter((n) => n >= weekOf(from) && n <= current)
    .sort((a, b) => b - a);
  for (let i = 0; i < weeks.length; i += 6) {
    for (const { board } of await Promise.all(
      weeks.slice(i, i + 6).map((w) => read(db, w)),
    )) {
      for (const p of board.players)
        if (!out.players.some((v) => v.id === p.id)) out.players.push(p);
      out.records.push(...board.records.filter((r) => r.day >= from));
    }
  }
  return out;
}
export async function write(
  db: SupabaseClient,
  week: number,
  fn: (board: Board) => boolean,
) {
  const b = bucket(db);
  for (let retry = 0; retry < 5; retry++) {
    const { board, dir, files } = await read(db, week);
    if (!fn(board)) return null;
    const name = (Number(files[0] || 0) + 1).toString().padStart(12, "0");
    const r = await b.upload(dir + "/" + name, JSON.stringify(board), {
      contentType: "application/json",
      cacheControl: "0",
      upsert: false,
    });
    if (!r.error) {
      if (files.length >= 5)
        await b.remove(files.slice(3).map((f) => dir + "/" + f));
      return board;
    }
    if (!/duplicate|already exists/i.test(r.error.message)) throw r.error;
  }
  throw Error("busy");
}
export async function participated(
  db: SupabaseClient,
  day: number,
  user: string,
) {
  const { board } = await read(db, weekOf(day));
  return board.records.some(
    (r) =>
      r.day === day && r.mode >= 2 && r.mode <= 10 && r.id === playerKey(user),
  );
}
export async function prize(
  db: SupabaseClient,
  day: number,
  user: string,
  raid: boolean,
) {
  const w = weekOf(day) - (raid ? 0 : 7),
    { board } = await read(db, w);
  const p = board.players.find((p) => p.id === playerKey(user));
  if (!p) return 0;
  const status = war(board, w);
  if (raid)
    return !status.remaining && status.top.some(([k]) => k === p.id)
      ? status.top[0][0] === p.id
        ? 2
        : 1
      : 0;
  const max = Math.max(...status.citiesWon);
  return max > 0 &&
    status.citiesWon[p.nation] === max &&
    board.records.some((r) => r.id === p.id && r.mode >= 2 && r.mode <= 10)
    ? 1
    : 0;
}
