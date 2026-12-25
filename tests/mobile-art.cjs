const fs = require("node:fs"),
  ts = require("typescript"),
  assert = require("node:assert/strict");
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
global.window = { ReactNativeWebView: {} };
const paths = [];
let slow = true,
  embedded;
global.Image = class {
  set src(v) {
    if (v.startsWith("data:image/webp;base64,")) {
      embedded = this;
      this.complete = false;
      return;
    }
    paths.push(v);
    assert.ok(fs.existsSync("public" + v));
    this.complete =
      !v.includes("impact") &&
      !v.includes("omen") &&
      !(slow && v.includes("rebel"));
    this.naturalWidth = this.complete ? 300 : 0;
  }
};
const { loadedArt, retryArt } = require("../app/paint.ts");
const { summonReady } = require("../app/signature.ts");
const g = {
  heroes: [{ id: 0 }],
  campaign: true,
  w: 1,
  foes: [{ k: 0 }, { k: 3 }],
};
assert.equal(loadedArt(g), false);
assert(!paths.some((p) => p.includes("omen")));
assert(
  loadedArt(g, true),
  "allow unit markers when even embedded art is unavailable",
);
embedded.complete = true;
embedded.naturalWidth = 600;
assert(loadedArt(g));
retryArt();
slow = false;
for (let id = 0; id < 70; id++) {
  g.heroes[0].id = id;
  assert(loadedArt(g));
  assert(!summonReady(id));
  assert(loadedArt(g));
}
assert(paths.every((p) => p.startsWith("/lite/")));
assert.equal(paths.filter((p) => p.includes("rebel")).length, 2);
console.log(
  "PASS: WebView troops retry, missing effects do not block any of 70 starts",
);
