import { artImage, assetDraw, compact } from "./mobileArt";
import { scores } from "./choreography";
import { ground, contact } from "./ground";
import { styles } from "./moves";
import type { Match } from "./march";
type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
// Each key is [forward, elevation, lean in degrees]. Plant, apex, strike, follow-through.
type Keys = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];
const tracks: Keys[] = [
  [-13, -7, -14, -8, 22, -27, 19, 3, 16, 10, -4, 9],
  [-8, 2, -6, 4, 9, 3, -11, 4, -8, 6, 2, 5],
  [-9, -9, -9, 3, 31, -18, 12, -10, 15, -6, -3, -4],
  [-16, -6, -16, -9, 13, -23, 23, 33, 16, 12, 22, 9],
  [-14, -10, 9, -17, 1, 13, 24, -6, 19, 9, -4, 10],
  [-3, 9, -6, -10, 38, -11, 3, 27, 6, -6, 16, -4],
  [-11, 1, -12, 9, 26, 14, 25, -5, 21, -7, 6, -11],
  [0, -4, 4, -7, 16, -7, 7, 12, 3, 1, 5, -5],
  [-7, -5, -19, 13, 18, 13, 24, 9, 20, 5, 22, -15],
  [-9, 4, -12, 2, 42, 4, 12, 26, 16, -5, 19, -3],
  [-11, -9, -4, -5, 41, -24, 17, -10, 21, 17, -6, 8],
  [-5, 4, -3, -13, 30, -15, 8, 17, 14, 6, 8, 1],
  [-7, -4, -14, -11, 35, -23, 20, -9, 23, 14, -6, 13],
  [-17, -5, 11, 0, -2, 13, 28, 7, 22, 16, 0, 9],
  [-8, -3, -15, -3, 18, -9, 9, -8, 17, 5, 0, 6],
  [-5, -6, 8, -12, 1, -6, 5, 3, 7, -6, -6, 4],
  [-9, -2, -11, -18, 27, -14, 1, 18, 5, -10, 11, -8],
  [-15, -7, 9, 5, 21, -5, 26, 1, 20, 3, 14, -10],
  [-8, -10, 2, 0, 51, -23, 13, -9, 18, 7, -6, 11],
  [-11, -4, 8, -7, -6, 1, 16, 6, 13, -2, -5, 8],
  [-5, 6, 11, 8, 35, 19, 14, 19, -12, -11, 10, -6],
  [-14, 1, -14, -10, 29, -21, 25, 2, 25, 13, -6, 6],
  [-4, -5, -13, -9, 38, -18, 1, 34, -2, -5, 16, 5],
  [-20, -4, 6, -12, 10, 14, 28, 5, 19, 14, 1, 8],
  [-9, -1, 11, 3, 26, -13, 21, 11, 13, 1, 17, -6],
  [-14, -8, 9, 11, 46, 16, 27, 6, 22, -5, 16, -12],
  [-8, 2, -16, 7, 29, 8, 18, 11, 22, -4, 22, -14],
  [-4, 1, 1, -5, 37, -7, 1, 42, 7, 0, 23, 0],
  [-12, -7, 5, 4, 19, -16, 26, 2, 17, 9, 2, 8],
  [-9, -8, -7, -6, 43, -20, 17, -11, 19, 11, -4, 4],
  [-13, 2, -17, -7, 27, -25, 22, 4, 22, 6, -5, 17],
  [-8, -9, 4, -13, -5, 10, 11, -8, 15, 3, -5, 3],
  [-14, -1, -7, -4, 39, -19, 14, -9, 16, 1, 4, -6],
  [-5, -4, 2, -10, 17, -9, 7, 11, 8, -8, 8, -7],
  [-6, -6, 16, 15, 24, 21, 23, 1, -13, -11, 13, 15],
  [-7, -2, -8, -4, 16, -3, 12, 8, 13, -13, 4, -7],
  [-6, 8, -9, -13, 28, -15, 6, 33, 10, 10, 17, 4],
  [-13, -2, -9, -17, 17, -20, 1, 12, 1, -6, 3, -8],
  [-7, 5, -3, -8, 41, -9, 3, 35, 9, -3, 22, -5],
  [1, -4, -4, 0, 21, -8, 14, 0, 12, 8, -2, 5],
  [-6, 2, 4, -12, 23, -12, 12, 19, 13, 3, 12, -4],
  [-15, -6, 5, 2, 28, -18, 19, -10, 21, -3, -5, -8],
  [-9, 3, 13, 14, 44, 20, 0, 32, -17, -12, 18, -4],
  [-17, -11, -12, -3, 55, -26, 25, -11, 26, 12, -8, 15],
  [-10, -7, 13, 7, 13, 17, 17, 2, 9, -8, 10, -13],
  [-13, -9, 14, -15, 16, -11, 22, 9, 14, 17, 4, -9],
  [-11, 0, -7, -18, 9, -11, 9, 3, 7, -11, 2, -6],
  [-12, -2, -17, 12, 28, 18, 12, 7, -15, -7, 14, 16],
  [-10, -7, -14, -4, 34, -19, 20, -7, 18, 11, 3, 8],
  [-3, 0, 7, -7, 18, -16, 15, 12, 16, 10, 4, 4],
  [-9, 6, -13, 12, 35, 17, 5, 23, -16, -9, 12, 6],
  [-6, 3, -11, -8, 29, -21, 9, 26, 7, 2, 14, 4],
  [-4, 11, 7, 4, 46, -5, -5, 33, -9, 0, 17, 3],
  [-9, -5, 9, 4, 23, -19, 19, -8, 16, -4, 8, -13],
  [-3, 0, -3, -8, 19, 4, 7, 25, 7, 0, 14, -4],
  [-16, -9, 9, 8, 32, 17, 26, -5, 23, 14, 2, 13],
  [-7, -2, 1, -6, 21, -10, 8, 8, 9, 0, 1, 3],
  [-17, -5, 12, 5, 42, -13, 27, 4, 19, 19, -3, 14],
  [-7, -6, 5, -11, 26, -9, 4, 15, 8, -9, 6, -7],
  [-10, -4, -5, -4, 46, -14, 13, 26, 16, 9, 11, 3],
  [-14, 2, -14, 23, 43, -9, 41, 4, 23, 12, 3, 8],
  [-8, 3, -7, -16, 31, -17, 10, 18, 10, 5, 1, 4],
  [-4, 7, 5, -7, 23, -16, 14, 9, 17, 0, 4, -6],
  [-17, 1, -21, -5, 35, -30, 28, 1, 34, 7, 2, 12],
  [-9, 3, 4, -22, 23, -25, 29, 17, 22, 9, 0, -5],
  [-4, 1, 6, 5, 24, 2, 8, 4, 14, 6, 1, 2],
  [-7, 1, -6, -5, 5, -13, 18, 1, 9, 1, 0, 4],
  [-11, 2, 9, 9, 25, -24, 33, 7, 31, 8, 3, 6],
  [-14, 3, -12, 22, 36, -16, 38, 4, 28, 8, 0, 2],
  [-6, 1, -9, 16, 6, -14, 34, 10, 24, 9, 2, 14],
];
export function motion(id: number, phase: number) {
  const v = [0, 0, 0, ...tracks[id], 0, 0, 0],
    beats = [0, 3, 7, 10, 14, 21];
  const i = Math.min(4, beats.filter((b) => b <= phase).length - 1);
  const t = (phase - beats[i]) / (beats[i + 1] - beats[i]),
    ease = i === 2 ? t * t : t * t * (3 - 2 * t);
  const at = (n: number) =>
    v[3 * i + n] + (v[3 * i + n + 3] - v[3 * i + n]) * ease;
  return { x: at(0), y: at(1), angle: (at(2) * Math.PI) / 180 };
}
// Sheet 0 contains two six-frame sequences. 1–5 follow immutable hero IDs.
// Sheet 6 supplies secondary emitters. All are premultiplied by Canvas at draw time.
const sheets = new Map<number, HTMLImageElement>();
function sheet(index: number) {
  let image = sheets.get(index);
  if (!image) {
    image = artImage("/omen" + index + ".webp");
    sheets.set(index, image);
  }
  return image;
}
export const emblemPage = (id: number) =>
  id >= 60 ? 7 : 1 + Math.floor(id / 12);
