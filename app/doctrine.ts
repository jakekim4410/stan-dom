import type { Fort } from "./siege";
export const branches = ["전열", "궁술", "책략", "성문"];
export const nodes = [
  ["철갑", "근접 장수 체력 +35%"],
  ["파갑", "근접 기본 피해 +40%"],
  ["반격", "근거리 피격 시 공격자에게 가시 피해 60"],
  ["지진", "근접 타격에 주변 적 두 명 추가 공격"],
  ["강궁", "사수의 기본 피해 +30%"],
  ["속사", "사수의 재공격 대기 35% 단축"],
  ["빙시", "사수의 공격이 적 이동을 2초간 둔화"],
  ["연노", "화살이 추가로 두 적을 공격"],
  ["집중", "모든 장수의 기력 충전 속도 +50%"],
  ["천둥", "책사의 기본 피해 +50%"],
  ["봉쇄", "궁극기에 1초 기절 부여"],
  ["재림", "궁극기 시전 후 기력 35 즉시 회복"],
  ["성루", "3초마다 선두의 적에게 낙석 피해 100"],
  ["중벽", "성문 돌파 피해 50% 감소"],
  ["수리", "적 5명 처치마다 성문 10 회복"],
  ["화계", "성루가 한 번에 세 적을 공격"],
];
export function needs(i: number) {
  const root = i - (i % 4);
  return i === root ? [] : i === root + 3 ? [root + 1, root + 2] : [root];
}
export const points = (f: Fort) =>
  Math.min(16, f.cleared + f.lessons.length) - f.learned.length;
export const ready = (f: Fort, i: number) =>
  !!nodes[i] &&
  !f.learned.includes(i) &&
  needs(i).every((n) => f.learned.includes(n));
