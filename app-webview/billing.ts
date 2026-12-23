import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import type { WebView } from "react-native-webview";
import {
  initConnection,
  endConnection,
  fetchProducts,
  getAvailablePurchases,
  purchaseUpdatedListener,
  purchaseErrorListener,
  requestPurchase,
  type Purchase,
} from "expo-iap";
const sku = "palace_festival";
export function useBilling(view: React.RefObject<WebView | null>) {
  const connection = useRef<Promise<boolean> | null>(null);
  function publish(data: object) {
    view.current?.injectJavaScript(
      `if(location.origin==='https://standom.online'){window.dispatchEvent(new CustomEvent("playBilling",{detail:${JSON.stringify(data)}}))};true;`,
    );
  }
  function receive(p: Purchase) {
    if (p.productId !== sku || p.platform !== "android") return;
    if (p.purchaseState === "purchased" && p.purchaseToken)
      publish({ receipt: p.purchaseToken });
    else publish({ pending: true });
  }
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = purchaseUpdatedListener(receive);
    const errors = purchaseErrorListener(() => publish({ error: true }));
    return () => {
      sub.remove();
      errors.remove();
      if (connection.current) void endConnection();
      connection.current = null;
    };
  }, []);
  return async (url: string, action: string, id: string) => {
    if (Platform.OS !== "android" || !url.startsWith("https://standom.online/"))
      return;
    try {
      if (!(await (connection.current ??= initConnection()))) throw Error();
      if (action === "buy" && /^[a-f0-9]{64}$/.test(id)) {
        await requestPurchase({
          type: "in-app",
          request: { google: { skus: [sku], obfuscatedAccountId: id } },
        });
      } else if (action === "list" || action === "restore") {
        const owned = (await getAvailablePurchases()).find(
          (p) => p.productId === sku,
        );
        if (owned) {
          receive(owned);
          return;
        }
        const products = await fetchProducts({ skus: [sku], type: "in-app" });
        publish({
          price: products?.find((p) => p.id === sku)?.displayPrice || "",
          restore: action === "restore",
        });
      }
    } catch {
      connection.current = null;
      publish({ error: true });
    }
  };
}