export function summonReady(id: number) {
  const group = [sheet(emblemPage(id)), sheet(6)];
  if ([3, 10, 12, 14, 18, 29, 41, 43, 53].includes(id)) group.push(sheet(0));
  return group.every((s) => s.complete && s.naturalWidth > 0);
}
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
type Point = { x: number; y: number };
type Source = (n: number) => CanvasImageSource;
const slash = 0,
  blast = 1,
  chips = 2,
  surf = 3,
  thunder = 4,
  petals = 5,
  arrow = 6,
  rock = 7,
  dust = 8,
  fire = 9,
  ice = 10,
  spark = 11;

export function summon(
  c: Pen,
  id: number,
  rank: number,
  frame: number,
  low: boolean,
  from: Point,
  to: Point,
  targets: Point[],
  source: Source = sheet,
) {
  const time = low ? (frame < 10 ? 6 : 11) : frame;
  const hit = time >= 10,
    charge = clamp(time / 10),
    tail = clamp((time - 10) / 12);
  const age = clamp((time - 3) / 7),
    swell = Math.sin(Math.PI * age);
  const fade = low ? 1 : clamp((22 - time) / 4) * clamp((time + 1) / 4);
  const scale = 1 + rank * 0.072;
  const dir = to.x < from.x ? -1 : 1,
    dx = Math.abs(to.x - from.x);
  const sx = -Math.max(dx, 145),
    sy = from.y - to.y;
  const lift = 1 - age;
  const u = lerp(sx, 0, age),
    v = sy * lift;
  const color = styles[id].color;
  c.save();
  c.translate(to.x, to.y);
  c.scale(dir, 1);
  c.globalAlpha *= fade;
  c.imageSmoothingEnabled = true;
  function draw(
    page: number,
    key: number,
    x: number,
    y: number,
    width: number,
    angle = 0,
    opacity = 1,
    ratio = 0.5,
  ) {
    if (opacity <= 0 || width <= 1) return;
    const img = source(page);
    if ("complete" in img && (!img.complete || !img.naturalWidth)) return;
    c.save();
    c.globalAlpha *= clamp(opacity);
    c.translate(x, y);
    c.rotate(angle);
    assetDraw(
      c,
      img,
      (key % 3) * 512,
      Math.floor(key / 3) * 256,
      512,
      256,
      -width / 2,
      (-width * ratio) / 2,
      width,
      width * ratio,
    );
    c.restore();
  }
  function fx(
    key: number,
    x: number,
    y: number,
    w: number,
    angle = 0,
    alpha = 1,
    ratio = 0.5,
  ) {
    draw(6, key, x, y, w, angle, alpha, ratio);
  }
  function main(
    x: number,
    y: number,
    w: number,
    angle = 0,
    alpha = 1,
    ratio = 0.5,
  ) {
    draw(emblemPage(id), id % 12, x, y, w * scale, angle, alpha, ratio);
  }
  function batch(n: number, fn: (i: number) => void) {
    for (let j = 0; j < n; j++) fn(j);
  }
  // Lateral rush, following the selected enemy rather than fixed world coordinates.
  function rush(w: number, h: number, angle = 0) {
    const left = u - w * 0.19 + tail * 260,
      top = v - h * swell - 29 - tail * 23;
    if (!low && rank >= 2) main(left - 81, top + 14, w * 0.94, angle, 0.26);
    main(left, top, w, angle + 0.17 * Math.sin(age * 5) * lift);
  }
  function descend(w: number, angle = 0, offset = 0) {
    const y = offset - 310 * (1 - age * age) + Math.sin(tail * 4) * 14;
    main(-lift * 64, y, w, angle * lift, clamp(age * 3));
  }
  function rise(w: number, h = 0) {
    const up = clamp((time - 4) / 6);
    main(0, h + 100 * (1 - up) - tail * 45, w * (0.5 + 0.5 * up), 0, up);
  }
  function quake(w: number) {
    if (time < 8) return;
    const key =
      time < 10
        ? 6
        : time < 11
          ? 7
          : time < 13
            ? 8
            : time < 15
              ? 9
              : time < 18
                ? 10
                : 11;
    draw(
      0,
      key,
      0,
      42,
      w * scale * (0.62 + 0.38 * clamp((time - 8) / 4)),
      0,
      1,
      0.38,
    );
    if (!hit || low) return;
    batch(8 + rank * 3, (i) => {
      const x =
        (i % 2 ? -1 : 1) * (12 + ((i * 43) % 142) + tail * (58 + i * 6));
      const t = tail + 0.08;
      const y = 45 - t * (420 + ((i * 157) % 455)) + 720 * t * t;
      if (y < 60) fx(rock, x, y, 22 + ((i * 29) % 57), t * 9 + i, 0.97, 0.9);
    });
  }
  function salvo(n: number, steep: number, kind = arrow) {
    if (low) return;
    batch(n + rank * 2, (i) => {
      const p = (time - 3 - (i % 5) * 0.51) / 7;
      if (p < 0 || p > 1.18) return;
      const x = ((i * 71) % 281) - 140 + (p - 1) * Math.cos(steep) * 493;
      const y =
        ((i * 47) % 94) -
        42 +
        (p - 1) * Math.sin(steep) * 473 -
        80 * Math.sin(Math.PI * p);
      fx(
        kind,
        x,
        y,
        kind === arrow ? 126 : 172,
        steep - 0.32 * Math.cos(Math.PI * p),
        clamp((1.18 - p) * 6),
      );
    });
  }
  function orbit(kind: number, n: number, r: number, rot = 0) {
    if (low) return;
    batch(n, (i) => {
      const a = (tau * i) / n + time * 0.31 + rot;
      fx(
        kind,
        u + Math.cos(a) * r,
        v - 24 + Math.sin(a) * r * 0.63,
        121 + rank * 11,
        a + 1.57,
        charge,
      );
    });
  }
  function storm(n: number) {
    if (time < 8) return;
    batch(n, (i) => {
      const h = clamp((time - 8 - i * 0.47) / 2);
      const x = (i - (n - 1) / 2) * 94;
      fx(
        thunder,
        x,
        -174 + (1 - h) * -174,
        210 + rank * 21,
        0.18 * Math.sin(time + i),
        h * (0.7 + 0.3 * Math.sin(time * 3 + i)),
        1.78,
      );
    });
  }
  function bloom(kind: number, n: number) {
    if (low) return;
    batch(n + rank, (i) => {
      const a = i * 2.4 + time * 0.13;
      const r = 60 + (i % 4) * 33 + tail * 120;
      fx(
        kind,
        u + Math.cos(a) * r,
        v - 27 + Math.sin(a) * r * 0.67,
        113 + rank * 12,
        a + 0.85,
        0.75 * age,
      );
    });
  }
  function cleave(a: number, w = 332) {
    if (time >= 8)
      fx(
        slash,
        0,
        0,
        w * scale,
        a + tail * 1.4,
        clamp((time - 8) / 2) * (1 - tail),
      );
  }
  // Keep the secondary manifestation on the same contact clock as the weapon.
  if (!low && time > 1 && time < 20) {
    const [, , , , , motif, route, count, range] = scores[id];
    const n = count + (rank >= 4 ? 2 : rank >= 2 ? 1 : 0);
    const rangePx = range * (1 + rank * 0.034);
    c.save();
    c.globalCompositeOperation = "lighter";
    batch(n, (j) => {
      const side = j % 2 ? -1 : 1,
        fraction = j / Math.max(1, n - 1),
        offset = 2 * fraction - 1;
      const sweep = clamp((time - 1 - fraction * 3) / (9 - fraction * 3));
      const travel = 1 - sweep,
        drift = tail * tail;
      const theta = (tau * j) / n + time * 0.17;
      let x = 0,
        y = 0,
        rotation = 0;
      switch (route) {
        case "wheel":
          x = Math.cos(theta) * rangePx * (0.42 + travel + tail);
          y = Math.sin(theta) * rangePx * 0.55 - 25;
          rotation = theta + 1.57;
          break;
        case "fall":
          x = offset * rangePx;
          y = -270 * (1 - sweep * sweep) + tail * 34;
          rotation = 1.57 + 0.23 * offset;
          break;
        case "flank":
          x = side * rangePx * 1.65 * (travel - drift);
          y = offset * 59 - 56 * Math.sin(sweep * Math.PI);
          rotation = side > 0 ? Math.PI : 0;
          break;
        case "spring":
          x = offset * rangePx * (0.6 + tail);
          y = 38 - 120 * tail * (1 + fraction) - 12 * sweep;
          rotation = -1.57 + offset * 0.58;
          break;
        case "lance":
          x = sx * travel + tail * 230;
          y = sy * travel + offset * rangePx * (travel + 0.2 + tail);
          rotation = Math.atan2(-sy - offset * rangePx, -sx);
          break;
        case "cross":
          x = -rangePx * (travel - tail) * 1.55;
          y = side * x * 0.7 + offset * 35;
          rotation = side * 0.63;
          break;
        case "tide":
          x = -rangePx * travel + offset * rangePx * (tail + 0.26);
          y = 26 - 85 * tail * Math.sin(fraction * Math.PI);
          rotation = offset * 0.6;
          break;
        case "vault":
          x = sx * travel + offset * rangePx * sweep;
          y = sy * travel - 185 * Math.sin(Math.PI * sweep);
          rotation = 1.25 * (2 * sweep - 1);
          break;
        case "spiral":
          x = Math.cos(theta) * rangePx * (travel + tail + 0.22);
          y = Math.sin(theta) * rangePx * (travel + tail + 0.22) - tail * 90;
          rotation = theta;
          break;
        case "wall":
          x = offset * rangePx;
          y = 35 - 95 * sweep + 36 * offset * offset - 30 * tail;
          rotation = offset * 0.36;
          break;
      }
      fx(
        motif,
        x,
        y,
        (74 + rank * 7 + 26 * sweep) * (0.94 + 0.13 * Math.cos(theta)),
        rotation,
        0.5 * clamp(sweep * 4) * (1 - tail),
      );
    });
    c.restore();
  }
  // Every hero has a different manifestation and timing score.
  switch (id) {
    case 0:
      rise(366);
      cleave(-0.95);
      break;
    case 1:
      main(sx * 0.65, sy * 0.62 - 10, 308, 0, charge);
      salvo(9, 0.11);
      break;
    case 2:
      rush(409, 31);
      if (hit) fx(dust, tail * 200, 34, 268 + tail * 318);
      break;
    case 3: {
      const index =
        time < 4
          ? 0
          : time < 7
            ? 1
            : time < 9
              ? 2
              : time < 12
                ? 3
                : time < 15
                  ? 4
                  : 5;
      const w = (310 + 171 * age) * scale;
      const x = lerp(sx - 31, -w * 0.25, age) + tail * 339;
      const y = v - 47 - 55 * swell + Math.sin(tail * 5) * 45 - tail * 107;
      if (!low) fx(surf, x - 103, y + 76, w * 0.85, -0.14, 0.83);
      if (rank >= 4 && !low)
        draw(0, Math.max(0, index - 1), x - 86, y - 62, w * 0.74, -0.15, 0.6);
      draw(0, index, x, y, w, -0.12 * swell, 1);
      if (hit) {
        fx(surf, 58, 75, 352 + tail * 156, -0.12, 0.66);
        if (tail > 0.28) cleave(-0.89, 370);
      }
      break;
    }
    case 4:
      rush(400, 4);
      if (hit) fx(chips, 45, 24, 328, -0.24);
      break;
    case 5:
      rise(365, -70);
      if (hit) fx(surf, 0, 42, 505, 0, 0.94);
      break;
    case 6:
      main(u, v, 337, lift * 2.7);
      cleave(-0.88);
      cleave(0.88);
      break;
    case 7:
      rise(375, -60);
      bloom(spark, 4);
      break;
    case 8:
      main(u, v - 37, 351, Math.sin(time * 0.42) * 0.38);
      orbit(slash, 3, 118);
      break;
    case 9:
      main(u, v - 41 - 56 * swell, 348, time * 0.16);
      bloom(petals, 6);
      break;
    case 10:
      quake(348);
      descend(340, -1.25);
      break;
    case 11:
      rush(390, 21);
      if (hit)
        batch(4, (i) =>
          fx(
            blast,
            -180 + i * 112,
            10 - tail * 94,
            182 + 52 * Math.sin(i + time),
            0,
            0.79,
          ),
        );
      break;
    case 12:
      quake(364);
      descend(309, -0.77, -40);
      cleave(1.31);
      break;
    case 13:
      rush(343, 77, -0.2);
      cleave(-0.15, 483);
      break;
    case 14:
      quake(432);
      main(-59, -30, 308 + 54 * tail, 0.08, charge);
      if (hit) fx(dust, 52, 34, 482);
      break;
    case 15:
      rise(423);
      if (hit) batch(3, (i) => fx(dust, -111 + 119 * i, 46, 191, 0, 0.65));
      break;
    case 16:
      rush(378, 165, 0.2);
      salvo(6, 0.69);
      break;
    case 17:
      rush(366, 103);
      storm(2);
      break;
    case 18:
      quake(381);
      descend(358, 0.18);
      if (hit) fx(blast, 38, 32, 276, 0, 0.68);
      break;
    case 19:
      main(u - 54, v, 390, 0.07 * swell);
      salvo(3, -0.05);
      break;
    case 20:
      rush(381, 115);
      orbit(petals, 6, 118);
      break;
    case 21:
      rise(346, -48);
      if (hit) fx(fire, 127, 4, 290, 0.15);
      cleave(0.48);
      break;
    case 22:
      descend(386, -0.13);
      salvo(21, 1.08);
      break;
    case 23:
      rush(384, 82, -0.07);
      if (hit) fx(ice, 58, 0, 350, -0.14);
      break;
    case 24:
      main(u, v - 43, 395, -0.63 * lift);
      cleave(0.6, 363);
      cleave(-0.6, 363);
      break;
    case 25:
      rush(438, 151, -0.18);
      orbit(ice, 3, 126);
      if (hit) fx(surf, 0, 45, 411);
      break;
    case 26:
      main(u, v, 321, -2.3 * lift);
      orbit(fire, 5, 93);
      break;
    case 27:
      rise(425, -53);
      storm(3 + Math.floor(rank / 2));
      break;
    case 28:
      rush(362, 55);
      if (hit) fx(dust, -55, 36, 455);
      cleave(-0.31);
      break;
    case 29:
      quake(476);
      descend(346, -0.93, -28);
      break;
    case 30:
      rise(399, -34);
      cleave(-0.86, 452);
      break;
    case 31:
      rise(392);
      if (hit) fx(spark, 21, 16, 415, 0, 0.69);
      break;
    case 32:
      descend(365, -1.2);
      storm(1);
      if (hit) fx(surf, 18, 37, 418);
      break;
    case 33:
      rush(373, 175, 0.09);
      salvo(3, 0.82);
      break;
    case 34:
      rush(413, 35);
      if (hit) fx(ice, 54, -5, 338, 0.31);
      break;
    case 35:
      rise(347);
      salvo(4, 0.92, ice);
      break;
    case 36:
      main(u, v - 52, 418, Math.sin(time * 0.42) * 0.24);
      bloom(petals, 3);
      break;
    case 37:
      rise(364, -40);
      salvo(16, 1.36);
      break;
    case 38:
      main(0, -106, 454, 0, charge);
      storm(7);
      break;
    case 39:
      descend(311, -0.35, -31);
      if (hit) fx(chips, 0, 34, 469);
      break;
    case 40:
      rise(398, -50);
      salvo(8, 0.61);
      break;
    case 41:
      quake(395);
      descend(373, -0.28, -60);
      break;
    case 42:
      rise(374, -47);
      bloom(petals, 8);
      break;
    case 43: {
      quake(547);
      const fall = clamp((time - 6) / 4);
      if (time <= 14)
        main(
          0,
          -123 - 340 * (1 - fall * fall),
          338 + rank * 18,
          0.42 * (1 - fall),
          clamp((15 - time) / 5),
          0.84,
        );
      if (hit) {
        fx(chips, 4, -12, 387 * scale, 0, 0.75 * (1 - tail));
        if (rank >= 3) fx(blast, 0, -45, 369, 0, 0.58 * (1 - tail));
      }
      break;
    }
    case 44:
      main(u, v - 39, 354, 2.8 * lift);
      salvo(5, 0.46, ice);
      break;
    case 45:
      main(u, v, 382, -1.81 * lift);
      cleave(0.24);
      if (hit) fx(fire, 46, 20, 355);
      break;
    case 46:
      rush(443, 15);
      salvo(4, 0.03);
      break;
    case 47:
      main(u, v - 54, 328 + 37 * tail, 0.13 * Math.sin(time), 1, 0.79);
      orbit(rock, 8, 136);
      break;
    case 48:
      rush(471, 26);
      if (hit) fx(surf, 23, 40, 544, -0.17);
      break;
    case 49:
      rise(442);
      if (hit)
        batch(5, (i) =>
          fx(
            fire,
            -193 + i * 94,
            -19 - tail * 78,
            194 + 38 * Math.sin(i + time),
            -1.54,
            0.79,
          ),
        );
      break;
    case 50:
      main(u, v - 35, 356, time * 0.13);
      orbit(petals, 4, 144);
      break;
    case 51:
      rush(410, 170, 0.14);
      salvo(5, 0.67);
      if (hit) fx(blast, 35, 12, 259);
      break;
    case 52:
      main(0, -103 - 66 * lift, 364, 0.18 * Math.sin(time * 0.42), charge);
      bloom(petals, 5);
      if (hit) fx(surf, 7, 44, 374, 0, 0.7);
      break;
    case 53:
      quake(381);
      main(u, v - 35, 339, 0.78 * lift);
      cleave(-0.51);
      break;
    case 54:
      rise(399, -35);
      orbit(spark, 4, 154);
      break;
    case 55:
      rush(417, 102, -0.06);
      if (hit) batch(3, (i) => fx(slash, -61 + i * 67, -14, 213, -0.88, 0.85));
      break;
    case 56:
      rise(418, -62);
      if (hit) fx(dust, 0, 45, 488, 0, 0.71);
      break;
    case 57:
      rush(408, 68, -0.19);
      if (hit) fx(fire, 79, 3, 279, -0.15);
      break;
    case 58:
      main(sx * 0.64, sy * 0.6 - 43, 354, 0, charge);
      salvo(14, 0.31);
      break;
    case 59:
      rush(456, 138, -0.15);
      if (hit) fx(spark, 66, 10, 404);
      break;
    case 60:
      rush(485, 52, -0.08);
      if (hit) {
        fx(dust, -56, 12, 350);
        fx(slash, 44, -22, 310, -0.23);
      }
      break;
    case 61:
      rise(402, -48);
      if (hit) batch(5, (j) => fx(fire, (j - 2) * 62, -12, 180 + j * 15));
      break;
    case 62:
      descend(331, -0.21);
      if (hit) fx(thunder, 0, -89, 391, 0.13);
      break;
    case 63:
      descend(399, 0.42);
      if (hit) {
        fx(rock, 24, 0, 321);
        fx(blast, 0, 9, 382);
      }
      break;
    case 64:
      rush(382, 114, 0.13);
      if (hit) salvo(7, -0.12);
      break;
    case 65:
      rise(411, -16);
      if (hit) fx(petals, 0, -51, 394);
      break;
    case 66:
      rise(362, 8);
      if (hit) fx(ice, 0, -36, 360);
      break;
    case 67:
      rush(357, 66, -0.23);
      if (hit) batch(3, (j) => fx(slash, 20, -26, 321, j * 1.05));
      break;
    case 68:
      rush(418, 85, -0.12);
      if (hit) fx(spark, 32, -7, 344);
      break;
    case 69:
      rush(451, 34, 0.08);
      if (hit) {
        fx(surf, 6, 5, 414);
        fx(fire, -38, -23, 231);
      }
      break;
  }
  if (hit) {
    // Resolve each additional contact at the original damage position. No living
    // enemy is selected here after the fact (a unit may already have died).
    const key = [3, 5, 11, 16, 25, 32, 48, 52].includes(id)
      ? surf
      : [10, 12, 14, 18, 29, 41, 43, 53].includes(id)
        ? chips
        : [20, 36, 42, 50].includes(id)
          ? petals
          : [26, 45, 49, 51, 55].includes(id)
            ? blast
            : [34, 35, 44].includes(id)
              ? ice
              : spark;
    for (const enemy of targets) {
      const x = (enemy.x - to.x) * dir,
        y = enemy.y - to.y;
      const near = Math.abs(x) < 22 && Math.abs(y) < 18;
      if (near || tail > 0.91) continue;
      fx(key, x, y, scale * (95 + tail * 80), 0, 0.67 * (1 - tail));
    }
    if (!low) {
      c.globalCompositeOperation = "lighter";
      if (rank >= 1) fx(spark, 0, 22, 260 + tail * 230, 0.2, 0.38 * (1 - tail));
      batch(compact ? 6 + rank * 3 : 13 + rank * 7, (i) => {
        const theta = i * 2.399 + id * 0.4,
          radius = 42 + (i % 5) * 14 + tail * (88 + ((i * 13) % 158));
        const x = radius * Math.cos(theta),
          y = radius * Math.sin(theta) * 0.79 + tail * tail * 78;
        c.fillStyle = i % 3 ? color : "#ffdf9d";
        c.beginPath();
        c.ellipse(x, y, 3 + (i % 6), 1 + (i % 2), theta, 0, tau);
        c.fill();
      });
    }
  }
  c.restore();
}

