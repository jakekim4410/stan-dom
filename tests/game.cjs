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
assert.equal(bonds({ ...f, expanded: false }).common, 3);
assert.equal(bonds(f).common, 2);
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
      send({
        version: 1,
        receipt: "00000000-0000-4000-8000-00000000000" + i,
        actions: [["color", i]],
        gold: 999999,
      }),
    ),
  );
  assert.equal(writes.filter((r) => r.version === 2 && !r.conflict).length, 1);
  const winner = writes.findIndex((r) => r.version === 2) + 1;
  const repeated = await send({
    version: 1,
    receipt: "00000000-0000-4000-8000-00000000000" + winner,
    actions: [["color", winner]],
  });
  assert.equal(repeated.duplicate, true);
  assert.equal(repeated.version, 2);
  const restore = await send({ version: 0, actions: [], guest: fresh() });
  assert.equal(restore.version, 2);
  assert.equal(restore.save.gold, guest.gold);
  assert.equal(restore.save.fort.wave, 4);
  const stale = await send({ version: 1, actions: [["build", 2, "draw"]] });
  assert.equal(stale.conflict, true);
  assert.equal(stale.save.fort.draws, 3);
  const { begin, advance, boonReady, replayMatch } = require("../app/march.ts");
  const { upgrade, perkAction, restoreFort } = require("../app/progress.ts");
  const { draft } = require("../app/siege.ts");
  const now = Date.now(),
    army = upgrade(defense());
  const firsts = new Set();
  for (let seed = 1; seed <= 45; seed++) {
    const f = upgrade(defense(seed));
    firsts.add(f.last);
    assert.equal(f.towers.filter(Boolean).length, 1);
    assert.equal(f.seen.filter(Boolean).length, 1);
    assert.equal(
      f.owned.reduce((s, n) => s + n, 0),
      1,
    );
    assert.deepEqual(restoreFort(f, now).towers, f.towers);
    const g = replayMatch(f, "");
    assert.ok(g.won);
    assert.ok(perkAction(f, "march", 1, "", now));
    assert.equal(f.towers.filter(Boolean).length, 2);
    assert.deepEqual(restoreFort(f, now).towers, f.towers);
    const owned = f.owned.slice();
    perkAction(f, "stage", 1, "", now);
    perkAction(f, "march", 1, "", now);
    assert.deepEqual(f.owned, owned);
  }
  assert.deepEqual(firsts, new Set(require("../app/heroes.ts").pools[1]));
  const historical = require("../app/guardReplay.ts"),
    former = defense(71);
  historical.enlist(former);
  former.history.push("update:0:");
  assert.ok(historical.complete(former, 1, ""));
  former.history.push("guard:1:", "learn:12:");
  former.learned = [12];
  const migrated = upgrade(structuredClone(former)),
    restored = restoreFort(migrated, now);
  assert.deepEqual(restored.owned, former.owned);
  assert.deepEqual(restored.towers, former.towers);
  assert.deepEqual(restored.learned, migrated.learned);
  assert.equal(restored.stage, 2);
  const support = { ...army, towers: [0, 4, 3, 0, 0, 0] },
    rescueLine = begin(support);
  const [, guan, zhang] = rescueLine.heroes,
    invader = rescueLine.foes[0];
  rescueLine.foes = [invader];
  invader.x = zhang.x + 68;
  invader.y = zhang.y;
  invader.hp = invader.max = 2000;
  zhang.hp = 100;
  let helping = false;
  for (let t = 0; t < 32; t++) {
    advance(support, rescueLine);
    helping ||= guan.assist === zhang.i;
  }
  assert.ok(
    helping &&
      guan.y > guan.base + 50 &&
      guan.target === 0 &&
      invader.hp < invader.max &&
      zhang.hp > 0,
  );
  const orders = begin(army);
  advance(army, orders, 20);
  assert.equal(orders.focus, 0);
  assert.equal(orders.order, 10);
  while (!orders.end) advance(army, orders);
  assert.equal(
    replayMatch(army, orders.events.join(",")).damage,
    orders.damage,
  );
  console.log(
    "PASS: 45 origins, 15 random starters, first wins, historical army, Guan Yu crosses to save Zhang Fei, focus replay",
  );
  for (let i = 1; i <= 10; i++) {
    const g = begin(army);
    let cast = 0;
    while (!g.end)
      advance(
        army,
        g,
        boonReady(g)
          ? 11
          : g.warning > 0 && g.tick >= g.nextOrder
            ? 9
            : g.tick % 31 === 9
              ? cast++ % 6
              : -1,
      );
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
  const { signature, explain } = require("../app/doctrine.ts");
  assert.equal(
    new Set(Array.from({ length: 70 }, (_, id) => signature(id))).size,
    70,
  );
  for (let id = 0; id < 70; id++)
    assert.equal(explain(id).split(" · ").filter(Boolean).length, 3);
  assert.equal(new Set(styles.map((m) => m.name)).size, 70);
  assert.equal(new Set(styles.map((m) => m.poses.join(""))).size, 70);
  const v1 = defense();
  historical.enlist(v1);
  v1.history.push("update:0:");
  const old = require("../app/legacyMarch.ts"),
    prev = old.begin(v1);
  while (!prev.end) old.advance(v1, prev, prev.tick === 8 ? 0 : -1);
  v1.history.push("march:1:" + prev.events.join(","));
  assert.equal(restoreFort(v1, now).stage, 2);
  for (let id = 0; id < 70; id++) {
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
      assert.ok(
        hero.x >= 50 && hero.x <= 935 && hero.y >= 185 && hero.y <= 460,
      );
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
  const miss = begin({ ...army, towers: [0, 4, 0, 0, 0, 0] });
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
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    assert.ok(perkAction(army, "learn", i, "", now));
  assert.equal(points(army), 0);
  assert.ok(!perkAction(army, "learn", 10, "", now));
  assert.deepEqual(restoreFort(army, now).learned, army.learned);
  assert.ok(perkAction(army, "refund", 0, "", now));
  assert.equal(points(army), 10);
  console.log(
    "PASS: 600 cells, 70 unique skills, mobile formation, delayed impacts, miss, skill tree, v1 save",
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
    met ||=
      archer.volleys >= 1 &&
      duel.heroes.some((h) => Math.abs(archer.x - h.x) < 98);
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
  for (let i = 0; i < 70; i++) {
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
  const {
      supply,
      idleFood,
      sweepFood,
      capMinutes,
    } = require("../app/logistics.ts"),
    { deliver } = require("../app/product.ts");
  const longSave = upgrade(defense(55));
  const start = now - 86400000;
  assert.ok(perkAction(longSave, "march", 1, "", start));
  assert.ok(perkAction(longSave, "patrol", 1, "", start));
  for (let n = 1; n <= 2400; n++)
    assert.ok(perkAction(longSave, "collect", 0, "", start + n * 30000));
  assert.ok(JSON.stringify(longSave).length > 59000);
  const longRestore = restoreFort(longSave, now);
  assert.equal(longRestore.coins, longSave.coins);
  assert.deepEqual(longRestore.owned, longSave.owned);
  console.log("PASS: 2,400 patrol records restored with full food and roster");
  const trialFort = upgrade(defense(87));
  const trialTime = now - 8 * 86400000;
  assert.equal(perkAction(trialFort, "path", 1, "", trialTime), false);
  assert.ok(perkAction(trialFort, "march", 1, "", trialTime));
  assert.ok(perkAction(trialFort, "feat", 0, "", trialTime));
  assert.equal(perkAction(trialFort, "feat", 0, "", trialTime), false);
  assert.ok(perkAction(trialFort, "path", 1, "", trialTime));
  for (let d = 1; d <= 7; d++) {
    const at = trialTime + d * 86400000,
      day = require("../app/heroes.ts").today(at);
    assert.ok(perkAction(trialFort, "checkin", day, "", at));
    assert.equal(perkAction(trialFort, "checkin", day, "", at), false);
  }
  const revFort = restoreFort(trialFort, now);
  for (const k of ["days", "claims", "coins", "free", "route"])
    assert.deepEqual(revFort[k], trialFort[k]);
  const armyTrial = structuredClone(trialFort);
  armyTrial.cleared = 10;
  armyTrial.towers = [25, 4, 3, 26, 23, 28];
  armyTrial.levels.fill(15);
  const {
    trialTeam,
    automatic: autoTrial,
    replayMatch: verifyTrial,
  } = require("../app/march.ts");
  const trialArmy = trialTeam(armyTrial),
    trialMatch = begin(trialArmy);
  while (!trialMatch.end) advance(trialArmy, trialMatch, autoTrial(trialMatch));
  const trialLog = trialMatch.events.join(",");
  assert.ok(verifyTrial(trialArmy, trialLog)?.won);
  assert.ok(perkAction(armyTrial, "trial", 1, trialLog, now));
  assert.equal(perkAction(armyTrial, "trial", 1, trialLog, now), false);
  assert.equal(perkAction(armyTrial, "trial", 2, "malformed", now), false);
  console.log(
    "PASS: seven check-ins, feats, specialization replay, tower reward once",
  );
  const camp = upgrade(defense(88));
  const dayStart = Math.floor(now / 86400000) * 86400000;
  assert.equal(perkAction(camp, "patrol", 1, "", dayStart), false);
  assert.ok(perkAction(camp, "march", 1, "", dayStart));
  assert.equal(camp.cleared, 1);
  assert.equal(idleFood(camp, dayStart + 36e6), 960);
  const at = dayStart + 60000,
    bal = camp.coins;
  assert.ok(perkAction(camp, "patrol", 1, "", at));
  assert.equal(camp.coins, bal + 2);
  assert.equal(idleFood(camp, at + 60000), 0);
  assert.equal(sweepFood(camp, at + 29999), 0);
  assert.equal(sweepFood(camp, at + 30000), 30);
  assert.equal(sweepFood(camp, at + 36000000), 990);
  assert.ok(perkAction(camp, "collect", 0, "", at + 30000));
  assert.ok(perkAction(camp, "return", 0, "", at + 60000));
  assert.equal(camp.coins, bal + 62);
  assert.ok(perkAction(camp, "mission", 0, "", at + 60001));
  assert.equal(camp.coins, bal + 562);
  assert.equal(perkAction(camp, "mission", 0, "", at + 60002), false);
  assert.equal(restoreFort(camp, at + 66000).coins, camp.coins);
  assert.equal(perkAction(camp, "entitlement", 0, "starter", now), false);
  assert.ok(deliver(camp, "starter", now));
  assert.equal(deliver(camp, "starter", now), false);
  assert.equal(camp.coins, bal + 1762);
  assert.ok(deliver(camp, "supply", now));
  assert.equal(supply(camp, now), 45);
  assert.equal(supply(camp, now + 30 * 86400000), 30);
  assert.ok(deliver(camp, "lord", now));
  assert.equal(capMinutes(camp), 960);
  assert.ok(perkAction(camp, "formation", 4, "", now));
  assert.ok(perkAction(camp, "deploy", 4, "", now));
  const oldV3 = upgrade({ ...defense(76), expanded: false, history: [] });
  oldV3.reform = false;
  oldV3.history = ["expedition:0:", "advance:1:"];
  assert.ok(require("../app/march.ts").complete(oldV3, 1, ""));
  const recovered = restoreFort(upgrade(oldV3), now);
  assert.equal(recovered.cleared, 1);
  assert.deepEqual(recovered.owned, oldV3.owned);
  console.log(
    "PASS: rest and patrol exclusivity, daily cap, first-win migration, one-time delivery, expiry and formation",
  );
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
  const startOrder = await send(
    { action: "prepare", product: "starter" },
    "alice",
    shop.POST,
  );
  assert.equal(startOrder.price, 1100);
  assert.equal(
    (await send({ ...pay, product: "starter" }, "alice", shop.POST)).status,
    400,
  );
  assert.equal(
    (await send({ action: "prepare", product: "fake" }, "alice", shop.POST))
      .status,
    400,
  );
  global.fetch = async () =>
    Response.json({
      status: "DONE",
      totalAmount: 1100,
      balanceAmount: 1100,
      orderId: startOrder.orderId,
      currency: "KRW",
    });
  const rewardSave = await send(
    {
      version: 2,
      actions: [
        ["entitlement", 0, "starter"],
        ["entitlement", 0, "starter"],
      ],
    },
    "alice",
  );
  assert.deepEqual(rewardSave.save.fort.paid, ["starter"]);
  assert.equal(rewardSave.save.fort.coins, restore.save.fort.coins + 1200);
  global.fetch = originalFetch;
  console.log(
    "PASS: melee vs archer, casualties, 70 gift selections, Google account binding and Toss mock checkout",
  );
  const redeemed = await send({
    version: rewardSave.version,
    actions: [["gift", 60, "reserve"]],
  });
  assert.equal(redeemed.save.fort.ticket, false);
  const resetRequest = {
    version: redeemed.version,
    actions: [],
    reset: "RESET_GAME",
  };
  assert.equal((await send(resetRequest, "wrong")).status, 401);
  assert.equal((await send({ ...resetRequest, version: 1 })).status, 409);
  assert.equal(
    (await send({ ...resetRequest, actions: [["color", 1]] })).status,
    409,
  );
  const restarted = await send(resetRequest);
  assert.equal(restarted.status, 200);
  assert.equal(restarted.save.fort.choosingFirst, true);
  assert.equal(restarted.save.fort.cleared, 0);
  assert.equal(restarted.save.fort.coins, 20);
  assert.equal(restarted.save.fort.ticket, true);
  assert.equal(restarted.save.fort.signupAt, redeemed.save.fort.signupAt);
  const guestReset = require("../app/restart.ts").restartGame();
  assert.ok(!guestReset.fort.ticket);
  assert.equal(restarted.save.fort.free, guestReset.fort.free);
  assert.deepEqual(restarted.save.fort.paid, ["starter"]);
  assert.equal((await send(resetRequest)).status, 409);
  const selected = await send({
    version: restarted.version,
    actions: [["firstOfficer", 44, "5"]],
  });
  assert.deepEqual(selected.save.fort.towers, [0, 0, 0, 0, 0, 45]);
  assert.equal(selected.save.fort.ticket, true);
  const chosen = await send({
    version: selected.version,
    actions: [["gift", 61, "reserve"], ["gift", 60, "reserve"]],
  });
  assert.equal(chosen.save.fort.ticket, false);
  assert.equal(chosen.save.fort.owned[61], 1);
  assert.equal(chosen.save.fort.owned[60], 0);
  const reloaded = await send({ version: 0, actions: [], guest: fresh() });
  assert.equal(reloaded.save.fort.ticket, false);
  console.log(
    "PASS: renewed officer choice once, account reset, stale and duplicate rejection, entitlement retention and reselection",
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
