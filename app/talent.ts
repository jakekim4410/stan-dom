import { side } from "./heroes";
import type { Unit, Match } from "./march";

// One slot per general, in immutable roster order. Triggers run on confirmed normal attacks.
export const talents = [
  "선봉 | 첫 일격 두 배",
  "연노 | 세 번째 사격마다 두 명 추가",
  "광기 | 잃은 체력만큼 피해 증가",
  "청룡 | 처치마다 기력 +6 · 피해 누적",
  "철벽 | 세 번째 타격마다 다음 공격 방어",
  "낙수 | 적을 얼리고 약한 아군 회복",
  "급습 | 궁병 추격 · 첫 타격 기절",
  "위령 | 처치 시 전군 기력 +4",
  "야습 | 체력이 가득 찬 적에 피해 +65%",
  "홍련 | 두 발마다 화염 확산",
  "고육 | 절반 이하 체력에서 방어 및 강타",
  "동풍 | 주변 두 적까지 화염 확산",
  "벽산 | 방패병을 우선 공격하고 피해 두 배",
  "선봉대 | 처치한 수만큼 공격 간격 단축",
  "노익장 | 10초 후 강타와 경직",
  "한중 | 세 타마다 가장 약한 동료 보호",
  "서량 | 멀리 있는 적에게 관통 사격",
  "뇌돌 | 이동 거리 비례 피해",
  "은병 | 두 타마다 적을 밀어냄",
  "성채 | 방어 후 두 배 반격",
  "비륜 | 부상당한 적 두 명 추가 공격",
  "기습 | 적장에게 피해 +50%",
  "백발 | 장거리 추가 피해 · 궁병 저격",
  "북벌 | 네 타마다 주위 적 기절",
  "인의 | 공격 시 가장 약한 아군 회복",
  "구원 | 위기의 동료를 감싸고 궁병 추격",
  "화신 | 보병에게 화염 확산",
  "팔진 | 적장 시전 예측 · 세 타마다 봉쇄",
  "백마 | 첫 돌격으로 적을 밀어냄",
  "쇄골 | 방패병 기절 · 피해 +60%",
  "독안 | 부상 시 공격 간격 단축",
  "금성 | 네 타마다 전군 방어",
  "단류 | 적장 우선 · 시전 중인 적에게 세 배",
  "황수 | 약한 적을 추적해 마무리",
  "빙아 | 얼어붙은 적에 피해 두 배",
  "설화 | 세 번째 화살마다 표적 빙결",
  "자운 | 네 타마다 전군 회복",
  "정군 | 집중 표적에 추가 화살",
  "천명 | 적장 공격을 막으면 기력 흡수",
  "옥새 | 성문을 위협하는 적에게 두 배",
  "명문 | 생존한 동료마다 피해 +6%",
  "호위 | 가장 약한 동료 보호 · 방어 시 기력 회복",
  "월하 | 세 타마다 적의 공격 준비를 취소",
  "무쌍 | 주변 적마다 피해 +18%",
  "매복 | 첫 투검은 두 명에게 적중",
  "불굴 | 빈사 시 한 번 체력 30% 회복",
  "강궁 | 먼 적을 우선 공격하고 경직",
  "연타 | 네 번째 공격 직후 속공",
  "쇄파 | 기병 우선 · 밀어내기",
  "이릉 | 다섯 타마다 주변에 불길 확산",
  "꽃바람 | 두 타마다 동료의 기력 회복",
  "주작 | 집중 표적과 주변 적에 추가 피해",
  "유수 | 네 타마다 아군의 빙결과 기절 해제",
  "동래 | 적장 처치에 특화된 연속 강타",
  "동맹 | 다른 진영 동료마다 피해 +10%",
  "호랑이 | 처치 시 사기 상승 · 속공",
  "수성 | 성문 내구도가 낮을 때 전군 보호",
  "패왕 | 연속 처치마다 공격 범위 확대",
  "일제 | 네 발마다 화살 세 발 추가",
  "제왕 | 여섯 타마다 전군 기력과 체력 회복",
  "서량 | 첫 타 두 배 · 기병 상대 피해 +40%",
  "연환 | 세 타마다 두 적 추가 공격 · 주 대상 둔화",
  "기습 | 적장 시전 중 공격하면 시전 차단",
  "호위 | 네 타마다 체력이 낮은 동료 보호",
  "절로 | 궁병 우선 공격 · 피해 +45%",
  "군량 | 다섯 타마다 전군 체력 6% 회복",
  "엄진 | 세 타마다 자신에게 보호막",
  "제위 | 적 처치마다 피해 +8% · 최대 5중첩",
  "선등 | 첫 세 타의 공격 간격 35% 단축",
  "잠행 | 네 타마다 한 적 추가 공격 · 기절",
];
export function bias(u: Unit, e: Unit) {
  switch (u.id) {
    case 6:
    case 64:
    case 22:
      return e.k === 2 ? -760 : 0;
    case 12:
      return e.k === 3 ? -750 : 0;
    case 62:
    case 27:
      return e.wind ? -410 : 0;
    case 32:
    case 53:
      return e.k === 5 ? -680 : 0;
    case 33:
      return (e.hp / e.max) * 525;
    case 46:
      return -Math.abs(u.x - e.x) * 0.8;
    case 48:
      return e.k === 1 ? -700 : 0;
    default:
      return 0;
  }
}
export function technique(g: Match, u: Unit, v: Unit, modern = true) {
  const id = u.id,
    n = ++u.swings,
    live = g.heroes.filter((h) => h.hp > 0);
  const weak = live.reduce((a, b) => (a.hp / a.max < b.hp / b.max ? a : b));
  const heal = (h: Unit, r: number) =>
    (h.hp = Math.min(h.max, h.hp + Math.ceil(h.max * r)));
  const gain = (h: Unit, x: number) =>
    (h.energy = Math.min(h.lock ? 99 : 100, h.energy + x));
  const guard = (h: Unit) => (h.ward = Math.max(h.ward, 60));
  const stun = (t: number) => {
    interrupt = t;
  };
  let power = 1,
    extra = 0,
    haste = 1,
    force = 0,
    chill = 0,
    interrupt = 0;
  switch (id) {
    case 0:
      if (n === 1) power = 2;
      break;
    case 1:
      if (n % 3 === 0) extra = 2;
      break;
    case 2:
      power = 2 - u.hp / u.max;
      break;
    case 3:
      break;
    case 4:
      if (n % 3 === 0) guard(u);
      break;
    case 5:
      chill = 40;
      heal(weak, 0.018);
      break;
    case 6:
      if (n === 1) stun(16);
      break;
    case 7:
      break;
    case 8:
      if (v.hp === v.max) power = 1.65;
      break;
    case 9:
      if (n % 2 === 0) extra = 2;
      break;
    case 10:
      if (u.hp * 2 <= u.max) {
        guard(u);
        power = 1.4;
      }
      break;
    case 11:
      extra = 2;
      break;
    case 12:
      if (v.k === 3) power = 2;
      break;
    case 13:
      haste = Math.max(0.55, 1 - u.kills * 0.08);
      break;
    case 14:
      if (g.tick >= 200) {
        power = 1.4;
        force = 3;
      }
      break;
    case 15:
      if (n % 3 === 0) guard(weak);
      break;
    case 16:
      if (Math.abs(u.x - v.x) > 310) {
        extra = 1;
        power = 1.25;
      }
      break;
    case 17:
      power += Math.min(0.85, Math.abs(u.x - u.home) / 430);
      break;
    case 18:
      if (n % 2 === 0) force = 8;
      break;
    case 19:
      if (u.block) power = 1.25;
      break;
    case 20:
      if (v.hp < v.max) extra = 2;
      break;
    case 21:
      if (v.k === 5) power = 1.5;
      break;
    case 22:
      if (v.k === 2) power = 1.45;
      break;
    case 23:
      if (n % 4 === 0) {
        stun(12);
        for (const e of g.foes)
          if (e.hp && !e.delay && Math.hypot(v.x - e.x, v.y - e.y) < 105)
            e.stun = Math.max(12, e.stun);
      }
      break;
    case 24:
      heal(weak, 0.035);
      break;
    case 25:
      if (weak.hp * 2 < weak.max) {
        guard(weak);
        haste = 0.7;
      }
      break;
    case 26:
      if (!v.k) extra = 3;
      break;
    case 27:
      if (n % 3 === 0) stun(15);
      break;
    case 28:
      if (n === 1) {
        force = 14;
        power = 1.75;
      }
      break;
    case 29:
      if (v.k === 3) {
        stun(10);
        power = 1.6;
      }
      break;
    case 30:
      haste = 0.55 + (0.45 * u.hp) / u.max;
      break;
    case 31:
      if (n % 4 === 0) live.forEach(guard);
      break;
    case 32:
      if (v.wind) power = 3;
      break;
    case 33:
      if (v.hp / v.max < 0.35) power = 2.2;
      break;
    case 34:
      if (v.ice) power = 2;
      chill = 50;
      break;
    case 35:
      if (n % 3 === 0) {
        chill = 65;
        force = 2;
      }
      break;
    case 36:
      if (n % 4 === 0) live.forEach((h) => heal(h, 0.08));
      break;
    case 37:
      if (v.i === g.focus) {
        power = 1.5;
        extra = 1;
      }
      break;
    case 38:
      if (g.counter) gain(u, 14);
      break;
    case 39:
      if (v.x < 280) power = 2;
      break;
    case 40:
      power += (live.length - 1) * 0.06;
      break;
    case 41:
      guard(weak);
      if (u.block) gain(u, 12);
      break;
    case 42:
      if (n % 3 === 0) stun(9);
      break;
    case 43:
      power +=
        0.18 *
        g.foes.filter(
          (e) => !e.delay && e.hp && Math.hypot(e.x - u.x, e.y - u.y) < 164,
        ).length;
      break;
    case 44:
      if (n === 1) extra = 1;
      break;
    case 45:
      if (u.hp / u.max < 0.3 && !u.resolved) {
        u.resolved = true;
        heal(u, 0.3);
      }
      break;
    case 46:
      if (Math.abs(v.x - u.x) > 300) force = 3;
      break;
    case 47:
      if (n % 4 === 0) haste = 0.15;
      break;
    case 48:
      if (v.k === 1) force = 10;
      break;
    case 49:
      if (n % 5 === 0) {
        extra = 5;
        power = 1.6;
      }
      break;
    case 50:
      if (n % 2 === 0) live.forEach((h) => gain(h, 3));
      break;
    case 51:
      if (v.i === g.focus) {
        extra = 3;
        power = 1.35;
      }
      break;
    case 52:
      if (n % 4 === 0)
        live.forEach((h) => {
          h.stun = h.ice = 0;
        });
      break;
    case 53:
      if (v.k === 5) {
        haste = 0.7;
        power = 1.25;
      }
      break;
    case 54:
      power +=
        g.heroes.filter(
          (h) => h.hp && side(h.id, modern) !== side(u.id, modern),
        ).length * 0.1;
      break;
    case 55:
      if (u.kills) {
        haste = 0.75;
        gain(u, 3);
      }
      break;
    case 56:
      if (g.life < 100) live.forEach(guard);
      break;
    case 57:
      extra = Math.min(4, u.kills);
      break;
    case 58:
      if (n % 4 === 0) extra = 3;
      break;
    case 59:
      if (n % 6 === 0)
        live.forEach((h) => {
          gain(h, 10);
          heal(h, 0.07);
        });
      break;
    case 60:
      power = (n === 1 ? 2 : 1) * (v.k === 1 ? 1.4 : 1);
      break;
    case 61:
      if (n % 3 === 0) {
        extra = 2;
        chill = 35;
      }
      break;
    case 62:
      if (v.k === 5 && v.wind) stun(15);
      break;
    case 63:
      if (n % 4 === 0) guard(weak);
      break;
    case 64:
      if (v.k === 2) power = 1.45;
      break;
    case 65:
      if (n % 5 === 0) live.forEach((h) => heal(h, 0.06));
      break;
    case 66:
      if (n % 3 === 0) guard(u);
      break;
    case 67:
      power += 0.08 * Math.min(u.kills, 5);
      break;
    case 68:
      if (n <= 3) haste = 0.65;
      break;
    case 69:
      if (n % 4 === 0) {
        extra = 1;
        stun(18);
      }
      break;
  }
  return { power, extra, haste, force, interrupt, chill };
}

export function applyContact(
  g: Match,
  v: Unit,
  interrupt: number,
  chill: number,
) {
  if (chill) v.ice = Math.max(v.ice, chill);
  if (!interrupt) return;
  v.stun = Math.max(interrupt, v.stun);
  if (v.wind) {
    v.wind = 0;
    if (v.k === 5) {
      g.counter = 85;
      g.blocked++;
      g.warning = 0;
    }
  }
}
