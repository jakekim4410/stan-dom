import { useState } from "react";
import { key } from "./cloud";
import type { Save } from "./world";
let timer = 0;
const address = "stan.restore";
export async function backup(action: string, code: string, save?: Save) {
  const r = await fetch("/backup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, code, save }),
  });
  if (!r.ok)
    throw Error(
      r.status === 422
        ? "전투 기록이 일치하지 않아 기기 기록을 유지합니다."
        : "복구 코드를 확인하거나 다시 시도하세요.",
    );
  return r.json();
}
export function disconnectBackup() {
  clearTimeout(timer);
  localStorage.removeItem(address);
  localStorage.removeItem(address+".at");
}
export function scheduleBackup(s: Save) {
  try {
    const code = localStorage.getItem(address);
    if (!code) return;
    clearTimeout(timer);
    timer = window.setTimeout(
      () =>
        void backup("put", code, s)
          .then(({ at }) => localStorage.setItem(address + ".at", String(at)))
          .catch(() => localStorage.setItem(address + ".at", "0")),
      3000,
    );
  } catch {}
}
export function Recovery({ s }: { s: Save }) {
  const [code, set] = useState(() => localStorage.getItem(address) || ""),
    [info, label] = useState(""),
    [busy, lock] = useState(false);
  const active = localStorage.getItem(address),
    stamp = Number(localStorage.getItem(address + ".at"));
  async function run(action: string) {
    if (busy) return;
    const token =
      action === "put" ? active || crypto.randomUUID() : code.trim();
    lock(true);
    try {
      if (action === "remove") {
        if (!confirm("서버의 임시 백업을 삭제할까요? 기기 기록은 남습니다."))
          return;
        clearTimeout(timer);
      }
      const data = await backup(
        action,
        token,
        action === "put" ? s : undefined,
      );
      if (action === "read") {
        const f = data.save.fort;
        if (
          !confirm(
            "현재 " +
              s.fort.cleared +
              "전 → 백업 " +
              f.cleared +
              "전, 군량 " +
              f.coins +
              "으로 복구할까요? 기존 기록은 기기에 따로 보관합니다.",
          )
        )
          return;
        localStorage.setItem(key + ".beforeRestore", JSON.stringify(s));
        localStorage.setItem(key, JSON.stringify(data.save));
      }
      if (action === "remove") {
        localStorage.removeItem(address);
        localStorage.removeItem(address + ".at");
        set("");
        label("삭제했습니다.");
        return;
      }
      localStorage.setItem(address, token);
      localStorage.setItem(address + ".at", String(data.at));
      set(token);
      label("서버 백업 완료");
      if (action === "read") location.reload();
    } catch (e) {
      label((e as Error).message);
    } finally {
      lock(false);
    }
  }
  return (
    <details>
      <summary>게스트 전투 백업 · 코드 복구</summary>
      <p>
        활성화하면 전투 기록을 서버에 자동 저장합니다. 마지막 백업 후 30일간
        복구 가능합니다. 마을 기록은 제외됩니다. 코드를 가진 누구나 복원할 수
        있으므로 별도로 안전하게 보관하세요.
      </p>
      <button disabled={busy} className="row" onClick={() => run("put")}>
        {active ? "지금 백업" : "백업 활성화"}
      </button>
      {active && (
        <p>
          {stamp
            ? new Date(stamp).toLocaleString("ko-KR")
            : "백업 상태 확인 필요"}
        </p>
      )}
      <input
        aria-label="게스트 복구 코드"
        readOnly={!!active}
        value={code}
        onChange={(e) => set(e.target.value)}
        placeholder="복구 코드 입력"
      />
      {active && (
        <button
          className="row"
          onClick={() =>
            navigator.clipboard
              .writeText(code)
              .then(() => label("복사했습니다."))
              .catch(() => label("코드를 직접 복사하세요."))
          }
        >
          코드 복사
        </button>
      )}
      <button
        disabled={busy || !code}
        className="row"
        onClick={() => run("read")}
      >
        백업 확인 후 복구
      </button>
      {active && (
        <button disabled={busy} className="row" onClick={() => run("remove")}>
          자동 백업 끄고 서버 사본 삭제
        </button>
      )}
      <p>{info}</p>
    </details>
  );
}
