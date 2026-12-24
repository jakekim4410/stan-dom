// Isolated opening campaign and save round-trip checks.
// Run with node tests/front.cjs. No external services or credentials are used.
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
const { draft, construct } = require("../app/siege.ts");
const { modernize, perkAction } = require("../app/progress.ts"),
  { firstOfficers } = require("../app/heroes.ts");
const { restoreFort } = require("../app/progress.ts");
const { checkpoint, resumeBattle, savedTurn } = require("../app/checkpoint.ts");
const { stars, achieved, seasonNo } = require("../app/campaign.ts");
const { talents } = require("../app/talent.ts");
const { metric } = require("../app/contest.ts");
assert.equal(metric({ clean: true, mode: 0, wave: 5 }, 13), 5);
assert.equal(metric({ clean: false, mode: 0, wave: 5 }, 13), 0);
assert.equal(new Set(talents).size, 60);
const cache = new Map();
global.localStorage = {
  getItem: (k) => cache.get(k),
  setItem: (k, v) => cache.set(k, v),
  removeItem: (k) => cache.delete(k),
};
const now = 1789052000000;
for (let id = 0; id < 60; id++) {
  const f = modernize(upgrade(defense(48767)));
  f.towers = [0, id + 1, 0, 0, 0, 0];
  f.owned[id] = 1;
  f.stage = 5;
  const g = begin(f, true);
  while (!g.end) advance(f, g, automatic(g));
  assert(g.heroes[1].swings > 0 && Number.isFinite(g.damage), talents[id]);
  assert.deepEqual(replayMatch(f, g.events.join(","), true), g);
}
const max = Array(11).fill(0);
for (const mode of ["no ult", "auto", "level+auto", "guard", "manual"]) {
  const reach = Array(11).fill(0),
    loss = [],
    times = [],
    casts = [],
    full = [],
    rows = {};
  for (const { id, slot } of firstOfficers)
    for (let seed = 1; seed <= 12; seed++) {
      const f = modernize(upgrade(defense(1000003 * seed), true));
      perkAction(f, "firstOfficer", id, "" + slot, 1);
      let last = 0;
      for (let i = 1; i <= 10; i++) {
        if (f.choice) defend(f, "perk", draft(f)[0], "");
        if (mode === "level+auto" && i > 1) {
          perkAction(f, "learn", i - 2, "", 1);
          for (let s = 0; s < 6; s++)
            if (f.towers[s]) defend(f, "build", s, "up");
        }
        const g = begin(f, true);
        let n = 0;
        while (!g.end) {
          let a =
            mode === "guard" && g.warning && g.tick >= g.nextOrder
              ? 9
              : automatic(g);
          if (mode === "manual" && g.tick >= g.nextOrder) {
            const focus = g.foes.find((e) => e.k === 2 && !e.delay && e.hp);
            if ((i === 4 || i === 7) && focus) a = 20 + focus.i;
            else if (i === 6) a = 8;
            else if (g.warning) a = 9;
          }
          if (g.tick === 75 && seed === 1) {
            checkpoint(f, g);
            assert.equal(savedTurn(f), 75);
            const resume = resumeBattle(f);
            assert.deepEqual(resume, { ...g, freeze: 0 });
            assert.equal(savedTurn({ ...f, stage: f.stage + 1 }), 0);
          }
          advance(f, g, mode === "no ult" && a !== 11 ? -1 : a);
          if (g.banner === 22) n++;
        }
        if (i === 1) {
          times.push(g.tick / 20);
          casts.push(n);
        }
        max[i] = Math.max(max[i], stars(g));
        if (!g.won) {
          loss.push(i);
          break;
        }
        reach[i]++;
        last = i;
        if (g.life === 100) full.push(i);
        if (!perkAction(f, "campaign", i, g.events.join(","), now))
          throw Error("failed");
        assert.equal(f.stars[i - 1], stars(g));
      }
      if (seed === 1) {
        if (f.seasonMarks >= 5) {
          assert(perkAction(f, "seasonChest", 0, "", now));
          assert(!perkAction(f, "seasonChest", 0, "", now));
        }
        if (f.stars.slice(0, 10).reduce((a, b) => a + b, 0) >= 12) {
          assert(perkAction(f, "chest", 0, "", now));
          assert(!perkAction(f, "chest", 0, "", now));
        }
        assert(perkAction(f, "formationSmart", 0, "", now));
        defend(f, "build", 0, "draw");
        const copy = restoreFort(f, now);
        for (const key of [
          "towers",
          "free",
          "cleared",
          "coins",
          "reportCard",
          "stars",
          "seasonTaken",
          "chapterPrizes",
          "seasonMarks",
        ])
          assert.deepEqual(copy[key], f[key], key);
        assert(!perkAction(f, "seasonChest", 1, "", now + 28 * 86400000));
      }
      (rows[id] ??= []).push(last);
    }
  assert.equal(reach[4], 36);
  console.log(mode, {
    reach,
    loss: loss.length,
    full: full.length,
    firstSeconds: [Math.min(...times), Math.max(...times)],
    casts: [Math.min(...casts), Math.max(...casts)],
    avg: Object.keys(rows).map((k) => [
      k,
      (rows[k].reduce((a, b) => a + b) / 12).toFixed(1),
    ]),
  });
}
assert.deepEqual(max.slice(1), Array(10).fill(3));
const { strength, recommend } = require("../app/growth.ts");
const army = modernize(upgrade(defense(45678)));
army.owned.fill(1);
const lineup = recommend(army);
assert.equal(new Set(lineup).size, 6);
assert(!lineup.includes(0));
assert(strength({ ...army, towers: lineup }) >= strength(army));
const saved = modernize(upgrade(defense(654321)));
assert(!perkAction(saved, "collectionChest", 0, "", now));
saved.seen.fill(1);
assert(perkAction(saved, "collectionChest", 2, "", now));
assert(!perkAction(saved, "collectionChest", 2, "", now));
console.log(
  "PASS 60 generals, replays, save restoration, checkpoint, reward limits",
  max,
);
