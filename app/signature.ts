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
const paths = new Map<string, Path2D>();
function shape(s: string) {
  if (!paths.has(s)) paths.set(s, new Path2D(s));
  return paths.get(s)!;
}
export function crest(
  c: Pen,
  id: number,
  rank: number,
  phase: number,
  low: boolean,
) {
  const color = styles[id].color,
    gold = "#ffdc87",
    white = "#fffcec";
  const wind = phase < 10,
    p = low ? 0.32 : wind ? phase / 10 : (phase - 10) / 12;
  const r = wind ? 0.24 + p * 0.37 : 0.82 + Math.sqrt(p) * 0.47;
  c.save();
  c.globalAlpha *= wind ? 0.2 + 0.58 * p : Math.min(1, (1 - p) * 2);
  c.globalCompositeOperation = "source-over";
  const size = r * (1 + 0.115 * rank);
  c.scale(size, size);
  if (!low && !wind) {
    const halo = c.createRadialGradient(0, 0, 3, 0, 0, 167);
    halo.addColorStop(0, color + "bb");
    halo.addColorStop(0.44, color + "48");
    halo.addColorStop(1, color + "00");
    c.fillStyle = halo;
    c.fillRect(-167, -167, 334, 334);
    c.fillStyle = color;
    for (let i = 0; i < 14 + rank * 5; i++) {
      const angle = i * 2.399 + id * 0.3;
      const reach = (i % 5) * 25 + 50 + p * 91;
      c.save();
      c.rotate(angle);
      c.translate(reach, 0);
      c.beginPath();
      c.moveTo(-9, 0);
      c.lineTo(3, 2);
      c.lineTo(23, 0);
      c.lineTo(0, -2);
      c.fill();
      c.restore();
    }
  }
  const spin = wind ? p - 1 : p;
  function at(x: number, y: number, a: number, fn: () => void) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    fn();
    c.restore();
  }
  function repeat(n: number, fn: (i: number) => void) {
    for (let i = 0; i < n; i++) fn(i);
  }
  function trace(path: Path2D, w: number, tint = color) {
    c.lineCap = "round";
    c.lineJoin = "round";
    for (const [v, k] of [
      [w * 3, tint + "49"],
      [w, tint],
      [w * 0.35, white],
    ] as const) {
      c.strokeStyle = k;
      c.lineWidth = v;
      c.stroke(path);
    }
  }
  function ink(s: string, w = 5, tint = color) {
    const outline = shape(s);
    if (s.endsWith("Z")) {
      c.fillStyle = tint + (wind ? "28" : "66");
      c.fill(outline);
    }
    trace(outline, w, tint);
  }
  function ring(rx: number, ry = rx, angle = 0, arc = tau, w = 3) {
    const h = new Path2D();
    h.ellipse(0, 0, rx, ry, angle, angle === 0 ? 0 : -0.4, arc);
    trace(h, w);
  }
  function blade(angle: number, l = 140, b = 0, w = 8) {
    at(0, 0, angle, () => {
      const h = new Path2D();
      h.moveTo(-l, b);
      h.quadraticCurveTo(0, -b, l, b);
      h.quadraticCurveTo(-l * 0.19, -b + w * 2, -l, b);
      c.fillStyle = color;
      c.fill(h);
      trace(h, w * 0.25, white);
    });
  }
  function wheel(
    n: number,
    radius: number,
    angle: number,
    fn: (i: number) => void,
  ) {
    repeat(n, (i) =>
      at(0, 0, angle + (tau * i) / n, () => at(0, -radius, 0, () => fn(i))),
    );
  }
  function petals(n: number, radius: number, a: number) {
    wheel(n, radius, a, () => ink("M0 0 Q-32 -29 0 -72 Q32 -29 0 0Z", 4));
  }
  function bolt(x: number, y: number, tilt: number) {
    at(x, y, tilt, () =>
      ink("M-21 -190 L1 -115 L-20 -85 L12 -96 L-13 -43 L5 -50 L0 0", 8),
    );
  }
  function wave(n: number, a: number) {
    repeat(n, (i) =>
      at(0, (i - (n - 1) * 0.5) * 24, a, () =>
        ink("M-168 24 Q-88 -61 0 0 T168 -24", 6),
      ),
    );
  }
  function dragon(a: number, scale = 1) {
    at(0, 0, a, () => {
      c.scale(scale, scale);
      ink(
        "M-156 85 C-33 123 118 41 12 4 S-77 -73 24 -66 L9 -91 L53 -66 L98 -57 L72 -43 L44 -46 L67 -35",
        10,
      );
      ink(
        "M-100 95 Q50 76 1 20 C-93 -26 -73 -74 -13 -81 M26 -64 Q-20 -111 -57 -91 M56 -59 Q103 -33 127 -74",
        3,
        gold,
      );
      at(56, -56, -0.16, () => blade(0, 8, 1, 3));
    });
  }
  function rain(n: number, angle: number, step = 31) {
    repeat(n, (i) =>
      at(
        (i - (n - 1) / 2) * step,
        ((i * 47) % 71) - 31 + spin * 62,
        angle,
        () => ink("M0 -138V26 M-10 5L0 32L10 5", 4),
      ),
    );
  }
  function fort(n: number) {
    repeat(n, (i) =>
      at((i - (n - 1) / 2) * 50, -(i % 2) * 18, 0, () =>
        ink("M-22 -56L0 -70L22 -56V10L0 48L-22 10Z M0 -47V24", 4),
      ),
    );
  }
  function star(n: number, d: number, a = 0) {
    wheel(n, d, a, () => blade(Math.PI / 2, 27, 2, 6));
  }
  function wings(a: number) {
    at(0, 0, a, () => {
      for (const side of [-1, 1]) {
        c.scale(side, 1);
        repeat(5, (i) =>
          at(0, 0, -0.19 * i, () =>
            ink("M0 32 Q57 -18 151 -35 Q101 8 0 32", 4),
          ),
        );
      }
    });
  }
  function flame(n: number) {
    repeat(n, (i) =>
      at(
        (i - (n - 1) / 2) * 38,
        35 + (i % 2) * 23,
        0.14 * Math.sin(i + spin * 6),
        () => {
          c.scale(0.9, 0.82 + 0.19 * Math.cos(i * 5 + spin * 7));
          ink(
            "M0 0Q-51 -25 -12 -83L-9 -50Q25 -109 3 -141 Q49 -94 23 -43 L35 -58 Q43 -17 0 0Z",
            6,
          );
        },
      ),
    );
  }
  function seal(n: number, radius: number, a: number) {
    const h = new Path2D();
    repeat(n, (i) => {
      const t = (i * tau) / n + a;
      h.lineTo(Math.sin(t) * radius, -Math.cos(t) * radius);
    });
    h.closePath();
    trace(h, 4);
  }
  const a = spin * 1.7;
  if (!low) {
    c.save();
    c.globalAlpha *= wind ? 0.63 : 0.24;
    if (rank >= 1) star(8, 124 + spin * 36, a * 0.46);
    if (rank >= 2) {
      seal(8, 146, -a * 0.38);
      ring(151, 151, 0, 5.8);
    }
    if (rank >= 3) {
      wheel(6, 158, -a * 0.55, () => ink("M-7 0L0 -23L7 0L0 19Z", 4, gold));
    }
    if (rank >= 4) {
      at(0, -35, -0.12 + spin * 0.24, () => {
        c.scale(1.32, 0.95);
        wings(0);
      });
      wheel(12, 172, a * 0.23, () => blade(1.57, 44, 4, 5));
    }
    c.restore();
  }
  if (rank >= 3 && !wind) c.scale(1.13, 1.13);
  // One authored composition per immutable roster ID, in moves.ts order.
  switch (id) {
    case 0:
      blade(-0.53 + a * 0.22, 180, 63);
      ring(91, 72, -0.5, 4);
      break;
    case 1:
      rain(3, -1.23, 24);
      seal(6, 62, a);
      break;
    case 2:
      repeat(3, (i) => ring(58 + i * 40, 36 + i * 27, 0.1, 5.9, 7));
      star(12, 123, a * 0.25);
      break;
    case 3:
      dragon(0.32 - a * 0.4);
      if (rank === 4) dragon(Math.PI + 0.32 - a * 0.4, 0.85);
      blade(-0.84, 186, 79);
      break;
    case 4:
      fort(3);
      blade(0.14, 157, 34);
      break;
    case 5:
      ring(99, 99, a, 4.86, 11);
      wave(2, 0);
      petals(5, 11, a);
      break;
    case 6:
      blade(-0.75 + a * 0.25, 159, 52);
      blade(0.75 - a * 0.25, 159, -52);
      seal(4, 83, a);
      break;
    case 7:
      wings(a * 0.14);
      seal(6, 62, 0);
      star(6, 89, a);
      break;
    case 8:
      repeat(3, (i) =>
        at(-52 + i * 52, 0, 0.35 + a, () =>
          ink("M-40 -76Q97 -52 25 46Q-8 89 -27 31L-4 37", 7),
        ),
      );
      break;
    case 9:
      wheel(2, 59, a, () => {
        ring(56);
        petals(6, 2, -a);
      });
      break;
    case 10:
      flame(3);
      blade(1.2, 154, 9, 15);
      wave(1, 0.2);
      break;
    case 11:
      flame(6);
      wave(3, -0.47 + a * 0.2);
      break;
    case 12:
      ink("M-171 31L-99 -32L-63 -6L4 -93L98 4L139 -24L177 30", 7);
      blade(1.78, 168, -27, 16);
      break;
    case 13:
      blade(-0.19, 218, 0, 15);
      star(4, 68, 0.75 + a);
      break;
    case 14:
      ring(130, 42);
      ring(85, 26);
      repeat(4, (i) => bolt(-81 + i * 54, 14, (i - 2) * 0.5));
      break;
    case 15:
      fort(5);
      ring(155, 74, 0, 3.14);
      break;
    case 16:
      rain(4, -0.96);
      wave(2, -0.87);
      break;
    case 17:
      bolt(0, 19, 0.85);
      ink("M-138 67Q-120 -27 -33 0T100 -62L70 -68", 7);
      blade(-0.4, 176);
      break;
    case 18:
      wheel(2, 80, a, () => {
        seal(8, 34, 0);
        star(4, 51, 0.5);
      });
      blade(1.57 + a, 151);
      break;
    case 19:
      fort(2);
      star(8, 95, a * 0.4);
      blade(-0.33, 139, 0);
      break;
    case 20:
      wheel(3, 70, a, () => {
        petals(4, 0, 0.8);
        blade(1.57, 36);
      });
      break;
    case 21:
      ink(
        "M-110 -93L-52 -49L0 -68L52 -49L110 -93L74 28L0 92L-74 28Z M-72 -22L-18 2L-37 13Z M72 -22L18 2L37 13Z M-23 41L0 29L23 41",
        7,
      );
      blade(-0.39, 181, 57);
      break;
    case 22:
      rain(11, 0.26, 28);
      ring(144, 28);
      break;
    case 23:
      seal(3, 84, 1.57);
      blade(-0.07, 219, 0, 17);
      wave(1, -0.12);
      break;
    case 24:
      dragon(a, 0.73);
      dragon(a + Math.PI, 0.73);
      blade(-0.65, 146);
      blade(0.65, 146);
      break;
    case 25:
      dragon(-0.5 + a * 0.53, 0.95);
      repeat(4, (i) => blade(i * 0.38 - 1, 173, 21, 6));
      break;
    case 26:
      wheel(5, 74, a, () => {
        blade(0.38, 54, 12);
        at(24, 0, 1, () => flame(1));
      });
      break;
    case 27:
      seal(8, 118, a * 0.28);
      if (rank === 4) wheel(4, 30, a * 0.28, () => bolt(0, 0, 0));
      wheel(8, 93, a * 0.28, () => {
        ink("M-21 0H21 M-21 8H-4M4 8H21", 4, gold);
      });
      bolt(0, 29, -0.23);
      bolt(9, 17, 0.42);
      break;
    case 28:
      repeat(3, (i) => blade(-0.29 + i * 0.12, 187, 40 - i * 26));
      ring(93, 56, -0.21, 4.87);
      break;
    case 29:
      bolt(-35, 24, -0.77);
      bolt(35, 24, 0.77);
      ink("M-160 33L-89 21L-32 64L-7 37L14 92L35 50L120 26L160 33", 8);
      break;
    case 30:
      ring(126, 53, -0.2);
      ring(38, 38, 0, tau, 11);
      blade(-0.86 + a * 0.17, 182, -24, 13);
      break;
    case 31:
      seal(6, 117, 0);
      fort(3);
      seal(6, 130, 0);
      break;
    case 32:
      wave(4, 0.1);
      bolt(0, 47, 0.12);
      blade(-0.98, 159, -25);
      break;
    case 33:
      ring(79);
      ring(48);
      star(4, 83);
      rain(1, -0.54);
      break;
    case 34:
      wheel(6, 22, a, () => blade(0.86, 96, 28));
      blade(0.31, 164);
      break;
    case 35:
      star(6, 89, a);
      wheel(6, 56, a, () => ink("M-20 -18L0 0L20 -18 M0 0V56", 4));
      blade(-0.14, 189);
      break;
    case 36:
      wave(3, 0.46 + a * 0.4);
      wheel(3, 58, a, () => ring(48, 29, 0.5, 4.8));
      break;
    case 37:
      rain(7, -0.52, 42);
      blade(0.33, 146, 56);
      break;
    case 38:
      ink(
        "M-136 -96L-114 -39L-53 -61L-76 -115L-136 -96 M-53 -61L24 -18L77 -44L140 -25",
        4,
        gold,
      );
      for (const [x, y] of [
        [-136, -96],
        [-114, -39],
        [-53, -61],
        [-76, -115],
        [24, -18],
        [77, -44],
        [140, -25],
      ])
        at(x, y, a, () => star(4, 0));
      bolt(4, 67, 0.39);
      break;
    case 39:
      seal(4, 115, 0.785);
      seal(4, 97, 0.785);
      ink("M-51 -45H51 M-39 0H39 M-56 45H56 M0 -45V45 M26 21L39 32", 7);
      break;
    case 40:
      wheel(4, 83, a * 0.3, () => {
        seal(4, 36, 0.785);
        blade(0, 24);
      });
      ring(120);
      star(3, 32, -a);
      break;
    case 41:
      wheel(2, 45, a * 0.28, () =>
        ink("M-143 0H105L91 -32L146 0L91 32L105 0 M71 -46V46", 8),
      );
      break;
    case 42:
      ring(106, 98, a, 4.68, 13);
      ring(75, 72, a + 0.76, 4.35, 4);
      petals(7, 2, -a);
      break;
    case 43:
      blade(1.83, 191, -20, 23);
      if (rank === 4) {
        blade(0.54, 155, 14, 13);
        blade(-0.54, 155, 14, 13);
      }
      ink("M-117 -63Q-66 45 0 8Q67 45 117 -63L85 39L0 71L-85 39Z", 9);
      flame(4);
      break;
    case 44:
      star(9, 116, -a);
      wheel(3, 36, a, () => blade(0.25, 93, 9));
      break;
    case 45:
      repeat(4, (i) => blade(a + i * 1.25, 142, 68 - i * 19, 8));
      flame(1);
      break;
    case 46:
      rain(1, -1.38);
      blade(-0.21, 209, 0, 13);
      ring(74, 39, 1.36);
      break;
    case 47:
      wheel(3, 46, a, () => ring(79, 38, 0.73, 5.2, 7));
      star(6, 139, -a);
      break;
    case 48:
      wave(3, 0.08);
      ink(
        "M-142 75L82 -45L52 -48L122 -68L66 -19L82 -45 M-4 -29L45 -7L37 47",
        9,
      );
      break;
    case 49:
      flame(7);
      if (rank === 4) at(0, -45, 0, () => flame(4));
      ring(176, 51, 0.12);
      blade(-0.28, 175, 57);
      break;
    case 50:
      petals(9, 45, a);
      petals(6, 1, -a);
      wave(1, -0.7);
      break;
    case 51:
      wings(0.16 - a * 0.19);
      flame(2);
      blade(-0.9, 167);
      break;
    case 52:
      ink(
        "M-132 0Q0 -165 132 0Q80 -31 62 0Q0 -39 -62 0Q-88 -24 -132 0 M0 -94V72Q-26 110 -30 64",
        6,
      );
      wheel(5, 94, a * 0.42, () => petals(5, -32, a));
      break;
    case 53:
      wheel(2, 0, 0.71, () => {
        wave(1, 0);
        blade(-1.42, 131, 18);
      });
      ring(102, 63, 0.77);
      break;
    case 54:
      wheel(3, 49, a, () => {
        ring(68);
        seal(3, 53, -a);
      });
      star(3, 129, a);
      break;
    case 55:
      repeat(3, (i) =>
        at(-49 + i * 49, 0, 0.51, () => blade(1.57, 130, 28, 12)),
      );
      ink(
        "M-125 -68L-89 -93L-34 -62M125 -68L89 -93L34 -62 M-50 34L0 69L50 34",
        7,
      );
      break;
    case 56:
      seal(4, 113, 0);
      ink(
        "M-112 20L-127 -57L-50 -14L0 -85L50 -14L127 -57L112 20Z M-103 44H103",
        7,
      );
      star(5, 29, a);
      break;
    case 57:
      blade(-0.63, 189, -38, 16);
      wheel(5, 67, a, () => ink("M-35 2L8 -54L30 16L0 -10Z", 5));
      break;
    case 58:
      wheel(7, 23, a * 0.22, () => rain(1, 0));
      ring(118);
      break;
    case 59:
      dragon(-0.42 - a * 0.24);
      star(12, 127, a * 0.4);
      ring(101);
      blade(1.27, 144);
      break;
  }
  c.restore();
}
export function finisher(c: Pen, g: Match, low: boolean) {
  if (!g.epic || !g.banner) return;
  const actor = g.heroes[g.origin],
    rank = g.attrs[g.origin].asc,
    phase = 22 - g.banner;
  if (phase < 10) {
    if (!actor.hp) return;
    c.save();
    c.translate(actor.x, actor.y - 71);
    crest(c, actor.id, rank, phase, low);
    c.restore();
    return;
  }
  if (!g.impactCount) return;
  const x = g.impactX,
    y = g.impactY;
  for (const hit of g.effects) {
    if (hit.kind !== 2 || Math.hypot(hit.u - x, hit.v - y) < 16) continue;
    c.save();
    c.translate(hit.u, hit.v);
    c.scale(0.24, 0.24);
    c.globalAlpha *= 0.72;
    crest(c, actor.id, 0, phase, low);
    c.restore();
  }
  c.save();
  c.translate(x, y);
  crest(c, actor.id, rank, phase, low);
  c.restore();
}
