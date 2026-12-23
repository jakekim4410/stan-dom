import { upgrade } from "./progress";
import { createClient } from "@supabase/supabase-js";
import { useEffectEvent, useEffect, useRef, useState } from "react";
import { fresh, type Save } from "./world";
import { apply, type Command } from "./engine";
const key = "standom.harbor.v1";
function create() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { flowType: "pkce", storageKey: "harbor-session" } },
  );
}
let instance: ReturnType<typeof create>;
export function client() {
  return (instance ??= create());
}
type Peer = {
  id: string;
  x: number;
  y: number;
  tone: number;
  activity: string;
};
export function useWorld(pos: number[], tone: number, activity: string) {
  const [others, peers] = useState<Peer[]>([]);
  const channel = useRef<ReturnType<
    ReturnType<typeof create>["channel"]
  > | null>(null);
  const me = useRef<Peer>({ id: "", x: 49, y: 52, tone: 0, activity: "마을" });
  useEffect(() => {
    const id = crypto.randomUUID().slice(0, 6);
    me.current.id = id;
    const ch = client().channel("harbor-place-v2", {
      config: { presence: { key: id } },
    });
    channel.current = ch;
    ch.on("presence", { event: "sync" }, () => {
      const current = Object.values(ch.presenceState<Peer>())
        .flat()
        .filter(
          (p) =>
            p.id !== id &&
            typeof p.id === "string" &&
            /^[a-f0-9]{6}$/.test(p.id) &&
            Number.isFinite(p.x) &&
            Number.isFinite(p.y) &&
            Number.isInteger(p.tone) &&
            typeof p.activity === "string",
        );
      peers(current.slice(0, 16));
    }).subscribe((status) => {
      if (status === "SUBSCRIBED") void ch.track(me.current);
    });
    return () => {
      void client().removeChannel(ch);
    };
  }, []);
  useEffect(() => {
    me.current = { ...me.current, x: pos[0], y: pos[1], tone, activity };
    const ch = channel.current;
    if (ch?.state === "joined") void ch.track(me.current);
  }, [pos, tone, activity]);
  return others;
}
export function useCloud(
  toast: (t: string) => void,
  ping: () => void,
  bonus: boolean,
) {
  const [loaded, mark] = useState(false);
  const [s, set] = useState<Save>(() => ({ ...fresh(), started: 0 }));
  const [status, label] = useState("저장"),
    [member, login] = useState(false),
    [now, clock] = useState(0);
  const local = useRef(s),
    offset = useRef(0),
    user = useRef(""),
    pending = useRef<Command[]>([]),
    rev = useRef(0),
    sending = useRef(false),
    enabled = useRef(false);
  const schedule = useRef(0);
  function persist() {
    try {
      if (user.current)
        localStorage.setItem(
          "queue:" + user.current,
          JSON.stringify({ version: rev.current, actions: pending.current }),
        );
      else localStorage.setItem(key, JSON.stringify(local.current));
    } catch {
      label("저장 실패");
    }
  }
  async function sync() {
    if (!user.current || sending.current) return;
    sending.current = true;
    const n = pending.current.length,
      first = !enabled.current,
      version = rev.current;
    try {
      const session = (await client().auth.getSession()).data.session;
      if (!session || session.user.id !== user.current) {
        mark(false);
        enabled.current = false;
        label("재로그인");
        return;
      }
      const r = await fetch("/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.access_token,
        },
        body: JSON.stringify({
          version,
          actions: pending.current.slice(0, 50),
          guest: !version ? local.current : undefined,
        }),
        signal: AbortSignal.timeout(14000),
        keepalive: true,
      });
      if (r.status === 409) {
        window.setTimeout(sync, 300);
        return;
      }
      if (r.status === 401) {
        label("재로그인");
        mark(false);
        enabled.current = false;
        return;
      }
      if (!r.ok) throw Error();
      const data = await r.json();
      offset.current = data.now - Date.now();
      if (!n && pending.current.length && !first) return;
      if (data.save) {
        if (data.conflict) {
          toast(
            "다른 기기의 최신 기록을 불러왔어요. 마지막 행동을 다시 확인하세요.",
          );
          pending.current = [];
        } else pending.current.splice(0, Math.min(n, 50));
        rev.current = data.version;
        const next = data.save;
        for (const a of pending.current) apply(next, a, data.now, bonus);
        local.current = next;
        set(next);
        persist();
      }
      mark(true);
      enabled.current = true;
      label(pending.current.length ? "저장 중" : "동기화됨");
      if (pending.current.length) window.setTimeout(sync, 100);
    } catch {
      label("재시도");
    } finally {
      sending.current = false;
    }
  }
  const doSync = useEffectEvent(sync);
  const notify = useEffectEvent(toast);
  useEffect(() => {
    let live = true;
    const saved = fresh();
    saved.fort.seed = saved.fort.origin =
      (crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646) + 1;
    try {
      Object.assign(saved, JSON.parse(localStorage.getItem(key) || "{}"));
    } catch {
      label("저장 실패");
    }
    saved.fort = upgrade(saved.fort);
    local.current = saved;
    set(saved);
    persist();
    clock(Date.now());
    client()
      .auth.getSession()
      .then(({ data, error }) => {
        if (!live) return;
        if (error || new URLSearchParams(location.search).has("error"))
          notify("로그인하지 못했어요. 다시 시도하세요.");
        const id = data.session?.user.id;
        if (!id) {
          mark(true);
          enabled.current = true;
          return;
        }
        user.current = id;
        login(true);
        label("불러오는 중");
        try {
          const raw = localStorage.getItem("queue:" + id);
          if (raw) {
            const q = JSON.parse(raw);
            if (q.actions?.length) {
              rev.current = q.version;
              pending.current = q.actions;
            }
          }
        } catch {}
        void doSync();
      });
    const tick = setInterval(() => clock(Date.now() + offset.current), 1000);
    const pull = () => {
      if (!document.hidden || pending.current.length) void doSync();
    };
    const id = setInterval(pull, 20000);
    window.addEventListener("focus", pull);
    document.addEventListener("visibilitychange", pull);
    return () => {
      live = false;
      clearInterval(id);
      clearInterval(tick);
      clearTimeout(schedule.current);
      window.removeEventListener("focus", pull);
      document.removeEventListener("visibilitychange", pull);
    };
  }, []);
  function change(a: Command) {
    if (!enabled.current) {
      toast("저장 기록을 연결하고 있어요.");
      return;
    }
    const d = structuredClone(local.current);
    const t = apply(d, a, Date.now() + offset.current, bonus);
    if (t) toast(t);
    local.current = d;
    set(d);
    ping();
    if (user.current) {
      pending.current.push(a);
      label("저장 중");
      clearTimeout(schedule.current);
      schedule.current = window.setTimeout(sync, 260);
    }
    persist();
  }
  async function auth() {
    if (member) {
      if (status === "재로그인") {
        location.reload();
        return;
      }
      if (pending.current.length) {
        await sync();
        if (pending.current.length) {
          toast("저장이 끝난 뒤 다시 시도해 주세요.");
          return;
        }
      }
      await client().auth.signOut({ scope: "local" });
      location.assign("/");
      return;
    }
    const { error } = await client().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.origin + "/auth/callback" },
    });
    if (error) toast("로그인을 시작할 수 없어요.");
  }
  return { s, now, status, member, change, auth, sync, ready: loaded };
}
