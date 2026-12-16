import { NextResponse, type NextRequest } from "next/server";

// Old maiki-* addresses permanently move to the matching mikey-* address,
// keeping the same path and query string (e.g. /posts/why-cafes-fail).
export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").split(":")[0].toLowerCase();
  const match = host.match(/^maiki-(.+)\.vercel\.app$/);
  if (!match) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  url.host = `mikey-${match[1]}.vercel.app`;
  url.port = "";
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: "/:path*",
};
