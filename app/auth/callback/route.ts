export function GET(req: Request) {
  const url = new URL(req.url);
  url.pathname = "/";
  return Response.redirect(url, 303);
}
