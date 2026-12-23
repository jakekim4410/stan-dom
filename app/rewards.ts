import type { Fort } from "./siege";
export const feats = (f: Fort) =>
  [
    ["황건군 격퇴", f.cleared, 1, 30],
    ["선봉대 결성", f.owned.filter(Boolean).length, 3, 50],
    ["첫 결전", f.cleared, 10, 150],
    ["장수 수집가", f.owned.filter(Boolean).length, 15, 200],
    ["병법의 대가", f.learned.length, 20, 200],
    ["백전백승", f.cleared, 100, 500],
  ] as const;
export const attendance = [50, 70, 100, 120, 150, 200, 0];
export const paths = [
  ["맹공", "공격 +8%", "공격 +16%", "공격 +25%"],
  ["철벽", "체력 +10%", "체력 +20%", "체력 +32%"],
  ["신기", "지력 +10", "지력 +20", "지력 +35"],
];
export const depth = (f: Fort) =>
  [1, 5, 10].filter((n) => f.cleared >= n).length;
