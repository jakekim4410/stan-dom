// Measure transparent seams around the artwork. Only emits frame metadata.
const sharp = require("sharp"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
function seam(n, center, alpha) {
  const radius = 48,
    N = radius * 2 + 1,
    base = Math.round(center) - radius;
  let costs = Array(N).fill(0),
    parents = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    costs = costs.map((_, j) => {
      let best = Infinity;
      for (let k = Math.max(0, j - 3); k <= Math.min(j + 3, N - 1); k++) {
        const v = costs[k] + Math.abs(k - j) * 2;
        if (v < best) {
          row[j] = k;
          best = v;
        }
      }
      return (
        best +
        Math.pow((radius - j) / 11, 2) +
        Math.max(0, alpha(i, base + j) - 65) * 0.9
      );
    });
    parents.push(row);
  }
  let j = costs.indexOf(Math.min(...costs)),
    path = [];
  for (let i = n - 1; i >= 0; i--) {
    path[i] = base + j;
    j = parents[i][j];
  }
  return path;
}
async function measure(bank) {
  const {
    data,
    info: { width: w, height: h },
  } = await sharp("public/units/" + bank + ".png")
    .extractChannel("alpha")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const a = (x, y) => data[y * w + x];
  const rows = Array.from({ length: 7 }, (_, i) =>
    i === 0 || i === 6 ? Array(w).fill(i ? h : 0) : seam(w, (i * h) / 6, a),
  );
  const cols = Array.from({ length: 11 }, (_, i) =>
    i === 0 || i === 10
      ? Array(h).fill(i ? w : 0)
      : seam(h, (i * w) / 10, (y, x) => a(x, y)),
  );
  const frames = [];
  for (let i = 0; i < 60; i++) {
    const row = Math.floor(i / 10),
      col = i % 10;
    const top = rows[row],
      bottom = rows[row + 1],
      left = cols[col],
      right = cols[col + 1];
    let l = w,
      r = 0,
      t = h,
      b = 0,
      pixels = 0;
    for (let y = Math.min(...top); y < Math.max(...bottom); y++)
      for (let x = left[y]; x < right[y]; x++)
        if (y >= top[x] && y < bottom[x] && a(x, y) > 145) {
          l = Math.min(l, x);
          r = Math.max(r, x);
          t = Math.min(t, y);
          b = Math.max(b, y);
          pixels++;
        }
    if (pixels < 4000 || r - l > 209 || b - t > 190 || b - t < 75)
      console.warn({ bank, i, pixels, l, t, r, b });
    assert(pixels > 2500);
    // Clip only edges that would include a neighbouring silhouette.
    function edge(path, start, end, sign) {
      let points = [],
        last = 0;
      for (let n = start; n <= end; n++) {
        const v = path[n];
        if (n === start || n === end || Math.abs(last - v) > 2) {
          points.push([n, v]);
          last = v;
        }
      }
      return sign < 0 ? points.reverse() : points;
    }
    const masks = [];
    for (const [path, s, e, limit, sign, vertical] of [
      [top, l, r, t, 1, false],
      [bottom, l, r, b, -1, false],
      [left, t, b, l, 1, true],
      [right, t, b, r, -1, true],
    ]) {
      if (!path.slice(s, e + 1).some((v) => (v - limit) * sign > 1)) continue;
      const bound =
        sign === 1 ? (vertical ? r : b) + 1 : (vertical ? l : t) - 1;
      const pts = [[s, bound], ...edge(path, s, e, 1), [e, bound]];
      masks.push(
        "M" + pts.map(([u, v]) => (vertical ? [v, u] : [u, v])).join("L") + "Z",
      );
    }
    frames.push([l, t, r - l + 1, b - t + 1, masks]);
  }
  return frames;
}
(async () => {
  const frames = [];
  for (let i = 0; i < 10; i++) frames.push(...(await measure(i)));
  fs.writeFileSync("app/frames.json", JSON.stringify(frames) + "\n");
})();
