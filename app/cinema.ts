import type { Match } from "./march";
import { styles } from "./moves";
type Pen = CanvasRenderingContext2D;
const tau = Math.PI * 2;
function cut(
  c: Pen,
  x: number,
  y: number,
  theta: number,
  length: number,
  w: number,
  tint: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(theta);
  c.beginPath();
  c.moveTo(-length, 0);
  c.quadraticCurveTo(-length * 0.25, -w * 1.6, length, 0);
  c.quadraticCurveTo(0, w, -length, 0);
  c.fillStyle = tint;
  c.fill();
  c.restore();
}
export function mantle(
  c: Pen,
  id: number,
  t: number,
  rank: number,
  low: boolean,
) {
  if (!rank) return;
  const color = styles[id].color;
  c.save();
  const wave = low ? 0 : Math.sin(t * 0.19 + id);
  c.shadowColor = color;
  c.shadowBlur = 6;
  c.beginPath();
  c.ellipse(0, 0, 35 + rank * 3, 7 + rank, 0, 0, tau);
  c.strokeStyle = color;
  c.lineWidth = 1.6;
  c.stroke();
  // Segmented silk streamers attached at the shoulder.
  for (let j = 0; j < rank; j++) {
    c.fillStyle = j % 2 ? "#ffc761" : color;
    c.beginPath();
    c.moveTo(0, -72);
    const x = -60 - j * 11,
      y = -44 + wave * 9 + j * 8;
    c.bezierCurveTo(-32, -86, -40, y - 24, x, y);
    c.quadraticCurveTo(-53, y - 14, -43, y + 2);
    c.quadraticCurveTo(-18, -65, 0, -62);
    c.fill();
  }
  if (rank >= 2) {
    c.translate(0, -65);
    c.rotate(low ? 0 : t * 0.012);
    for (let k = 0; k < 8; k++) {
      c.rotate(tau / 8);
      cut(c, 0, -47, 0, 14, 2, "#ffdd8e");
      if (rank === 4) cut(c, 0, -59, Math.PI / 2, 12, 3, color);
    }
  }
  c.restore();
}
export function camera(c: Pen, g: Match, low: boolean) {
  if (!g.banner || low || !g.epic) return;
  const a = g.heroes[g.origin],
    p = g.banner > 12 ? (22 - g.banner) / 10 : g.banner / 12;
  const z = 1 + (g.banner > 12 ? 0.075 : 0.115) * p;
  c.translate(480, 240);
  c.scale(z, z);
  c.translate(-480 - (a.x - 480) * (z - 1) * 0.8, -240);
}
export function finisher(c: Pen, g: Match, low: boolean) {
  if (!g.banner || !g.epic) return;
  const a = g.heroes[g.origin],
    color = g.caster === 6 ? "#ffe58b" : styles[a.id].color;
  if (!a.hp && g.banner >= 12) return;
  const charge = g.banner > 12;
  const x = charge ? a.x : g.impactX,
    y = charge ? a.y - 54 : g.impactY;
  if (!charge && !g.impactCount) return;
  const p = charge ? (22 - g.banner) / 10 : (12 - g.banner) / 12;
  c.save();
  if (!low) {
    c.globalCompositeOperation = "lighter";
    if (charge) {
      for (let i = 0; i < 22; i++) {
        const rad = i * 2.4 + a.id * 0.1,
          r = 22 + ((i * 37 + 170 * (1 - p)) % 176);
        cut(
          c,
          x + Math.cos(rad) * r,
          y + Math.sin(rad) * r,
          rad,
          8 + 24 * p,
          1.6,
          color,
        );
      }
      c.strokeStyle = color;
      c.lineWidth = 2 + p * 2;
      c.beginPath();
      c.arc(x, y, 92 - 42 * p, 0, tau);
      c.stroke();
    } else {
      c.globalAlpha = 1 - p;
      const size = 112 + 220 * Math.sqrt(p),
        role = g.caster;
      const glow = c.createRadialGradient(x, y, 1, x, y, size);
      glow.addColorStop(0, "#fffbd0");
      glow.addColorStop(0.17, color + "95");
      glow.addColorStop(1, color + "00");
      c.fillStyle = glow;
      c.fillRect(x - size, y - size, size * 2, size * 2);
      for (let i = 0; i < 34; i++) {
        const angle = i * 2.4 + a.id * 0.7,
          r = ((i % 5) + 1) * 15 + p * (140 + (i % 9) * 16);
        cut(
          c,
          x + r * Math.cos(angle),
          y + r * Math.sin(angle),
          angle,
          9 + 3 * (i % 9),
          2.5,
          i % 3 ? color : "#fff4ba",
        );
      }
      const angle = (a.id % 5) * 0.09 - 0.54;
      if ([1, 3, 6].includes(role)) {
        for (let i = 0; i < (role === 1 ? 1 : 3); i++) {
          const tilt = angle + i * 1.04;
          cut(c, x, y, tilt, 470, 24, color);
          cut(c, x, y, tilt, 424, 7, "#fff");
        }
      } else if (role === 4 || role === 5) {
        for (const e of g.effects.filter((e) => e.kind === 2)) {
          if (role === 4) {
            cut(c, e.u - 37, e.v - 88, 1.17, 134, 7, color);
            cut(c, e.u - 37, e.v - 88, 1.17, 122, 2, "white");
          } else {
            c.beginPath();
            c.moveTo(e.u, e.v);
            for (let i = 1; i < 12; i++)
              c.lineTo(e.u + Math.sin(i * 19.47 + e.u) * 27, e.v - i * 42);
            c.strokeStyle = color;
            c.lineWidth = 13;
            c.stroke();
            c.strokeStyle = "white";
            c.lineWidth = 3;
            c.stroke();
          }
        }
      }
      c.lineWidth = 8 * (1 - p);
      c.strokeStyle = color;
      c.beginPath();
      c.ellipse(
        x,
        y + 30,
        size,
        role === 2 ? size * 0.33 : size * 0.66,
        0,
        0,
        tau,
      );
      c.stroke();
    }
  }
  c.restore();
}
