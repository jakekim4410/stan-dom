import type { Fort } from "./siege";
export const legends = [
  { name: "천리행", ids: [3], need: 5 },
  { name: "장판파", ids: [25], need: 10 },
  { name: "연환계", ids: [42, 43], need: 12 },
  { name: "적벽대전", ids: [27, 11], need: 15 },
  { name: "오호대장군", ids: [3, 2, 25, 60, 22], need: 20 },
  { name: "와룡봉추", ids: [27, 61], need: 10 },
];
export function unlocked(f: Fort, i: number) {
  const l = legends[i];
  return (
    !(f.relicMask & (1 << i)) &&
    f.cleared >= l.need &&
    l.ids.every((id) => f.owned[id])
  );
}
export const plans = ["계략 없음", "화공", "매복", "방진", "유인", "기습"];
export const details = [
  "",
  "첫 궁병대에 화염 피해 · 최대 체력 32%",
  "8초 후 후방 3명 기병 급습 · 2초 기절",
  "전투 내내 화살 피해 45% 감소",
  "첫 기병대를 앞으로 유인 · 3초 기절",
  "첫 적장 또는 궁병 1명 선제 공격 · 2초 기절",
];
export const stages = ["야영지", "목책 군영", "요새", "성도", "황성"];
export const levels = [0, 5, 15, 30, 60];
export const postRank = (f: Fort) =>
  levels.filter((v) => v <= f.cleared).length - 1;
export const steeds = ["적토마", "적로", "절영"];
export const appointments = [
  "군사 · 시작 기력 +10",
  "도독 · 전군 공격 +5%",
  "호위장 · 전군 체력 +7%",
];
export const role = (id: number) =>
  [27, 38, 61, 62, 65].includes(id)
    ? 0
    : [3, 11, 24, 49, 55, 25, 60].includes(id)
      ? 1
      : 2;
