import { googlePlay } from "./play";
import { createClient } from "@supabase/supabase-js";
import { palace, offerFor } from "../product";
export const preferredRegion = "icn1";
const reply = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
function merchant() {
  const key = process.env.TOSS_CLIENT_KEY,
    secret = process.env.TOSS_SECRET_KEY;
  const mode = process.env.TOSS_MODE;
  if (mode === "test" && process.env.VERCEL_ENV === "production") return;
  if (
    mode === "live" &&
    process.env.VERCEL_ENV &&
    process.env.VERCEL_ENV !== "production"
  )
    return;
  if (mode !== "test" && mode !== "live") return;
  if (!key?.startsWith(mode + "_ck_") || !secret?.startsWith(mode + "_sk_"))
    return;
  return {
    mode,
    key,
    authorization: "Basic " + Buffer.from(secret + ":").toString("base64"),
  };
}
export function GET() {
  return reply({
    mode: merchant()?.mode ?? "off",
    playVerification: !!process.env.PLAY_SERVICE_ACCOUNT,
  });
}
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return reply({}, 401);
  const config = merchant();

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
    if (!user || error) return reply({}, 401);
    const raw = await req.text();
    if (raw.length > 1200) return reply({}, 413);
    const {
      action,
      paymentKey,
      orderId,
      amount,
      receipt,
      product = "palace",
    } = JSON.parse(raw);
    const item = product === "palace" ? palace : offerFor(product);
    if (!item) return reply({}, 400);
    if (action === "google")
      return reply(await googlePlay(db, user.id, receipt, product));
    if (!config) return reply({ mode: "off" }, 503);
    if (!["status", "prepare", "confirm"].includes(action))
      return reply({}, 400);
    const store = db.storage.from("harbor-saves-v2");
    const dir = "shop-" + config.mode + "-" + user.id,
      file = dir + "/" + product + ".json";
    const listed = await store.list(dir);
    if (listed.error) throw listed.error;
    let order: { id: string; customer: string; price: number };
    const headers = {
      Authorization: config.authorization,
      "Content-Type": "application/json",
    };
    const endpoint = "https://api.tosspayments.com/v1/payments/";
    const valid = (p: {
      orderId: string;
      status: string;
      totalAmount: number;
      currency: string;
      balanceAmount: number;
    }) =>
      p.orderId === order.id &&
      p.totalAmount === order.price &&
      p.balanceAmount === order.price &&
      p.currency === "KRW" &&
      p.status === "DONE";
    if (!listed.data.some((v) => v.name === product + ".json")) {
      if (action !== "prepare")
        return reply({ owned: false }, action === "confirm" ? 409 : 200);
      order = {
        id: product + "_" + crypto.randomUUID(),
        customer: crypto.randomUUID(),
        price: item.price,
      };
      const written = await store.upload(file, JSON.stringify(order), {
        contentType: "application/json",
        upsert: false,
        cacheControl: "0",
      });
      if (written.error) return reply({}, 409);
    } else {
      const stored = await store.download(file);
      if (!stored.data) throw Error();
      order = JSON.parse(await stored.data.text());
      if (order.price !== item.price || !order.id.startsWith(product + "_"))
        return reply({}, 409);
      if (
        action === "confirm" &&
        (order.id !== orderId ||
          amount !== order.price ||
          typeof paymentKey !== "string" ||
          !paymentKey ||
          paymentKey.length > 200)
      )
        return reply({}, 400);
      const found = await fetch(
        endpoint + "orders/" + encodeURIComponent(order.id),
        { headers, cache: "no-store", signal: AbortSignal.timeout(7000) },
      );
      const current = await found.json();
      if (found.ok && valid(current)) return reply({ owned: true });
      if (
        !found.ok &&
        !(found.status === 404 && current.code === "NOT_FOUND_PAYMENT")
      )
        throw Error();
      if (action === "status") return reply({ owned: false });
      if (
        found.ok &&
        current.status !== "IN_PROGRESS" &&
        current.status !== "READY"
      )
        return reply({ owned: false }, 409);
    }
    if (action === "prepare")
      return reply({
        clientKey: config.key,
        customerKey: order.customer,
        orderId: order.id,
        price: order.price,
      });
    const res = await fetch(endpoint + "confirm", {
      method: "POST",
      headers: { ...headers, "Idempotency-Key": order.id },
      body: JSON.stringify({ paymentKey, orderId, amount: order.price }),
      signal: AbortSignal.timeout(12000),
    });
    const payment = await res.json();
    if (!res.ok || payment.paymentKey !== paymentKey || !valid(payment))
      return reply({ owned: false }, 409);
    return reply({ owned: true });
  } catch {
    return reply({}, 503);
  }
}
