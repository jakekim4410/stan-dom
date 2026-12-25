import { createClient } from "@supabase/supabase-js";
import { audience, post, joinClan, allies, captain } from "../company";
import { archive, playerKey, read, write } from "./store";
import { evaluate, range, record, type Run } from "../contest";
import { today, weekOf } from "../heroes";
export const preferredRegion = "icn1";
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
function client() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export async function GET(req: Request) {
  try {
    const db = client(),
      day = today(Date.now()),
      w = weekOf(day);
    const period = Number(new URL(req.url).searchParams.get("period") || 1);
    if (![0, 1, 2, 3, 4].includes(period)) return reply({}, 400);
    const board =
      period === 3 || period === 2
        ? await archive(db, range(day, period), w)
        : (await read(db, w - (period === 4 ? 7 : 0))).board;
    if (period === 0)
      board.records = board.records.filter((r) => r.day === day);
    return reply({ board: audience(board), day });
  } catch {
    return reply({}, 503);
  }
}
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return reply({}, 401);
  try {
    const db = client(),
      {
        data: { user },
        error,
      } = await db.auth.getUser(token);
    if (!user || error) return reply({}, 401);
    const raw = await req.text();
    if (raw.length > 2400) return reply({}, 413);
    const body = JSON.parse(raw);
    const now = Date.now(),
      day = today(now),
      w = weekOf(day),
      id = playerKey(user.id);
    if (body.action === "me")
      return reply({ id, day, board: audience((await read(db, w)).board, id) });
    const saves = db.storage.from("harbor-saves-v2"),
      files = await saves.list(user.id, {
        limit: 1,
        sortBy: { column: "name", order: "desc" },
      });
    if (!files.data?.length) return reply({}, 409);
    const data = await saves.download(user.id + "/" + files.data[0].name);
    if (!data.data) return reply({}, 503);
    const fort = JSON.parse(await data.data.text()).fort;
    const board = await write(db, w, (b) => {
      const p = b.players.find((x) => x.id === id);
      if (body.action === "join") {
        const { name, nation, clan } = body;
        if (
          typeof name !== "string" ||
          typeof clan !== "string" ||
          !/^([가-힣a-zA-Z0-9一-龥ぁ-ヿ]){2,10}$/.test(name) ||
          !/^([가-힣a-zA-Z0-9一-龥ぁ-ヿ]){0,8}$/.test(clan) ||
          ![0, 1, 2].includes(nation) ||
          (clan &&
            b.players.some(
              (x) => x.nation === nation && x.clan === clan && x.approval,
            )) ||
          (clan &&
            !joinClan(
              b,
              nation,
              clan,
              body.create === true ||
                (body.create === undefined &&
                  !b.players.some(
                    (x) => x.nation === nation && x.clan === clan,
                  )),
            )) ||
          p ||
          b.players.some((x) => x.name.toLowerCase() === name.toLowerCase())
        )
          return false;
        b.players.push({
          id,
          name,
          nation,
          clan,
          conquered: fort.cleared || 0,
          joined: fort.signupAt || now,
          title: fort.title || 0,
        });
        return true;
      }
      if (p && body.action === "clan") {
        if (
          p.clan ||
          typeof body.clan !== "string" ||
          !joinClan(b, p.nation, body.clan, body.create === true)
        )
          return false;
        const group = b.players.find(
          (x) => x.nation === p.nation && x.clan === body.clan,
        );
        if (group && captain(b, group)?.approval) {
          p.request = body.clan;
          return true;
        }
        delete p.request;
        p.captain = body.create === true;
        p.clan = body.clan;
        return true;
      }
      if (p && body.action !== "score")
        return post(b, p, body, day, now, fort.owned);
      if (!p || body.action !== "score" || !body.run) return false;
      const r = evaluate(
        body.run as Run,
        p,
        now,
        (fort.seen || fort.owned).filter(Boolean).length,
        fort,
        b.players
          .filter(
            (x) => x.id !== p.id && allies(x, p) && x.support !== undefined,
          )
          .map((x) => x.support! + 1),
      );
      if (!r) return false;
      p.conquered = Math.max(p.conquered || 0, fort.cleared || 0);
      p.title = fort.title || 0;
      record(b, r);
      return true;
    });
    return board
      ? reply({ board: audience(board, id), id, day })
      : reply({}, 409);
  } catch {
    return reply({}, 503);
  }
}
