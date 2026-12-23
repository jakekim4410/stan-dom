// Run with node tests/game.cjs. No external services or credentials are used.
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
const { defense, stats, defend, settle, bonds } = require("../app/siege.ts");
const { fresh, collect } = require("../app/world.ts");
const { apply } = require("../app/engine.ts");
const f = defense();
f.owned[4] = f.owned[8] = 1;
assert.equal(defend(f, "build", 0, "4"), 1);
assert.equal(defend(f, "build", 1, "8"), 1);
assert.equal(bonds(f).common, 3);
assert.equal(stats(1, f).damage, 24);
for (let seed = 1; seed <= 100; seed++) {
  const a = defense(seed);
  a.coins = 4000;
  for (let j = 0; j < 100; j++) {
    assert.ok(defend(a, "build", 2, "draw"));
    assert.ok(a.pity < 10);
  }
  assert.equal(
    a.owned.reduce((a, b) => a + b),
    101,
  );
  assert.equal(defend(a, "build", 2, "draw"), 0);
}
const guest = fresh();
for (let i = 0; i < 3; i++) apply(guest, ["build", 2, "draw"], 1);
for (let i = 1; i <= 3; i++) {
  apply(guest, ["clear", i, "50,180,310,440"], 1);
  assert.equal(guest.fort.wave, i + 1);
}
assert.ok(guest.fort.choice);
assert.equal(settle(guest.fort, 3, ""), 0);
apply(guest, ["perk", 0], 1);
assert.equal(guest.fort.buff[0], 1);
const offline = fresh();
offline.work = 0;
collect(offline, 9 * 3600000);
assert.equal(offline.bag[0], 480);
const storage = new Map();
const mock = {
  auth: {
    getUser: async (token) => ({
      data: { user: token === "alice" ? { id: "alice" } : null },
    }),
  },
  storage: {
    from: () => ({
      list: async (dir) => ({
        data: [...storage.keys()]
          .filter((k) => k.startsWith(dir + "/"))
          .sort()
          .reverse()
          .map((k) => ({ name: k.split("/")[1] })),
      }),
      download: async (key) => ({ data: new Blob([storage.get(key)]) }),
      upload: async (key, value) => {
        if (storage.has(key)) return { error: { message: "duplicate" } };
        storage.set(key, value);
        return {};
      },
      remove: async (keys) => keys.forEach((k) => storage.delete(k)),
    }),
  },
};
const id = require.resolve("@supabase/supabase-js");
require.cache[id] = { exports: { createClient: () => mock } };
const { POST } = require("../app/save/route.ts");
async function send(body, token = "alice") {
  const r = await POST(
    new Request("https://test.invalid/save", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "https://test.invalid",
        authorization: "Bearer " + token,
      },
      body: JSON.stringify(body),
    }),
  );
  return { status: r.status, ...(await r.json()) };
}
(async () => {
  assert.equal((await send({}, "wrong")).status, 401);
  const first = await send({ version: 0, guest, actions: [] });
  assert.equal(first.version, 1);
  assert.equal(first.save.fort.wave, 4);
  assert.deepEqual(first.save.fort.owned, guest.fort.owned);
  const writes = await Promise.all(
    [1, 2].map((i) =>
      send({ version: 1, actions: [["color", i]], gold: 999999 }),
    ),
  );
  assert.equal(writes.filter((r) => r.version === 2 && !r.conflict).length, 1);
  const restore = await send({ version: 0, actions: [], guest: fresh() });
  assert.equal(restore.version, 2);
  assert.equal(restore.save.gold, guest.gold);
  assert.equal(restore.save.fort.wave, 4);
  const stale = await send({ version: 1, actions: [["build", 2, "draw"]] });
  assert.equal(stale.conflict, true);
  assert.equal(stale.save.fort.draws, 3);
  console.log(
    "PASS: 10,000 summons, combos, boss, migration, offline cap, restore and concurrent saves",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
