import { depth } from "./rewards";
import { stats, type Fort } from "./siege";
import { styles } from "./moves";
export const branches = ["공격", "방어", "체력", "지력"];
export const effects = [
  "일반 공격 피해",
  "받는 피해 감소",
  "최대 체력",
  "궁극기 피해 · 기력 충전",
];
export const ranks = (f: Fort) =>
  branches.map((_, i) =>
    f.mode === "normal" ? f.learned.filter((n) => n % 4 === i).length : 0,
  );
export const points = (f: Fort) =>
  Math.max(0, Math.min(160, f.cleared + f.lessons.length) - f.learned.length);
export const ready = (f: Fort, i: number) =>
  Number.isInteger(i) &&
  i >= 0 &&
  i < 160 &&
  !f.learned.includes(i) &&
  (i < 4 || f.learned.includes(i - 4));
export function attributes(f: Fort, id: number) {
  const [a, d, h, w] = ranks(f),
    base = stats(id + 1, f),
    role = styles[id]?.role ?? 0;
  const bonus = (route: number, amount: number[]) =>
    f.mode === "normal" && f.route === route ? amount[depth(f)] : 0;
  const asc = f.mode === "normal" ? f.asc[id] || 0 : 0;
  const defense = Math.round(100 * (1 - 1 / (1 + d * 0.055)) * 10) / 10;
  const hp = Math.round(
    (240 + base.lv * 15) *
      (1 + 0.12 * f.gear[id]) *
      (1 + h * 0.1) *
      (1 + asc * 0.1) *
      (1 + bonus(1, [0, 0.1, 0.2, 0.32])) *
      (role === 2 ? 1.18 : 1),
  );
  const attack = Math.round(
    base.damage *
      (1 + f.gear[id] * 0.16) *
      (1 + a * 0.085) *
      (1 + asc * 0.14) *
      (1 + bonus(0, [0, 0.08, 0.16, 0.25])),
  );
  return {
    attack: Math.round(
      attack * (f.mode === "normal" && f.arts[0] === 1 ? 1.15 : 1),
    ),
    defense: Math.min(
      90,
      defense + (f.mode === "normal" && f.arts[1] === 0 ? 6 : 0),
    ),
    hp: Math.round(hp * (f.mode === "normal" && f.arts[1] === 1 ? 1.18 : 1)),
    mind: 100 + w * 8 + bonus(2, [0, 10, 20, 35]),
  };
}
export const passive = (id: number) =>
  (
    ({
      3: "군신 · 처치마다 일반 공격 +12% (최대 5회)",
      2: "장판교 · 근접 피격 시 피해의 60% 반격",
      25: "돌파 · 후방 궁병 우선, 궁병 피해 2배",
      22: "백보천양 · 멀수록 피해 증가 (최대 +80%)",
      24: "인덕 · 아군의 받는 피해 10% 감소",
      27: "와룡 · 궁극기로 시전 차단, 최종전 칠성등",
      43: "무쌍 · 홀로 남으면 공격 2배",
      11: "화공 · 주변 적에게도 온전한 피해",
      7: "간웅 · 처치할 때마다 기력 8 회복",
      38: "간파 · 적장의 낙뢰 피해 절반",
    }) as Record<number, string>
  )[id] ??
  [
    "인의 · 궁극기로 아군 체력 32% 회복",
    "횡베기 · 주변 적까지 타격",
    "철벽 · 최대 체력 +18%, 궁극기로 시전 차단",
    "급습 · 궁극기 집중 타격",
    "궁술 · 후방에서 일제 사격",
    "책략 · 궁극기로 시전 차단",
  ][styles[id]?.role ?? 0];

// Ultimate riders, indexed by general. The same definitions drive combat and the codex.
const signatures = [
  "장수광",
  "빙적기",
  "격봉기",
  "장격광",
  "방보밀",
  "빙보유",
  "궁격속",
  "기령유",
  "궁밀기",
  "광속빙",
  "격배밀",
  "화빙광",
  "배밀광",
  "속궁밀",
  "격방밀",
  "방보령",
  "궁빙기",
  "격속광",
  "장밀기",
  "방기속",
  "광유빙",
  "배장밀",
  "궁광격",
  "장속기",
  "유보령",
  "속궁수",
  "화궁밀",
  "빙령격",
  "궁속격",
  "격밀배",
  "배장기",
  "방밀보",
  "령격광",
  "궁기배",
  "빙속밀",
  "빙궁광",
  "유속기",
  "궁격기",
  "빙장령",
  "보령광",
  "령기보",
  "배격방",
  "빙유령",
  "장배광",
  "빙배격",
  "배속보",
  "수광기",
  "속밀기",
  "방격령",
  "화장격",
  "유광기",
  "화기궁",
  "유빙보",
  "장궁격",
  "령보빙",
  "장격속",
  "보방유",
  "속장배",
  "광궁적",
  "화령장",
  "밀궁격",
  "화광봉",
  "빙령적",
  "수밀봉",
  "궁광속",
  "유령보",
  "방보빙",
  "격적기",
  "속수적",
  "화궁속",
];
const traits: Record<string, string> = {
  장: "적장 피해 +40%",
  수: "방패병 피해 2배",
  광: "표적 +2",
  빙: "3초 둔화",
  적: "첫 표적 피해 +50%",
  기: "기력 15 회복",
  격: "체력 절반 이하 적 피해 +35%",
  봉: "기절 1초 연장",
  방: "다음 일반 공격 강화",
  보: "성문 +5",
  밀: "밀치기",
  유: "생존 아군 체력 +8%",
  궁: "궁병 피해 2배",
  속: "일반 공격 대기 초기화",
  령: "아군 기력 +8",
  배: "체력 절반 이하일 때 피해 +50%",
  화: "주변 적에 추가 화공",
};
export const signature = (id: number) => signatures[id] ?? "";
export const explain = (id: number) =>
  [...signature(id)].map((s) => traits[s]).join(" · ");
