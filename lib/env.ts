import path from "node:path"

/** Reads a required variable, failing with a hint that points at the setup script. */
function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`${name} is not set. Run \`bun run setup\` or copy .env.example to .env.`)
  return value
}

export const env = {
  get username() {
    return required("AUTH_USERNAME")
  },
  get password() {
    return required("AUTH_PASSWORD")
  },
  get secret() {
    const secret = required("AUTH_SECRET")
    if (secret.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters.")
    return secret
  },
  get dataDir() {
    // DATA_DIR is only known at runtime; tell the bundler not to trace it.
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.DATA_DIR?.trim() || "data")
  },
  get ytdlpPath() {
    return process.env.YTDLP_PATH?.trim() || "yt-dlp"
  },
  get ytdlpCookies() {
    return process.env.YTDLP_COOKIES?.trim() || null
  },
}
