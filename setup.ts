#!/usr/bin/env bun
/**
 * One-time setup: checks Node and yt-dlp, writes .env, installs dependencies and builds.
 *
 *   bun setup.ts            ask for a username and password
 *   bun setup.ts --yes      use "admin" and a generated password, no questions
 *   bun setup.ts --force    write a new .env even if one exists
 */
import { randomBytes } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"

const flags = new Set(process.argv.slice(2))
const interactive = !flags.has("--yes") && process.stdin.isTTY
const ENV_FILE = ".env"

const bold = (s: string) => `\x1b[1m${s}\x1b[0m`
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`
const red = (s: string) => `\x1b[31m${s}\x1b[0m`
const green = (s: string) => `\x1b[32m${s}\x1b[0m`
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`

const step = (s: string) => console.log(`\n${bold("›")} ${s}`)
const ok = (s: string) => console.log(`  ${green("✓")} ${s}`)
const warn = (s: string) => console.log(`  ${yellow("!")} ${s}`)
function fail(s: string): never {
  console.log(`  ${red("✗")} ${s}`)
  process.exit(1)
}

/** Runs a command and returns its trimmed stdout, or null if it can't run. */
function output(cmd: string[]): string | null {
  try {
    const result = Bun.spawnSync(cmd, { stdout: "pipe", stderr: "pipe" })
    return result.exitCode === 0 ? result.stdout.toString().trim() : null
  } catch {
    return null
  }
}

function run(cmd: string[]) {
  console.log(dim(`  $ ${cmd.join(" ")}`))
  const result = Bun.spawnSync(cmd, { stdout: "inherit", stderr: "inherit" })
  if (result.exitCode !== 0) fail(`\`${cmd.join(" ")}\` failed.`)
}

function readEnv(): Record<string, string> {
  if (!existsSync(ENV_FILE)) return {}
  const values: Record<string, string> = {}
  for (const line of readFileSync(ENV_FILE, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z\d_]*)\s*=\s*(.*)$/)
    if (match) values[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2")
  }
  return values
}

// Next.js expands $VARS in .env and treats # as a comment, so keep values to safe characters.
const UNSAFE = /[$"'`#\\]/

function ask(question: string, fallback: string, check: (v: string) => string | null): string {
  for (;;) {
    const answer = (prompt(`  ${question} ${dim(`(${fallback || "enter to generate"})`)}`) ?? "").trim() || fallback
    const problem = check(answer)
    if (!problem) return answer
    warn(problem)
  }
}

const checkUsername = (v: string) => (/^[\w.@-]{1,64}$/.test(v) ? null : "Use letters, numbers, . _ @ or -.")
const checkPassword = (v: string) =>
  v === "" ? null : v.length < 8 ? "At least 8 characters." : UNSAFE.test(v) ? "Leave out $ \" ' ` # and \\." : null

/* ---------- 1. Requirements ---------- */

step("Checking requirements")

const node = output(["node", "--version"])
if (!node) fail("Node.js isn't installed. Next.js needs Node 22.13 or newer: https://nodejs.org")
const [major, minor] = node.replace(/^v/, "").split(".").map(Number)
if (major < 22 || (major === 22 && minor < 13)) fail(`Node ${node} is too old. Install Node 22.13 or newer.`)
ok(`node ${node}`)
ok(`bun ${Bun.version}`)

const existing = readEnv()
const ytdlpPath = existing.YTDLP_PATH || "yt-dlp"
const ytdlp = output([ytdlpPath, "--version"])
if (ytdlp) {
  ok(`yt-dlp ${ytdlp}`)
} else {
  warn(`yt-dlp not found${ytdlpPath === "yt-dlp" ? " on your PATH" : ` at ${ytdlpPath}`}. Saving links won't work until it is.`)
  const hint =
    process.platform === "win32"
      ? "winget install yt-dlp.yt-dlp"
      : process.platform === "darwin"
        ? "brew install yt-dlp"
        : "uv tool install yt-dlp   (or your package manager)"
  console.log(dim(`    install it: ${hint}`))
}

/* ---------- 2. .env ---------- */

step("Writing .env")

let shownPassword: string | null = null

if (existsSync(ENV_FILE) && !flags.has("--force")) {
  const missing = ["AUTH_USERNAME", "AUTH_PASSWORD"].filter((key) => !existing[key])
  if (missing.length) fail(`.env is missing ${missing.join(", ")}. Fix it, or run \`bun setup.ts --force\` to start over.`)
  if (!existing.AUTH_SECRET || existing.AUTH_SECRET.length < 32) {
    const secret = randomBytes(32).toString("hex")
    const text = readFileSync(ENV_FILE, "utf8").replace(/^AUTH_SECRET=.*\r?\n?/m, "")
    writeFileSync(ENV_FILE, `${text.trimEnd()}\nAUTH_SECRET=${secret}\n`)
    ok("Added AUTH_SECRET to your .env")
  }
  ok("Kept your .env")
} else {
  const username = interactive ? ask("Username", "admin", checkUsername) : "admin"
  let password = interactive ? ask("Password", "", checkPassword) : ""
  if (!password) {
    password = randomBytes(12).toString("base64url")
    shownPassword = password
  }

  writeFileSync(
    ENV_FILE,
    [
      "# Sign-in for the app. Change these, then restart.",
      `AUTH_USERNAME=${username}`,
      `AUTH_PASSWORD="${password}"`,
      "# Signs the session cookie. Changing it signs everyone out.",
      `AUTH_SECRET=${randomBytes(32).toString("hex")}`,
      "",
      "# Where the database and thumbnails live.",
      "DATA_DIR=./data",
      "",
      "# yt-dlp binary. Leave as yt-dlp if it is on your PATH.",
      `YTDLP_PATH=${ytdlpPath}`,
      "# Optional: a Netscape cookies.txt, for Instagram and X links that need you signed in.",
      "YTDLP_COOKIES=",
      "",
    ].join("\n"),
  )
  ok(`Wrote .env for ${bold(username)}`)
}

/* ---------- 3. Install and build ---------- */

step("Installing dependencies")
run(["bun", "install"])

step("Building")
run(["bun", "run", "build"])

/* ---------- 4. Next steps ---------- */

const username = readEnv().AUTH_USERNAME
console.log(`
${green(bold("Ready."))}

  Start it      ${bold("bun run start")}
  Open          http://localhost:3000
  Sign in       ${bold(username)} / ${shownPassword ? bold(shownPassword) : "the password in .env"}
${shownPassword ? dim("                That password was generated. It is also in .env.\n") : ""}
  Other port    bun run start -- -p 4000
  Change login  edit .env, then restart
  Your data     ./data  ${dim("(the database and thumbnails; back this folder up)")}
`)
