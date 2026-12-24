import styles from "./privacy.module.css";

export const metadata = {
  title: "삼국지 용장난무 | 개인정보처리방침 · 계정 및 데이터 삭제",
};
const email = "admin@openhrd.com";
function request(scope: string) {
  return (
    "mailto:" +
    email +
    "?subject=" +
    encodeURIComponent("[삼국지 용장난무] " + scope) +
    "&body=" +
    encodeURIComponent(
      scope +
        "를 요청합니다.\n로그인 방식 (Google / 네이버 / 게스트)\n계정 식별 정보 (가입 이메일 또는 게임 내 군주명)\n삭제할 항목\n\n비밀번호, 인증번호, 복구 코드는 보내지 마세요.",
    )
  );
}
export default function Privacy() {
  return (
    <main className={styles.page}>
      <a href="/">← 삼국지 용장난무</a>
      <h1>개인정보처리방침</h1>
      <p>TheEDGE.Inc · 2026년 12월 24일 시행</p>
      <section id="delete">
        <h2>계정 및 데이터 삭제 요청</h2>
        <p>
          삼국지 용장난무의 삭제 범위를 선택하세요. 메일 앱에서 로그인 방식과
          가입 이메일 또는 군주명을 적어 전송하면 운영팀이 본인 확인 후 처리
          결과를 회신합니다. 앱 설치나 로그인 없이 요청할 수 있습니다.
        </p>
        <a href={request("계정 및 전체 데이터 삭제")}>
          계정 및 전체 데이터 삭제 요청 ↗
        </a>
        <p>
          회원 계정, 로그인 연결, 클라우드 저장 기록, 장수와 보유 재화, 개인
          순위 및 작성 내역을 삭제합니다. 복구할 수 없으며 Google·네이버 계정
          자체는 유지됩니다.
        </p>
        <a href={request("일부 데이터 삭제")}>
          계정 유지하고 일부 데이터 삭제 요청 ↗
        </a>
        <p>
          예를 들어 군주명, 공개 대화 또는 저장 기록 중 삭제할 항목을 적어
          주세요. 계정과 요청 범위 밖의 기록은 유지됩니다.
        </p>
        <p>
          메일 앱이 열리지 않으면 <strong>{email}</strong>로 게임명과 요청
          범위를 보내세요. 비밀번호, 인증번호, 백업 코드는 보내지 마세요. 게임
          설정의 완전 초기화는 회원 탈퇴와 별개입니다.
        </p>
        <p lang="en">
          To delete your 삼국지 용장난무 account and all associated data, or
          just selected data, email {email} with your sign-in method, player
          name or sign-in email and deletion scope. We verify ownership first.
          Never send passwords or codes.
        </p>
      </section>
      <h2>수집 항목과 이용 목적</h2>
      <p>
        게스트 진행 상태와 설정은 기기에 저장됩니다. 복구 기능을 쓰면 게임
        저장본과 백업 시각을 서버에 저장합니다. 로그인하면 인증 제공자의 계정
        식별자, 이메일 또는 대체 식별자, 제공된 프로필과 세션 정보를 계정 구분,
        인증, 기기 간 저장 및 복구에 사용합니다.
      </p>
      <p>
        전투 기록, 보유 장수, 재화와 명령 내역은 게임 진행 및 부정 이용 방지에
        사용합니다. 경쟁 및 협동 기능에서는 군주명, 소속, 점수, 공개 대화와 활동
        정보가 다른 이용자에게 보일 수 있습니다. 결제 시 상품, 구매 토큰 또는
        주문 식별자와 결제 상태를 지급 및 중복 방지, 환불 확인에 사용합니다.
      </p>
      <h2>서비스 제공과 보호 조치</h2>
      <p>
        Vercel(웹 호스팅)과 Supabase(인증·저장)는 접속 IP, 기기·브라우저 정보,
        요청 로그 또는 게임 데이터를 처리할 수 있습니다. 로그인 시 Google 또는
        네이버, 결제 시 Google Play 또는 토스페이먼츠가 해당 기능에 필요한
        정보를 처리합니다. Android의 Google 모바일 광고 SDK는 광고 요청 시 광고
        식별자, IP, 상호작용 및 진단 정보를 광고 제공과 부정 이용 방지에 사용할
        수 있습니다.
      </p>
      <p>
        외부 서비스의 서버 위치에 따라 국외에서 처리될 수 있습니다. 전송
        구간에는 HTTPS를 사용하며 계정 저장 데이터 접근에는 인증을 적용합니다.
        개인정보를 판매하지 않습니다.
      </p>
      <h2>보유 기간 및 파기</h2>
      <p>
        계정 정보와 게임 기록은 서비스 이용 중 유지하며 탈퇴 또는 삭제 요청의
        본인 확인 후 지체 없이 삭제합니다. 게스트 백업은 저장 후 30일이 지나면
        복구가 만료됩니다. 기기에 남은 기록은 앱 저장공간 또는 사이트 데이터
        삭제로 지울 수 있습니다.
      </p>
      <p>
        법령상 보존 의무가 있는 경우에 한해 계약·청약철회 및 결제·공급 기록은
        5년, 소비자 불만·분쟁 처리 기록은 3년간 보관한 후 파기합니다. 결제사와
        로그인 제공자가 별도로 관리하는 정보에는 해당 제공자의 방침이
        적용됩니다.
      </p>
      <h2>문의 및 권리 행사</h2>
      <p>
        열람, 정정, 삭제, 처리 정지 및 동의 철회는 본인 또는 법정대리인이
        TheEDGE.Inc 개인정보 담당자 <a href={"mailto:" + email}>{email}</a>에게
        요청할 수 있습니다.
      </p>
    </main>
  );
}
