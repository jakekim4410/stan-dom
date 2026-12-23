import "./style.css";
export const metadata = {
  title: "STAN_DOM · 삼국전기 · 황건적의 난",
  description: "삼국 장수를 모집하고 나만의 조합으로 황건군을 막으세요.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
import "./battle.css";
import "./campaign.css";
