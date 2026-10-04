import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

const protectedPaths = ["/dashboard", "/projects", "/account"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedPath = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);

  if (isProtectedPath && !hasSessionCookie) {
    const loginUrl = new URL("/connexion", request.url);

    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/account/:path*"],
};
