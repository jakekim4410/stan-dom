// Historical guest logs only. Keep this ruleset stable for pre-expedition saves.
import { bonds, stats, type Fort } from "./siege";
import { bossOf, oldTier as tier } from "./heroes";
export const six = [24, 3, 2, 25, 22, 27];
import { styles } from "./moves";
export const tints = [
  "#ffdb62",
  "#57ffaf",
  "#ff703b",
  "#63dfff",
  "#ffac46",
  "#cb91ff",
  "#ff98bc",
];
export const chapters = [
  "황건적의 난",
  "동탁의 폭정",
  "호로관",
  "복양",
  "하비성",
  "관도대전",
  "장판파",
  "적벽대전",
  "동관",
  "합비",
  "한중",
  "맥성",
  "이릉",
  "남만",
  "오장원",
  "천하통일",
];
export const years = [
  184, 189, 190, 194, 198, 200, 208, 208, 211, 215, 219, 219, 222, 225, 234,
  280,
];
export const leaders =
  "장각 화웅 여포 여포 여포 원소 조조 조조 마초 장료 하후연 여몽 육손 맹획 사마의 왕준".split(
    " ",
  );
export const battles = [
  "탁현의 봉화",
  "복숭아밭의 맹세",
  "창고 탈환",
  "청주 구원",
  "장보의 요술",
  "광종 포위",
  "성벽 위의 불화살",
  "장량의 기습",
  "거록의 결전",
  "천공장군 장각",
];
const tactics = [
  "황건의 선봉을 막아 탁현 백성의 퇴로를 열어라.",
  "기습하는 쾌도병을 장비의 포효로 밀어내라.",
  "군량을 훔쳐 달아나는 도적을 먼저 처치하라.",
  "방패를 든 병사를 돌파하고 청주를 구원하라.",
  "장보가 부른 낙뢰가 떨어지기 전에 기절시켜라.",
  "세 갈래로 쏟아지는 창병을 저지하라.",
  "후열의 궁병에게 황충의 화살비를 퍼부어라.",
  "장량의 돌격을 견디고 포위망을 뚫어라.",
  "도원결의로 적진을 쓸어 거록으로 가는 길을 열어라.",
  "장각의 요술을 끊고 태평도의 깃발을 꺾어라.",
];
export function chapter(n: number) {
  const c = Math.min(15, Math.floor((n - 1) / 10)),
    j = (n - 1) % 10;
  return {
    c,
    j,
    year: years[c],
    chapter: chapters[c],
    name: c
      ? chapters[c] +
        " · " +
        [
          "전초전",
          "기습",
          "보급로",
          "전열 돌파",
          "중군",
          "포위",
          "화살비",
          "역습",
          "진격",
          leaders[c],
        ][j]
      : battles[j],
    boss:
      j === 9
        ? leaders[c]
        : !c && j === 4
          ? "장보"
          : !c && j === 7
            ? "장량"
            : j === 4
              ? "부장"
              : "",
    story: c
      ? leaders[c] +
        "의 군세가 다가온다. " +
        ["돌격대를 저지하라.", "궁병을 먼저 제압하라.", "본진을 사수하라."][
          j % 3
        ]
      : tactics[j],
  };
}
export function enlist(f: Fort) {
  if (f.army) return;
  f.army = true;
  for (const id of six) {
    f.owned[id] = Math.max(f.owned[id], 1);
    f.seen[id] = Math.max(1, f.seen[id]);
  }
  f.towers = six.map((x) => x + 1);
  f.choice = false;
}
export function kind(id: number) {
  return styles[id]?.role ?? 0;
}
export function unit(
  id: number,
  i: number,
  x: number,
  y: number,
  max: number,
  enemy = false,
) {
  return {
    id,
    i,
    x,
    y,
    max,
    hp: max,
    enemy,
    home: x,
    base: y,
    k: enemy ? id : kind(id),
    walk: 0,
    wind: 0,
    stun: 0,
    delay: 0,
    flash: 0,
    dead: 0,
    ice: 0,
    skill: 0,
    motion: 0,
    facing: enemy ? -1 : 1,
    dx: 0,
    target: -1,
    slow: 0,
    block: 0,
    volleys: 0,
    parry: 0,
    shot: 0,
    energy: 100,
  };
}
export type Unit = ReturnType<typeof unit>;
export type FX = {
  kind: number;
  x: number;
  y: number;
  u: number;
  v: number;
  time: number;
  life: number;
  damage: number;
  crit: boolean;
  style: number;
};
export const lanes = [239, 339, 438];
export const spots = [
  [229, 215],
  [355, 328],
  [456, 439],
  [466, 214],
  [227, 438],
  [111, 326],
];
export function begin(f: Fort) {
  const w = f.mode === "normal" ? f.stage : f.wave,
    stage = chapter(w),
    raid = f.mode === "raid";
  const group = bonds(f);
  const heroes = f.towers.map((v, i) => {
    const u = unit(
      v - 1,
      i,
      ...(spots[i] as [number, number]),
      (240 + f.levels[Math.max(0, v - 1)] * 15) *
        (1 + 0.12 * (f.gear[v - 1] || 0)),
    );
    if (u.k < 4 && f.learned.includes(0))
      u.hp = u.max = Math.round(u.max * 1.35);
    if (!v) u.hp = 0;
    u.energy = 100;
    return u;
  });
  const count = raid ? 1 : Math.min(14 + w + stage.c, 40);
  const boss = raid
    ? bossOf(f.day)
    : f.mode === "contest"
      ? w % 3 === 0
        ? "황건 대장"
        : ""
      : stage.boss;
  const foes = Array.from({ length: count }, (_, i) => {
    const k =
      boss && i === count - 1
        ? 5
        : i === 4 && stage.j === 2
          ? 6
          : i % 5 === 2 && w >= 2
            ? 1
            : i % 4 === 3 && w >= 3
              ? 2
              : i % 5 === 4 && w >= 4
                ? 3
                : i % 4 === 1 && w >= 6
                  ? 4
                  : 0;
    const hp = raid
      ? 1e7
      : Math.round(
          (f.mode === "normal"
            ? 82 *
              1.22 ** Math.min(10, w - 1) *
              1.024 ** Math.min(200, Math.max(0, w - 10))
            : 46 * 1.18 ** (w - 1)) *
            (k === 5 ? (w === 10 ? 9 : 7) : k === 3 ? 1.7 : k === 1 ? 0.72 : 1),
        );
    const u = unit(
      k,
      i,
      raid ? 740 : (i < 3 ? 637 : 839) + (i % 3) * 47,
      raid ? 350 : lanes[(i + w) % 3] + ((i % 3) - 1) * 9,
      hp,
      true,
    );
    u.delay = i * 10;
    return u;
  });
  return {
    heroes,
    foes,
    w,
    campaign: f.mode === "normal",
    raid,
    boss,
    group,
    attrs: f.towers.map((v) => stats(v, f)),
    tick: 0,
    life: 100,
    hits: 0,
    combo: 0,
    best: 0,
    lastHit: 0,
    damage: 0,
    kills: 0,
    loot: 0,
    fallen: [] as number[],
    lanternUsed: false,
    lantern: 0,
    events: [] as number[],
    effects: [] as FX[],
    end: false,
    won: false,
    shake: 0,
    freeze: 0,
    banner: 0,
    caster: 0,
    casterId: 0,
    origin: 0,
    incoming: [] as {
      a: Unit;
      b: Unit;
      style: number;
      damage: number;
      type: number;
      ice: boolean;
      left: number;
      time: number;
    }[],
    cool: 0,
    warning: 0,
    thunder: 0,
    score: 0,
  };
}
export type Match = ReturnType<typeof begin>;
function fx(
  g: Match,
  k: number,
  a: Unit,
  b: Unit,
  t: number,
  style: number,
  damage = 0,
  crit = false,
) {
  g.effects.push({
    kind: k,
    x: a.x,
    y: a.y - 44,
    u: b.x,
    v: b.y - 43,
    time: t,
    life: t,
    damage,
    crit,
    style,
  });
}
function hit(
  g: Match,
  a: Unit,
  b: Unit,
  value: number,
  style: number,
  force = 0,
) {
  if (b.hp <= 0) return;
  const crit = !a.enemy && (g.tick * 13 + a.i * 7 + b.i) % 7 === 0;
  const n = Math.max(1, Math.round(value * (crit ? 1.65 : 1)));
  if (!a.enemy) {
    g.damage += Math.min(b.hp, n);
    g.hits++;
    g.combo = g.tick - g.lastHit < 34 ? g.combo + 1 : 1;
    g.lastHit = g.tick;
    g.best = Math.max(g.combo, g.best);
  }
  b.hp = Math.max(0, b.hp - n);
  b.flash = 3;
  if (b.k !== 5 || !b.enemy) {
    b.dx = (b.enemy ? 1 : -1) * (force || 2);
    if (force) b.stun = Math.max(b.stun, 8);
  }
  fx(g, 0, a, b, 14, style, n, crit);
  if (crit && !a.enemy && g.tick - g.thunder > 10) {
    g.freeze = Math.max(g.freeze, 1);
    g.thunder = g.tick;
  }
  if (crit || force) g.shake = Math.max(g.shake, force ? 6 : 3);
  if (!b.hp) {
    b.dead = b.enemy ? 16 : 1;
    if (!b.enemy) {
      g.fallen.push(b.i);
      b.energy = 0;
    }
    b.shot = 0;
    b.wind = 0;
    b.stun = 0;
    b.skill = 0;
    b.block = 0;
    b.parry = 0;
    if (b.enemy) fx(g, 3, a, b, 14, style);
    if (b.enemy) {
      g.kills++;
      if (b.k === 6) g.loot += 35;
    }
  }
}
const alive = (u: Unit) => u.hp > 0 && (!u.enemy || u.delay <= 0);
export function lanternTarget(g: Match) {
  if (
    !g.campaign ||
    g.w % 10 !== 0 ||
    g.end ||
    g.cool ||
    g.lanternUsed ||
    !g.foes.some((e) => e.k === 5 && alive(e))
  )
    return;
  const survivors = g.heroes.filter(alive),
    last = g.heroes[g.fallen.at(-1) ?? -1];
  if (
    survivors.length === 1 &&
    survivors[0].id === 27 &&
    survivors[0].energy >= 100 &&
    last?.dead &&
    !last.hp
  )
    return last;
}
const distance = (a: Unit, b: Unit) =>
  Math.hypot(a.x - b.x, (a.y - b.y) * 1.35);
