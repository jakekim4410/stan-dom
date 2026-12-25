import { useSyncExternalStore } from "react";
export const langs = ["한국어", "日本語", "简体", "繁體", "EN", "Tiếng Việt"];
function sub(cb: () => void) {
  window.addEventListener("stanlocale", cb);
  return () => window.removeEventListener("stanlocale", cb);
}
function read() {
  try {
    const k = Number(localStorage.getItem("stan.lang"));
    return langs[k] ? k : 0;
  } catch {
    return 0;
  }
}
export const useLocale = () => useSyncExternalStore(sub, read, () => 0);
export function setLocale(k: number) {
  localStorage.setItem("stan.lang", String(k));
  window.dispatchEvent(new Event("stanlocale"));
}
export function Language() {
  const k = useLocale();
  return (
    <select
      aria-label="Language"
      className="lang"
      value={k}
      onChange={(e) => setLocale(Number(e.target.value))}
    >
      {langs.map((s, i) => (
        <option key={s} value={i}>
          {s}
        </option>
      ))}
    </select>
  );
}
const labels: Record<string, string[]> = {};
for (const row of [
  "보상|報酬|奖励|獎勵|Gifts|Quà",
  "군주|君主|君主|君主|Lord|Chủ",
  "저장|保存|保存|儲存|Save|Lưu",
  "상점|商店|商店|商店|Shop|Tiệm",
  "출정 지도|地図|地图|地圖|Map|Bản đồ",
  "장수|武将|武将|武將|Heroes|Tướng",
  "모집|登用|招募|招募|Draw|Chiêu",
  "천하|天下|天下|天下|World|Thiên hạ",
  "전투 시작|出陣|出战|出戰|Battle|Xuất trận",
  "출진|出陣|出战|出戰|Battle|Xuất trận",
  "공격|攻撃|攻击|攻擊|ATK|Công",
  "방어|防御|防御|防禦|DEF|Thủ",
  "체력|体力|体力|體力|HP|Máu",
  "지력|知力|智力|智力|INT|Trí",
  "자동 궁극기|自動奥義|自动绝技|自動絕技|Auto ult|Tự động",
  "연속|連戦|连战|連戰|Repeat|Liên tiếp",
  "돌격|突撃|冲锋|衝鋒|Rush|Đột kích",
  "사수|死守|坚守|堅守|Guard|Phòng thủ",
  "집중|集中|集火|集火|Focus|Tập kích",
  "궁극기|奥義|绝技|絕技|Ultimate|Tuyệt kỹ",
  "출전 장수|出陣武将|出战武将|出戰武將|Squad|Đội",
  "전투력|戦力|战力|戰力|Power|Lực",
  "전투 승리|勝利|胜利|勝利|Victory|Chiến thắng",
  "전열 재정비|再編成|重整|重整|Regroup|Tập hợp",
  "장수 모집|武将登用|招募武将|招募武將|Recruit|Chiêu mộ",
  "강화|強化|强化|強化|Upgrade|Nâng cấp",
  "진영으로|帰還|回营|回營|Return|Về trại",
  "이야기 시작|物語を始める|开启故事|開啟故事|Begin story|Bắt đầu",
  "건너뛰기|スキップ|跳过|跳過|Skip|Bỏ qua",
  "저장한 계정으로 시작|アカウントで再開|登录继续|登入繼續|Sign in to resume|Đăng nhập",
  "진영으로 가기|陣営へ|前往营地|前往營地|Enter camp|Vào trại",
  "전투 안내|戦闘ガイド|战斗指南|戰鬥指南|Battle guide|Hướng dẫn",
  "장수 각성|覚醒|武将觉醒|武將覺醒|Awakening|Thức tỉnh",
  "장수 도감|武将図鑑|图鉴|圖鑑|Collection|Bộ sưu tập",
  "명예의 전당|殿堂|名人堂|名人堂|Hall of Fame|Vinh danh",
  "국가전|国戦|国战|國戰|Nation war|Quốc chiến",
  "일일 전략전|毎日挑戦|每日挑战|每日挑戰|Daily trial|Thử thách",
  "월드 보스|世界ボス|世界首领|世界首領|World boss|Trùm thế giới",
  "군량 · 소탕|掃討|扫荡|掃蕩|Sweep|Càn quét",
  "Google로 계속하기|Googleで続ける|使用 Google 登录|使用 Google 登入|Continue with Google|Tiếp tục với Google",
  "지금은 게스트로 계속|ゲストで続ける|游客继续|訪客繼續|Continue as guest|Chơi khách",
  "소리와 화면|音声・画面|声音与画面|聲音與畫面|Sound and display|Âm thanh và hình ảnh",
]) {
  const a = row.split("|");
  labels[a[0]] = a;
}
export function useText() {
  const i = useLocale();
  return (s: string) => labels[s]?.[i] || s;
}
