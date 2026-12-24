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
  const hit = g.banner <= 12 && g.impactCount > 0;
  const focus = hit ? g.impactX : a.x;
  // Follow contact toward the inner third, easing back before input resumes.
  c.translate(
    -480 - (focus - 480) * p * (hit ? 0.64 : 0.12),
    -240 - (hit ? (g.impactY - 240) * p * 0.45 : 0),
  );
}
