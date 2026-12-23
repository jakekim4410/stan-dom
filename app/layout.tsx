import "./style.css";
export const metadata = {
  title: "STAN_DOM · 적벽의 맹세",
  description: "삼국 장수를 모집하고 나만의 조합으로 별물항을 지키세요.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
import "./battle.css";
