const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  ts = require("typescript");
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (m, file) =>
    m._compile(
      ts.transpileModule(fs.readFileSync(file, "utf8"), {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
          module: ts.ModuleKind.CommonJS,
          esModuleInterop: true,
        },
      }).outputText,
      file,
    );
const { defense, defend, construct, draft } = require("../app/siege.ts");
const {
  modernize,
  upgrade,
  perkAction,
  restoreFort,
} = require("../app/progress.ts");
const { oaths, forms } = require("../app/oath.ts");
const { begin, advance, automatic, replayMatch } = require("../app/march.ts");
const { tier, weekOf, today, side } = require("../app/heroes.ts");
const now = Date.now(),
  week = weekOf(today(now));
const make = () => modernize(upgrade(defense(1243), true));
for (const [idx, o] of oaths.entries()) {
  const f = make();
  f.towers = [...o.ids.map((i) => i + 1), 0, 0, 0, 0, 0, 0].slice(0, 6);
  f.owned.fill(1);
  f.stage = 10;
  assert(forms(f).includes(o));
  const g = begin(f, true);
  for (const h of g.heroes) if (h.hp) h.energy = 100;
  for (const e of g.foes) {
    e.delay = 0;
    e.hp = e.max = 5000;
  }
  advance(f, g, 0);
  assert.equal(g.oath, idx);
  for (let t = 0; t < 10; t++) advance(f, g);
  assert(g.oathUsed && g.impact > 0);
  assert.equal(begin(f, false).dynasty, false);
}
const f = make();
assert(perkAction(f, "firstOfficer", 15, "1", now));
for (let i = 1; i <= 4; i++) {
  if (f.choice) assert(defend(f, "perk", draft(f)[0], ""));
  const g = begin(f, true);
  while (!g.end) advance(f, g, automatic(g));
  assert(g.won);
  assert.deepEqual(replayMatch(f, g.events.join(","), true), g);
  assert(perkAction(f, "campaign", i, g.events.join(","), now));
}
assert.equal(f.rareOrders, 1);
assert(defend(f, "build", 0, "rareOrder"));
assert(tier(f.last) >= 1);
assert(!defend(f, "build", 0, "rareOrder"));
assert(perkAction(f, "visitor", 0, "", now));
const restored = restoreFort(f, now);
for (const key of [
  "owned",
  "towers",
  "mythPity",
  "historyQuest",
  "coins",
  "free",
  "rareOrders",
  "cleared",
])
  assert.deepEqual(restored[key], f[key], key);
assert(!perkAction(f, "visitor", 0, "", now));
assert(!perkAction(f, "spotlight", week, "", now));
f.dispatchWeek = week;
f.dispatchGoals = [1, 2, 3];
for (const tag of ["spotlight", "weeklyGuest"]) {
  assert(perkAction(f, tag, week, "", now));
  assert.equal(tier(f.last), 3);
  assert(!perkAction(f, tag, week, "", now));
  assert(!perkAction(f, tag, week + 7, "", now));
}
f.free = 1500;
f.banner = 1;
for (let j = 0; j < 1200; j++) {
  const due = f.mythPity === 79;
  assert(construct(f, 0, "reserve"));
  assert.equal(side(f.last, true), 1);
  if (due) assert.equal(tier(f.last), 4);
  assert(f.mythPity < 80 && f.pity < 10);
}
f.coins = 5000;
f.merits[15] = 100;
for (let j = 0; j < 5; j++) assert(perkAction(f, "ascend", 15, String(j), now));
assert(!perkAction(f, "ascend", 15, "5", now));
const React = require("react"),
  { renderToStaticMarkup } = require("react-dom/server");
const components = require("../app/council.tsx");
for (const c of Object.values(components)) {
  const markup = renderToStaticMarkup(
    React.createElement(c, { f, now, change() {}, show() {}, visit() {} }),
  );
  assert(!markup.includes("NaN"));
}
console.log(
  "PASS 9 team finishers, 5 ascensions, 1200 banner draws, weekly grants, SSR, opening replay and guest recovery",
);
const { chronicle, seasonNo } = require("../app/campaign.ts");
const { scenarios } = require("../app/oath.ts");
for (let j = 0; j < 4; j++) {
  const s = make(),
    stamp = now + j * 28 * 86400000,
    season = seasonNo(stamp);
  s.stage = 5;
  s.towers = [...scenarios[season % 4].ids.map((x) => x + 1), 0, 0, 0, 0].slice(
    0,
    6,
  );
  const g = begin(s, true);
  g.won = true;
  chronicle(s, g, stamp);
  chronicle(s, g, stamp);
  assert.equal(s.seals, 15);
  assert.equal(s.free, 3);
}
const old = upgrade(defense(1243), true);
old.epic = true;
old.history.push("awakening:0:");
assert(perkAction(old, "firstOfficer", 15, "1", now));
assert(perkAction(old, "campaign", 1, "", now));
const before = old.free;
modernize(old);
assert.equal(restoreFort(old, now).free, before);
assert.equal(restoreFort(old, now).dynasty, true);
const gift = make();
gift.cleared = 10;
for (let i = 0; i < 3; i++) {
  assert(perkAction(gift, "visitor", i, "", now));
  assert(!perkAction(gift, "visitor", i, "", now));
}
assert.equal(gift.owned[27], 1);
console.log("PASS seasonal rewards once, historic rule migration, 3 visits");
