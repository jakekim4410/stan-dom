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
assert.equal(names.length, 60);
assert.deepEqual(
  names.filter((_, i) => side(i) === 3),
  ["축융", "안량", "문추", "원술", "원소", "초선", "여포"],
);
assert.equal(names[59], "손권·황제");
assert.equal(side(56), 2);
assert.equal(side(59), 2);
for (let j = 0; j < 4; j++) {
  const ids = names.map((_, i) => i).filter((i) => side(i) === j);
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
