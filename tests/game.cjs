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
guest.fort.legacy = true;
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
      data: { user: ["alice", "bob"].includes(token) ? { id: token } : null },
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
process.env.SUPABASE_SERVICE_ROLE_KEY = "offline-fixture";
const { POST } = require("../app/save/route.ts");
async function send(body, token = "alice", route = POST) {
  const r = await route(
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
  assert.deepEqual(
    first.save.fort.owned,
    require("../app/progress.ts").upgrade(structuredClone(guest.fort)).owned,
  );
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
  const { begin, advance } = require("../app/march.ts");
  const { upgrade, perkAction, restoreFort } = require("../app/progress.ts");
  const { draft } = require("../app/siege.ts");
  const now = Date.now(),
    army = upgrade(defense());
  for (let i = 1; i <= 10; i++) {
    const g = begin(army);
    let cast = 0;
    while (!g.end) advance(army, g, g.tick % 31 === 9 ? cast++ % 6 : -1);
    assert.ok(g.won, "mission " + i);
    assert.ok(perkAction(army, "march", i, g.events.join(","), now));
    assert.equal(army.stage, i + 1);
    if (army.choice) assert.ok(defend(army, "perk", draft(army)[0], ""));
  }
  assert.equal(restoreFort(army, now).stage, 11);
  const { styles } = require("../app/moves.ts");
  const { poseFor } = require("../app/paint.ts");
  const { points } = require("../app/doctrine.ts");
  const frames = require("../app/frames.json");
  assert.equal(frames.length, 600);
  assert.equal(new Set(styles.map((m) => m.name)).size, 60);
  assert.equal(new Set(styles.map((m) => m.poses.join(""))).size, 60);
  const v1 = upgrade(defense()),
    old = require("../app/legacyMarch.ts"),
    prev = old.begin(v1);
  while (!prev.end) old.advance(v1, prev, prev.tick === 8 ? 0 : -1);
  v1.history.push("march:1:" + prev.events.join(","));
  assert.equal(restoreFort(v1, now).stage, 2);
  for (let id = 0; id < 60; id++) {
    const f = upgrade(defense());
    f.owned[id] = 1;
    f.towers = [id + 1, 0, 0, 0, 0, 0];
    const g = begin(f),
      hero = g.heroes[0];
    g.foes.forEach((u) => (u.delay = 0));
    for (let i = 0; i < 10; i++) {
      advance(f, g, i ? -1 : 0);
      assert.equal(g.damage, 0);
    }
    advance(f, g);
    assert.equal(poseFor(hero, g.tick), 7);
    assert.ok(g.damage > 0, "impact " + id);
    for (let i = 0; i < 100; i++) {
      advance(f, g);
      assert.equal(hero.x, hero.home);
      assert.equal(hero.y, hero.base);
    }
    assert.ok(
      frames
        .slice(10 * id, 10 * id + 10)
        .every(([x, y, w, h]) => w > 40 && h > 65),
    );
  }
  const bow = upgrade(defense());
  bow.towers = [0, 0, 0, 0, 23, 0];
  const shot = begin(bow);
  shot.foes = shot.foes.slice(0, 1);
  while (!shot.incoming.length && !shot.end) advance(bow, shot);
  assert.ok(shot.incoming.length);
  while (shot.incoming[0].left > 1) {
    advance(bow, shot);
    assert.equal(shot.damage, 0);
  }
  advance(bow, shot);
  assert.ok(shot.damage > 0);
  const miss = begin(army);
  miss.foes = miss.foes.slice(0, 1);
  const h = miss.heroes[1],
    target = miss.foes[0];
  miss.heroes.forEach((u, i) => {
    if (i !== 1) u.hp = 0;
  });
  target.x = h.x + 70;
  target.y = h.y;
  advance(army, miss);
  assert.ok(h.wind);
  target.x += 300;
  while (h.wind) advance(army, miss);
  assert.equal(miss.damage, 0);
  assert.equal(points(army), 10);
  assert.ok(!perkAction(army, "learn", 15, "", now));
  for (const i of [12, 13, 14, 15, 4, 5, 6, 7, 0, 8])
    assert.ok(perkAction(army, "learn", i, "", now));
  assert.equal(points(army), 0);
  assert.ok(!perkAction(army, "learn", 9, "", now));
  assert.deepEqual(restoreFort(army, now).learned, army.learned);
  assert.ok(perkAction(army, "refund", 0, "", now));
  assert.equal(points(army), 10);
  console.log(
    "PASS: 600 cells, 60 unique skills, fixed formation, delayed impacts, miss, skill tree, v1 save",
  );
  // Forced ranged encounter with no friendly archers or casters.
  const front = upgrade(defense());
  front.towers = [25, 4, 3, 26, 13, 14];
  front.towers.forEach((n) => (front.owned[n - 1] = 1));
  front.stage = 3;
  const duel = begin(front),
    archer = duel.foes.find((u) => u.k === 2);
  archer.x = 650;
  archer.y = duel.heroes[1].y;
  archer.delay = 0;
  duel.foes = [archer];
  let defended = false,
    met = false;
  while (!duel.end) {
    advance(front, duel);
    defended ||= duel.heroes.some((h) => h.parry);
    met ||= archer.volleys === 2 && Math.abs(archer.x - duel.heroes[1].x) < 98;
  }
  assert.ok(defended && met && duel.won);
  const injured = begin(front),
    h1 = injured.heroes[1];
  h1.hp = 1;
  injured.foes[0].x = h1.x + 67;
  injured.foes[0].y = h1.y;
  injured.foes[0].wind = 1;
  injured.foes[0].target = 1;
  advance(front, injured);
  assert.ok(h1.dead > 0 && !h1.hp);
  for (let i = 0; i < 120; i++) advance(front, injured);
  assert.equal(h1.hp, 0);
  const lastStand = { ...front, stage: 10, towers: [28, 4, 0, 0, 0, 0] };
  const fight = begin(lastStand),
    [sage, fallen] = fight.heroes;
  fallen.hp = 0;
  fallen.dead = 1;
  fight.fallen.push(1);
  advance(lastStand, fight, 7);
  assert.equal(fallen.hp, 0);
  fight.foes.at(-1).delay = 0;
  advance(lastStand, fight);
  assert.equal(fallen.hp, 0);
  advance(lastStand, fight, 7);
  assert.equal(fallen.hp, Math.ceil(fallen.max * 0.3));
  assert.ok(sage.energy < 1);
  assert.deepEqual(fight.events, [37]);
  fallen.hp = 0;
  fallen.dead = 1;
  sage.energy = 100;
  fight.cool = 0;
  advance(lastStand, fight, 7);
  assert.equal(fallen.hp, 0);
  sage.hp = 0;
  advance(lastStand, fight, 7);
  assert.ok(fight.end && !fight.won && fight.life > 0);
  console.log("PASS: permanent death, manual boss rescue once, wipe defeat");
  for (let i = 0; i < 60; i++) {
    const reward = upgrade(defense());
    assert.ok(!perkAction(reward, "gift", i, "", now));
    require("../app/progress.ts").benefit(reward, now);
    const n = reward.owned[i];
    assert.ok(perkAction(reward, "gift", i, "", now));
    assert.equal(reward.owned[i], n + 1);
    assert.ok(!perkAction(reward, "gift", i, "", now));
  }
  const { accountFor, matches } = require("../app/shop/play.ts");
  const proof = {
    purchaseState: 0,
    obfuscatedExternalAccountId: accountFor("alice"),
    productId: "palace_festival",
  };
  assert.ok(matches(proof, "alice"));
  assert.ok(!matches(proof, "bob"));
  assert.ok(!matches({ ...proof, purchaseState: 2 }, "alice"));
  assert.ok(!matches({ ...proof, productId: "other" }, "alice"));
  const shop = require("../app/shop/route.ts");
  process.env.TOSS_MODE = "test";
  process.env.TOSS_CLIENT_KEY = "test_ck_fixture";
  process.env.TOSS_SECRET_KEY = "test_sk_fixture";
  process.env.VERCEL_ENV = "production";
  assert.equal((await shop.GET().json()).mode, "off");
  process.env.VERCEL_ENV = "development";
  const order = await send({ action: "prepare" }, "alice", shop.POST);
  assert.equal(order.price, 3900);
  const pay = {
    action: "confirm",
    orderId: order.orderId,
    amount: 3900,
    paymentKey: "fixture",
  };
  assert.equal(
    (await send({ ...pay, amount: 100 }, "alice", shop.POST)).status,
    400,
  );
  assert.equal((await send(pay, "bob", shop.POST)).status, 409);
  const originalFetch = global.fetch;
  global.fetch = async (url) =>
    url.endsWith("confirm")
      ? Response.json({
          ...pay,
          status: "DONE",
          totalAmount: 3900,
          balanceAmount: 3900,
          currency: "KRW",
        })
      : Response.json({ code: "NOT_FOUND_PAYMENT" }, { status: 404 });
  assert.equal((await send(pay, "alice", shop.POST)).owned, true);
  global.fetch = originalFetch;
  console.log(
    "PASS: melee vs archer, casualties, 60 gift selections, Google account binding and Toss mock checkout",
  );
  const league = require("../app/league/route.ts"),
    { today } = require("../app/heroes.ts"),
    { war } = require("../app/contest.ts");
  const post = (body, user) => send(body, user, league.POST);
  assert.equal(
    (await send({ version: 0, guest: fresh(), actions: [] }, "bob")).status,
    200,
  );
  for (const [nation, name] of ["alice", "bob"].entries()) {
    const join = { action: "join", nation, name, clan: "shu" };
    assert.equal((await post(join, name)).status, 200);
    assert.equal((await post(join, name)).status, 409);
    const run = {
      day: today(now),
      line: [25, 4, 3, 26, 23, 28],
      bolts: "",
      mode: 0,
      wave: 1,
    };
    for (const mode of [0, 1, 2 + nation, 2 + nation]) {
      assert.equal(
        (
          await post(
            {
              action: "score",
              run: { ...run, mode, wave: mode === 1 ? 3 : 1 },
            },
            name,
          )
        ).status,
        200,
      );
    }
    assert.equal(
      (await post({ action: "score", run: { ...run, bolts: "99999" } }, name))
        .status,
      409,
    );
  }
  const { board, day } = await (
    await league.GET(new Request("https://test.invalid/league"))
  ).json();
  assert.equal(board.records.length, 6);
  assert.deepEqual(war(board, day).owners.slice(0, 2), [0, 1]);
  console.log(
    "PASS: ten missions, replays, two nations, leaderboard, raid, invalid score rejection",
  );
  console.log(
    "PASS: 10,000 summons, combos, boss, migration, offline cap, restore and concurrent saves",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
