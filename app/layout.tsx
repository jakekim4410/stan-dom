import "./style.css";
export const metadata = {
  title: "삼국지 용장난무",
  description:
    "촉·위·오·군의 장수를 모아 나만의 진형으로 160개 전투에 도전하는 삼국지 전략 디펜스.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body
        data-naver={
          process.env.NAVER_CLIENT_ID && process.env.NAVER_CLIENT_SECRET
            ? "on"
            : "off"
        }
      >
        {children}
      </body>
    </html>
  );
}
import "./battle.css";
import "./campaign.css";
import "./imperial.css";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./court.css";

import "./dispatch.css";
import "./outpost.css";
import "./council.css";
import "./citadel.css";
import "./legion.css";
