import { useEffect, useState } from "react";
import { client } from "./cloud";
import { palace } from "./product";
type Bridge = Window & {
  ReactNativeWebView?: { postMessage: (s: string) => void };
  STAN_PLAY_BILLING?: boolean;
};
function send(action: string, account: string) {
  (window as Bridge).ReactNativeWebView?.postMessage(
    JSON.stringify({ type: "PLAY_BILLING", action, account }),
  );
}
type Order = {
  available?: boolean;
  account?: string;
  owned?: boolean;
  clientKey: string;
  customerKey: string;
  orderId: string;
  price: number;
};
async function order(body: object): Promise<Order> {
  const {
    data: { session },
  } = await client().auth.getSession();
  if (!session) throw Error();
  const r = await fetch("/shop", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + session.access_token,
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw Error();
  return r.json();
}
export function useBoutique(member: boolean, loaded: boolean) {
  const [native, setNative] = useState(false),
    [price, quote] = useState(""),
    [account, identify] = useState(""),
    [playOwned, playGrant] = useState(false);
  const [mode, setMode] = useState("off"),
    [owned, grant] = useState(false),
    [wear, equip] = useState(true),
    [busy, lock] = useState(false),
    [msg, note] = useState("");
  useEffect(() => {
    if (!loaded) return;
    let live = true;
    const bridge = window as Bridge;
    const connect = () => {
      if (!live || !bridge.ReactNativeWebView) return;
      setNative(true);
      if (bridge.STAN_PLAY_BILLING) send("list", "");
    };
    async function handle(event: Event) {
      const d = (event as CustomEvent).detail;
      if (!live || !d) return;
      if (d.receipt) {
        if (!member) return;
        try {
          const verified = await order({
            action: "google",
            receipt: d.receipt,
          });
          if (!live) return;
          playGrant(!!verified.owned);
          note(
            verified.owned
              ? "Google Play 구매 확인 완료"
              : "결제 상태와 구매 계정을 확인해 주세요.",
          );
        } catch {
          if (live) note("구매 확인 실패 · 다시 복원을 눌러주세요.");
        }
      } else if (d.error) note("결제 취소 또는 Google Play 연결 실패");
      else if (d.pending) note("Google Play 결제 대기 중");
      else {
        quote(d.price || "");
        if (d.restore) note("이 기기의 Google Play 계정에 구매 내역이 없어요.");
      }
      if (live) lock(false);
    }
    window.addEventListener("playReady", connect);
    window.addEventListener("playBilling", handle);
    connect();
    async function refresh() {
      const q = new URLSearchParams(location.search);
      const callback = q.get("palace");
      const config = await (await fetch("/shop", { cache: "no-store" })).json();
      if (!live) return;
      setMode(config.mode);
      equip(localStorage.getItem("palace-equipped") !== "no");
      if (!member) return;
      const google = await order({ action: "google" });
      if (!live) return;
      identify(google.account || "");
      if (google.owned) playGrant(true);
      if (config.mode === "off") return;
      const confirm = callback === "success";
      if (callback === "fail") note("결제가 취소되었거나 승인되지 않았습니다.");
      const result = await order(
        confirm
          ? {
              action: "confirm",
              paymentKey: q.get("paymentKey"),
              orderId: q.get("orderId"),
              amount: Number(q.get("amount")),
            }
          : { action: "status" },
      );
      if (!live) return;
      grant(!!result.owned);
      if (confirm && result.owned) {
        equip(true);
        localStorage.setItem("palace-equipped", "yes");
        note("결제가 완료되어 금룡야연을 착용했습니다.");
      }
      if (callback) history.replaceState(null, "", location.pathname);
    }
    refresh().catch(() => {
      if (live) note("구매 내역 확인 실패 · 새로고침해 다시 확인하세요.");
    });
    return () => {
      live = false;
      window.removeEventListener("playReady", connect);
      window.removeEventListener("playBilling", handle);
    };
  }, [member, loaded]);
  async function buy() {
    if (busy || !member) return;
    if (native) {
      if (account && price) {
        lock(true);
        send("buy", account);
      }
      return;
    }
    if (mode === "off" || (window as Bridge).ReactNativeWebView) return;
    lock(true);
    try {
      const info = await order({ action: "prepare" });
      if (info.owned) {
        grant(true);
        return;
      }
      if (info.price !== palace.price) throw Error();
      const { loadTossPayments } =
        await import("@tosspayments/tosspayments-sdk");
      const sdk = await loadTossPayments(info.clientKey);
      await sdk
        .payment({ customerKey: info.customerKey })
        .requestPayment({
          method: "CARD",
          orderId: info.orderId,
          orderName: palace.name,
          amount: { currency: "KRW", value: info.price },
          successUrl: location.origin + "/?palace=success",
          failUrl: location.origin + "/?palace=fail",
        });
    } catch {
      note("결제창을 닫았거나 주문을 시작할 수 없습니다.");
    } finally {
      lock(false);
    }
  }
  const active = member && (owned || playOwned) && wear;
  function toggle() {
    localStorage.setItem("palace-equipped", wear ? "no" : "yes");
    equip(!wear);
  }
  return {
    mode,
    native,
    price,
    account,
    restore: () => send("restore", ""),
    owned: (owned || playOwned) && member,
    active,
    busy,
    msg,
    buy,
    toggle,
  };
}
export function Boutique({
  shop,
  member,
  account,
  allow,
}: {
  shop: ReturnType<typeof useBoutique>;
  member: boolean;
  account: () => void;
  allow: boolean;
}) {
  return (
    <div className="storefront">
      <div className="palaceView">
        <strong>金龍　금룡야연</strong>
      </div>
      <h2>{palace.name}</h2>
      <p>
        등불이 떠오르는 황궁 야경과 장수의 황금 이름표, 금빛 모집 연출을 함께
        착용합니다.
      </p>
      <p>계정당 1회 · 전투 능력치와 모집 확률은 그대로입니다.</p>
      {shop.msg && <p role="status">{shop.msg}</p>}
      {shop.owned ? (
        <button className="primary" onClick={shop.toggle}>
          {shop.active ? "착용 해제" : "착용하기"}
        </button>
      ) : shop.native ? (
        <>
          {!member ? (
            <button className="primary" onClick={account}>
              로그인 후 Google Play 구매
            </button>
          ) : shop.price && shop.account ? (
            <button
              className="primary"
              disabled={shop.busy || !allow}
              onClick={shop.buy}
            >
              {shop.busy ? "구매 확인 중…" : "Google Play · " + shop.price}
            </button>
          ) : (
            <p>Google Play 상품 준비 중 · 최신 앱에서 이용하세요.</p>
          )}
          {member && shop.account && (
            <button className="row" onClick={shop.restore}>
              Google Play 구매 복원
            </button>
          )}
        </>
      ) : shop.mode === "off" ? (
        <p className="row">
          판매 준비 중 · 예정가 {palace.price.toLocaleString("ko-KR")}원
        </p>
      ) : !member ? (
        <button className="primary" onClick={account}>
          로그인 후 구매
        </button>
      ) : (
        <button
          className="primary"
          disabled={shop.busy || !allow}
          onClick={shop.buy}
        >
          {!allow
            ? "저장 완료 후 구매 가능"
            : shop.busy
              ? "주문 확인 중…"
              : (shop.mode === "test" ? "테스트 · " : "") + "3,900원 카드 결제"}
        </button>
      )}
    </div>
  );
}
