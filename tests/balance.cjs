// Run with node tests/balance.cjs [sample count]. No external services or credentials are used.
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  ts = require("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText,
    f,
  );

const { defense, defend, draft, construct, stats } = require("../app/siege.ts");
const {
  begin,
  advance,
  automatic,
  enlist,
  recruitGrade,
  recruit,
} = require("../app/march.ts");
const N = Number(process.argv[2] || 45),
  W = 160,
  R = [];
assert(Number.isInteger(N) && N > 0);
// Independent snapshots with guaranteed recruitment and base rations, no extra loot or store benefits.
// Each formation plays each checkpoint with automatic skills, then guard, then additional manual finishers.
function battle(f, mode) {
  const g = begin(f, true);
  let next = 45;
  while (!g.end) {
    let key = automatic(g);
    if (mode === 1 && g.warning > 0 && g.warning < 32 && g.tick >= g.nextOrder)
      key = 9;
    if (mode === 2 && g.warning > 0 && g.warning < 32 && g.tick >= g.nextOrder)
      key = 9;
    else if (mode === 2 && g.tick >= next && !g.cool && key !== 11) {
      let hero = g.heroes.find((u) => u.energy >= 100 && u.hp > 0);
      if (hero) {
        key = hero.i;
        next = g.tick + 90;
      }
    }
    advance(f, g, key);
  }
  return [Number(g.won), g.tick / 20, g.events.length, g.life, g.fallen.length];
}
for (let s = 1; s <= N; s++) {
  const f = defense((s * 1000003) % 2147483647);
  const { firstOfficers } = require("../app/heroes.ts");
  const { modernize, perkAction } = require("../app/progress.ts");
  enlist(f, true);
  modernize(f);
  const { id, slot } = firstOfficers[(s - 1) % 3];
  assert(perkAction(f, "firstOfficer", id, String(slot), 1));
  for (let i = 1; i <= W; i++) {
    const g = begin(f, true);
    if (
      [
        1, 4, 5, 8, 10, 15, 18, 20, 25, 30, 39, 40, 50, 60, 80, 100, 120, 140,
        160,
      ].includes(i)
    ) {
      const modes = [0, 1, 2].map((x) => battle(f, x));
      R.push([
        s,
        i,
        ...modes,
        f.coins,
        f.levels.reduce((a, b) => a + b - 1, 0),
      ]);
    }
    f.coins +=
      (i % 10 === 0 ? 435 : 15) + 2 * g.foes.length + (g.boss ? 50 : 0);
    if (recruitGrade(i)) recruit(f, recruitGrade(i));
    f.cleared = i;
    f.wave++;
    f.stage++;
    f.learned.push(i - 1);
    if (i % 3 === 0 || i % 10 === 0) {
      f.choice = true;
      defend(f, "perk", draft(f)[0], "");
    }
    while (true) {
      const t = f.towers
        .map((v, i) => [v, i])
        .filter(([v]) => v && f.levels[v - 1] < 15)
        .sort(
          ([a], [b]) =>
            f.levels[a - 1] - f.levels[b - 1] ||
            stats(b, f).damage - stats(a, f).damage,
        );
      if (!t.length || !construct(f, t[0][1], "up")) break;
    }
  }
}
console.table(
  [...new Set(R.map((r) => r[1]))].map((stage) => {
    const trials = R.filter((r) => r[1] === stage);
    const wins = (index) =>
      Math.round((100 * trials.filter((r) => r[index][0]).length) / N);
    return { stage, auto: wins(2), guard: wins(3), active: wins(4) };
  }),
);
