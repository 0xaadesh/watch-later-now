/**
 * Stateless session: the cookie holds an expiry time and an HMAC of it, signed with AUTH_SECRET.
 * Uses Web Crypto only, so it runs in the proxy as well as in server code.
 */

export const SESSION_COOKIE = "wln_session"
export const SESSION_DAYS = 30

const encoder = new TextEncoder()

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("")
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!/^(?:[\da-f]{2})+$/.test(hex)) return null
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return bytes
}

function key(secret: string, usage: KeyUsage) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [usage])
}

// The username is part of the signed payload, so changing it in .env signs everyone out.
const payload = (username: string, expires: number) => `${username}:${expires}`

export async function createSessionToken(username: string, secret: string) {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  const signature = await crypto.subtle.sign("HMAC", await key(secret, "sign"), encoder.encode(payload(username, expires)))
  return { token: `${expires}.${toHex(signature)}`, expires: new Date(expires) }
}

export async function verifySessionToken(token: string | undefined, username: string, secret: string) {
  if (!token) return false
  const [expiresRaw, signatureHex] = token.split(".")
  const expires = Number(expiresRaw)
  const signature = fromHex(signatureHex ?? "")
  if (!Number.isSafeInteger(expires) || expires < Date.now() || !signature) return false
  // HMAC verify compares in constant time.
  return crypto.subtle.verify("HMAC", await key(secret, "verify"), signature, encoder.encode(payload(username, expires)))
}
