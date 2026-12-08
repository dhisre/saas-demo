import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = ["/dashboard", "/billing", "/usage", "/settings", "/playground"];
const AUTH_PAGES = ["/login", "/signup"];

/**
 * Next.js 16 `proxy` (was `middleware`). This only checks that a session cookie exists,
 * for a fast redirect. Real checks happen on the server in pages and API routes
 * (getSession, requirePlan). Never trust this file alone.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasCookie = Boolean(getSessionCookie(request));

  if (!hasCookie && PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  if (hasCookie && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/billing/:path*", "/usage/:path*", "/settings/:path*", "/playground/:path*", "/login", "/signup"],
};
