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
for (const epic of [false, true]) {
  let wins = 0,
    starts = [],
    totals = [],
    gaps = [];
  for (let i = 1; i <= 60; i++) {
    const f = upgrade(defense(i * 773));
    f.epic = epic;
    const g = begin(f);
    while (!g.end) advance(f, g, automatic(g));
    wins += +g.won;
    const squad = upgrade(defense(87));
    squad.epic = epic;
    squad.stage = 20;
    squad.towers = [25, 4, 3, 26, 23, 28];
    squad.levels.fill(1 + (i % 7));
    squad.learned = Array.from({ length: i % 30 }, (_, k) => k);
    const b = begin(squad),
      times = [];
    while (!b.end) {
      const a = automatic(b);
      advance(squad, b, a);
      if (b.banner === 22) times.push(b.tick / 20);
    }
    if (times.length) starts.push(times[0]);
    totals.push(times.length);
    for (let j = 1; j < times.length; j++) gaps.push(times[j] - times[j - 1]);
    assert.equal(replayMatch(squad, b.events.join(","))?.damage, b.damage);
  }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  console.log({
    epic,
    wins,
    first: mean(starts),
    casts: mean(totals),
    gap: Math.min(...gaps),
  });
  if (epic) {
    assert.equal(wins, 60);
    assert.ok(mean(starts) >= 6);
    assert.ok(Math.min(...gaps) >= 5.9);
  }
}
const { modernize, perkAction, restoreFort } = require("../app/progress.ts");
const { strength, threshold } = require("../app/growth.ts");
const { savedTurn, checkpoint, resumeBattle } = require("../app/checkpoint.ts");
const { post, audience, company } = require("../app/company.ts");
const now = Date.now();
{
  const { firstOfficers, formationOrder, tier } = require("../app/heroes.ts");
  for (const { id } of firstOfficers)
    for (const slot of formationOrder) {
      const f = modernize(upgrade(defense(849), true));
      assert.equal(tier(id), 0);
      assert.equal(restoreFort(f, now).choosingFirst, true);
      assert.equal(perkAction(f, "firstOfficer", 43, String(slot), now), false);
      assert.equal(perkAction(f, "firstOfficer", id, "6", now), false);
      assert.ok(perkAction(f, "firstOfficer", id, String(slot), now));
      assert.equal(f.towers[slot], id + 1);
      assert.equal(
        f.owned.reduce((a, b) => a + b),
        1,
      );
      assert.equal(perkAction(f, "firstOfficer", id, "0", now), false);
      const battle = begin(f);
      while (!battle.end) advance(f, battle, automatic(battle));
      assert.ok(battle.won);
      assert.ok(perkAction(f, "march", 1, battle.events.join(","), now));
      assert.equal(tier(f.last), 1);
      const restored = restoreFort(f, now);
      for (const key of ["owned", "towers", "seen", "choosingFirst", "cleared"])
        assert.deepEqual(restored[key], f[key]);
    }
  const old = modernize(upgrade(defense(849)));
  assert.equal(perkAction(old, "firstOfficer", 15, "1", now), false);
  console.log(
    "PASS: common officer choices, 18 deployments, first victory, replay and legacy lock",
  );
}
const s = modernize(upgrade(defense(42)));
const main = s.towers.find(Boolean) - 1;
assert.equal(threshold(s, main).ok, false);
assert.ok(perkAction(s, "march", 1, "", now));
assert.ok(threshold(s, main).ok);
const start = strength(s);
assert.ok(perkAction(s, "ascend", main, "0", now));
assert.ok(strength(s) > start);
assert.equal(perkAction(s, "ascend", main, "0", now), false);
assert.ok(perkAction(s, "art", 0, "", now));
assert.ok(perkAction(s, "banner", 2, "", now));
assert.ok(perkAction(s, "feat", 0, "", now));
assert.ok(defend(s, "build", 0, "draw"));
const { side } = require("../app/heroes.ts");
assert.equal(side(s.last), 1);
const restored = restoreFort(s, now);
for (const k of [
  "stage",
  "merits",
  "asc",
  "arts",
  "owned",
  "coins",
  "banner",
  "seals",
  "epic",
])
  assert.deepEqual(restored[k], s[k], k);