import { oaths } from "./oath";
export function finisher(c: Pen, g: Match, low: boolean, sub = 0) {
  if (!g.epic || !g.banner) return;
  const actor = g.heroes[g.origin],
    id = actor.id,
    rank = g.attrs[g.origin].asc;
  const phase = 22 - g.banner;
  if (phase < 10 && !actor.hp) return;
  const target =
    phase < 10
      ? g.foes
          .filter((e) => e.hp > 0 && e.delay <= 0)
          .sort(
            (b, d) =>
              Number(d.i === g.aimId) - Number(b.i === g.aimId) ||
              Number(d.i === g.focus || (d.k === 5 && d.wind > 0)) -
                Number(b.i === g.focus || (b.k === 5 && b.wind > 0)) ||
              Math.hypot(b.x - actor.x, (b.y - actor.y) * 1.35) -
                Math.hypot(d.x - actor.x, (d.y - actor.y) * 1.35),
          )[0]
      : null;
  if (!target && !g.impactCount) return;
  const to = target
    ? { x: target.x, y: ground(target.y) - 48 }
    : { x: g.impactX, y: contact(g.impactY, 48) };
  if (g.oath >= 0 && !low) {
    const partner = g.heroes.filter(
      (h) => h.id !== id && oaths[g.oath].ids.includes(h.id) && h.hp > 0,
    );
    for (const [i, ally] of partner.entries()) {
      c.save();
      c.globalAlpha = 0.55 / Math.sqrt(partner.length);
      c.translate(to.x, to.y);
      c.rotate((i % 2 ? 1 : -1) * (0.16 + Math.floor(i / 2) * 0.16));
      c.scale(0.77, 0.77);
      c.translate(-to.x, -to.y);
      summon(
        c,
        ally.id,
        g.attrs[ally.i].asc,
        Math.max(0, phase + (g.freeze ? 0 : sub)),
        false,
        { x: ally.x, y: ground(ally.y) - 50 },
        to,
        [],
      );
      c.restore();
    }
  }
  const victims = g.contacts.map((v) => ({ ...v, y: contact(v.y, 48) }));
  summon(
    c,
    id,
    rank,
    phase + (g.freeze ? 0 : sub),
    low,
    { x: actor.x, y: ground(actor.y) - 50 },
    to,
    victims,
  );
}
