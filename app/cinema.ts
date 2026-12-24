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
  if (rank >= 5) {
    c.save();
    c.translate(0, -68);
    c.fillStyle = "#ffe295";
    c.strokeStyle = "#ffe295";
    c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      c.rotate(tau / 5);
      c.beginPath();
      c.moveTo(-7, -61);
      c.lineTo(0, -80 - wave * 3);
      c.lineTo(7, -61);
      c.lineTo(0, -56);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  if (rank >= 2) {
    c.translate(0, -65);
    c.rotate(low ? 0 : t * 0.012);
    for (let k = 0; k < 8; k++) {
      c.rotate(tau / 8);
      cut(c, 0, -47, 0, 14, 2, "#ffdd8e");
      if (rank >= 4) cut(c, 0, -59, Math.PI / 2, 12, 3, color);
    }
  }
  c.restore();
}
