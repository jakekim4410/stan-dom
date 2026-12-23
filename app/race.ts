export function waves(run: number) {
  let seed = run * 127 + 37;
  function roll(n: number) {
    seed = (seed * 48271) % 2147483647;
    return seed % n;
  }
  let last = 2;
  return Array.from({ length: 30 }, (_, idx) => {
    last = Math.max(0, Math.min(4, last + roll(3) - 1));
    const lanes = Array<string>(5).fill("");
    lanes[last] = idx % 10 === 9 ? "chest" : "star";
    if (idx % 10 === 6) lanes[(last + 2) % 5] = "heart";
    for (let k = 0; k < 1 + Math.floor(idx / 10); k++) {
      let i = roll(5);
      while (lanes[i]) i = (i + 1) % 5;
      lanes[i] = "rock";
    }
    return lanes;
  });
}
export function replay(run: number, path: string, hull: number) {
  const rows = waves(run);
  let hp = 3 + hull,
    combo = 0,
    gold = 0,
    stars = 0,
    hit = "";
  for (let j = 0; j < path.length && hp; j++) {
    hit = rows[j][Number(path[j])];
    if (hit === "rock") {
      hp--;
      combo = 0;
    } else if (hit === "heart") hp = Math.min(hp + 1, 3 + hull);
    else if (hit) {
      stars++;
      combo++;
      gold +=
        (hit === "chest" ? 15 : 3) *
        Math.min(5, combo) *
        (1 + Math.floor(j / 10));
    } else combo = 0;
  }
  return { hp, gold, combo, stars, hit };
}