export function advance(f: Fort, g: Match, skill = -1) {
  if (g.end) return;
  const rescue = skill === 7 ? lanternTarget(g) : undefined;
  g.tick++;
  g.lantern = Math.max(0, g.lantern - 1);
  g.shake *= 0.69;
  g.cool = Math.max(0, g.cool - 1);
  g.banner = Math.max(0, g.banner - 1);
  g.effects = g.effects.filter((e) => --e.life > 0);
  for (const e of g.foes) if (e.delay > 0) e.delay--;
  const enemies = g.foes.filter(alive);
  const has = (i: number) => f.mode === "normal" && f.learned.includes(i);
  function queue(
    a: Unit,
    b: Unit,
    style: number,
    damage: number,
    type: number,
    ice = false,
  ) {
    const time = style === 4 ? Math.max(4, Math.ceil(distance(a, b) / 85)) : 5;
    g.incoming.push({ a, b, style, damage, type, ice, time, left: time });
  }
  const beforeKills = g.kills;
  g.incoming = g.incoming.filter((s) => {
    if (!alive(s.b)) return false;
    if (--s.left > 0) return true;
    fx(g, s.type, s.a, s.b, 6, s.style);
    if (s.ice) s.b.ice = 45 + f.buff[5] * 40;
    const defend = s.a.enemy && s.style === 4 && s.b.k < 4;
    if (defend) {
      s.b.parry = 12;
      s.b.block = 1;
    }
    hit(g, s.a, s.b, s.damage * (defend ? 0.35 : 1), s.style);
    if (s.type === 2) g.shake = 6;
    return false;
  });
  if (has(12) && g.tick % 60 === 0) {
    const tower = unit(0, -1, 60, 245, 1);
    for (const b of enemies
      .filter(alive)
      .sort((a, b) => a.x - b.x)
      .slice(0, has(15) ? 3 : 1))
      queue(tower, b, 2, 100, 1);
  }

  if (rescue && lanternTarget(g) === rescue) {
    const sage = g.heroes.find(alive)!;
    sage.energy = 0;
    g.lanternUsed = true;
    g.lantern = g.cool = 24;
    rescue.hp = Math.ceil(rescue.max * 0.3);
    rescue.dead = rescue.ice = rescue.flash = rescue.slow = 0;
    g.events.push(g.tick * 10 + 7);
  }
  const team = g.heroes.filter(alive);
  const actor = g.heroes[skill],
    combo =
      skill === 6 &&
      g.group.linked[1] &&
      [24, 2, 3].every((id) =>
        team.some((u) => u.id === id && u.energy >= 100),
      );
  if (
    !g.cool &&
    enemies.some(alive) &&
    (combo || (actor && alive(actor) && actor.energy >= 100))
  ) {
    const a = combo ? team.find((u) => u.id === 24)! : actor;
    const k = combo ? 6 : a.k;
    if (combo)
      team
        .filter((u) => [24, 2, 3].includes(u.id))
        .forEach((u) => {
          u.energy = 0;
          u.skill = 22;
        });
    a.energy = 0;
    a.skill = 22;
    g.events.push(g.tick * 10 + skill);
    g.caster = k;
    g.banner = 22;
    g.cool = 24;
    g.casterId = a.id;
    a.facing = 1;
    g.origin = a.i;
    for (const h of team)
      if (h.skill === 22) {
        h.wind = 0;
        h.shot = 0;
      }
  }
  // The finisher lands on the first contact pose, after the wind-up.
  if (g.banner === 12 && alive(g.heroes[g.origin])) {
    const a = g.heroes[g.origin],
      k = g.caster,
      combo = k === 6;
    g.shake = 6;
    g.freeze = 2;
    if (has(11))
      for (const h of team) if (h.skill > 0) h.energy = Math.max(h.energy, 35);
    const victims = enemies
      .filter(alive)
      .sort((b, c) => distance(a, b) - distance(a, c))
      .slice(0, [5, 7, 6, 4, 14, 12, 30][k]);
    const dmg = g.attrs[a.i].damage;
    if (k === 0 || combo) {
      for (const h of team) h.hp = Math.min(h.max, h.hp + h.max * 0.32);
      g.life = Math.min(100, g.life + 10);
    }
    for (const e of victims) {
      fx(g, 2, a, e, 9, k);
      if (has(10)) e.stun = Math.max(e.stun, 20);
      if (k === 2 || k === 5 || combo) {
        e.stun = 44;
        e.wind = 0;
        g.warning = 0;
      }

      hit(
        g,
        a,
        e,
        dmg * [4, 6, 5, 8, 4, 4, 12][k] +
          e.max *
            (g.raid
              ? 0
              : 0.08 +
                f.buff[8] * 0.03 +
                f.tree[2] * 0.01 +
                (g.group.linked[3] ? 0.08 : 0)),
        k,
        k === 2 ? 15 : k === 1 ? 9 : 4,
      );
    }
  }
  for (const u of [...g.foes, ...g.heroes]) {
    if (u.id < 0 || (u.enemy && u.delay > 0)) continue;
    u.walk = 0;
    u.parry = Math.max(0, u.parry - 1);
    u.flash = Math.max(0, u.flash - 1);
    u.skill = Math.max(0, u.skill - 1);
    u.shot = Math.max(0, u.shot - 1);
    if (u.hp <= 0) {
      if (u.enemy && u.dead > 0) u.dead--;
      continue;
    }
    if (!u.enemy)
      u.energy = Math.min(
        100,
        u.energy + (0.46 + 0.04 * f.buff[2]) * (has(8) ? 1.5 : 1),
      );
    u.x = u.enemy ? Math.max(50, Math.min(935, u.x + u.dx)) : u.home;
    u.dx *= 0.56;
    if (u.stun > 0) {
      u.stun--;
      continue;
    }
    if (u.ice > 0) u.ice--;
    if (u.skill > 0) continue;
    const k = u.k,
      all = u.enemy ? team : enemies;
    const boss = u.enemy && k === 5;
    const ranged = u.enemy ? k === 2 || boss : k >= 4;
    const press = u.enemy && ranged && u.volleys >= (boss ? 1 : 2);
    const range = u.enemy
      ? boss
        ? 285
        : ranged
          ? 375
          : 83
      : ranged
        ? 625 + f.buff[1] * 25
        : 96 + f.buff[1] * 3;
    const inReach = (v: Unit) =>
      alive(v) &&
      (ranged && !press
        ? distance(u, v) <= range
        : Math.abs(u.y - v.y) <= 49 &&
          Math.abs(u.x - v.x) <= (press ? 80 : range));
    const targets = all
      .filter(inReach)
      .sort((a, b) => (u.enemy ? distance(u, a) - distance(u, b) : a.x - b.x));
    const target = targets[0];
    if (u.wind > 0) {
      if (--u.wind > 0) continue;
      const v = targets.find((x) => x.i === u.target);
      if (!v) {
        if (boss) g.warning = 0;
        continue;
      }
      u.shot = 8;
      u.facing = v.x < u.x ? -1 : 1;
      if (u.enemy) {
        const value =
          (9 + Math.min(70, g.w * 2)) *
          (boss ? (g.w === 10 ? 4.1 : 2.6) : k === 3 ? 1.4 : 1);
        if (ranged) u.volleys++;
        for (const h of boss ? team : [v]) {
          if (!alive(h)) continue;
          if (ranged) queue(u, h, boss ? 5 : 4, value, boss ? 2 : 1);
          else {
            fx(g, 1, u, h, 6, 1);
            hit(g, u, h, value, 2);
            if (has(2) && h.k < 4) {
              fx(g, 1, h, u, 6, 3);
              hit(g, h, u, 60, 3);
            }
          }
        }
        if (boss) g.warning = 0;
        u.slow = boss ? (g.w === 10 ? 43 : 57) : 31;
      } else {
        const attr = g.attrs[u.i];
        const impact =
          attr.damage *
          (u.block ? 1.6 : 1) *
          (1 + f.gear[u.id] * 0.16) *
          (tier(u.id) === 4 ? 1.16 : 1) *
          (k < 4 && has(1)
            ? 1.4
            : k === 4 && has(4)
              ? 1.3
              : k === 5 && has(9)
                ? 1.5
                : 1);
        u.block = 0;
        const extra = attr.kind === 2 ? 5 : attr.chain + (k === 1 ? 1 : 0);
        const others = all
          .filter(
            (x) =>
              alive(x) &&
              x !== v &&
              distance(x, v) < (attr.kind === 2 ? attr.splash * 7 : 123),
          )
          .slice(
            0,
            extra + ((!ranged && has(3)) || (k === 4 && has(7)) ? 2 : 0),
          );
        for (const b of [v, ...others]) {
          const damage =
            attr.execute && b.k === 3 && b.hp < b.max * 0.35
              ? b.hp
              : impact * (b === v ? 1 : 0.62);
          if (ranged)
            queue(u, b, k, damage, 1, attr.kind === 1 || (k === 4 && has(6)));
          else {
            fx(g, 1, u, b, 6, k);
            if (attr.kind === 1) b.ice = 45 + f.buff[5] * 40;
            hit(g, u, b, damage, k, g.group.linked[2] && u.id === 43 ? 9 : 0);
          }
        }
        u.slow = Math.max(
          5,
          Math.round(
            (attr.delay * 2 + [1, 5, 2, -2, 4, 6][k]) *
              (k === 4 && has(5) ? 0.65 : 1),
          ),
        );
        u.energy = Math.min(100, u.energy + 5);
      }
      continue;
    }
    u.slow = Math.max(0, u.slow - 1);
    if (target) {
      if (!u.slow) {
        u.wind = boss ? 29 : u.enemy ? 8 : [6, 9, 6, 4, 8, 10][k];
        u.motion = u.wind;
        u.facing = target.x < u.x ? -1 : 1;
        u.target = target.i;
        if (boss) g.warning = 29;
      }
      continue;
    }
    if (!u.enemy) continue;
    const speed =
      (k === 1 || k === 6 ? 5.6 : k === 3 ? 2 : 3.1) * (u.ice ? 0.45 : 1);
    if (press && u.shot > 0) continue;
    u.x -= speed;
    u.walk = speed;
    u.facing = -1;
    if (u.x <= 55 && !g.raid) {
      u.hp = 0;
      g.life = Math.max(0, g.life - (boss ? 100 : 20) * (has(13) ? 0.5 : 1));
    }
  }
  if (g.warning) g.warning--;
  for (const a of enemies)
    for (const b of enemies)
      if (
        a.i < b.i &&
        alive(a) &&
        alive(b) &&
        Math.abs(a.y - b.y) < 49 &&
        Math.abs(a.x - b.x) < 45
      )
        b.x = Math.min(935, Math.max(a.x + 43, b.x));
  if (has(14) && g.life > 0)
    g.life = Math.min(
      100,
      g.life + 10 * (Math.floor(g.kills / 5) - Math.floor(beforeKills / 5)),
    );
  const routed = !g.heroes.some(alive);
  g.end =
    routed ||
    (g.raid
      ? g.tick >= 400
      : !g.life || g.foes.every((e) => e.hp <= 0) || g.tick >= 1200);
  if (g.end) {
    g.won =
      !routed && (g.raid || (g.life > 0 && g.foes.every((e) => e.hp <= 0)));
    g.score = g.won
      ? Math.floor(
          (45 +
            g.kills * 2 +
            g.loot +
            (g.boss ? 50 : 0) +
            (g.group.linked[6] ? (g.w % 2 ? 60 : -20) : 0)) *
            (1 + 0.35 * f.buff[6]),
        )
      : 0;
  }
}
export function replayMatch(f: Fort, log: string) {
  if (
    typeof log !== "string" ||
    log.length > 300 ||
    !/^(\d{1,5}(,\d{1,5})*)?$/.test(log)
  )
    return null;
  const g = begin(f),
    keys = new Map<number, number>();
  if (log)
    for (const n of log.split(",").map(Number))
      keys.set(Math.floor(n / 10), n % 10);
  while (!g.end) advance(f, g, keys.get(g.tick + 1));
  return g.events.join(",") === log ? g : null;
}
export function complete(f: Fort, index: number, log: string) {
  if (index !== f.stage || f.choice || !f.army) return false;
  const g = replayMatch(f, log);
  if (!g) return false;
  if (!g.won) {
    if (!f.lessons.includes(index) && f.lessons.length < 16)
      f.lessons.push(index);
    f.reinforce++;
    return true;
  }
  f.coins += g.score;
  f.peak = Math.max(f.peak, index);
  f.reinforce = 0;
  f.wave++;
  f.cleared = Math.max(f.cleared, index);
  f.treasure ||= !!g.loot;
  if (index <= 160)
    f.stars[index - 1] = Math.max(
      f.stars[index - 1],
      g.life === 100 ? 3 : g.life > 50 ? 2 : 1,
    );
  f.choice = index % 3 === 0 || index % 10 === 0;
  f.stage++;
  return true;
}
