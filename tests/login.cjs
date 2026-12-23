const assert = require("node:assert/strict");
const ts = require("typescript");
require.extensions[".ts"] = (m, file) =>
  m._compile(
    ts.transpileModule(require("fs").readFileSync(file, "utf8"), {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    }).outputText,
    file,
  );
const { NextRequest } = require("next/server");
const home = "https://standom.online",
  supabase = "https://example.supabase.co";
const req = (path, cookie = "") =>
  new NextRequest(home + path, { headers: { cookie } });
const sdk = require.resolve("@supabase/supabase-js");
let address = "";
require.cache[sdk] = {
  exports: {
    createClient: () => ({
      auth: {
        admin: {
          generateLink: async ({ email }) => {
            address = email;
            return { data: { properties: { hashed_token: "example" } } };
          },
        },
      },
    }),
  },
};
process.env.NEXT_PUBLIC_SUPABASE_URL = supabase;
const mobile = require("../app/auth/mobile/route.ts").GET;
const back = require("../app/auth/callback/route.ts").GET;
const start = require("../app/auth/naver/route.ts").GET;
const finish = require("../app/auth/naver/callback/route.ts").GET;
async function test() {
  const authorize =
    supabase +
    "/auth/v1/authorize?provider=google&code_challenge=example&redirect_to=" +
    encodeURIComponent(home + "/auth/callback");
  const url = "/auth/mobile?url=" + encodeURIComponent(authorize);
  assert.equal(mobile(req(url)).headers.get("location"), authorize);
  assert.equal(
    mobile(req(url.replace("example.supabase.co", "example.invalid"))).status,
    400,
  );
  assert.equal(
    back(req("/auth/callback?code=test", "mobile=yes")).headers.get("location"),
    "standom://login?code=test",
  );
  assert.equal(
    back(req("/auth/callback?code=test")).headers.get("location"),
    home + "/?code=test",
  );
  delete process.env.NAVER_CLIENT_ID;
  assert.equal(start(req("/auth/naver")).status, 503);
  process.env.NAVER_CLIENT_ID = "fixture";
  process.env.NAVER_CLIENT_SECRET = "fixture";
  const result = start(req("/auth/naver"));
  const redirect = new URL(result.headers.get("location")),
    state = redirect.searchParams.get("state");
  assert.equal(redirect.origin, "https://nid.naver.com");
  assert.equal(
    redirect.searchParams.get("redirect_uri"),
    home + "/auth/naver/callback",
  );
  const path = "/auth/naver/callback?code=fixture&state=" + state;
  assert.equal(
    (await finish(req(path))).headers.get("location"),
    home + "/?error=naver",
  );
  let calls = 0;
  global.fetch = async (url, init) => {
    calls++;
    if (url.endsWith("token")) {
      assert.equal(init.method, "POST");
      return Response.json({ access_token: "fixture" });
    }
    assert.equal(init.headers.Authorization, "Bearer fixture");
    return Response.json({
      resultcode: "00",
      response: { id: "immutable", email: "ignored@example.net" },
    });
  };
  const res = await finish(req(path, "naverState=" + state));
  assert.equal(calls, 2);
  assert.match(address, /^nv-[a-f0-9]+@login.standom.online$/);
  assert.equal(res.headers.get("location"), home + "/#naver=example");
  console.log(
    "PASS: browser & Android Google redirects, Naver disabled mode, callback state and mocked provider identity",
  );
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
