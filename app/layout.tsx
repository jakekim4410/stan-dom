import "./style.css";
export const metadata = {
  title: "STAN_DOM · 별물항",
  description:
    "작은 항구에서 낚시하고, 광산을 탐험하고, 꺼진 등대의 비밀을 찾아보세요.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
