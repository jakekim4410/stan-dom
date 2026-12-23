export const palace = { name: "금룡야연 · 영구 외형 세트", price: 3900 };

export const offers = [
  {
    id: "starter",
    name: "의병장의 출정",
    price: 1100,
    info: "군량 1,200 · 모집권 3장",
  },
  {
    id: "supply",
    name: "월간 군량 보급",
    price: 4900,
    info: "30일간 반복 소탕 군량 +50% · 자동 갱신 없음",
  },
  {
    id: "lord",
    name: "군주의 특권",
    price: 5900,
    info: "휴식 보급 16시간 · 진형 저장 5칸",
  },
  {
    id: "season",
    name: "천하통일 패스",
    price: 9900,
    info: "30일간 완료한 장마다 모집권 1장 · 군량과 소탕에서 수령",
  },
  {
    id: "legend_skin",
    name: "전설 장수 외형",
    price: 7900,
    info: "전장 장수의 은빛 갑옷 색상과 푸른 후광",
  },
  {
    id: "war_god",
    name: "무신 각성 외형",
    price: 14900,
    info: "전장 장수의 적금색 후광 · 궁극기와 처치 시 불꽃 효과",
  },
];
export const offerFor = (id: string) => offers.find((p) => p.id === id);
export function deliver(f: import("./siege").Fort, id: string, now: number) {
  if (!offerFor(id) || f.paid.includes(id)) return false;
  if (id === "starter") {
    f.coins += 1200;
    f.free += 3;
  }
  if (id === "supply") f.supplyUntil = now + 30 * 86400000;
  if (id === "season") f.seasonUntil = now + 30 * 86400000;
  if (id === "legend_skin") f.costume = 1;
  if (id === "war_god") f.costume = 2;
  f.paid.push(id);
  return true;
}
