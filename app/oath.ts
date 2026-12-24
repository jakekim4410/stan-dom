import type { Fort } from "./siege";
import type { Match, Unit } from "./march";
export const scenarios = [
  {
    name: "삼영전여포",
    story: "호로관에서 세 장수가 한뜻으로 여포에 맞선다.",
    ids: [24, 3, 2],
  },
  {
    name: "오장원의 등불",
    story: "낙봉파를 벗어난 방통이 제갈량의 마지막 북벌에 합류한다.",
    ids: [27, 61],
  },
  {
    name: "이릉에 불어온 동풍",
    story: "주유가 살아 있었다면? 육손과 손을 잡고 화공을 준비한다.",
    ids: [11, 49],
  },
  {
    name: "관도의 반전",
    story: "문추와 안량이 살아 돌아와 원소의 군량고를 지킨다.",
    ids: [28, 29, 40],
  },
];
export const oaths = [
  {
    ids: [3, 2, 25, 60, 22],
    name: "오호대장군",
    skill: "오호진군",
    effect: "전장 전체 강타 · 적장 추가 피해 55%",
  },
  {
    ids: [24, 3, 2],
    name: "도원결의",
    skill: "도원삼영",
    effect: "아군 체력 32% 회복 · 성문 +10",
  },
  {
    ids: [27, 61],
    name: "와룡봉추",
    skill: "천지연환",
    effect: "전장 전체 결박 · 시전 차단",
  },
  {
    ids: [11, 27],
    name: "적벽대전",
    skill: "동남풍 화공",
    effect: "불길로 전장 전체 피해 +35%",
  },
  {
    ids: [52, 50],
    name: "강동이교",
    skill: "월하쌍무",
    effect: "아군 체력 40% 회복 · 방어막",
  },
  {
    ids: [41, 63],
    name: "호위쌍웅",
    skill: "철벽호위",
    effect: "전군 방어막 · 성문 +20",
  },
  {
    ids: [38, 62, 65],
    name: "위의 책사",
    skill: "천하대계",
    effect: "시전 차단 · 반격 6초",
  },
  {
    ids: [43, 42],
    name: "미인계",
    skill: "경국지색",
    effect: "전장 전체 3초 기절",
  },
  {
    ids: [55, 57, 56],
    name: "강동의 호랑이",
    skill: "강동패업",
    effect: "전군 기력 +35 · 군령 즉시 회복",
  },
];
export const forms = (f: Fort) =>
  oaths.filter((o) => o.ids.every((id) => f.towers.includes(id + 1)));
export const opening = [
  "",
  "희귀 장수 · 모집권 1장",
  "모집권 1장 · 무기 강화용 군량 50",
  "영웅 장수 · 군량 60",
  "희귀 이상 특별 모집권",
  "영웅 장수",
  "국가 선택 모집권",
  "출전 무훈 +2",
  "영웅 장수 · 무기 강화권",
  "모집권 3장",
  "전설 장수 · 인장 10개",
];
export function firstSpoils(f: Fort, i: number) {
  if (i === 1) f.free++;
  if (i === 2) f.coins += 50;
  if (i === 3) f.coins += 60;
  if (i === 4) f.rareOrders++;
  if (i === 6) f.campOrders++;
  if (i === 7) for (const v of f.towers) if (v) f.merits[v - 1] += 2;
  if (i === 8) f.weaponOrders++;
  if (i === 9) f.free += 3;
  if (i === 10) f.seals += 10;
}
export function partner(g: Match, a: Unit, team: Unit[]) {
  return g.oathUsed
    ? -1
    : oaths.findIndex(
        (o) =>
          o.ids.includes(a.id) &&
          o.ids.every((id) => team.some((h) => h.id === id && h.hp > 0)),
      );
}
export function combine(g: Match, team: Unit[]) {
  const j = g.oath;
  if (j === 1 || j === 5) g.life = Math.min(100, g.life + (j === 1 ? 10 : 20));
  if (j === 6) g.counter = 120;
  if (j === 8) g.nextOrder = g.tick;
  for (const h of team) {
    if (j === 1 || j === 4)
      h.hp = Math.min(h.max, h.hp + Math.ceil(h.max * (j === 1 ? 0.32 : 0.4)));
    if (j === 4 || j === 5) h.ward = Math.max(h.ward, 100);
    if (j === 8) h.energy = Math.min(100, h.energy + 35);
  }
}
export function battleAdvice(g: Match) {
  const total = g.injury.reduce((a, b) => a + b, 0);
  const main = g.injury.indexOf(Math.max(...g.injury));
  const reason = ["근접 피해", "궁병 피해", "적장 피해"][main];
  const action = [
    "전열에 수비 장수를 세우고 군량소 지원을 받으세요",
    "궁병을 눌러 집중하세요. 후열은 가까운 적도 계속 공격합니다",
    "낙뢰 직전에 사수하고 반격 중 궁극기를 쓰세요",
  ][main];
  return !total
    ? "성문으로 접근하는 적을 먼저 지정하세요"
    : reason +
        " " +
        Math.round((g.injury[main] * 100) / total) +
        "% · " +
        (g.tick >= g.limit
          ? "돌격과 전군 공격 훈련으로 시간을 줄이세요"
          : action);
}
