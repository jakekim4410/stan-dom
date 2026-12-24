import { heroCount } from "../heroes";
import { backend, notices } from "./store";
import { read } from "../league/store";
import { weekOf, today } from "../heroes";
import type { Save } from "../world";
export const preferredRegion = "icn1";
const reply = (data: object, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private,no-store" },
  });
export async function GET() {
  try {
    const now = Date.now();
    return reply({
      mail: (await notices(backend()))
        .filter((n) => n.from <= now && now < n.to)
        .map((n) => ({ ...n, code: !!n.code })),
    });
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
    const db = backend(),
      {
        data: { user },
      } = await db.auth.getUser(token);
    if (
      !user ||
      !(
        user.app_metadata?.standom_admin === true ||
        process.env.STANDOM_ADMIN_IDS?.split(",").includes(user.id)
      )
    )
      return reply({}, 403);
    const raw = await req.text();
    if (raw.length > 1500) return reply({}, 413);
    const form = JSON.parse(raw),
      b = db.storage.from("harbor-saves-v2");
    if (form.action === "publish") {
      const { title, body, from, to, coins, code } = form;
      if (
        typeof title !== "string" ||
        !title.trim() ||
        title.length > 36 ||
        typeof body !== "string" ||
        body.length > 320 ||
        typeof code !== "string" ||
        !/^([A-Z0-9]{5,20})?$/.test(code) ||
        !Number.isSafeInteger(coins) ||
        coins < 0 ||
        coins > 5000 ||
        !Number.isSafeInteger(from) ||
        !Number.isSafeInteger(to) ||
        to <= Date.now() ||
        to <= from ||
        to - from > 90 * 86400000
      )
        return reply({}, 400);
      const id = Date.now() + "-" + crypto.randomUUID();
      const r = await b.upload(
        "operations/" + id + ".json",
        JSON.stringify({ id, title, body, from, to, coins, code }),
        { upsert: false, contentType: "application/json" },
      );
      if (r.error) throw r.error;
      return reply({ id });
    }
    const { board } = await read(db, weekOf(today(Date.now())));
    const list = await b.list("", { limit: 1000 });
    if (list.error) throw list.error;
    const dirs = list.data.filter((x) => /^[a-f0-9-]{36}$/.test(x.name));
    const stats = {
      oath: 0,
      lostTo: [0, 0, 0],
      buyers: 0,
      introClear: 0,
      army: dirs.length,
      registered: board.players.length,
      records: board.records.length,
      sampled: 0,
      orders: 0,
      ults: 0,
      returned: 0,
      spent: 0,
      started: 0,
      opening: {} as Record<string, number>,
      pull: {} as Record<string, number>,
      plays: Array<number>(160).fill(0),
      wins: Array<number>(160).fill(0),
      used: Array<number>(heroCount).fill(0),
      victories: Array<number>(heroCount).fill(0),
      stages: {} as Record<string, number>,
      draws: 0,
      owned: {} as Record<string, number>,
      heroes: Array<number>(heroCount).fill(0),
      recent: 0,
    };
    for (let n = 0; n < Math.min(24, dirs.length); n += 6)
      await Promise.all(
        dirs.slice(n, n + 6).map(async (d) => {
          const latest = (
            await b.list(d.name, {
              limit: 1,
              sortBy: { column: "name", order: "desc" },
            })
          ).data?.[0];
          if (!latest) return;
          const file = await b.download(d.name + "/" + latest.name);
          if (!file.data) return;
          const f = (JSON.parse(await file.data.text()) as Save).fort;
          stats.sampled++;
          stats.oath += f.relayCount || 0;
          if (f.paid?.length) stats.buyers++;
          if (f.cleared >= 10) stats.introClear++;
          f.lostTo?.forEach((x, i) => (stats.lostTo[i] += x));
          if (Date.parse(latest.created_at ?? "") > Date.now() - 86400000)
            stats.recent++;
          stats.draws += f.draws;
          stats.spent += f.spent || 0;
          const data = f.reportCard;
          if (data) {
            if (data.starter >= 0)
              stats.opening[data.starter] =
                (stats.opening[data.starter] || 0) + 1;
            if (data.firstPull >= 0)
              stats.pull[data.firstPull] =
                (stats.pull[data.firstPull] || 0) + 1;
            stats.started += Number(!!data.firstDay);
            stats.returned += Number(data.returned);
            stats.orders += data.orders;
            stats.ults += data.ults;
            for (const key of ["plays", "wins", "used", "victories"] as const)
              data[key].forEach((count, i) => (stats[key][i] += count));
          }
          const stage = String(f.cleared + 1);
          stats.stages[stage] = (stats.stages[stage] || 0) + 1;
          for (const v of f.towers) if (v) stats.heroes[v - 1]++;
          for (const p of f.paid) stats.owned[p] = (stats.owned[p] || 0) + 1;
        }),
      );
    return reply({ stats, mail: await notices(db) });
  } catch {
    return reply({}, 503);
  }
}
