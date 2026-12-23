import { NextResponse } from "next/server";
export function GET(req: Request) {
  const here = new URL(req.url),
    url = URL.parse(here.searchParams.get("url") || "");
  if (
    !url ||
    url.origin !== new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).origin ||
    url.pathname != "/auth/v1/authorize" ||
    url.searchParams.get("redirect_to") !== here.origin + "/auth/callback" ||
    url.searchParams.get("provider") !== "google" ||
    !url.searchParams.has("code_challenge")
  )
    return new Response(null, { status: 400 });
  const r = NextResponse.redirect(url);
  r.cookies.set("mobile", "yes", {
    secure: true,
    path: "/auth/callback",
    sameSite: "lax",
    maxAge: 300,
    httpOnly: true,
  });
  return r;
}
