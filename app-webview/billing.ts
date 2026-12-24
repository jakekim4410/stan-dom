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
const products = [
  "palace",
  "starter",
  "supply",
  "lord",
  "season",
  "legend_skin",
  "war_god", "journey","red_cliffs",
];
const skus = products.map((v) => (v === "palace" ? sku : "standom_" + v));
export function useBilling(view: React.RefObject<WebView | null>) {
  const connection = useRef<Promise<boolean> | null>(null);
  function publish(data: object) {
    view.current?.injectJavaScript(
      `if(location.origin==='https://standom.online'){window.dispatchEvent(new CustomEvent("playBilling",{detail:${JSON.stringify(data)}}))};true;`,
    );
  }
  function receive(p: Purchase) {
    if (!skus.includes(p.productId) || p.platform !== "android") return;
    if (p.purchaseState === "purchased" && p.purchaseToken)
      publish({
        receipt: p.purchaseToken,
        product: products[skus.indexOf(p.productId)],
      });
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
  return async (
    url: string,
    action: string,
    id: string,
    product = "palace",
  ) => {
    if (Platform.OS !== "android" || !url.startsWith("https://standom.online/"))
      return;
    try {
      if (!(await (connection.current ??= initConnection()))) throw Error();
      if (
        action === "buy" &&
        products.includes(product) &&
        /^[a-f0-9]{64}$/.test(id)
      ) {
        await requestPurchase({
          type: "in-app",
          request: {
            google: {
              skus: [skus[products.indexOf(product)]],
              obfuscatedAccountId: id,
            },
          },
        });
      } else if (action === "list" || action === "restore") {
        const owned = (await getAvailablePurchases()).filter((p) =>
          skus.includes(p.productId),
        );
        const catalog = await fetchProducts({ skus, type: "in-app" });
        publish({
          price: catalog?.find((p) => p.id === sku)?.displayPrice || "",
          prices: Object.fromEntries(
            products.map((id, i) => [
              id,
              catalog?.find((p) => p.id === skus[i])?.displayPrice || "",
            ]),
          ),
          restore: action === "restore" && !owned.length,
        });
        for (const item of owned)
          if (action === "restore" || item.productId === sku) receive(item);
      }
    } catch {
      connection.current = null;
      publish({ error: true });
    }
  };
}
