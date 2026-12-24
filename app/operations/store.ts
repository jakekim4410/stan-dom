import { createClient } from "@supabase/supabase-js";
export function backend() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
}
export type Notice = {
  id: string;
  title: string;
  body: string;
  from: number;
  to: number;
  coins: number;
  code: string;
};
export async function notices(db: ReturnType<typeof backend>) {
  const b = db.storage.from("harbor-saves-v2");
  const { data, error } = await b.list("operations", {
    limit: 40,
    sortBy: { column: "name", order: "desc" },
  });
  if (error) throw error;
  return await Promise.all(
    data
      .filter((f) => f.name.endsWith(".json"))
      .map(async (n) => {
        const file = await b.download("operations/" + n.name);
        if (!file.data) throw Error();
        return JSON.parse(await file.data.text()) as Notice;
      }),
  );
}
export async function award(
  db: ReturnType<typeof backend>,
  id: string,
  now: number,
) {
  if (!/^\d{13}-[a-f0-9-]{36}$/.test(id)) return;
  const file = await db.storage
    .from("harbor-saves-v2")
    .download("operations/" + id + ".json");
  if (file.data) {
    const n = JSON.parse(await file.data.text()) as Notice;
    if (n.from <= now && now < n.to) return n;
  }
}
