import { createHash } from "node:crypto";
import { JWT } from "google-auth-library";
import type { SupabaseClient } from "@supabase/supabase-js";
const sku = "palace_festival";
export const accountFor = (user: string) =>
  createHash("sha256")
    .update("standom/palace/" + user)
    .digest("hex");
type Receipt = {
  purchaseState: number;
  acknowledgementState: number;
  obfuscatedExternalAccountId?: string;
  productId?: string;
  quantity?: number;
};
export function matches(data: Receipt, user: string, expected = sku) {
  return (
    data.obfuscatedExternalAccountId === accountFor(user) &&
    data.purchaseState === 0 &&
    (!data.productId || data.productId === expected) &&
    (data.quantity ?? 1) === 1
  );
}
export async function googlePlay(
  db: SupabaseClient,
  user: string,
  receipt?: string,
  product = "palace",
) {
  const selected = product === "palace" ? sku : "standom_" + product;
  const key = process.env.PLAY_SERVICE_ACCOUNT;
  if (!key) return { available: false, owned: false };
  const credentials = JSON.parse(key);
  const jwt = new JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ["https://www.googleapis.com/auth/androidpublisher"],
  });
  const store = db.storage.from("harbor-saves-v2");
  const dir = "play-" + user,
    file = dir + "/" + product + ".json";
  const result = { available: true, account: accountFor(user), owned: false };
  let token = receipt;
  if (!receipt) {
    const list = await store.list(dir);
    if (list.error) throw list.error;
    if (!list.data.some((x) => x.name === product + ".json")) return result;
    const stored = await store.download(file);
    if (!stored.data) throw Error();
    token = JSON.parse(await stored.data.text()).token;
  }
  if (
    typeof token !== "string" ||
    token.length > 1000 ||
    !token ||
    token.includes("/") ||
    token === "." ||
    token === ".."
  )
    throw Error();
  const url =
    "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.standom.app/purchases/products/" +
    selected +
    "/tokens/" +
    encodeURIComponent(token);
  const checked = await jwt.request<Receipt>({
    url,
    timeout: 8000,
    validateStatus: () => true,
  });
  if (checked.status === 404 || checked.status === 410) return result;
  if (checked.status !== 200) throw Error();
  if (!matches(checked.data, user, selected)) return result;
  if (receipt) {
    const write = await store.upload(file, JSON.stringify({ token }), {
      contentType: "application/json",
      upsert: true,
      cacheControl: "0",
    });
    if (write.error) throw write.error;
  }
  if (checked.data.acknowledgementState === 0)
    await jwt.request({
      url: url + ":acknowledge",
      method: "POST",
      data: {},
      timeout: 8000,
    });
  return { ...result, owned: true };
}
