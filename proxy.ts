import { NextResponse, type NextRequest } from "next/server"

import { SESSION_COOKIE, verifySessionToken } from "@/lib/session"

/** Sends signed-out visitors to /login. Pages, routes and actions check the session again themselves. */
export async function proxy(request: NextRequest) {
  const { AUTH_USERNAME, AUTH_SECRET } = process.env
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const signedIn = Boolean(AUTH_USERNAME && AUTH_SECRET) && (await verifySessionToken(token, AUTH_USERNAME!, AUTH_SECRET!))
  const onLogin = request.nextUrl.pathname === "/login"

  if (!signedIn && !onLogin) return NextResponse.redirect(new URL("/login", request.url))
  if (signedIn && onLogin) return NextResponse.redirect(new URL("/", request.url))
  return NextResponse.next()
}

export const config = {
  // Everything except Next's own assets, the icon and the public stickers (the login page shows them).
  matcher: ["/((?!_next/static|_next/image|stickers/|icon.svg|favicon.ico).*)"],
}
