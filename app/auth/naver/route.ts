import { NextResponse } from "next/server";
export function GET(req: Request) {
  const id = process.env.NAVER_CLIENT_ID;
  if (!id || !process.env.NAVER_CLIENT_SECRET)
    return NextResponse.json({ enabled: false }, { status: 503 });
  const url = new URL("https://nid.naver.com/oauth2.0/authorize"),
    state = crypto.randomUUID();
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: id,
    state,
    redirect_uri: new URL("/auth/naver/callback", req.url).href,
  }).toString();
  const r = NextResponse.redirect(url);
  r.cookies.set("naverState", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/auth/naver",
    maxAge: 600,
  });
  return r;
}
