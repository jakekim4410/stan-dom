import { createClient } from "@supabase/supabase-js";
import { createHmac } from "node:crypto";
import { moods } from "../world";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
function bucket() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key).storage.from(
    "starport-v1",
  );
}
const fail = () => Response.json({ error: true }, { status: 503 });
export async function GET() {
  try {
    const { data, error } = await bucket().list("lights", {
      limit: 20,
      sortBy: { column: "created_at", order: "desc" },
    });
    if (error) return fail();
    return Response.json(
      data.map((x) => ({
        time: Date.parse(x.created_at ?? ""),
        id: x.name.slice(0, 5),
        mood: Number(x.name.split("-")[1]),
      })),
      { headers: { "Cache-Control": "public, s-maxage=10" } },
    );
  } catch {
    return fail();
  }
}
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  try {
    const m = Number(new URL(req.url).searchParams.get("m"));
    if (!Number.isInteger(m) || !moods[m])
      return new Response(null, { status: 400 });
    const ip = req.headers.get("x-real-ip") || "local";
    const id = createHmac("sha256", key)
      .update("harbor:" + ip + Math.floor(Date.now() / 86400000))
      .digest("hex")
      .slice(0, 24);
    const { error } = await bucket().upload(
      "lights/" + id + "-" + m + "-" + Math.floor(Date.now() / 600000),
      "{}",
      { contentType: "application/json" },
    );
    if (error)
      return /already exists|duplicate/i.test(error.message)
        ? new Response(null, { status: 429 })
        : fail();
    return Response.json({ ok: true });
  } catch {
    return fail();
  }
}
