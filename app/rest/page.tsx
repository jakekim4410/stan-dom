"use client";
import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

export default function Rest() {
  useEffect(() => {
    const bridge = (
      window as Window & {
        ReactNativeWebView?: { postMessage: (s: string) => void };
      }
    ).ReactNativeWebView;
    if (/Android/i.test(navigator.userAgent)) bridge?.postMessage("EXIT_APP");
    const resume = () => bridge?.postMessage("EXIT_APP");
    window.addEventListener("request-app-exit", resume);
    return () => window.removeEventListener("request-app-exit", resume);
  }, []);
  return (
    <main className="gameRest">
      <div>
        <CheckCircle2 size={36} />
        <h1>게임을 종료했습니다</h1>
        <p>이제 창을 닫아도 됩니다.</p>
        <button onClick={() => location.replace("/")}>게임으로 돌아가기</button>
      </div>
    </main>
  );
}
