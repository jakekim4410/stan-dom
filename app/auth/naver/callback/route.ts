import { NextResponse, NextRequest } from "next/server";
import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
export async function GET(req: NextRequest) {
  const state = req.nextUrl.searchParams.get("state"),
    code = req.nextUrl.searchParams.get("code"),
    client_id = process.env.NAVER_CLIENT_ID,
    client_secret = process.env.NAVER_CLIENT_SECRET;
  function finish(path: string) {
    const r = NextResponse.redirect(new URL(path, req.url));
    r.cookies.set("naverState", "", { path: "/auth/naver", maxAge: 0 });
    r.headers.set("Cache-Control", "no-store");
    r.headers.set("Referrer-Policy", "no-referrer");
    return r;
  }
  try {
    if (
      !state ||
      state !== req.cookies.get("naverState")?.value ||
      !code ||
      !client_id ||
      !client_secret
    )
      throw Error();
    const token = await fetch("https://nid.naver.com/oauth2.0/token", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        state,
        client_id,
        client_secret,
      }),
      cache: "no-store",
    }).then((r) => r.json());
    if (!token.access_token) throw Error();
    const profile = await fetch("https://openapi.naver.com/v1/nid/me", {
      headers: { Authorization: "Bearer " + token.access_token },
      cache: "no-store",
    }).then((r) => r.json());
    const id = profile.response?.id;
    if (!id || profile.resultcode !== "00") throw Error();
    const email =
      "nv-" +
      createHmac("sha256", process.env.NAVER_ACCOUNT_KEY || client_secret)
        .update(String(id))
        .digest("hex")
        .slice(0, 48) +
      "@login.standom.online";
    const admin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false } },
    );
    const { data, error } = await admin.auth.admin.generateLink({
      type: "magiclink",
      email,
    });
    if (error) throw error;
    return finish(
      "/#naver=" + encodeURIComponent(data.properties.hashed_token),
    );
  } catch {
    return finish("/?error=naver");
  }
}