global.localStorage = {
  setItem(k, v) {
    this[k] = v;
  },
  getItem(k) {
    return this[k];
  },
  removeItem(k) {
    delete this[k];
  },
};
const match = begin(s);
for (let i = 0; i < 98; i++) advance(s, match, i === 20 ? 8 : -1);
checkpoint(s, match);
assert.equal(savedTurn(s), 98);
const loaded = resumeBattle(s);
assert.equal(match.damage, loaded.damage);
assert.deepEqual(match.events, loaded.events);
const users = ["a", "b", "c"].map((id, i) => ({
  id,
  nation: i === 2 ? 2 : 1,
  clan: "army",
}));
const board = { players: users, records: [] };
assert.ok(
  post(
    board,
    users[0],
    { action: "chat", scope: "clan", text: "출정" },
    1,
    now,
    [],
  ),
);
assert.equal(audience(board, users[1].id).messages.length, 1);
assert.equal(audience(board, users[2].id).messages.length, 0);
assert.equal(audience(board).messages.length, 0);
assert.ok(post(board, users[0], { action: "muster" }, 1, now, []));
assert.equal(post(board, users[0], { action: "muster" }, 1, now, []), false);
assert.equal(company(board, users[0]).points, 1);
console.log(
  "PASS: awakening, recruitment, migration, combat resume, guild isolation and daily check-in",
);

const { motion, summon } = require("../app/signature.ts");
const { lines } = require("../app/lines.ts");
const { recordings } = require("../app/recordings.ts");
assert.equal(new Set(recordings).size, 57);
assert.ok(lines[51].includes("태워"));
for (let i = 0; i <= 6; i++)
  assert.ok(fs.statSync("public/omen" + i + ".webp").size > 10000);

assert.equal(new Set(lines).size, 70);
const tracks = new Set(),
  patterns = new Set();
for (let id = 0; id < 70; id++) {
  if (recordings.includes(id))
    assert.ok(fs.statSync("public/audio/cast/" + id + ".mp3").size > 1024);
  tracks.add(
    JSON.stringify(Array.from({ length: 22 }, (_, i) => motion(id, i))),
  );
  let previous = 0;
  for (let rank = 0; rank <= 5; rank++) {
    const f = modernize(upgrade(defense(87)));
    f.towers = [id + 1, 0, 0, 0, 0, 0];
    f.owned[id] = 1;
    f.asc[id] = rank;
    const g = begin(f);
    for (const e of g.foes) {
      e.delay = 0;
      e.hp = e.max = 4000;
    }
    g.heroes[0].energy = 100;
    advance(f, g, 0);
    assert.equal(g.banner, 22);
    for (let i = 0; i < 9; i++) advance(f, g);
    assert.equal(g.damage, 0);
    advance(f, g);
    assert.ok(
      g.impact > previous,
      id + " " + rank + " " + g.impact + " vs " + previous,
    );
    previous = g.impact;
    const calls = [];
    const c = new Proxy(
      { globalAlpha: 1, createRadialGradient: () => ({ addColorStop() {} }) },
      { get: (obj, k) => obj[k] ?? ((...args) => calls.push([k, ...args])) },
    );
    for (const phase of [3, 8, 10, 12, 16, 20])
      summon(
        c,
        id,
        rank,
        phase,
        false,
        { x: 60, y: 300 },
        { x: 620, y: 300 },
        [{ x: 680, y: 206 }],
        (n) => ({ src: n }),
      );
    patterns.add(JSON.stringify(calls));
  }
}
assert.equal(tracks.size, 70);
assert.equal(patterns.size, 420);
console.log(
  "PASS: 70 unique motion tracks, 420 distinct geometry traces, 70 lines, 57 Korean clips and increasing damage across every awakening",
);

