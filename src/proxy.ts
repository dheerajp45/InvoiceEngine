import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const { pathname } = request.nextUrl;

  const isProtected =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/create") ||
    pathname.startsWith("/invoice") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/claim");

  if (isProtected && !sessionCookie) {
    const signin = new URL("/signin", request.url);
    if (pathname !== "/dashboard") {
      signin.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    }
    return NextResponse.redirect(signin);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/create",
    "/create/:path*",
    "/invoice",
    "/invoice/:path*",
    "/settings",
    "/settings/:path*",
    "/claim",
  ],
};
