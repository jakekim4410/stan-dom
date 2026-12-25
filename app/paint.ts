import { artImage, assetDraw, compact } from "./mobileArt";
import championFrames from "./champions.json";
import { flourish } from "./choreography";
import { originalSide } from "./heroes";
import { motion, finisher, summon, summonReady } from "./signature";
import { mantle } from "./cinema";
import { type Match, type Unit, tints } from "./march";
import { styles } from "./moves";
import { names } from "./siege";
import atlas from "./atlas.json";
import { ground, contact } from "./ground";
import frames from "./frames.json";
type C = CanvasRenderingContext2D;
const gold = "#ffce61",
  ink = "#21192d";
const cache = new Map<string, HTMLImageElement>();
function asset(path: string) {
  let img = cache.get(path);
  if (!img) {
    img = artImage(path);
    cache.set(path, img);
  }
  return img;
}
import standbyUrl from "./standby.json";
let standby: HTMLImageElement | undefined;
function backup() {
  if (!standby) {
    standby = new Image();
    standby.src = standbyUrl;
  }
  return standby;
}
function basicPose(c: C, index: number, scale: number) {
  const height = 109 * scale,
    width = (height * 60) / 44;
  c.drawImage(
    backup(),
    (index % 10) * 60,
    Math.floor(index / 10) * 44,
    60,
    44,
    -width / 2,
    -height,
    width,
    height,
  );
}
const ready = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
const actors = (id: number) =>
  asset(
    id >= 60
      ? "/champions" + Math.floor((id - 60) / 2) + ".webp"
      : "/units/" + Math.floor(id / 6) + ".png",
  );
