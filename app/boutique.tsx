import { Art } from "./strategy";
import { previewMove } from "./paint";
import { unit } from "./march";
import { useRef, useEffect, useState, useEffectEvent } from "react";
import { client } from "./cloud";
import type { Fort } from "./siege";
import type { Command } from "./engine";
import { palace, offers, offerFor } from "./product";
type Bridge = Window & {
  ReactNativeWebView?: { postMessage: (s: string) => void };
  STAN_PLAY_BILLING?: boolean;
};
function send(action: string, account: string, product = "palace") {
  (window as Bridge).ReactNativeWebView?.postMessage(
    JSON.stringify({ type: "PLAY_BILLING", action, account, product }),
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
export function useBoutique(
  member: boolean,
  loaded: boolean,
  change: (a: Command) => void,
  paid: string[],
) {
  const syncGrant = useEffectEvent(
    (product: string, google: boolean) =>
      !paid.includes(product) &&
      change(["entitlement", google ? 1 : 0, product]),
  );
  const [prices, setPrices] = useState<Record<string, string>>({});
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
      if (bridge.STAN_PLAY_BILLING) send(member ? "restore" : "list", "");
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
            product: d.product || "palace",
          });
          if (!live) return;
          if (offerFor(d.product)) {
            if (verified.owned) syncGrant(d.product, true);
          } else playGrant(!!verified.owned);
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
        setPrices(d.prices || {});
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
      const product = offerFor(q.get("item") || "")?.id || "palace";
      if (callback === "fail") note("결제가 취소되었거나 승인되지 않았습니다.");
      const result = await order(
        confirm
          ? {
              action: "confirm",
              product,
              paymentKey: q.get("paymentKey"),
              orderId: q.get("orderId"),
              amount: Number(q.get("amount")),
            }
          : { action: "status" },
      );
      if (!live) return;
      if (confirm && product !== "palace") {
        if (result.owned) {
          syncGrant(product, false);
          note("주문 확인 완료 · 계정에 지급 중입니다.");
        }
        history.replaceState(null, "", location.pathname);
        return;
      }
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
  useEffect(() => {
    if (!busy || !native) return;
    const timeout = window.setTimeout(() => {
      lock(false);
      note("응답 대기 중 · 재구매 전 구매 복원으로 확인하세요.");
    }, 60000);
    return () => window.clearTimeout(timeout);
  }, [busy, native]);
  async function buy(product = "palace") {
    const item = offerFor(product) ?? palace;
    if (busy || !member) return;
    if (native) {
      if (account && (product === "palace" ? price : prices[product])) {
        lock(true);
        send("buy", account, product);
      }
      return;
    }
    if (mode === "off" || (window as Bridge).ReactNativeWebView) return;
    lock(true);
    try {
      const info = await order({ action: "prepare", product });
      if (info.owned) {
        if (product === "palace") grant(true);
        else change(["entitlement", 0, product]);
        return;
      }
      if (info.price !== item.price) throw Error();
      const { loadTossPayments } =
        await import("@tosspayments/tosspayments-sdk");
      const sdk = await loadTossPayments(info.clientKey);
      await sdk.payment({ customerKey: info.customerKey }).requestPayment({
        method: "CARD",
        orderId: info.orderId,
        orderName: item.name,
        amount: { currency: "KRW", value: info.price },
        successUrl: location.origin + "/?palace=success&item=" + product,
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
    prices,
    native,
    price,
    account,
    restore: () => send("restore", ""),
    retry: () => send("list", ""),
    owned: (owned || playOwned) && member,
    active,
    busy,
    msg,
    buy,
    toggle,
  };
}
export function Boutique({
  f,
  change,
  now,
  shop,
  member,
  account,
  allow,
}: {
  f: Fort;
  now: number;
  change: (a: Command) => void;
  shop: ReturnType<typeof useBoutique>;
  member: boolean;
  account: () => void;
  allow: boolean;
}) {
  const [group, groupBy] = useState(0);
  const [preview, tryOn] = useState(0);
  const leader = (f.towers.find(Boolean) || 1) - 1;
  return (
    <div className="storefront">
      <h2>보급과 외형</h2>
      {shop.native ? (
        <div className="billingBar">
          <strong>Google Play 결제</strong>
          {!member ? (
            <button className="row" onClick={account}>
              로그인하고 구매하기 ›
            </button>
          ) : !shop.account ? (
            <p>구매 계정 확인 중 · 연결이 지연되면 다시 로그인하세요.</p>
          ) : !allow ? (
            <p>저장 동기화 후 구매할 수 있어요.</p>
          ) : null}
          {!Object.values(shop.prices).some(Boolean) && (
            <button className="row" onClick={shop.retry}>
              상품 판매 대기 · 목록 다시 확인 ›
            </button>
          )}
        </div>
      ) : shop.mode === "off" ? (
        <a
          className="row"
          href="https://play.google.com/store/apps/details?id=com.standom.app"
        >
          Google Play 앱에서 상품 확인 ›
        </a>
      ) : null}
      {shop.msg && <p role="status">{shop.msg}</p>}
      <p>
        계정당 상품별 1회 · 일일 전략전은 성장 효과가 적용되지 않습니다. 기간
        상품은 첫 지급부터 30일입니다.
      </p>
      <div className="tabs">
        {["전체", "성장", "30일", "외형"].map((name, i) => (
          <button
            key={name}
            className={group === i ? "marked" : ""}
            aria-pressed={group === i}
            onClick={() => groupBy(i)}
          >
            {name}
          </button>
        ))}
      </div>
      {(!group || group === 3) && (
        <div className="shopTry">
          <div className="commandGrid">
            {["기본", "은빛 갑옷", "무신 각성"].map((name, i) => (
              <button
                key={i}
                aria-pressed={preview === i}
                onClick={() => tryOn(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <p>출전 장수 외형 미리보기 · 구매 없이 확인</p>
          <CostumePreview id={leader} rank={f.asc[leader]} costume={preview} />
        </div>
      )}
      {offers
        .slice()
        .sort((a, b) => a.price - b.price)
        .filter(
          (item) =>
            !group ||
            group ===
              (["legend_skin", "war_god"].includes(item.id)
                ? 3
                : ["season", "supply"].includes(item.id)
                  ? 2
                  : 1),
        )
        .map((item) => {
          const owned = f.paid.includes(item.id),
            available = shop.native
              ? !!shop.prices[item.id] && !!shop.account
              : shop.mode !== "off";
          const until =
            item.id === "season"
              ? f.seasonUntil
              : item.id === "supply"
                ? f.supplyUntil
                : 0;
          const skin =
            item.id === "legend_skin" ? 1 : item.id === "war_god" ? 2 : 0;
          return (
            <div className="depot" key={item.id}>
              <strong className="shopItemTitle">
                <Art
                  tile={
                    skin === 1
                      ? 24
                      : skin === 2
                        ? 14
                        : item.id === "season"
                          ? 19
                          : item.id === "supply"
                            ? 6
                            : item.id === "lord"
                              ? 0
                              : 7
                  }
                />
                {item.name}
              </strong>
              <p>{item.info}</p>
              {owned ? (
                skin ? (
                  <button
                    className="row"
                    onClick={() =>
                      change(["costume", f.costume === skin ? 0 : skin])
                    }
                  >
                    {f.costume === skin ? "착용 해제" : "착용"}
                  </button>
                ) : (
                  <small>
                    {until
                      ? until > now
                        ? Math.ceil((until - now) / 86400000) + "일 남음"
                        : "이용 종료"
                      : "지급 완료"}
                  </small>
                )
              ) : (
                <button
                  className="row"
                  disabled={
                    shop.busy ||
                    (member && (!allow || !available)) ||
                    (!member && !shop.native && !available)
                  }
                  onClick={() => (member ? shop.buy(item.id) : account())}
                >
                  {!member && shop.native
                    ? "로그인 후 구매"
                    : !available
                      ? "판매 준비 중"
                      : !member
                        ? "로그인 후 구매"
                        : shop.native
                          ? "Google Play"
                          : shop.mode === "test"
                            ? "테스트 결제"
                            : "카드 결제"}
                  <b>
                    {(shop.native && shop.prices[item.id]) ||
                      item.price.toLocaleString("ko-KR") + "원"}
                  </b>
                </button>
              )}
            </div>
          );
        })}
      <div className="palaceView">
        <strong>金龍　금룡야연</strong>
      </div>
      <h2>{palace.name}</h2>
      <p>
        등불이 떠오르는 황궁 야경과 장수의 황금 이름표, 금빛 모집 연출을 함께
        착용합니다.
      </p>
      <p>계정당 1회 · 전투 능력치와 모집 확률은 그대로입니다.</p>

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
              onClick={() => shop.buy()}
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
          onClick={() => shop.buy()}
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

function CostumePreview({
  id,
  rank,
  costume,
}: {
  id: number;
  rank: number;
  costume: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const u = unit(id, 0, 0, 0, 100),
      low =
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.classList.contains("lowMotion");
    let step = 0;
    const t = setInterval(() => {
      if (document.hidden || !ctx.canvas.getClientRects().length) return;
      if (previewMove(ctx, u, step, low, rank, costume)) {
        step++;
        if (low) clearInterval(t);
      }
    }, 67);
    return () => clearInterval(t);
  }, [id, rank, costume]);
  return (
    <canvas width={360} height={180} ref={ref} aria-label="출전 장수 외형" />
  );
}
