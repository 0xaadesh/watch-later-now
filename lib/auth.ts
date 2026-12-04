import "server-only"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { env } from "@/lib/env"
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session"

export async function isSignedIn() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return verifySessionToken(token, env.username, env.secret)
}

/** Call at the top of every page, route and action that touches data. The proxy alone is not enough. */
export async function requireSession() {
  if (!(await isSignedIn())) redirect("/login")
}
