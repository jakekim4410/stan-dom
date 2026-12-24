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
const { defense, defend } = require("../app/siege.ts");
const { begin, advance, automatic } = require("../app/march.ts");
const {
  upgrade,
  modernize,
  perkAction,
  restoreFort,
} = require("../app/progress.ts");
const { firstOfficers } = require("../app/heroes.ts");
const { checkpoint, savedTurn, resumeBattle } = require("../app/checkpoint.ts");
const cache = new Map();
global.localStorage = {
  setItem: (k, v) => cache.set(k, v),
  getItem: (k) => cache.get(k),
  removeItem: (k) => cache.delete(k),
};
const now = 1789052000000;
const f = modernize(upgrade(defense(1000003), true));
const { id, slot } = firstOfficers[0];
const cmd = (name, i, path = "") => perkAction(f, name, i, path, now);
assert(cmd("firstOfficer", id, String(slot)));
const start = f.towers.slice(),
  base = begin(f, true);
for (const line of [
  "0,0,0,0,0,0",
  "1,2",
  "61,0,0,0,0,0",
  [...start, ...start].filter(Boolean).concat([0, 0, 0, 0]).join(),
])
  assert(!cmd("lineup", 0, line));
assert(!cmd("lineup", 2, start.join()));
assert(cmd("manualLineup", 0, start.join()));
assert(!cmd("prepare", 2, "1"));
assert(!cmd("prepare", 1, "4"));
assert(cmd("prepare", 1, "1"));
assert.equal(
  begin(f, true).attrs[slot].attack,
  Math.round(base.attrs[slot].attack * 1.1),
);
assert(cmd("prepare", 1, "2"));
assert.equal(
  begin(f, true).heroes[slot].hp,
  Math.round(base.heroes[slot].hp * 1.15),
);
assert(cmd("prepare", 1, "3"));
const g = begin(f, true);
assert.equal(g.attrs[slot].attack, base.attrs[slot].attack);
assert.equal(g.heroes[slot].hp, base.heroes[slot].hp);
assert.equal(g.heroes[slot].energy, base.heroes[slot].energy + 20);
assert.equal(begin({ ...f, mode: "raid" }, true).support, 0);
assert(!cmd("campaign", 1, "invalid"));
assert.equal(f.support, 3);
while (g.tick < 20) advance(f, g, automatic(g));
checkpoint(f, g);
assert.equal(savedTurn({ ...f, support: 1 }), 0);
assert.equal(resumeBattle(f).support, 3);
while (!g.end) advance(f, g, automatic(g));
assert(g.won);
assert(cmd("campaign", 1, g.events.join(",")));
assert.equal(f.support, 0);
assert.deepEqual(f.towers, start);
const bench = f.last;
assert(cmd("levelHero", bench));
assert.deepEqual(f.towers, start);
const line = [bench + 1, 0, 0, 0, 0, 0];
assert(cmd("lineup", 1, line.join()));
assert.deepEqual(f.towers, start);
assert(cmd("lineup", 0, line.join()));
assert(cmd("prepare", 2, "2"));
assert(cmd("stage", 1));
assert.equal(f.support, 0);
assert(cmd("prepare", 1, "1"));
const copy = restoreFort(f, now);
for (const key of [
  "support",
  "levels",
  "towers",
  "coins",
  "formations",
  "stage",
  "manualRewards",
])
  assert.deepEqual(copy[key], f[key], key);
f.free = 1;
assert(defend(f, "build", 0, "reserve"));
assert.deepEqual(f.towers, line);
f.stage = 150;
const loss = begin(f, true);
while (!loss.end) advance(f, loss, -1);
assert(!loss.won);
assert(cmd("campaign", 150, loss.events.join(",")));
assert.equal(f.support, 0);
console.log(
  "PASS formation validation, reserves, hero growth, support, replay, checkpoint, win and defeat",
);
const { land, route, distance, steer } = require("../app/roads.ts");
const forge = { x: 24, y: 46 },
  granary = { x: 76, y: 43 },
  tower = { x: 70, y: 72 },
  gate = { x: 49, y: 88 };
assert(distance(land(15, 61), { x: 15, y: 61 }) > 6);
assert(distance(land(80, 93), { x: 80, y: 93 }) > 6);
for (const a of [forge, granary, tower, gate])
  for (const b of [forge, granary, tower, gate]) {
    const path = route(a, b);
    assert.deepEqual(path.at(-1), b);
    let p = a;
    for (const to of path) {
      for (let i = 0; i <= 10; i++) {
        const x = p.x + ((to.x - p.x) * i) / 10,
          y = p.y + ((to.y - p.y) * i) / 10;
        assert(distance({ x, y }, land(x, y)) < 4);
      }
      p = to;
    }
  }
let position = { x: 49, y: 52 };
for (let i = 0; i < 40; i++) position = steer(position, -1, 0);
assert(position.x > 12 && position.x < 26);
console.log("PASS outpost paths and camp boundaries");

const camp = modernize(upgrade(defense(1000003), true));
const doCamp = (name, i, t = now) => perkAction(camp, name, i, "", t);
assert(perkAction(camp, "firstOfficer", id, String(slot), now));
assert(doCamp("appoint", id + 1));
assert(!doCamp("plan", 6));
for (let j = 1; j <= 5; j++) {
  assert(doCamp("plan", j));
  const test = begin(camp, true);
  assert.equal(begin(camp, false).plan, 0);
  for (const b of test.foes) {
    b.hp = b.max = 100000;
    b.delay = 0;
  }
  test.heroes[slot].hp = 100000;
  for (let t = 0; t < 165; t++) advance(camp, test, -1);
  assert(test.planTick > 0);
  if (j === 2) assert.equal(test.planTick, 160);
}
const restored = restoreFort(camp, now);
assert(
  restored.campRules && restored.plan === 5 && restored.officer === id + 1,
);
assert(!doCamp("sendScout", id));
camp.owned[3] = 1;
assert(doCamp("sendScout", 3));
assert(!doCamp("receiveScout", 0, now + 1799999));
assert(doCamp("receiveScout", 0, now + 1800000));
assert(!doCamp("receiveScout", 0, now + 1800000));
camp.cleared = 20;
assert(doCamp("chronicleGift", 0));
assert(!doCamp("chronicleGift", 0));
for (const hero of [3, 43, 25, 27, 60]) {
  const f = modernize(upgrade(defense(878)));
  f.owned[hero] = 1;
  f.towers = [hero + 1, 0, 0, 0, 0, 0];
  const g = begin(f, true);
  for (const b of g.foes) {
    b.hp = b.max = 100000;
    b.delay = 0;
  }
  g.heroes[0].energy = 100;
  advance(f, g, 0);
  const aim = g.aimId;
  while (g.banner > 12) advance(f, g, -1);
  assert.equal(g.contacts[0].i, aim);
  assert(g.waves.length > 0, "missing wave " + hero);
  const firstDamage = g.impact;
  for (let i = 0; i < 6; i++) advance(f, g, -1);
  assert(g.impact > firstDamage && g.contacts.length > 1 && !g.waves.length);
}
console.log(
  "PASS citadel tactics, appointments, save restoration, expedition, relics and successive impacts",
);
