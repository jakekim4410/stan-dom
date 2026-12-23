import { type Match, type Unit, tints, skills } from "./march";
import { names } from "./siege";
import atlas from "./atlas.json";
type C = CanvasRenderingContext2D;
const silver = "#dffaff";
const ink = "#21192d",
  gold = "#ffce61";
function poly(c: C, color: string, pts: number[], stroke = ink, lw = 2) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  if (lw) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}
function line(c: C, col: string, w: number, ...p: number[]) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function disc(c: C, col: string, x: number, y: number, r: number, h = r) {
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, 7);
  c.fillStyle = col;
  c.fill();
}
const sheets: HTMLImageElement[] = [];
function fighter(c: C, u: Unit, t: number, g: Match, preview: boolean) {
  if (u.id < 0 || (u.enemy && (u.delay > 0 || (!u.hp && !u.dead)))) return;
  const e = u.enemy,
    boss = e && u.k === 5,
    live = u.hp > 0;
  const model = !e
    ? u.k
    : boss
      ? g.boss.includes("여포")
        ? 11
        : g.boss === "장량"
          ? 9
          : g.w > 10
            ? 10
            : 8
      : !g.campaign || g.w > 10
        ? 10
        : [6, 6, 7, 9, 10, 8, 6][u.k];
  const bank = Math.floor(model / 3),
    row = (model % 3) * 6;
  if (!sheets[bank]) {
    const sheet = new Image();
    sheet.src = "/" + ["oath", "shu", "rebel", "guard"][bank] + ".png";
    sheets[bank] = sheet;
  }
  const sheet = sheets[bank];
  if (!sheet.complete || !sheet.naturalWidth) return;
  const scale = boss ? 1.35 : e ? (model === 9 ? 0.92 : 0.76) : 1;
  const ult = u.skill > 0,
    leap = ult ? Math.sin((Math.PI * u.skill) / 22) : 0;
  const run = Math.floor((t + u.i) / 3) % 4;
  const frame = ult
    ? u.skill > 18
      ? 3
      : u.skill > 10
        ? 5
        : u.skill > 3
          ? 4
          : 0
    : u.wind
      ? 3
      : u.shot > 2
        ? 4
        : u.walk
          ? [1, 0, 2, 0][run]
          : 0;
  const [x, y, w, h] = atlas[bank][row + frame];
  const size =
    (scale * (model === 1 || model === 2 ? 118 : 110)) / atlas[bank][row][3];
  const step =
    frame === 4
      ? [22, 29, 24, 37, 4, 7, 15, 3, 4, 14, 23, 24][model]
      : frame === 3
        ? -6
        : 0;
  const bob = u.walk ? (run % 2 ? 0 : 4) : Math.sin(t * 0.15 + u.i) * 1.4;
  c.save();
  c.translate(u.x, u.y);
  disc(c, "#1c101894", 0, 1, 34 * scale, 7 * scale);
  if (!live && !e) {
    c.fillStyle = "#ffe39a";
    c.font = "bold 16px monospace";
    c.fillText("↻ " + Math.ceil(u.dead / 20), -16, -12);
    c.restore();
    return;
  }
  if (!live) {
    c.globalAlpha = u.dead / 16;
    c.translate(30 * (1 - u.dead / 16), -22 * Math.sin(u.dead * 0.2));
    c.rotate(1.3 * (1 - u.dead / 16));
  }
  c.scale(e ? -1 : 1, 1);
  c.translate(
    step + leap * (model < 4 ? 35 : 6) - (u.flash ? 6 : 0),
    -bob - leap * (model === 3 ? 59 : 34),
  );
  if (u.flash) c.filter = "brightness(2.2)";
  if (ult) {
    c.shadowColor = tints[u.k];
    c.shadowBlur = 15;
  }
  c.imageSmoothingEnabled = true;
  c.drawImage(
    sheet,
    x,
    y,
    w,
    h,
    -w * size * 0.5,
    -h * size,
    w * size,
    h * size,
  );
  c.restore();
  c.save();
  c.translate(u.x, u.y + 6);
  c.fillStyle = ink;
  c.fillRect(-23, 0, 46, 6);
  c.fillStyle = e ? "#ff5154" : "#5df5a6";
  c.fillRect(-22, 1, (44 * u.hp) / u.max, 4);
  if (!e && preview) {
    c.font = "bold 15px Galmuri11, sans-serif";
    c.textAlign = "center";
    c.lineWidth = 4;
    c.strokeStyle = ink;
    c.strokeText(names[u.id], 0, 23);
    c.fillStyle = "white";
    c.fillText(names[u.id], 0, 23);
  }
  if (u.stun) {
    c.fillStyle = gold;
    c.fillText("✦ ✦", -14, -95 * scale);
  }
  c.restore();
}
export function paint(c: C, g: Match, t: number, preview = false, low = false) {
  c.clearRect(0, 0, 960, 480);
  c.save();
  if (g.shake > 1 && !low)
    c.translate(Math.sin(t * 9) * g.shake, Math.cos(t * 7) * g.shake * 0.55);
  if (g.banner) {
    c.fillStyle = "rgba(12,7,39,.4)";
    c.fillRect(0, 0, 960, 480);
  }
  for (let i = 0; i < 32; i++) {
    c.fillStyle = i % 2 ? "#ffdc6b" : "#ff892d";
    c.fillRect((i * 237 + t * 2) % 960, 465 - ((t * 1.6 + i * 53) % 295), 3, 2);
  }
  if (g.warning > 0) {
    c.fillStyle = "#ff39274c";
    c.fillRect(10, 205, 740, 250);
    c.fillStyle = "#ffe287";
    c.font = "bold 22px Galmuri11";
    c.fillText("⚠  낙뢰 예고 · 장비 또는 제갈량으로 저지", 220, 172);
  }
  for (const u of [...g.heroes, ...g.foes].sort((a, b) => a.y - b.y))
    fighter(c, u, t, g, preview);
  for (const e of g.effects) {
    const z = e.life / e.time,
      p = 1 - z,
      col = tints[e.style];
    c.save();
    c.translate(e.u, e.v);
    if (e.kind === 0) {
      c.font = "bold " + (e.crit ? 25 : 18) + "px monospace";
      c.strokeStyle = ink;
      c.lineWidth = 4;
      c.fillStyle = e.crit ? gold : "#ffffff";
      const msg = (e.crit ? "✦" : "") + e.damage;
      c.strokeText(msg, -12, -28 - 48 * p);
      c.fillText(msg, -12, -28 - 48 * p);
    } else {
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = Math.min(e.kind === 2 ? 0.66 : 1, z * 2);
      if (!low) {
        c.shadowColor = col;
        c.shadowBlur = e.kind === 2 ? 17 : 6;
      }
      if (e.kind === 3) {
        for (let j = 0; j < 10; j++) {
          const r = 9 + p * 48;
          c.fillStyle = j % 2 ? gold : "#ff5031";
          c.fillRect(
            Math.sin(j * 2.4) * r,
            Math.cos(j * 2.4) * r + p * p * 30,
            6 * z + 2,
            6 * z + 2,
          );
        }
      } else if (e.style === 5 || e.style === 6) {
        const x = e.kind === 2 ? 0 : e.x - e.u,
          y = e.kind === 2 ? -e.v : e.y - e.v;
        for (let j = 0; j < 2; j++) {
          const pts = [x, y];
          for (let i = 1; i < 9; i++)
            pts.push(
              x * (1 - i / 9) + Math.sin(i * 63 + t + j * 8) * 16,
              y * (1 - i / 9),
            );
          pts.push(0, 0);
          line(c, j ? "white" : col, j ? 2 : 7, ...pts);
        }
      } else if (e.style === 4) {
        for (let j = 0; j < (e.kind === 2 ? 6 : 1); j++) {
          const x = e.kind === 2 ? j * 19 - 124 : e.x - e.u,
            y = e.kind === 2 ? -e.v : e.y - e.v;
          line(c, col, 3, x * z, y * z, -j * 5, j * 4);
          poly(
            c,
            "white",
            [-j * 5, j * 4, -j * 5 - 12, j * 4 - 10, -j * 5 - 14, j * 4 + 1],
            col,
            1,
          );
        }
      } else {
        const r = (e.kind === 2 ? 78 : 37) + p * 38;
        c.rotate((e.style === 1 ? -1 : 1) * p * 2.1);
        for (let j = 0; j < (e.kind === 2 ? 2 : 1); j++) {
          c.rotate(1.9);
          c.beginPath();
          c.arc(0, 0, r, 0, 4.3);
          c.arc(0, 0, r * 0.76, 4.3, 0, true);
          c.fillStyle = col + "86";
          c.fill();
          c.strokeStyle = col;
          c.lineWidth = 3;
          c.stroke();
        }
        if (e.style === 3 || e.style === 0)
          line(c, "white", 6 * z, e.x - e.u, e.y - e.v, 54, 12);
      }
      if (e.kind === 2) {
        if (e.style === 5 || e.style === 6) {
          c.save();
          c.scale(1, 0.48);
          c.rotate(p * 4);
          for (let i = 0; i < 8; i++) {
            c.rotate(Math.PI / 4);
            line(c, col, 4, 61, 0, 83, 0);
            line(c, col, 3, 65, 8, 80, 8);
            line(c, col, 1, 0, 62, 62, 0);
          }
          c.restore();
        }
        if (e.style === 0 || e.style === 6) {
          line(c, gold, 9 * z, -65, -55, 62, 40);
          line(c, silver, 7 * z, -57, 50, 76, -74);
        }
        if (e.style === 2) {
          for (let i = 0; i < 8; i++) {
            const x = i * 23 - 85;
            poly(
              c,
              "#ff702b",
              [x, 40, x + 3, 33 - 115 * Math.sin(3 * p + i * 0.17), x + 14, 40],
              gold,
              1,
            );
          }
        }
        if (e.style === 3) {
          for (let i = 0; i < 5; i++)
            line(
              c,
              silver,
              z * 4,
              -150,
              40 - i * 16,
              130 - i * 10,
              -20 + i * 6,
            );
        }
        c.strokeStyle = col;
        c.lineWidth = 5 * z;
        c.beginPath();
        c.ellipse(0, 23, 120 * p, 54 * p, 0, 0, 7);
        c.stroke();
      }
      for (let j = 0; j < 6; j++)
        line(
          c,
          j % 2 ? "white" : col,
          3 * z,
          0,
          0,
          Math.cos(j * 5) * 34 * p,
          Math.sin(j * 5) * 40 * p,
        );
    }
    c.restore();
  }
  if (g.banner) {
    c.font = "bold 36px Galmuri11,sans-serif";
    c.textAlign = "center";
    c.strokeStyle = ink;
    c.lineWidth = 7;
    c.strokeText(skills[g.caster], 480, 134);
    c.fillStyle = tints[g.caster];
    c.fillText(skills[g.caster], 480, 134);
  }
  c.restore();
}
