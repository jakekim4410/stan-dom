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
const { googlePlay, accountFor } = require("../app/shop/play.ts");
const { JWT } = require("google-auth-library");
const { offers } = require("../app/product.ts");
const files = new Map(),
  db = {
    storage: {
      from: () => ({
        list: async () => ({
          data: [...files.keys()].map((k) => ({ name: k.split("/")[1] })),
        }),
        upload: async (k, v) => {
          files.set(k, v);
          return {};
        },
        download: async (k) => ({ data: { text: async () => files.get(k) } }),
      }),
    },
  };
process.env.PLAY_SERVICE_ACCOUNT = JSON.stringify({
  client_email: "mock",
  private_key: "mock",
});
(async () => {
  for (const id of ["palace", ...offers.map((p) => p.id)]) {
    const productId = id === "palace" ? "palace_festival" : "standom_" + id;
    let count = 0,
      state = 2;
    JWT.prototype.request = async ({ url, method }) => {
      assert(
        url.includes(
          "/com.standom.app/purchases/products/" + productId + "/tokens/proof",
        ),
      );
      if (method === "POST") {
        assert(url.endsWith(":acknowledge"));
        count++;
        return {};
      }
      return {
        status: 200,
        data: {
          productId,
          purchaseState: state,
          quantity: 1,
          acknowledgementState: count,
          obfuscatedExternalAccountId: accountFor("test"),
        },
      };
    };
    assert(!(await googlePlay(db, "test", "proof", id)).owned);
    state = 0;
    assert(!(await googlePlay(db, "another", "proof", id)).owned);
    assert((await googlePlay(db, "test", "proof", id)).owned);
    assert((await googlePlay(db, "test", undefined, id)).owned);
    assert.equal(count, 1);
  }
  assert.equal(files.size, 9);
  console.log(
    "PASS: 9 mocked Google Play products, pending payments, account match, acknowledgement and restoration",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
