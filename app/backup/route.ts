import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { restoreFort } from "../progress";
import { fresh } from "../world";
export const preferredRegion = "icn1";
const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private,no-store" },
  });
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  try {
    const raw = await req.text();
    if (raw.length > 3000000) return reply({}, 413);
    const { action, code, save } = JSON.parse(raw);
    if (
      typeof code !== "string" ||
      !/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(
        code,
      )
    )
      return reply({}, 400);
    const key = "guests/" + createHash("sha256").update(code).digest("hex");
    const db = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } },
    ).storage.from("harbor-saves-v2");
    if (action === "read") {
      const { data } = await db.download(key);
      if (!data) return reply({}, 404);
      const saved = JSON.parse(await data.text());
      if (Date.now() - saved.at > 30 * 86400000) {
        await db.remove([key]);
        return reply({}, 410);
      }
      return reply(saved);
    }
    if (action === "remove") {
      const { error } = await db.remove([key]);
      return reply({}, error ? 503 : 200);
    }
    if (
      action !== "put" ||
      !save?.fort?.epic ||
      !Array.isArray(save.fort.history) ||
      !Number.isSafeInteger(save.fort.origin) ||
      save.fort.origin < 1 ||
      save.fort.origin >= 2147483647
    )
      return reply({}, 400);
    const at = Date.now(),
      f = save.fort;
    let restored;
    try {
      restored = restoreFort(f, at);
    } catch {
      return reply({}, 422);
    }
    if (
      !restored.epic ||
      restored.cleared !== f.cleared ||
      JSON.stringify(restored.owned) !== JSON.stringify(f.owned) ||
      restored.coins !== f.coins
    )
      return reply({}, 422);
    restored.history = f.history;
    const cleaned = fresh();
    cleaned.fort = restored;
    const ok = await db.upload(key, JSON.stringify({ at, save: cleaned }), {
      contentType: "application/json",
      cacheControl: "0",
      upsert: true,
    });
    return reply({ at }, ok.error ? 503 : 200);
  } catch {
    return reply({}, 503);
  }
}
