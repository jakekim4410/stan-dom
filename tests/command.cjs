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
const { defense } = require("../app/siege.ts");
const { today } = require("../app/heroes.ts");
const { upgrade, perkAction } = require("../app/progress.ts");
const { orders, mission } = require("../app/logistics.ts");
const {
  fieldTraining,
  evaluate,
  scenario,
  record,
  war,
  empty,
} = require("../app/contest.ts");
const { replayMatch } = require("../app/march.ts");
const { post, joinClan, company } = require("../app/company.ts");
const now = Date.now(),
  day = today(now),
  f = upgrade(defense(1234));
assert(orders(f, day).score === 0);
assert(perkAction(f, "daily", day, "", now));
mission(f, now, 3);
assert.equal(orders(f, day).score, 100);
for (let i = 0; i < 3; i++) {
  assert(perkAction(f, "orderBox", i, "", now));
  assert(!perkAction(f, "orderBox", i, "", now));
}
assert(!perkAction(f, "orderBox", 0, "", now + 86400000));
assert.equal(orders(f, day + 1).score, 0);
const board = empty(),
  user = {
    id: "a",
    name: "King",
    clan: "Tiger",
    nation: 0,
    joined: now,
    title: 0,
  };
assert(joinClan(board, 0, "Tiger", true));
board.players.push(user);
assert(!joinClan(board, 0, "Tiger", true));
assert(joinClan(board, 0, "Tiger", false));
assert(!joinClan(board, 1, "Tiger", false));
assert(post(board, user, { action: "muster" }, day, now, f.owned));
assert(!post(board, user, { action: "muster" }, day, now, f.owned));
f.towers = [0, 16, 0, 0, 0, 0];
f.owned[15] = 1;
f.levels[15] = 14;
f.gear[15] = 4;
f.asc[15] = 4;
for (const mode of [11, 1, 2]) {
  const line = f.towers.slice(),
    run = {
      mode,
      day,
      line,
      training: fieldTraining(f, line, mode),
      rules: 5,
      wave: mode === 2 ? 1 : 3,
      bolts: "",
    };
  const row = evaluate(run, user, now, 1, f);
  if (mode !== 2) {
    assert(row);
    assert.equal(row.score, replayMatch(scenario(row), "").damage);
    record(board, row);
    record(board, row);
  } else assert.deepEqual(run.training[1], [6, 2, 2]);
  if (mode === 11) {
    assert.equal(war(board, day).top.length, 0);
    assert(company(board, user).damage > 0);
    assert(!evaluate(run, { ...user, clan: "" }, now, 1, f));
  }
  run.training[1][0]++;
  assert(!evaluate(run, user, now, 1, f));
}
assert.equal(board.records.length, 2);
console.log(
  "PASS: daily orders, weekly clan membership, guild raid isolation, training verification, replay, duplicate prevention",
);
const other = { id: "b", name: "B", nation: 0, clan: "", request: "Tiger" };
board.players.push(other);
assert(post(board, user, { action: "policy" }, day, now, f.owned));
assert(
  !post(board, other, { action: "approve", text: "b" }, day, now, f.owned),
);
assert(post(board, user, { action: "approve", text: "b" }, day, now, f.owned));
assert.equal(other.clan, user.clan);
assert(
  !post(board, other, { action: "notice", text: "other" }, day, now, f.owned),
);
assert(
  post(board, user, { action: "notice", text: "meet" }, day, now, f.owned),
);
const { audience } = require("../app/company.ts");
assert(!audience(board).players[0].notice);
assert.equal(audience(board, "b").players[0].notice, "meet");
const loan = f.owned.findIndex((n, i) => !n && i !== 15) + 1;
const lineup = [loan, 16, 0, 0, 0, 0];
const duel = {
  day,
  mode: 11,
  rules: 5,
  line: lineup,
  wave: 3,
  bolts: "",
  training: fieldTraining(f, lineup, 11),
};
assert(!evaluate(duel, user, now, 1, f));
assert(evaluate(duel, user, now, 1, f, [loan]));
console.log("PASS: approval, restricted announcements, verified ally loan");
