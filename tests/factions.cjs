// Run with node tests/game.cjs. No external services or credentials are used.
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  ts = require("typescript");
require.extensions[".ts"] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, "utf8"), {
      compilerOptions: {
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText,
    f,
  );
const { defense, stats, defend, settle, bonds } = require("../app/siege.ts");
const { begin, advance, automatic, replayMatch } = require("../app/march.ts");
const { upgrade } = require("../app/progress.ts");
const { side, grade, tier, pools } = require("../app/heroes.ts");
const { names, camp, nations } = require("../app/siege.ts");
const { modernize, restoreFort, perkAction } = require("../app/progress.ts");
const { scenario } = require("../app/contest.ts");
const now = Date.now();
assert.equal(nations.length, 3);
assert.equal(names.length, 70);
assert.deepEqual(
  names.filter((_, i) => side(i) === 3),
  ["축융", "안량", "문추", "원술", "원소", "초선", "여포"],
);
assert.equal(names[59], "손권·황제");
assert.equal(side(56), 2);
assert.equal(side(59), 2);
for (let j = 0; j < 4; j++) {
  const ids = names.map((_, i) => i).filter((i) => side(i) === j);
  if (j < 3)
    assert.deepEqual(
      grade.map((_, r) => ids.filter((i) => tier(i) === r).length),
      [3, 5, 5, 6, 2],
    );
  console.log(
    camp[j],
    ids.length,
    grade.map((_, r) => ids.filter((i) => tier(i) === r).length),
  );
  const team = modernize(upgrade(defense(42012)));
  team.towers = ids.slice(0, 6).map((i) => i + 1);
  assert.equal(bonds(team).count[j], 6);
  for (const i of ids)
    assert(
      Object.values(stats(i + 1, team)).every(
        (v) => typeof v !== "number" || Number.isFinite(v),
      ),
    );
  assert(perkAction(team, "banner", j + 1, "", now));
  team.free = 1000;
  for (let n = 0; n < 1000; n++) {
    assert(defend(team, "build", 0, "draw"));
    if (pools[tier(team.last)].some((i) => side(i) === j))
      assert.equal(side(team.last), j);
  }
}
for (let seed = 1; seed <= 100; seed++) {
  const f = modernize(upgrade(defense(seed * 100003)));
  f.history = f.history.filter((s) => !s.startsWith("factions:"));
  f.fourCamps = false;
  assert(perkAction(f, "banner", 2, "", now));
  assert(
    perkAction(f, "daily", require("../app/heroes.ts").today(now), "", now),
  );
  assert(defend(f, "build", 0, "draw"));
  const restored = restoreFort(f, now);
  assert.deepEqual(restored.owned, f.owned);
  modernize(f);
  assert(perkAction(f, "banner", 4, "", now));
  const copy = restoreFort(f, now);
  assert.deepEqual(copy.owned, f.owned);
  assert.equal(copy.banner, 3);
}
assert(!scenario({ day: 1, line: [40], rules: 2 }).fourCamps);
assert(scenario({ day: 1, line: [40] }).fourCamps);
console.log(
  "PASS: faction membership, historical saves, banners and competition versions",
);
const { links, heroCount, oldPools, oldTier } = require("../app/heroes.ts");
const { normalize } = require("../app/siege.ts");
assert.equal(heroCount, 70);
assert.equal(new Set(pools.flat()).size, heroCount);
assert.equal(pools.flat().length, heroCount);
for (const [name, gradeIndex] of [
  ["사마의", 4],
  ["조조", 4],
  ["마초", 3],
  ["방통", 3],
  ["육손", 3],
])
  assert.equal(tier(names.indexOf(name)), gradeIndex);
for (const [name, ids] of links.slice(10)) {
  const army = modernize(upgrade(defense(718)));
  army.towers = [...ids.map((n) => n + 1), 0, 0, 0, 0, 0].slice(0, 6);
  const link = links.findIndex((r) => r[0] === name);
  assert(bonds(army).linked[link], name);
  const attack = stats(ids[0] + 1, army).damage;
  army.towers[ids.length - 1] = 0;
  assert(!bonds(army).linked[link]);
  assert(attack > stats(ids[0] + 1, army).damage);
}
for (let seed = 1; seed <= 35; seed++) {
  const old = upgrade({
    ...defense(seed * 1003),
    history: [],
    expanded: false,
  });
  old.epic = true;
  old.history.push("factions:0:4", "awakening:0:");
  assert.equal(old.last, oldPools[1][old.seed % oldPools[1].length]);
  assert(perkAction(old, "campaign", 1, "", now));
  assert(
    perkAction(old, "daily", require("../app/heroes.ts").today(now), "", now),
  );
  assert(defend(old, "build", 0, "reserve"));
  const previous = old.owned.slice();
  const recovered = restoreFort(old, now);
  assert.deepEqual(recovered.owned, previous);
  modernize(old);
  assert(perkAction(old, "banner", 2, "", now));
  assert(defend(old, "build", 0, "reserve"));
  assert.deepEqual(restoreFort(old, now).owned, old.owned);
}
const legacy = defense(86);
for (const key of ["levels", "owned", "seen", "gear", "asc", "merits"])
  legacy[key].length = 60;
legacy.levels[49] = 9;
legacy.gear[49] = 3;
legacy.asc[49] = 2;
const expanded = normalize(legacy);
assert.equal(expanded.levels[49], 9);
assert.equal(expanded.asc[49], 2);
assert.equal(expanded.gear[49], 3);
assert.equal(expanded.levels[69], 1);
assert.equal(expanded.asc[69], 0);
assert.equal(oldTier(49), 1);
console.log(
  "PASS cross-version summons, 70 unique IDs, story bonds, saved Lu Xun growth",
);
