import { restartGame } from "./restart";
import { discardTurn } from "./checkpoint";
import { disconnectBackup, scheduleBackup } from "./recovery";
import { upgrade, modernize } from "./progress";
import { createClient } from "@supabase/supabase-js";
import { useEffectEvent, useEffect, useRef, useState } from "react";
import { fresh, type Save } from "./world";
import { apply, type Command } from "./engine";
export const key = "standom.harbor.v1";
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
  const leaving = useRef(false);
  const schedule = useRef(0),
    batch = useRef<{ id: string; n: number } | null>(null);
  const [conflict, compare] = useState<{
    actions: Command[];
    stage: number;
  } | null>(null);
  function resolve(reapply: boolean) {
    if (!conflict || !user.current) return;
    if (reapply) {
      if (
        !confirm(
          "서버 기록에 미반영 명령을 다시 시도합니다. 모집과 강화에 군량이 쓰일 수 있습니다. 계속할까요?",
        )
      )
        return;
      for (const action of conflict.actions) change(action);
    }
    localStorage.removeItem("conflict:" + user.current);
    compare(null);
  }
  function persist() {
    try {
      if (user.current)
        localStorage.setItem(
          "queue:" + user.current,
          JSON.stringify({
            version: rev.current,
            actions: pending.current,
            batch: batch.current,
            stage: local.current.fort.cleared,
          }),
        );
      else {
        const previous = localStorage.getItem(key),
          next = JSON.stringify(local.current);
        localStorage.setItem(key, next);
        if (previous && previous !== next) {
          try {
            JSON.parse(previous);
            localStorage.setItem(key + ".backup", previous);
          } catch {}
        }
        localStorage.setItem(key + ".time", String(Date.now()));
      }
    } catch {
      label("저장 실패");
    }
  }
  async function sync(flush = false) {
    if (!user.current || sending.current || (leaving.current && flush !== true))
      return;
    sending.current = true;
    if (pending.current.length && !batch.current) {
      batch.current = {
        id: crypto.randomUUID(),
        n: Math.min(pending.current.length, 50),
      };
      persist();
    }
    const n = batch.current?.n || 0,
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
      const payload = JSON.stringify({
        version,
        receipt: batch.current?.id,
        actions: pending.current.slice(0, n),
        guest: !version ? local.current : undefined,
      });
      const r = await fetch("/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + session.access_token,
        },
        body: payload,
        signal: AbortSignal.timeout(14000),
        keepalive: new Blob([payload]).size < 55000,
      });
      if (r.status === 409) {
        window.setTimeout(() => void sync(), 300);
        return;
      }
      if (r.status === 401) {
        label("재로그인");
        mark(false);
        enabled.current = false;
        return;
      }
      if (r.status === 413 || r.status === 422) {
        label("이전 보류");
        toast(
          "기기 기록을 보존했습니다. 계정에서 저장 파일을 내려받아 주세요.",
        );
        return;
      }
      if (!r.ok) throw Error();
      const data = await r.json();
      offset.current = data.now - Date.now();
      if (!n && pending.current.length && !first) return;
      if (data.save) {
        batch.current = null;
        if (data.conflict) {
          compare({
            actions: [...pending.current],
            stage: local.current.fort.cleared,
          });
          localStorage.setItem(
            "conflict:" + user.current,
            JSON.stringify({
              at: Date.now(),
              actions: pending.current,
              version,
              save: local.current,
            }),
          );
          toast(
            "다른 기기의 최신 기록을 불러왔어요. 마지막 행동을 다시 확인하세요.",
          );
          pending.current = [];
        } else pending.current.splice(0, Math.min(n, 50));
        rev.current = data.version;
        const next = data.save;
        try {
          localStorage.setItem("synced:" + user.current, String(data.now));
        } catch {}
        for (const a of pending.current) apply(next, a, data.now, bonus);
        local.current = next;
        set(next);
        persist();
      }
      if (first && version === 0 && data.version > 1)
        toast(
          "기존 군주 기록을 불러왔습니다. 게스트 기록은 이 기기에 남아 있습니다.",
        );
      mark(true);
      enabled.current = true;
      label(pending.current.length ? "저장 중" : "동기화됨");
      if (pending.current.length) window.setTimeout(() => void sync(), 100);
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
    const initialFort = saved.fort;
    saved.fort.seed = saved.fort.origin =
      (crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646) + 1;
    try {
      const raw = localStorage.getItem(key);
      try {
        const value = JSON.parse(raw || "null");
        if (!value?.fort) throw Error();
        Object.assign(saved, value);
      } catch {
        const backup = localStorage.getItem(key + ".backup");
        if (backup) {
          const value = JSON.parse(backup);
          if (value?.fort) {
            Object.assign(saved, value);
            notify("이 기기의 직전 저장본을 복구했습니다.");
          }
        }
      }
    } catch {
      label("저장 실패");
    }
    saved.fort = modernize(upgrade(saved.fort, saved.fort === initialFort));
    local.current = saved;
    set(saved);
    persist();
    clock(Date.now());
    const hash = new URLSearchParams(location.hash.slice(1)).get("naver");
    const service = client();
    const session = hash
      ? service.auth.verifyOtp({ token_hash: hash, type: "magiclink" })
      : service.auth.getSession();
    session.then(({ data, error }) => {
      if (!live) return;
      if (hash || location.search.includes("code="))
        history.replaceState(null, "", "/");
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
        const previous = JSON.parse(
          localStorage.getItem("conflict:" + id) || "null",
        );
        if (previous?.actions?.length)
          compare({
            actions: previous.actions,
            stage: previous.save.fort.cleared,
          });
        const raw = localStorage.getItem("queue:" + id);
        if (raw) {
          const q = JSON.parse(raw);
          if (q.actions?.length) {
            rev.current = q.version;
            pending.current = q.actions;
            if (
              q.batch?.n > 0 &&
              q.batch.n <= q.actions.length &&
              q.batch.n <= 50
            )
              batch.current = q.batch;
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
    const onRestart = (event: StorageEvent) => {
      if (event.key === "stan.restart:" + (user.current || "guest")) {
        leaving.current = true;
        location.reload();
      }
    };
    window.addEventListener("storage", onRestart);
    window.addEventListener("pagehide", pull);
    window.addEventListener("focus", pull);
    document.addEventListener("visibilitychange", pull);
    return () => {
      live = false;
      clearInterval(id);
      clearInterval(tick);
      clearTimeout(schedule.current);
      window.removeEventListener("storage", onRestart);
      window.removeEventListener("pagehide", pull);
      window.removeEventListener("focus", pull);
      document.removeEventListener("visibilitychange", pull);
    };
  }, []);
  async function finishGame(reset: boolean) {
    if (leaving.current || !enabled.current)
      throw Error("기록 연결이 완료된 후 다시 시도하세요.");
    leaving.current = true;
    clearTimeout(schedule.current);
    try {
      const id = user.current;
      const previous = local.current;
      if (id) {
        const until = Date.now() + 16000;
        while (sending.current && Date.now() < until)
          await new Promise((r) => setTimeout(r, 80));
        if (sending.current)
          throw Error("동기화 중입니다. 잠시 후 다시 시도하세요.");
        while (pending.current.length) {
          const before = pending.current.length;
          await sync(true);
          if (pending.current.length >= before)
            throw Error("계정에 저장하지 못했습니다. 연결 상태를 확인하세요.");
        }
        if (
          !enabled.current ||
          !rev.current ||
          conflict ||
          localStorage.getItem("conflict:" + id) ||
          previous.fort.origin !== local.current.fort.origin
        )
          throw Error("계정의 최신 저장 기록을 먼저 확인하세요.");
        if (reset) {
          const session = (await client().auth.getSession()).data.session;
          if (!session || session.user.id !== id)
            throw Error("다시 로그인해 주세요.");
          const r = await fetch("/save", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + session.access_token,
            },
            body: JSON.stringify({
              version: rev.current,
              actions: [],
              reset: "RESET_GAME",
            }),
            signal: AbortSignal.timeout(15000),
          });
          if (!r.ok)
            throw Error(
              r.status === 409
                ? "다른 기기에서 진행 상황이 바뀌었습니다. 새로고침 후 확인하세요."
                : "서버 초기화를 확인하지 못했습니다. 새로고침 후 확인하세요.",
            );
          const data = await r.json();
          if (
            !data.save?.fort?.choosingFirst ||
            data.version !== rev.current + 1
          )
            throw Error("최신 계정 기록을 확인하세요.");
          rev.current = data.version;
          local.current = data.save;
          batch.current = null;
          persist();
        }
      } else {
        const existing = JSON.parse(localStorage.getItem(key) || "null");
        if (existing?.fort && existing.fort.origin !== previous.fort.origin)
          throw Error("다른 창에서 게임이 변경되었습니다. 새로고침해 주세요.");
        const next = reset ? restartGame() : previous;
        localStorage.setItem(key, JSON.stringify(next));
        local.current = next;
        if (reset) {
          disconnectBackup();
          localStorage.removeItem(key + ".backup");
          localStorage.removeItem(key + ".beforeRestore");
        }
        localStorage.setItem(key + ".time", String(Date.now()));
      }
      if (reset) {
        discardTurn(previous.fort);
        for (const k of ["stan.intro", "stan.gift", "stan.next", "stan.skips"])
          localStorage.removeItem(k);
        localStorage.setItem(
          "stan.restart:" + (id || "guest"),
          crypto.randomUUID(),
        );
      }
      location.replace(reset ? "/" : "/rest");
    } catch (error) {
      leaving.current = false;
      throw error;
    }
  }
  function change(a: Command) {
    if (leaving.current) return;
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
      schedule.current = window.setTimeout(() => void sync(), 260);
    }
    persist();
    if (!user.current) scheduleBackup(d);
  }
  async function auth(provider = "google") {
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
    persist();
    if (provider === "naver") {
      location.assign("/auth/naver");
      return;
    }
    const bridge = window as Window & {
      STAN_AUTH_BROWSER?: boolean;
      ReactNativeWebView?: { postMessage: (s: string) => void };
    };
    const mobile = !!(bridge.STAN_AUTH_BROWSER && bridge.ReactNativeWebView);
    const { data, error } = await client().auth.signInWithOAuth({
      provider: "google",
      options: {
        skipBrowserRedirect: mobile,
        redirectTo: location.origin + "/auth/callback",
      },
    });
    if (mobile && data.url)
      bridge.ReactNativeWebView?.postMessage(
        JSON.stringify({
          type: "OAUTH_BROWSER",
          url:
            location.origin +
            "/auth/mobile?url=" +
            encodeURIComponent(data.url),
        }),
      );
    if (error) toast("로그인을 시작할 수 없어요.");
  }
  function download() {
    const a = document.createElement("a");
    const file = new Blob(
      [
        JSON.stringify({
          saved: local.current,
          guest: JSON.parse(localStorage.getItem(key) || "null"),
          conflict: JSON.parse(
            localStorage.getItem("conflict:" + user.current) || "null",
          ),
          pending: pending.current,
        }),
      ],
      { type: "application/json" },
    );
    a.href = URL.createObjectURL(file);
    a.download = "yongjang-" + Date.now() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function timestamp() {
    try {
      return Number(
        localStorage.getItem(
          user.current ? "synced:" + user.current : key + ".time",
        ),
      );
    } catch {
      return 0;
    }
  }
  return {
    s,
    now,
    status,
    member,
    download,
    conflict,
    resolve,
    timestamp,
    change,
    auth,
    sync: () => sync(),
    finishGame,
    ready: loaded,
  };
}
