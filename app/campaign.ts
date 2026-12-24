import { scenarios } from "./oath";
import type { Match } from "./march";
import type { Fort } from "./siege";
export const goals = [
  "성문 내구도 80% 이상",
  "궁극기 발동",
  "20초 안에 승리",
  "궁병에 집중 명령",
  "사수 성공 또는 시전 차단",
  "돌격 명령",
  "화살 피격 14회 이하",
  "적장 약점 노출",
  "35초 안에 승리",
  "장각의 낙뢰 1회 이상 저지",
];
export const lessons = [
  "적이 성문에 닿기 전에 막으세요. 장수는 스스로 싸웁니다.",
  "금빛 기력이 차면 아래 장수를 눌러 궁극기를 쓰세요.",
  "모집한 동료를 전열과 후열에 나눠 배치하세요.",
  "활을 든 적을 눌러 전군의 공격을 집중하세요.",
  "낙뢰 직전 사수를 누르면 반격 시간이 늘어납니다.",
  "돌격은 4초간 공격 +65% · 받는 피해 +25%입니다.",
  "궁병을 먼저 제압하세요. 집중한 궁병에게 피해가 65% 증가합니다.",
  "적장 체력이 66%, 33%가 되면 궁극기를 쓰세요. 적장에게 피해가 2.2배 들어갑니다.",
  "같은 나라 장수 둘은 공격 +10%입니다. 강화로 시간을 단축하세요.",
  "장각의 체력이 줄면 증원이 옵니다. 낙뢰를 막고 반격하세요.",
];
export const tales = [
  [
    "탁현의 밤",
    "누런 깃발이 성 아래까지 밀려왔다. 복숭아밭에 모인 의병이 첫 횃불을 든다.",
    "황건의 깃발이 쓰러졌다. 낙양에서 다급한 격문이 왔다.",
  ],
  [
    "낙양의 불길",
    "동탁이 황제를 앞세웠다. 성 안에 갇힌 백성을 먼저 구하라.",
    "불타는 도성을 지나 관문으로 향한다.",
  ],
  [
    "관문 앞의 세 영웅",
    "말발굽 소리 하나에 연합군이 갈라졌다. 여포가 왔다.",
    "호로관을 넘어선 영웅들은 서로 다른 길을 택한다.",
  ],
  [
    "복양의 매복",
    "빈 성문 너머로 말 울음이 들린다. 퇴로를 확보하라.",
    "남은 기병들이 하비로 달아난다.",
  ],
  [
    "물에 잠긴 성",
    "둑이 무너지기 전에 높은 곳을 선점하라.",
    "흰 문루 위로 여포의 깃발이 내려간다.",
  ],
  [
    "오소의 군량",
    "십만 대군도 한 끼를 굶으면 흔들린다. 군량고로 간다.",
    "패잔병의 수레 자국이 북쪽으로 이어진다.",
  ],
  [
    "장판교",
    "아이를 안은 피란민이 다리를 건넌다. 한 사람도 남기지 마라.",
    "마지막 수레가 강을 건넜다.",
  ],
  [
    "붉은 강",
    "뱃전에 묶인 쇠사슬이 운다. 동남풍을 기다려라.",
    "강 위의 불꽃이 세 나라의 경계를 그린다.",
  ],
  [
    "서량의 모래",
    "먼지 너머로 흰 갑옷이 번뜩인다. 기병을 막아라.",
    "모래바람이 걷히고 길이 열린다.",
  ],
  [
    "소요진",
    "다리가 끊겼다. 좁은 나루를 지켜라.",
    "강 건너에서 전열을 가다듬는다.",
  ],
  [
    "정군산",
    "북소리 세 번이면 산등성이를 차지하라.",
    "한중의 봉화가 차례로 오른다.",
  ],
  [
    "고립된 의형제",
    "구원군이 오기 전에 포위망을 뚫어라.",
    "낡은 청룡기가 다시 펄럭인다.",
  ],
  [
    "불타는 숲",
    "불씨가 나뭇잎으로 옮겨붙는다. 진형을 흩어라.",
    "잿더미 속에서 맹세를 되새긴다.",
  ],
  [
    "일곱 번의 승부",
    "숲에 숨은 복병을 찾아라. 오늘은 마음까지 얻겠다.",
    "남쪽 성문이 스스로 열린다.",
  ],
  [
    "별이 지는 언덕",
    "등불이 꺼지기 전에 위의 진을 흔들어라.",
    "남은 이들이 북벌의 지도를 펼친다.",
  ],
  [
    "마지막 수로",
    "쇠사슬로 강을 막았다. 배 한 척이 지날 틈이면 된다.",
    "칼을 거두고 농기구를 돌려주라. 난세가 끝났다.",
  ],
];
export function goal(w: number) {
  if (w <= 10) return goals[w - 1];
  const n = w % 10;
  return n === 0 || n === 5 || n === 8
    ? "사수 성공 또는 시전 차단"
    : n === 4
      ? "집중 명령 사용"
      : n === 2
        ? "궁극기 발동"
        : n === 6
          ? "돌격 명령"
          : "45초 안에 승리";
}
export function achieved(g: Match) {
  const w = g.w,
    n = w % 10;
  if (w === 1) return g.life >= 80;
  if (n === 2) return g.casts > 0;
  if (n === 4) return g.focused;
  if (n === 6) return g.charged;
  if (w === 7) return g.boltsTaken <= 14;
  if (w === 8) return g.breaks > 0 || g.blocked > 0;
  if (!n || n === 5 || n === 8) return g.blocked > 0;
  return g.tick <= 20 * (w === 3 ? 20 : w === 9 ? 35 : 45);
}
export function stars(g: Match) {
  if (!g.won || g.w > 160) return 0;
  if (!g.vanguard) return g.life === 100 ? 3 : g.life > 50 ? 2 : 1;
  return 1 + Number(!g.fallen.length) + Number(achieved(g));
}
export function chapterStars(f: Fort, c: number) {
  return f.stars.slice(c * 10, c * 10 + 10).reduce((s, n) => s + n, 0);
}
export const thresholds = [12, 21, 30];
export function storyEvent(f: Fort, c: number) {
  const has = (...ids: number[]) => ids.every((i) => f.towers.includes(i + 1));
  if (c === 2 && has(24, 2, 3))
    return "삼영전여포 · 유비, 관우, 장비가 창끝을 모았다! 전군 기력 +15";
  if (c === 6 && has(25))
    return "장판파의 조운 · 아두는 내가 지킨다! 전군 기력 +15";
  if (c === 7 && has(11, 27))
    return "주유와 제갈량 · 동남풍이 불어온다! 전군 기력 +15";
  if (c === 0 && has(2, 3))
    return "도원의 두 형제 · 형님, 제게 맡기시오! 전군 기력 +15";
  if (c === 10 && has(22))
    return "황충의 마지막 화살 · 아직 시위가 팽팽하다! 전군 기력 +15";
  return "";
}
export const seasonNo = (ms: number) => Math.floor(ms / 86400000 / 28);
export const seasonGoals = [5, 15, 30];
export function chronicle(f: Fort, g: Match, now: number) {
  const s = seasonNo(now);
  if (s > f.campaignSeason) {
    f.campaignSeason = s;
    f.seasonMarks = 0;
    f.seasonTaken = [];
  }
  if (s === f.campaignSeason && g.won)
    f.seasonMarks += 1 + Number(!g.fallen.length) + Number(achieved(g));
  if (
    g.dynasty &&
    g.won &&
    g.w >= 5 &&
    g.w % 5 === 0 &&
    f.alternateSeason < s &&
    scenarios[s % scenarios.length].ids.every((id) =>
      g.heroes.some((u) => u.id === id && u.hp > 0),
    )
  ) {
    f.alternateSeason = s;
    f.seals += 15;
    f.free += 3;
  }
  const data = f.reportCard;
  const index = Math.min(160, g.w) - 1;
  data.plays[index] = (data.plays[index] || 0) + 1;
  data.wins[index] = (data.wins[index] || 0) + Number(g.won);
  for (const h of g.heroes)
    if (h.id >= 0) {
      data.used[h.id]++;
      data.victories[h.id] += Number(g.won);
    }
  data.orders += g.ordersUsed;
  data.ults += g.casts;
  if (!data.firstDay) data.firstDay = Math.floor(now / 86400000);
  if (Math.floor(now / 86400000) === data.firstDay + 1) data.returned = true;
}

export const collections = [10, 30, 60, 70];
export function bannerTitle(n: number) {
  return n >= 70
    ? "삼국의 기록자"
    : n >= 60
      ? "천하의 주인"
      : n >= 30
        ? "군웅의 맹주"
        : n >= 10
          ? "인재의 주인"
          : "의병장";
}
export const phases = [
  "황건 증원",
  "철벽 방어",
  "기병 돌파",
  "기병 돌파",
  "철벽 방어",
  "적군 회복",
  "장판교 결전",
  "전군 지연",
  "기병 돌파",
  "소요진 결전",
  "철벽 방어",
  "맥성 결전",
  "전군 지연",
  "적군 회복",
  "빙결 해제",
  "통일 결전",
];
