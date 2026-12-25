import { restartGame } from "../restart";
import { award } from "../operations/store";
import { enlist } from "../march";
import { normalize } from "../siege";
import { restoreFort, benefit, modernize } from "../progress";
import { deliver, offerFor } from "../product";
import { POST as checkPurchase } from "../shop/route";
import { read, playerKey } from "../league/store";
import { allies, company } from "../company";
import { prize, participated } from "../league/store";
import { today, weekOf } from "../heroes";
import { createClient } from "@supabase/supabase-js";
import { apply, type Command } from "../engine";
import { fresh, type Save } from "../world";
export const preferredRegion = "icn1";
const respond = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
function migrate(input: Partial<Save> | null, now: number) {
  const s = fresh();
  if (!input) return s;
  const clamp = (v: unknown, max: number) =>
    typeof v === "number" && Number.isSafeInteger(v) && v >= 0
      ? Math.min(v, max)
      : 0;
  s.gold = clamp(input.gold, 10000);
  s.xp = clamp(input.xp, 25000);
  s.chapter = clamp(input.chapter, 6);
  s.order = clamp(input.order, 500);
  s.decor = clamp(input.decor, 2);
  s.color = clamp(input.color, 4);
  s.best = clamp(input.best, 5000);
  s.hull = clamp(input.hull, 2);
  s.depth = clamp(input.depth, 500);
  s.trip.stage = clamp(input.trip?.stage, 100);
  s.trip.record = clamp(input.trip?.record, 2000);
  s.bag = s.bag.map((_, i) => clamp(input.bag?.[i], i % 3 === 0 ? 3000 : 100));
  s.seen = s.bag.map((n, i) => Math.max(n, clamp(input.seen?.[i], 50000)));
  s.level = s.level.map((_, i) => clamp(input.level?.[i], 5));
  if ([0, 1, 2].includes(input.work ?? -1)) {
    s.work = input.work!;
    s.since = now;
  }
  if ([3, 4, 5].includes(input.seed ?? 0) && input.crop) {
    s.seed = input.seed!;
    s.crop =
      now + Math.min(75000, Math.max(0, clamp(input.crop, now + 75000) - now));
  }
  if (
    Array.isArray(input.fort?.history) &&
    Number.isInteger(input.fort.origin) &&
    input.fort.origin > 0 &&
    input.fort.origin < 2147483647
  ) {
    s.fort = restoreFort(input.fort, now);
    s.fort.seed =
      (crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646) + 1;
  }
  s.log = ["군주 계정에 전투 기록을 저장했습니다."];
  return s;
}
export async function POST(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("origin") !== new URL(req.url).origin
  )
    return respond({}, 403);
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return respond({}, 401);
  try {
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const {
      data: { user },
      error,
    } = await db.auth.getUser(token);
    if (error || !user) return respond({}, 401);
    const raw = await req.text();
    if (raw.length > 3000000) return respond({}, 413);
    const { version, actions, guest, receipt, reset } = JSON.parse(raw) as {
      reset?: string;
      receipt?: string;
      version: number;
      actions: Command[];
      guest: Partial<Save>;
    };
    if (!Array.isArray(actions) || actions.length > 50) return respond({}, 400);
    const b = db.storage.from("harbor-saves-v2"),
      dir = user.id;
    const result = await b.list(dir, {
      limit: 8,
      sortBy: { column: "name", order: "desc" },
    });
    if (result.error) throw result.error;
    const files = result.data;
    const rev = files.length ? Number(files[0].name) : 0;
    const now = Date.now();
    let save: Save;
    if (
      reset !== undefined &&
      (reset !== "RESET_GAME" || actions.length || !rev || version !== rev)
    )
      return respond({}, 409);
    if (rev) {
      if (!reset && !actions.length && version === rev)
        return respond({ version, now });
      const data = await b.download(dir + "/" + files[0].name);
      if (data.error) throw data.error;
      save = JSON.parse(await data.data.text());
      save.fort = normalize(save.fort);
      enlist(save.fort);
      benefit(save.fort, now);
      const previous = (save as Save & { receipts?: string[] }).receipts ?? [];
      if (typeof receipt === "string" && previous.includes(receipt))
        return respond({ save, version: rev, now, duplicate: true });
      if (!actions.length) modernize(save.fort);
      if (version !== rev || (!actions.length && !reset))
        return respond({
          save,
          version: rev,
          now,
          conflict: actions.length > 0,
        });
    } else {
      if (version !== 0 || actions.length) return respond({}, 409);
      try {
        save = migrate(guest, now);
      } catch {
        return respond({ error: "invalid save" }, 422);
      }
      if (
        guest?.fort?.reform &&
        (save.fort.cleared < guest.fort.cleared ||
          guest.fort.owned?.some((v, i) => v > save.fort.owned[i]))
      )
        return respond({ error: "incomplete save" }, 422);
      enlist(save.fort);
      benefit(save.fort, now);
    }
    if (reset) save = restartGame(save);
    modernize(save.fort);
    let bonus = false;
    if (actions.some((a) => a?.[0] === "start")) {
      const { data } = await db.storage.from("starport-v1").list("lights", {
        limit: 1,
        sortBy: { column: "created_at", order: "desc" },
      });
      bonus = Date.parse(data?.[0]?.created_at || "") > now - 3600000;
    }
    for (const a of actions) {
      if (!Array.isArray(a)) return respond({}, 400);
      if (a[0] === "mail") {
        const [key, code = ""] = String(a[2] || "").split(":");
        if (save.fort.seasonGifts.includes(key)) continue;
        const notice = await award(db, key, now);
        if (notice && notice.code === code && notice.coins) {
          save.fort.coins += notice.coins;
          save.fort.seasonGifts.push(key);
        }
      } else if (a[0] === "entitlement") {
        const product = a[2] ?? "";
        if (!offerFor(product) || save.fort.paid.includes(product)) continue;
        const response = await checkPurchase(
          new Request(new URL("/shop", req.url), {
            method: "POST",
            headers: {
              "content-type": "application/json",
              origin: new URL(req.url).origin,
              authorization: "Bearer " + token,
            },
            body: JSON.stringify({
              action: a[1] === 1 ? "google" : "status",
              product,
            }),
          }),
        );
        if (!response.ok) return respond({}, 503);
        if ((await response.json()).owned) deliver(save.fort, product, now);
      } else if (a[0] === "guild" || a[0] === "aid") {
        const d = today(now),
          tag = a[0] + d;
        if (a[1] !== d || save.fort.seasonGifts.includes(tag)) continue;
        const { board } = await read(db, weekOf(d)),
          p = board.players.find((x) => x.id === playerKey(user.id));
        if (!p?.clan) continue;
        if (a[0] === "guild" && p.stamps?.includes(d)) {
          const { level, damage, hp } = company(board, p);
          save.fort.coins += 50 + level * 10 + (damage >= hp ? 100 : 0);
        } else if (
          a[0] === "aid" &&
          board.players.some(
            (x) =>
              x.id !== p.id &&
              x.id === a[2] &&
              allies(p, x) &&
              x.support !== undefined,
          )
        )
          save.fort.free++;
        else continue;
        save.fort.seasonGifts.push(tag);
      } else if (a[0] === "raidStep") {
        const d = today(now),
          threshold = a[1],
          key = "raidStep-" + weekOf(d) + "-" + threshold;
        if (
          !threshold ||
          ![1000, 3000, 5000, 10000].includes(threshold) ||
          save.fort.seasonGifts.includes(key)
        )
          continue;
        const { board } = await read(db, weekOf(d));
        const id = playerKey(user.id);
        if (
          !board.records.some(
            (r) => r.id === id && r.mode === 1 && r.score >= threshold,
          )
        )
          continue;
        save.fort.seasonGifts.push(key);
        save.fort.free++;
      } else if (a[0] === "warFood") {
        const d = today(now);
        if (save.fort.warPaid !== d && (await participated(db, d, user.id))) {
          save.fort.coins += 300;
          save.fort.warPaid = d;
        }
      } else if (a[0] === "reward") {
        const d = today(now),
          w = weekOf(d),
          raid = a[1] === 1,
          f = save.fort;
        if ((raid ? f.raids : f.warWeek) !== w) {
          const amount = await prize(db, d, user.id, raid);
          if (amount) {
            if (raid) {
              f.raids = w;
              f.raidMedal = true;
              f.champion ||= amount === 2;
            } else {
              f.warWeek = w;
              f.warMedal = true;
            }
            f.free += amount * 3;
          }
        }
      } else apply(save, a, now, bonus);
    }
    // Immutable revision names make simultaneous writes mutually exclusive.
    if (
      typeof receipt === "string" &&
      /^[a-f0-9-]{36}$/.test(receipt) &&
      actions.length
    ) {
      const versioned = save as Save & { receipts?: string[] };
      versioned.receipts = [...(versioned.receipts || []).slice(-11), receipt];
    }
    save.fort.history = [];
    const next = rev + 1;
    const upload = await b.upload(
      dir + "/" + String(next).padStart(12, "0"),
      JSON.stringify(save),
      { contentType: "application/json", upsert: false, cacheControl: "0" },
    );
    if (upload.error) {
      if (/duplicate|already exists/i.test(upload.error.message))
        return respond({}, 409);
      throw upload.error;
    }
    if (files.length >= 6)
      await b.remove(files.slice(3).map((f) => dir + "/" + f.name));
    return respond({ save, version: next, now });
  } catch {
    return respond({}, 503);
  }
}
