export const extra =
  "주창 요화 엄안 왕평 마대 장포 관은병 장성채 포삼랑 위연 황충 강유 유비 조운 축융 제갈량 안량 문추 하후돈 조인 서황 조창 왕이 하후령녀 변씨 하후연 사마의 원술 원소 전위 초선 여포 정봉 주태 한당 능통 서성 육손 소교 손노육 대교 태사자 노숙 손견 손권 손책 연사 손권·황제".split(
    " ",
  );
export const glyphs =
  "周倉 廖化 嚴顏 王平 馬岱 張苞 關銀屏 張星彩 鮑三娘 魏延 黃忠 姜維 劉備 趙雲 祝融 諸葛亮 顏良 文醜 夏侯惇 曹仁 徐晃 曹彰 王異 夏侯令女 卞氏 夏侯淵 司馬懿 袁術 袁紹 典韋 貂蟬 呂布 丁奉 周泰 韓當 凌統 徐盛 陸遜 小喬 孫魯育 大喬 太史慈 魯肅 孫堅 孫權 孫策 步練師 孫權·皇帝".split(
    " ",
  );
export const originalSide = (i: number) =>
  i < 12 ? Math.floor(i / 4) : Math.floor((i - 12) / 16);
const independent = new Set([26, 28, 29, 39, 40, 42, 43]);
export const side = (i: number, modern = true) =>
  modern && independent.has(i) ? 3 : originalSide(i);
export const quality = ["#bfcbd9", "#63bbff", "#d09aff", "#ffce59", "#ff7964"];
export const grade = ["일반", "희귀", "영웅", "전설", "신화"];
export const tier = (i: number) =>
  i < 12
    ? i % 4
    : [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4][(i - 12) % 16];
export const pools = grade.map((_, g) =>
  Array.from({ length: 60 }, (_, i) => i).filter((i) => tier(i) === g),
);
export const firstOfficers = [
  {
    id: 15,
    role: "수비",
    slot: 1,
    tip: "앞에서 적을 막고 궁극기로 아군의 체력을 회복합니다.",
  },
  {
    id: 4,
    role: "돌격",
    slot: 3,
    tip: "적과 빨리 맞붙어 궁극기로 적을 기절시킵니다.",
  },
  {
    id: 44,
    role: "원거리",
    slot: 5,
    tip: "뒤에서 투검을 던집니다. 앞에 방패 장수를 두면 더 안전합니다.",
  },
];
export const formationOrder = [0, 3, 5, 1, 4, 2];
export const positionName = [
  "상단 후열",
  "중앙 전열",
  "하단 전열",
  "상단 전열",
  "하단 후열",
  "중앙 후열",
];
export const links: [string, number[], string, string][] = [
  ["삼국 선봉", [0, 4, 8], "세 나라의 선봉이 한 줄에 서다", "세 사람 피해 3배"],
  [
    "도원결의",
    [24, 2, 3],
    "복숭아꽃 아래 세 잔의 술",
    "촉의 화살이 두 적에게 연쇄",
  ],
  ["경국지색", [43, 42], "붉은 말을 멈춘 미소", "여포가 적을 뒤로 밀어낸다"],
  [
    "적벽대전",
    [27, 11],
    "동남풍을 부른 두 책사",
    "천둥이 남긴 불길로 추가 피해 12%",
  ],
  ["패왕의 길", [7, 30, 37], "조씨와 두 하후씨", "위의 공격 간격 40% 단축"],
  ["강동의 호랑이", [55, 56, 57], "아버지와 두 아들", "오의 공격력 2배"],
  [
    "명문가의 몰락",
    [40, 39],
    "서로 다른 길을 간 원씨 형제",
    "승리 군량 홀수 전 +60, 짝수 전 −20",
  ],
  [
    "백마전투",
    [3, 28, 29],
    "관우와 원소 휘하 두 장수",
    "체력 35% 미만 정예 일격 처치",
  ],
  [
    "황건의 난",
    [],
    "이름 없는 여섯의 깃발",
    "일반 여섯 명 출전 시 전원 피해 3배",
  ],
  ["적벽대화재", [10, 11], "매를 맞은 노장과 젊은 도독", "오의 폭발 범위 확대"],
];
export const today = (now: number) => Math.floor((now + 32400000) / 86400000);
export const weekOf = (d: number) => d - ((d + 3) % 7);
export const starOf = (d: number) => (d * 17 + 13) % 60;
export const crowns = [
  "신참 군주",
  "적벽의 수호자",
  "천하무쌍",
  "불멸의 군주",
  "마왕 토벌자",
  "천하통일",
];
export const cities = [
  "성도",
  "장안",
  "낙양",
  "한중",
  "양양",
  "허창",
  "강릉",
  "적벽",
  "건업",
];
export const bosses = ["여포", "동탁", "장각", "화웅"];
export const bossOf = (day: number) => bosses[Math.floor(weekOf(day) / 7) % 4];
export const raidHP = 120000;
export const tactics = [
  "병법 · 공격력 +25%",
  "매의 눈 · 사거리 +3",
  "천둥 · 충전 1초 단축",
  "적벽의 불길 · 폭발 반경 +8",
  "질풍 · 공격 속도 +18%",
  "빙궁 · 빙결 시간 +2초",
  "황금 시대 · 승리 군량 +35%",
  "민병대 · 일반 피해 +65%",
  "낙뢰 · 번개 피해 +5%",
  "연환계 · 촉 추가 표적 +1",
];
