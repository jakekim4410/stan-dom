import { NextRequest, NextResponse } from "next/server";
export function GET(req: NextRequest) {
  const mobile = req.cookies.get("mobile")?.value === "yes",
    code = req.nextUrl.searchParams.get("code");
  const url = new URL(mobile ? "standom://login" : "/", req.url);
  url.searchParams.set(code ? "code" : "error", code || "login");
  const r = new NextResponse(null, {
    status: 303,
    headers: { Location: url.href, "Cache-Control": "no-store" },
  });
  if (mobile)
    r.cookies.set("mobile", "", { path: "/auth/callback", maxAge: 0 });
  return r;
}
