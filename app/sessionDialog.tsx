import { useEffect, useRef, useState } from "react";
import { Power, RotateCcw } from "lucide-react";
import type { Fort } from "./siege";
export function SessionDialog({
  reset,
  member,
  f,
  battle,
  close,
  finish,
}: {
  reset: boolean;
  member: boolean;
  f: Fort;
  battle: "normal" | "special" | "none";
  close: () => void;
  finish: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [word, type] = useState(""),
    [busy, lock] = useState(false),
    [error, report] = useState("");
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  useEffect(() => {
    function cancel() {
      if (!busy) close();
    }
    window.addEventListener("request-app-exit", cancel);
    window.addEventListener("close-all-modals", cancel);
    return () => {
      window.removeEventListener("request-app-exit", cancel);
      window.removeEventListener("close-all-modals", cancel);
    };
  }, [busy, close]);
  async function confirm() {
    if (busy || (reset && word !== "초기화")) return;
    lock(true);
    report("");
    try {
      await finish();
    } catch (e) {
      report(
        e instanceof Error &&
          !(e instanceof DOMException) &&
          /[가-힣]/.test(e.message)
          ? e.message
          : "저장 상태를 확인하지 못했습니다. 진행 기록을 확인해 주세요.",
      );
      lock(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="sessionDialog"
      aria-labelledby="sessionTitle"
      data-danger={reset}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      {reset ? <RotateCcw /> : <Power />}
      <h2 id="sessionTitle">
        {reset ? "게임을 완전히 초기화할까요?" : "게임을 종료할까요?"}
      </h2>
      <strong>
        {member ? "로그인 계정" : "이 기기의 게스트"} · {f.cleared}전 돌파 ·
        장수 {f.owned.filter(Boolean).length}명
      </strong>
      {reset ? (
        <>
          <p>
            {member ? "모든 기기에서 이 계정의" : "이 기기에서 게스트의"} 장수,
            훈련, 각성, 재화와 마을 기록이 사라집니다. 첫 장수부터 다시
            선택합니다.
          </p>
          <p>
            {member
              ? "계정, 구매 권한과 랭킹 기록은 유지됩니다. 유료 소모성 재화는 사라집니다. 첫 장수를 고르면 가입 장수 선택권을 다시 1회 사용할 수 있습니다. 모집권은 재지급되지 않습니다."
              : "로그인 계정은 바뀌지 않습니다. 기존 복구 코드의 자동 백업 연결이 해제됩니다."}
          </p>
          <label>
            되돌릴 수 없습니다. <b>초기화</b>를 입력하세요.
            <input
              aria-label="초기화 확인"
              autoComplete="off"
              value={word}
              onChange={(e) => type(e.target.value)}
              disabled={busy}
            />
          </label>
        </>
      ) : (
        <>
          <p>
            {member
              ? "계정에 변경 사항을 저장한 뒤 종료합니다."
              : "현재 진행 기록을 이 기기에 저장한 뒤 종료합니다."}
          </p>
          {battle !== "none" && (
            <p>
              {battle === "normal"
                ? "중단한 전투는 이 기기에서 이어할 수 있습니다."
                : "이번 특수 전투는 저장되지 않으며 진행 중인 전투 보상은 받을 수 없습니다."}
            </p>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div>
        <button disabled={busy} onClick={close}>
          취소
        </button>
        <button
          disabled={busy || (reset && word !== "초기화")}
          onClick={confirm}
        >
          {busy ? "처리 중…" : reset ? "완전 초기화" : "저장 후 종료"}
        </button>
      </div>
    </dialog>
  );
}
