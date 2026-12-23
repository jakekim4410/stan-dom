import { defense } from "./siege";
export const initialTrip = () => ({
  day: 0,
  stage: 0,
  food: 0,
  at: 45,
  visited: [45],
  stars: 0,
  gems: 0,
  record: 0,
});
export const places = [
  "달빛 광산",
  "나의 집",
  "햇살 농장",
  "바다 상점",
  "별빛 등대",
  "낚시터",
];
export const points = [
  [18, 26, 23, 34],
  [52, 21, 51, 31],
  [78, 25, 71, 32],
  [19, 60, 26, 68],
  [85, 59, 74, 67],
  [49, 78, 49, 79],
];
export const items = [
  "철광석",
  "은조각",
  "별수정",
  "당근",
  "옥수수",
  "별호박",
  "멸치",
  "고등어",
  "달빛도미",
  "유리 부표",
  "산호 나침반",
  "고래의 노래",
];
export const prices = [6, 16, 55, 5, 12, 44, 7, 18, 60, 28, 48, 120];
export const jobs = ["채광", "농사", "낚시"];
export const moods = [
  "오늘도 만선이길!",
  "등대에서 만나요",
  "별물항에 온 걸 환영해요",
  "광산에 별이 떴어요",
  "따뜻한 수프 한 그릇 드세요",
];
export const chapters = [
  {
    title: "빈 배가 돌아온 날",
    text: "등대지기 윤이 사라진 지 일주일. 오늘 아침, 동생 솔이 빈 배에서 쪽지를 건넸다. “물고기 배 속에 별이 숨어 있어.” 낚시터에서 첫 단서를 찾아보자.",
    need: [[6, 1]],
    reward: 35,
  },
  {
    title: "녹슨 태엽",
    text: "멸치 입에서 나온 건 별 모양 열쇠였다. 등대 문은 열렸지만 거대한 태엽이 녹슬어 있다. 광부 담이 새 톱니를 깎아 주겠다고 한다.",
    need: [
      [0, 4],
      [1, 1],
    ],
    reward: 70,
  },
  {
    title: "식지 않는 도시락",
    text: "태엽이 돌자 무전기에서 윤의 목소리가 흘러나온다. “북쪽 암초에 아이들이 있어. 난 여기 남을게.” 구조선에 실을 식량을 모으자.",
    need: [
      [3, 6],
      [4, 2],
      [7, 2],
    ],
    reward: 100,
  },
  {
    title: "별을 가는 밤",
    text: "폭풍에 깨진 렌즈를 복원해야 한다. 담은 갱도 깊은 곳의 별수정을 갈아 은으로 감싸면 바다 끝까지 빛이 닿는다고 했다.",
    need: [
      [2, 1],
      [1, 4],
      [0, 8],
    ],
    reward: 150,
  },
  {
    title: "안개 너머의 불빛",
    text: "렌즈가 가리킨 곳엔 작은 불빛 셋이 깜빡인다. 부두에서 항해를 떠나 부표와 나침반을 찾아 안전한 뱃길을 표시하자.",
    need: [
      [9, 2],
      [10, 1],
    ],
    reward: 200,
  },
  {
    title: "집으로 가는 노래",
    text: "암초 아래 잠든 고래가 길을 막았다. 먼바다에서 들은 노래에 맞춰 별호박 등불을 흔들면 고래가 물길을 열어 줄 거야.",
    need: [
      [11, 1],
      [5, 1],
      [8, 1],
    ],
    reward: 500,
  },
];
export const ending =
  "세 번의 뱃고동. 윤이 아이들 손을 잡고 부두에 내렸다. 솔이 달려가 안긴 순간, 등대에 두 번째 불이 켜졌다. 이제 이 항구엔 두 명의 등대지기가 있다. 윤, 그리고 당신.";
export function fresh() {
  return {
    fort: defense(),
    gold: 80,
    run: 0,
    best: 0,
    hull: 0,
    seedRoll: 1234567,
    raceAt: 0,
    xp: 0,
    bag: items.map(() => 0),
    seen: items.map(() => 0),
    level: [0, 0, 0],
    work: -1,
    since: 0,
    crop: 0,
    seed: 0,
    chapter: 0,
    decor: 0,
    color: 0,
    started: Date.now(),
    order: 0,
    log: ["별물항 주민증을 받았다."],
    sent: 0,
    trip: initialTrip(),
    depth: 0,
    tiles: Array<number>(16).fill(-1),
    boat: 0,
    hold: [0, 0, 0],
  };
}
export type Save = ReturnType<typeof fresh>;
export function give(s: Save, i: number, n = 1) {
  s.bag[i] += n;
  s.seen[i] += n;
  s.xp += n * (2 + (i % 3) * 2);
  return items[i] + " × " + n;
}
export function ready(s: Save, now: number) {
  return s.work < 0
    ? 0
    : Math.max(0, Math.min(480, Math.floor((now - s.since) / 60000)));
}
export function collect(s: Save, now: number) {
  const n = ready(s, now);
  if (!n) return "";
  s.since = n === 480 ? now : s.since + n * 60000;
  return give(s, s.work * 3, n * (1 + s.level[s.work]));
}
export function pay(s: Save, needs: number[][]) {
  if (needs.some(([i, n]) => s.bag[i] < n)) return false;
  for (const [i, n] of needs) s.bag[i] -= n;
  return true;
}
export function order(s: Save) {
  const i = [3, 6, 0, 4, 7, 1, 9, 10][s.order % 8],
    n = 2 + (s.order % 3);
  return { i, n, reward: prices[i] * n * 2 };
}
export function land(s: Save) {
  const loot = s.hold
    .map((n, i) => (n ? give(s, i + 9, n) : ""))
    .filter(Boolean);
  s.hold = [0, 0, 0];
  s.boat = 0;
  return loot.join(" · ") || "빈 배로 귀항했어요.";
}

export const relics = [
  "조개 왕관",
  "푸른 해시계",
  "인어의 빗",
  "노을 유리병",
  "달팽이 우편함",
  "여우별 지도",
  "구름 종",
  "파도 오르골",
  "바다의 심장",
];
export const dist = (a: number, b: number) =>
  Math.abs((a % 7) - (b % 7)) + Math.abs(Math.floor(a / 7) - Math.floor(b / 7));
export function chart(day: number, stage: number) {
  let seed = day * 173 + stage * 301;
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  }
  const grid: number[] = Array.from({ length: 49 }, () => {
    const r = rand(100);
    return r < 18 ? 1 : r < 27 ? 2 : r < 48 ? 3 : 0;
  });
  grid[45] = 5;
  grid[rand(7)] = 4;
  grid[14 + rand(7)] = 4;
  grid[28 + rand(7)] = 4;
  return grid;
}
