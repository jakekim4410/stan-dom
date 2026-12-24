// Harbor coordinates in percent. Distances use the map's 8:5 aspect ratio.
export type Point = { x: number; y: number };
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, (a.y - b.y) * 0.625);
const paths = [
  [49, 46, 49, 54, 11],
  [49, 46, 52, 25, 2.8],
  [43, 45, 24, 35, 3.3],
  [24, 35, 16, 35, 2.2],
  [54, 45, 68, 33, 3.2],
  [68, 33, 74, 29, 2.1],
  [42, 52, 29, 67, 3.4],
  [29, 67, 16, 70, 2.2],
  [55, 49, 72, 65, 3.4],
  [72, 65, 81, 69, 2.3],
  [49, 55, 49, 80, 2.8],
  [49, 80, 49, 89, 1.6],
  [38, 77, 56, 77, 1.7],
];
function onRoad(p: Point) {
  return paths.some(([x, y, b, c, r]) => {
    const dx = b - x,
      dy = (c - y) * 0.625;
    const t = Math.max(
      0,
      Math.min(
        1,
        ((p.x - x) * dx + (p.y - y) * 0.625 * dy) / (dx * dx + dy * dy),
      ),
    );
    return distance(p, { x: x + t * dx, y: y + t * (c - y) }) <= r;
  });
}
const hub = { x: 49, y: 49 };
function visible(a: Point, b: Point) {
  const n = Math.ceil(distance(a, b));
  for (let i = 1; i < n; i++)
    if (
      !onRoad({
        x: a.x + ((b.x - a.x) * i) / n,
        y: a.y + ((b.y - a.y) * i) / n,
      })
    )
      return false;
  return true;
}
const junctions = [
  hub,
  ...paths.flatMap(([x, y, b, c]) => [
    { x, y },
    { x: b, y: c },
  ]),
];
const edges = junctions.map((a) => junctions.map((b) => visible(a, b)));
export function land(x: number, y: number) {
  const p = { x, y };
  if (onRoad(p)) return p;
  let best = hub;
  for (const [a, b, c, d] of paths) {
    const dx = c - a,
      dy = (d - b) * 0.625,
      t = Math.min(
        1,
        Math.max(
          0,
          ((x - a) * dx + (y - b) * 0.625 * dy) / (dx * dx + dy * dy),
        ),
      );
    const q = { x: a + t * dx, y: b + t * (d - b) };
    if (distance(q, p) < distance(best, p)) best = q;
  }
  return best;
}
export function steer(a: Point, dx: number, dy: number) {
  const b = { x: a.x + dx, y: a.y + dy };
  if (onRoad(b)) return b;
  if (dy && onRoad({ ...a, y: b.y })) return { ...a, y: b.y };
  if (dx && onRoad({ ...a, x: b.x })) return { ...a, x: b.x };
  return a;
}
export function route(start: Point, end: Point) {
  if (visible(start, end)) return [end];
  const nodes = [...junctions, end],
    remaining = new Set(nodes.keys());
  const costs = nodes.map((p) =>
      visible(start, p) ? distance(start, p) : Infinity,
    ),
    previous = nodes.map(() => -1);
  while (remaining.size) {
    let i = -1;
    for (const k of remaining) if (i < 0 || costs[k] < costs[i]) i = k;
    if (i === nodes.length - 1) break;
    remaining.delete(i);
    for (const j of remaining) {
      const cost = costs[i] + distance(nodes[i], nodes[j]);
      if (cost < costs[j] && (edges[i][j] ?? visible(nodes[i], nodes[j]))) {
        previous[j] = i;
        costs[j] = cost;
      }
    }
  }
  const result = [];
  for (let i = nodes.length - 1; i >= 0; i = previous[i])
    result.unshift(nodes[i]);
  return result;
}