// A cast at either edge must not move the battlefield or detach the hit from the target.
{
  const { paint } = require("../app/paint.ts");
  const { ground } = require("../app/ground.ts");
  global.Image = class {
    complete = true;
    naturalWidth = 512;
  };
  global.Path2D = class {};
  for (const [x, y] of [
    [50, 195],
    [935, 444],
  ]) {
    const f = modernize(upgrade(defense(87)));
    f.towers = [4, 0, 0, 0, 0, 0];
    const g = begin(f);
    const victim = g.foes[0];
    Object.assign(victim, { x: x + 3, y: y + 1, delay: 0 });
    Object.assign(g, {
      origin: 0,
      casterId: 3,
      epic: true,
      banner: 12,
      freeze: 4,
      shake: 12,
      impactCount: 1,
      impactX: x,
      impactY: y - 48,
      contacts: [{ i: victim.i, x, y: y - 48 }],
    });
    for (const low of [false, true]) {
      let depth = 0;
      const offsets = [];
      const ctx = new Proxy(
        {
          globalAlpha: 1,
          save() {
            depth++;
          },
          restore() {
            depth--;
          },
          scale() {
            assert.ok(depth > 1);
          },
          translate(tx, ty) {
            assert.ok(depth > 1);
            offsets.push([tx, ty]);
          },
          createRadialGradient: () => ({ addColorStop() {} }),
        },
        { get: (obj, k) => obj[k] ?? (() => {}) },
      );
      paint(ctx, g, 10, false, low);
      assert.equal(depth, 0);
      assert.ok(ground(y) > 220 && ground(y) < 420);
      for (const dy of [0, -48])
        assert.ok(offsets.some(([a, b]) => a === x && b === ground(y) + dy));
    }
  }
  delete global.Image;
  delete global.Path2D;
  console.log(
    "PASS: fixed camera and matched feet and impact at both battlefield edges",
  );
}

const local = require("../app/localSpeech.ts");
const opts = { reader: "", pace: 100, voice: 85 };
const utterances = [],
  packets = [];
global.document = { hidden: false };
global.window = {
  speechSynthesis: {
    getVoices: () => [
      { name: "English", lang: "en-US", localService: true },
      { name: "Remote", lang: "ko-KR", localService: false },
      { name: "기기", lang: "ko-KR", localService: true },
    ],
    speak: (a) => utterances.push(a),
    cancel: () => {},
  },
};
global.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
  }
};
assert.deepEqual(local.listKorean(), ["기기"]);
for (let i = 0; i < 70; i++) {
  if (i === 42) continue;
  assert.ok(local.sayKorean(i, opts, () => {}));
  const a = utterances.at(-1);
  assert.equal(a.text, lines[i]);
  assert.equal(a.voice.name, "기기");
  assert.equal(a.lang, "ko-KR");
  a.onend();
}
assert.equal(utterances.length, 69);
global.window = {
  STAN_KO_VOICES: ["offline"],
  ReactNativeWebView: { postMessage: (v) => packets.push(JSON.parse(v)) },
};
assert.ok(local.sayKorean(3, opts, () => {}));
assert.equal(packets[0].action, "say");
assert.equal(packets[0].line, lines[3]);
local.cancelLine();
assert.equal(packets[1].action, "stop");
global.window = {};
assert.equal(
  local.sayKorean(3, opts, () => {}),
  false,
);
local.cancelLine();
console.log(
  "PASS: local Korean only, 69 caption matches, Android bridge and offline fallback",
);
const mixer = require("../app/mixer.ts");
assert.equal(mixer.defaults.dialogue, "text");
assert.equal(mixer.speak(60, true), false);
assert.equal(mixer.speak(4, true), false);
const legacyMix = mixer.loadMix({ dialogue: "cast", music: 24, effect: 49 });
assert.equal(legacyMix.dialogue, "text");
assert.equal(legacyMix.music, 24);
assert.equal(legacyMix.effect, 49);
global.document.documentElement = { classList: { toggle() {} } };
mixer.configure(mixer.loadMix({ ...legacyMix, dialogue: "cast" }));
for (let id = 0; id < 70; id++)
  assert.equal(mixer.canHear(id), recordings.includes(id));
assert.ok(mixer.canHear(51));
console.log(
  "PASS: subtitle default and opt-in voice, no automatic system speech, missing clips have captions",
);

{
  const { scores, flourish } = require("../app/choreography.ts");
  assert.equal(scores.length,70);
  const tracks=scores.map((_,id)=>JSON.stringify(Array.from({length:16},(_,i)=>flourish(id,Math.max(0,8-i),8,16-i))));
  assert.equal(new Set(tracks).size,70);
  assert.equal(require("../app/champions.json").length,100);
  for(let i=1;i<=4;i++)assert.ok(fs.existsSync("public/citadel"+i+".webp"));
  console.log("PASS: 70 different attack sequences, 100 extra poses and four camp upgrades");
}