const foe = (model: number) => asset(model < 9 ? "/rebel.png" : "/guard.png");
const impact = () => asset("/impact.png");
export function loadedArt(g: Match, allowTokens = false) {
  const list = [
    ...g.heroes.filter((h) => h.id >= 0).map((h) => actors(h.id)),
    ...g.foes.map((u) => foe(enemyModel(g, u))),
  ];
  // Only the fighters block the clock. Decorative layers join when decoded.
  if (!list.every(ready) && !ready(backup()) && !allowTokens) return false;
  impact();
  if (!compact) for (const h of g.heroes) if (h.id >= 0) summonReady(h.id);
  return true;
}
export function retryArt() {
  for (const [path, img] of cache) if (!ready(img)) cache.delete(path);
}
const contours = new Map<number, Path2D[]>();
function actor(c: C, id: number, pose: number, scale: number) {
  if (!ready(actors(id))) {
    if (ready(backup())) basicPose(c, id, scale);
    return;
  }
  if (id >= 60) {
    const src = actors(id),
      box = championFrames[(id - 60) * 10 + pose];
    const [x, y, w, h, feet, center, path] = box as [
      number,
      number,
      number,
      number,
      number,
      number,
      string,
    ];
    const z = (scale * 109) / feet;
    c.save();
    c.scale(z, z);
    c.translate(-center, -y - h);
    if (path) {
      const key = id * 10 + pose;
      if (!contours.has(key)) contours.set(key, [new Path2D(path)]);
      c.clip(contours.get(key)![0]);
    }
    assetDraw(c, src, x, y, w, h, x, y, w, h);
    c.restore();
    return;
  }
  const idx = id * 10 + pose;
  const [x, y, w, h, paths] = frames[idx] as [
    number,
    number,
    number,
    number,
    string[],
  ];
  const size = (scale * 109) / Number(frames[id * 10][3]);
  let clips = contours.get(idx);
  if (!clips) {
    clips = paths.map((p) => new Path2D(p));
    contours.set(idx, clips);
  }
  c.save();
  c.scale(size, size);
  c.translate(-x - w / 2, -y - h);
  for (const clip of clips) c.clip(clip);
  assetDraw(c, actors(id), x, y, w, h, x, y, w, h);
  c.restore();
}
export function drawCommander(
  c: C,
  id: number,
  walking: boolean,
  time: number,
) {
  if (!ready(actors(id))) return false;
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.save();
  c.translate(c.canvas.width / 2, c.canvas.height - 5);
  const step = Math.floor(time / 135) % 4;
  if (walking) c.translate(0, step % 2 ? -3 : 0);
  actor(c, id, walking ? [0, 1, 2, 1][step] : 0, 1.12);
  c.restore();
  return true;
}
function enemyModel(g: Match, u: Unit) {
  if (u.k === 5)
    return g.boss.includes("여포")
      ? 11
      : g.boss === "장량"
        ? 9
        : g.w > 10
          ? 10
          : 8;
  return !g.campaign || g.w > 10 ? 10 : [6, 6, 7, 9, 10, 8, 6][u.k];
}
export function poseFor(u: Unit, t: number) {
  const move = styles[u.id];
  if (u.skill) {
    const phase = Math.max(0, 21 - u.skill);
    return phase === 10 ? 7 : move.poses[Math.min(9, Math.floor(phase / 2))];
  }
  if (u.wind || u.shot) return flourish(u.id, u.wind, u.motion, u.shot).pose;
  if (u.flash) return 5;
  if (u.walk) return [0, 1, 2, 1][Math.floor(t / 3) % 4];
  return 0;
}
function disc(c: C, col: string, x: number, y: number, r: number, h = r) {
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, 7);
  c.fillStyle = col;
  c.fill();
}
function fighter(
  c: C,
  u: Unit,
  t: number,
  g: Match,
  preview: boolean,
  low: boolean,
  sub: number,
) {
  if (u.id < 0 || (u.enemy && (u.delay > 0 || (!u.hp && !u.dead)))) return;
  const e = u.enemy,
    boss = e && u.k === 5,
    live = u.hp > 0;
  const model = e ? enemyModel(g, u) : u.id;
  const sheet = e ? foe(model) : actors(model);
  if (!ready(sheet) && !ready(backup())) {
    c.save();
    c.translate(u.x, ground(u.y) - 28);
    c.fillStyle = e ? "#8c2924" : "#164f55";
    disc(c, c.fillStyle, 0, 0, 31, 29);
    c.fillStyle = "#ffe8a5";
    c.textAlign = "center";
    c.font = "bold 18px sans-serif";
    c.fillText(e ? (boss ? "적장" : "적") : names[u.id], 0, 6);
    c.fillRect(-26, 32, (52 * u.hp) / u.max, 4);
    c.restore();
    return;
  }
  const scale = boss
    ? 1.3
    : e
      ? model === 9
        ? 0.87
        : 0.73
      : [2, 3, 41, 43, 59].includes(model)
        ? 1.08
        : 1;
  const move = styles[u.id];
  const pose = e
    ? u.wind
      ? 3
      : u.shot > 2
        ? 4
        : u.walk
          ? [1, 0, 2, 0][Math.floor((t + u.i) / 3) % 4]
          : 0
    : poseFor(u, t);
  const bob = u.walk
    ? Math.abs(Math.sin(t * 0.48)) * 4
    : Math.sin(t * 0.15 + u.i) * 1.3;
  // Hold the struck unit at its recorded contact until hit-stop ends.
  const strike =
    e && g.epic && g.banner > 0 && g.banner <= 12
      ? g.contacts.find((p) => p.i === u.i)
      : undefined;
  const anchor = g.freeze && g.banner === 12 ? strike : undefined;
  const x0 = anchor?.x ?? u.x,
    y0 = ground(anchor ? anchor.y + 48 : u.y);
  c.save();
  c.translate(x0, y0);
  disc(c, "#1c101894", 0, 1, 34 * scale, 7 * scale);
  // Only units struck by this cast react. Bosses keep their footing.
  if (!low && strike) {
    const beat = strike.at ?? 12;
    const p = Math.min(1, (beat - g.banner + (g.freeze ? 0 : sub)) / beat);
    const arc = 4 * p * (1 - p);
    const high = [10, 12, 14, 18, 29, 41, 43, 53].includes(g.casterId);
    const lift = boss ? 6 : high ? 104 : g.casterId === 3 ? 75 : 31;
    const recoil = Math.min(boss ? 4 : high ? 28 : 48, Math.max(0, 927 - x0));
    c.translate(arc * recoil, -lift * arc);
    c.rotate(arc * (boss ? 0.07 : high ? 0.54 : 0.27));
  }
  if (!live && !e) {
    c.save();
    c.globalAlpha = 0.38;
    c.filter = "grayscale(.8)";
    actor(c, u.id, 5, scale);
    c.restore();
    c.fillStyle = ink;
    c.fillRect(-35, -24, 70, 32);
    c.fillStyle = "#ffb6a1";
    c.font = "bold 14px Galmuri11,sans-serif";
    c.textAlign = "center";
    c.fillText("전사", 0, -7);
    c.restore();
    return;
  }
  if (!live) {
    c.globalAlpha = u.dead / 16;
    c.translate(30 * (1 - u.dead / 16), -22 * Math.sin(u.dead * 0.2));
    c.rotate(1.3 * (1 - u.dead / 16));
  }
  c.scale(u.facing, 1);
  if (u.flash) {
    c.rotate(-u.flash * 0.042);
    if (!compact) c.filter = "brightness(1.9)";
    c.translate(-u.flash * 1.8, 0);
  }
  c.scale(1, 1 + bob / 145);
  if (e && !ready(sheet)) {
    basicPose(c, 70 + model - 6, scale);
  } else if (e) {
    const bank = Math.floor(model / 3),
      row = (model % 3) * 6;
    const [x, y, w, h] = atlas[bank][row + pose];
    const size = (scale * 110) / atlas[bank][row][3];
    assetDraw(
      c,
      sheet,
      x,
      y,
      w,
      h,
      (-w * size) / 2 + (pose === 4 ? 15 : 0),
      -h * size,
      w * size,
      h * size,
    );
  } else {
    const phase = 21 - u.skill;
    const choreo = u.skill
      ? motion(u.id, Math.min(21, phase + (low || g.freeze ? 0 : sub)))
      : (u.wind || u.shot) && !low
        ? flourish(u.id, u.wind, u.motion, u.shot, g.freeze ? 0 : sub)
        : null;
    const lift = choreo?.y ?? 0;
    const step =
      choreo?.x ??
      (pose === 7
        ? move.reach * 0.52
        : pose === 8
          ? move.reach * 0.3
          : pose === 5
            ? -4
            : 0);
    if (choreo) {
      c.translate(step, -lift - 50);
      c.rotate(choreo.angle);
      c.translate(-step, lift + 50);
    }
    const pull =
      !choreo && u.wind ? Math.sin((Math.PI * u.wind) / u.motion) : 0;
    const follow =
      !choreo && u.shot && u.k < 4 ? Math.sin((u.shot * Math.PI) / 16) : 0;
    c.translate(step - pull * 9 + follow * 12, -lift);
    c.rotate(-pull * 0.09 + follow * 0.065);
    if (u.walk) {
      c.rotate(0.08);
      disc(c, "#e7bf7244", -24 - (t % 5) * 3, 0, 9 + 2 * (t % 4), 4);
    }

    if (u.skill) {
      c.shadowColor = move.color;
      c.shadowBlur = compact ? 0 : 13;
    }
    if (g.costume && live) {
      c.shadowColor = g.costume === 1 ? "#84eaff" : "#ff803a";
      c.shadowBlur = compact ? 0 : u.skill ? 25 : 10;
      if (!u.flash)
        c.filter =
          g.costume === 1
            ? "saturate(.45) brightness(1.3) hue-rotate(165deg)"
            : "sepia(.55) saturate(1.8)";
      if (g.costume === 2 && u.skill)
        for (let j = 0; j < 10; j++)
          disc(
            c,
            "#ffc660",
            Math.cos(t * 0.27 + j) * 58,
            -(j * 13 + t * 4) % 110,
            2,
            5,
          );
    }
    const rank = g.attrs[u.i].asc;
    if (rank) {
      mantle(
        c,
        u.id,
        t,
        rank,
        document.documentElement.classList.contains("lowMotion"),
      );
      if (!compact && !u.flash && !g.costume)
        c.filter =
          "saturate(" +
          (1.15 + rank * 0.1) +
          ") brightness(" +
          (1 + rank * 0.045) +
          ")";
    }
    const mounted =
      (rank >= 3 || g.mount === u.id + 1) &&
      live &&
      (preview || u.walk || u.skill > 12);
    if (mounted) {
      const steed = asset("/steeds.webp");
      if (ready(steed)) {
        const index = Math.floor(t / 2.6 + u.i) % 4;
        const row = originalSide(u.id);
        c.save();
        if (g.mount === u.id + 1 && g.mountStyle)
          c.filter =
            g.mountStyle === 1
              ? "grayscale(1) brightness(1.6)"
              : "hue-rotate(245deg) saturate(1.5)";
        c.translate(-5, 0);
        assetDraw(
          c,
          steed,
          362 * index,
          362 * row,
          362,
          362,
          -86,
          -142,
          171,
          171,
        );
        c.restore();
        c.translate(-6, -44 + (index === 0 ? -7 : index === 2 ? -4 : 0));
        c.scale(0.9, 0.9);
      }
    }
    actor(c, u.id, pose, scale * (0.88 + 0.035 * rank));
  }
  c.restore();
  c.save();
  c.translate(x0, y0 + 6);
  c.fillStyle = ink;
  c.fillRect(-23, 0, 46, 6);
  c.fillStyle = e ? "#ff5154" : "#5df5a6";
  c.fillRect(-22, 1, (44 * u.hp) / u.max, 4);
  if (u.ward > 0 && live) {
    c.save();
    c.translate(-32, 3);
    c.lineJoin = "round";
    c.lineWidth = 3;
    c.strokeStyle = "#091a29";
    c.fillStyle = e ? "#ff916d" : "#7ceaff";
    c.beginPath();
    c.moveTo(0, -10);
    c.lineTo(9, -7);
    c.quadraticCurveTo(9, 5, 0, 11);
    c.quadraticCurveTo(-9, 5, -9, -7);
    c.closePath();
    c.stroke();
    c.fill();
    c.fillStyle = "#164062";
    c.beginPath();
    c.moveTo(0, -6);
    c.lineTo(5, -4);
    c.lineTo(0, 6);
    c.fill();
    c.restore();
  }
  if (!e && u.block) {
    c.font = "bold 15px Galmuri11,sans-serif";
    c.textAlign = "center";
    c.lineWidth = 4;
    c.strokeStyle = ink;
    c.fillStyle = "#aaf8ff";
    const msg = u.parry ? "방어!" : "반격 준비";
    c.strokeText(msg, 0, 23);
    c.fillText(msg, 0, 23);
  }
  if (!e && (preview || (u.assist >= 0 && u.walk))) {
    c.font = "bold 15px Galmuri11, sans-serif";
    c.textAlign = "center";
    c.lineWidth = 4;
    c.strokeStyle = ink;
    const label = preview
      ? names[u.id]
      : names[u.id] + " → " + names[g.heroes[u.assist].id] + " 지원";
    c.strokeText(label, 0, 23);
    c.fillStyle = "white";
    c.fillText(label, 0, 23);
  }
  if (u.stun) {
    c.fillStyle = gold;
    c.fillText("✦ ✦", -14, -95 * scale);
  }
  c.restore();
}
const rows = [0, 0, 1, 3, 3, 2, 1];
function burst(
  c: C,
  row: number,
  frame: number,
  x: number,
  y: number,
  size: number,
  dir = 1,
) {
  const img = impact();
  if (!ready(img)) return;
  const cuts = [
    [0, 260, 506, 764, 1048, 1304, 1536],
    [0, 227, 480, 744, 1030, 1280, 1536],
    [0, 225, 475, 740, 1030, 1280, 1536],
    [0, 225, 470, 739, 1030, 1280, 1536],
  ];
  const l = cuts[row][frame],
    w = cuts[row][frame + 1] - l;
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.globalCompositeOperation = "screen";
  assetDraw(
    c,
    img,
    l,
    row * 256,
    w,
    250,
    -size * 0.5,
    -size * (row === 2 || row === 1 ? 0.8 : 0.5) +
      (row === 2 || row === 1 ? 41 : 0),
    size,
    size,
  );
  c.restore();
}
export function paint(
  c: C,
  g: Match,
  t: number,
  preview = false,
  low = false,
  sub = 0,
  selected = -1,
) {
  c.clearRect(0, 0, 960, 480);
  c.save();
  if (g.banner) {
    c.fillStyle =
      g.epic && g.banner > 12 ? "rgba(4,6,21,.72)" : "rgba(12,7,39,.4)";
    c.fillRect(0, 0, 960, 480);
  }
  for (let i = 0; i < 32; i++) {
    c.fillStyle = i % 2 ? "#ffdc6b" : "#ff892d";
    c.fillRect((i * 237 + t * 2) % 960, 465 - ((t * 1.6 + i * 53) % 295), 3, 2);
  }
  if (g.fireUntil > g.tick) {
    c.save();
    const flame = c.createRadialGradient(g.fireX, 330, 0, g.fireX, 330, 147);
    flame.addColorStop(0, "#ff461b55");
    flame.addColorStop(1, "#ff732000");
    c.fillStyle = flame;
    c.fillRect(g.fireX - 150, 178, 300, 302);
    if (!low)
      for (let i = 0; i < 36; i++) {
        const z = (i * 47 + t * 2) % 98;
        disc(
          c,
          i % 2 ? "#ffb33ac9" : "#ff653caa",
          g.fireX + Math.sin(i * 34) * 134,
          423 - z,
          2,
          6,
        );
      }
    c.restore();
  }
  if (g.linkedUntil > g.tick)
    for (const e of g.foes)
      if (e.hp > 0 && e.delay <= 0) {
        c.save();
        c.strokeStyle = "#dcadff";
        c.lineWidth = 2;
        c.setLineDash([6, 3]);
        c.beginPath();
        c.ellipse(e.x, ground(e.y) - 3, 30, 7, 0, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
  if (g.costume === 2 && !low)
    for (const z of g.foes)
      if (z.dead)
        for (let j = 0; j < 12; j++)
          disc(
            c,
            "#ffbb53",
            z.x + Math.cos(j * 3) * 3 * (16 - z.dead),
            ground(z.y) - 20 - (16 - z.dead) * ((j % 5) + 3),
            2,
            5,
          );
  if (g.warning > 0) {
    c.fillStyle = "#ff39274c";
    c.fillRect(10, 205, 740, 250);
    c.fillStyle = "#ffe287";
    c.font = "bold 22px Galmuri11";
    c.fillText("⚠  낙뢰 예고 · 기절 궁극기 또는 사수", 220, 172);
  }
  if (preview && selected >= 0) {
    const h = g.heroes[selected];
    if (h?.hp) {
      c.save();
      c.translate(h.x, ground(h.y));
      c.lineWidth = 3;
      c.strokeStyle = gold;
      for (const dir of [-1, 1]) {
        c.beginPath();
        c.moveTo(31 * dir, -6);
        c.lineTo(43 * dir, 0);
        c.lineTo(31 * dir, 6);
        c.stroke();
      }
      c.restore();
    }
  }
  for (const u of [...g.heroes, ...g.foes].sort((a, b) => a.y - b.y))
    fighter(c, u, t, g, preview, low, sub);
  if (g.planTick && g.tick - g.planTick < 15 && !preview) {
    const p = (g.tick - g.planTick) / 15;
    for (const mark of g.planMarks) {
      c.save();
      c.translate(mark.x, ground(mark.y));
      c.globalAlpha = low ? 0.42 : Math.min(0.85, (1 - p) * 1.6);
      if (g.plan === 2) {
        const horse = asset("/steeds.webp");
        if (ready(horse)) {
          c.translate(34 - (low ? 0 : p * 155), 0);
          c.scale(-1, 1);
          assetDraw(
            c,
            horse,
            (Math.floor(t / 2) % 4) * 362,
            0,
            362,
            362,
            -76,
            -119,
            144,
            144,
          );
        }
      } else if (g.plan === 3) {
        c.strokeStyle = "#a6ebff";
        c.fillStyle = "#3482c859";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(13, -87);
        c.lineTo(45, -94);
        c.lineTo(76, -87);
        c.quadraticCurveTo(78, -44, 45, -27);
        c.quadraticCurveTo(13, -44, 13, -87);
        c.fill();
        c.stroke();
      } else {
        const spark = impact();
        if (ready(spark)) {
          c.globalCompositeOperation = "lighter";
          c.shadowColor = g.plan === 1 ? "#ff5000" : "#fff7a2";
          c.shadowBlur = compact ? 0 : 16;
          for (let k = 0; k < 5; k++) {
            const x = (k - 2) * 12,
              y = -24 - (low ? 18 : p * 65) * (1 + (k % 2) * 0.45);
            disc(c, g.plan === 1 ? "#ff7026" : "#ffe787", x, y, 8, 18);
          }
        }
      }
      c.restore();
    }
  }
  const target = g.foes[g.focus];
  if (target?.hp && g.order === 10) {
    c.save();
    c.translate(target.x, ground(target.y) - (target.k === 5 ? 145 : 91));
    c.lineWidth = 2.5;
    c.strokeStyle = "#521012";
    c.fillStyle = "#ff5a36";
    for (const y of [-8, 0]) {
      c.beginPath();
      c.moveTo(-12, y);
      c.lineTo(0, y + 6);
      c.lineTo(12, y);
      c.lineTo(0, y + 15);
      c.closePath();
      c.stroke();
      c.fill();
    }
    c.restore();
  }
  for (const s of g.incoming) {
    const p = (s.time - s.left) / (s.time - 1);
    const x = s.b.x,
      y = ground(s.b.y) - 43;
    c.save();
    if (s.style === 4) {
      // Short fletched arrow on an arc, without a luminous tail.
      const dx = x - s.a.x,
        dy = y - ground(s.a.y) + 55;
      c.translate(
        s.a.x + p * dx,
        ground(s.a.y) - 55 + p * dy - 104 * p * (1 - p),
      );
      c.rotate(Math.atan2(dy - 104 * (1 - 2 * p), dx));
      c.fillStyle = "#44241a";
      c.fillRect(-16, -2, 31, 4);
      c.fillStyle = "#ffcd82";
      c.fillRect(-14, -1, 29, 1.5);
      c.fillStyle = "#fff";
      c.fill(
        new Path2D("M12 -4L23 0L12 4ZM-10 0L-18 -4L-22 -4L-18 0L-22 4L-18 4Z"),
      );
    } else {
      burst(
        c,
        s.style === 2 ? 1 : 2,
        Math.min(1, Math.floor(p * 3)),
        x,
        y,
        105,
      );
    }
    c.restore();
  }
  if (!g.epic && g.banner > 12 && g.banner <= 16)
    for (const u of g.foes
      .filter((u) => !u.delay && u.hp > 0)
      .sort(
        (a, b) =>
          Math.abs(a.x - g.heroes[g.origin].x) -
          Math.abs(b.x - g.heroes[g.origin].x),
      )
      .slice(0, [5, 7, 6, 4, 14, 12, 30][g.caster])) {
      burst(
        c,
        rows[g.caster],
        Math.floor((16 - g.banner) / 2),
        u.x,
        ground(u.y) - 43,
        126,
      );
    }
  for (const e of g.effects) {
    const z = e.life / e.time,
      p = 1 - z;
    if (e.kind === 0) continue;
    if (e.kind === 3) {
      for (let i = 0; i < 7; i++)
        disc(
          c,
          i % 2 ? gold : "#fff",
          e.u + Math.sin(i * 9) * p * 39,
          contact(e.v, 43) + Math.cos(i * 9) * p * 39 + p * p * 30,
          2 * z,
        );
      continue;
    }
    const big = e.kind === 2;
    if (big && g.epic && g.banner) continue;
    if (g.vanguard && !big && !low) {
      c.save();
      c.translate(e.u, contact(e.v, 43));
      c.rotate(e.style % 2 ? 0.75 : -0.7);
      c.globalAlpha = z;
      c.globalCompositeOperation = "lighter";
      c.fillStyle =
        ["#ffd45f", "#84edff", "#ff7943", "#98ffc5", "#fff0cb", "#d398ff"][
          e.style
        ] || gold;
      for (let i = 0; i < 7; i++) {
        c.rotate(2.4);
        const x = (7 + 40 * p) * (1 + (i % 3) * 0.24);
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 19 * z, 2);
        c.lineTo(x, -2);
        c.fill();
      }
      c.fillStyle = "#fff6cd";
      c.beginPath();
      c.moveTo(-54 + 20 * p, 6);
      c.quadraticCurveTo(0, -20 * z, 55 + 16 * p, 0);
      c.quadraticCurveTo(0, -6 * z, -54 + 20 * p, 6);
      c.fill();
      c.restore();
    }
    const row = rows[e.style];
    burst(
      c,
      row,
      Math.min(5, 2 + Math.floor(p * 4)),
      e.u,
      contact(e.v, 43),
      big ? (low ? 103 : 142) : 86,
      e.style === 3 ? -1 : 1,
    );
    if (big && e.style === 0)
      burst(
        c,
        row,
        Math.min(5, 1 + Math.floor(p * 5)),
        e.u,
        contact(e.v, 43),
        122,
        -1,
      );
  }
  if (g.finalBlow && !low) {
    c.save();
    c.fillStyle = "#fff0ac";
    c.globalAlpha = g.finalBlow / 110;
    c.fillRect(0, 0, 960, 480);
    c.restore();
  }
  finisher(c, g, low, sub);
  if (!low && g.banner && g.banner <= 12) {
    for (const p of g.contacts) {
      const age = (p.at ?? 12) - g.banner + (g.freeze ? 0 : sub);
      if (age < 0 || age > 3.5) continue;
      const x = p.x,
        y = contact(p.y, 48);
      c.save();
      c.translate(x, y);
      c.globalCompositeOperation = "lighter";
      const fade = 1 - age / 3.5,
        r = (p.i === g.contacts[0].i ? 96 : 46) * (1 + age * 0.32);
      const light = c.createRadialGradient(0, 0, 0, 0, 0, r);
      light.addColorStop(0, "#fff8dc");
      light.addColorStop(0.25, styles[g.casterId].color);
      light.addColorStop(1, "#ff993300");
      c.globalAlpha = fade * 0.7;
      c.fillStyle = light;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.strokeStyle = "#ffe7b1";
      c.lineWidth = 3 * fade;
      c.beginPath();
      c.ellipse(0, 35, r, 0.29 * r, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }
  for (const e of g.effects)
    if (e.kind === 0) {
      c.save();
      c.translate(e.u, contact(e.v, 43) - 36 - 40 * (1 - e.life / e.time));
      c.font = "bold " + (e.crit ? 25 : 18) + "px monospace";
      c.textAlign = "center";
      c.strokeStyle = ink;
      c.lineWidth = 4;
      c.fillStyle = e.crit ? gold : "#fff";
      c.globalAlpha = Math.min(1, e.life / 5);
      const msg = (e.crit ? "✦" : "") + e.damage;
      c.strokeText(msg, 0, 0);
      c.fillText(msg, 0, 0);
      c.restore();
    }
  if ((g.banner && !g.epic) || g.lantern) {
    c.font = "bold 36px Galmuri11,sans-serif";
    c.textAlign = "center";
    c.strokeStyle = ink;
    c.lineWidth = 7;
    const title = g.lantern
      ? "칠성등 · 소생"
      : g.caster === 6
        ? "도원결의"
        : styles[g.casterId].name;
    c.strokeText(title, 480, 134);
    c.fillStyle = g.lantern
      ? "#ffdc85"
      : g.caster === 6
        ? tints[6]
        : styles[g.casterId].color;
    c.fillText(title, 480, 134);
  }
  c.restore();
}

export function previewMove(
  c: C,
  u: Unit,
  t: number,
  low: boolean,
  rank = 0,
  costume = 0,
) {
  const img = actors(u.id);
  if (!ready(img)) return false;
  summonReady(u.id);
  const phase = low ? 12 : t % 36;
  c.clearRect(0, 0, 360, 180);
  u.skill = phase < 21 ? 21 - phase : 0;
  const pose = poseFor(u, t),
    m = motion(u.id, Math.min(phase, 21));
  c.save();
  c.translate(59, 153);
  disc(c, "#08041088", 0, 1, 44, 6);
  c.scale(0.88, 0.88);
  c.translate(m.x * 0.72, -m.y * 0.67 - 52);
  c.rotate(m.angle);
  c.translate(0, 52);
  if (costume === 1)
    c.filter = "saturate(.45) brightness(1.3) hue-rotate(165deg)";
  if (costume === 2) c.filter = "sepia(.55) saturate(1.8)";
  mantle(c, u.id, t, rank, low);
  actor(c, u.id, pose, 0.9 + rank * 0.035);
  c.restore();
  if (phase < 22) {
    c.save();
    const zoom =
      (u.id === 43 || u.id === 3 || u.id === 27 || u.id === 38 ? 0.346 : 0.39) /
      (1 + rank * 0.032);
    c.translate(239, 115);
    c.scale(zoom, zoom);
    summon(c, u.id, rank, phase, low, { x: -350, y: -8 }, { x: 0, y: 0 }, []);
    c.restore();
  }
  return true;
}
