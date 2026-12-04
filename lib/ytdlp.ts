import "server-only"

import { execFile, type ExecFileException } from "node:child_process"

import { env } from "@/lib/env"

export type Metadata = {
  url: string
  title: string
  caption: string
  author: string | null
  authorUrl: string | null
  duration: number | null
  width: number | null
  height: number | null
  /** Thumbnail links, best first. The first that downloads is kept. */
  thumbnails: string[]
}

type Info = {
  _type?: string
  id?: string
  extractor_key?: string
  title?: string
  fulltitle?: string
  description?: string
  uploader?: string
  channel?: string
  uploader_id?: string
  uploader_url?: string
  channel_url?: string
  duration?: number
  width?: number
  height?: number
  aspect_ratio?: number
  thumbnail?: string
  thumbnails?: { url?: string }[]
  webpage_url?: string
  entries?: Info[]
}

const TIMEOUT_MS = 90_000

/** Runs yt-dlp on one link and returns the details we keep. Nothing is downloaded. */
export async function fetchMetadata(url: string): Promise<Metadata> {
  const args = ["--dump-single-json", "--skip-download", "--no-playlist", "--no-warnings", "--no-progress"]
  if (env.ytdlpCookies) args.push("--cookies", env.ytdlpCookies)
  // "--" ends the options, so a link can never be read as a flag.
  args.push("--", url)

  const stdout = await new Promise<string>((resolve, reject) => {
    execFile(
      env.ytdlpPath,
      args,
      { timeout: TIMEOUT_MS, maxBuffer: 64 * 1024 * 1024, windowsHide: true },
      (error, out, err) => (error ? reject(new YtdlpError(describe(error, err))) : resolve(out)),
    )
  })

  let info: Info
  try {
    info = JSON.parse(stdout)
  } catch {
    throw new YtdlpError("yt-dlp returned something that isn't JSON.")
  }

  // Carousels and multi-video posts come back as a playlist: use the first entry for length and image.
  const first = info._type === "playlist" ? info.entries?.find(Boolean) : undefined
  const media = first ?? info
  const dimensions = size(media)
  const thumbnails = [media.thumbnail ?? info.thumbnail ?? media.thumbnails?.at(-1)?.url].filter((u): u is string => Boolean(u))
  // yt-dlp lists only landscape images for YouTube Shorts (the video sits between bars).
  // YouTube also keeps a vertical one at oardefault.jpg, so try that first.
  const vertical = dimensions.width !== null && dimensions.height !== null && dimensions.height > dimensions.width
  if (info.extractor_key === "Youtube" && vertical && info.id && /^[\w-]{6,20}$/.test(info.id)) {
    thumbnails.unshift(`https://i.ytimg.com/vi/${info.id}/oardefault.jpg`)
  }

  return {
    url: info.webpage_url ?? url,
    title: clean(info.title ?? info.fulltitle ?? media.title) || "Untitled",
    caption: cleanCaption(info.description ?? media.description).slice(0, 2000),
    author: clean(info.uploader ?? info.channel ?? media.uploader ?? info.uploader_id) || null,
    authorUrl: authorLink(info),
    duration: typeof media.duration === "number" && media.duration > 0 ? Math.round(media.duration) : null,
    ...dimensions,
    thumbnails,
  }
}

export class YtdlpError extends Error {}

const HANDLE = /^[\w.]{1,40}$/

/** The author's page: from yt-dlp when it gives one, otherwise built from the handle. */
function authorLink(info: Info): string | null {
  const given = [info.uploader_url, info.channel_url].find((u) => u?.startsWith("https://"))
  if (given) return given
  // X gives the @handle as uploader_id. Instagram gives the username as channel
  // (its uploader_id is a number).
  if (info.extractor_key === "Twitter" && info.uploader_id && HANDLE.test(info.uploader_id)) {
    return `https://x.com/${info.uploader_id}`
  }
  if (info.extractor_key?.startsWith("Instagram") && info.channel && HANDLE.test(info.channel)) {
    return `https://www.instagram.com/${info.channel}/`
  }
  return null
}

const clean = (text: string | undefined) => (text ?? "").replace(/\s+/g, " ").trim()

/** Keeps line breaks (captions use them) and tidies everything else. */
const cleanCaption = (text: string | undefined) =>
  (text ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

const positive = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0

/** Video size, or one made from the aspect ratio when only that is known. */
function size(media: Info): { width: number | null; height: number | null } {
  if (positive(media.width) && positive(media.height)) {
    return { width: Math.round(media.width), height: Math.round(media.height) }
  }
  if (positive(media.aspect_ratio)) return { width: Math.round(media.aspect_ratio * 1000), height: 1000 }
  return { width: null, height: null }
}

function describe(error: ExecFileException, stderr: string): string {
  if (error.code === "ENOENT") return "yt-dlp isn't installed, or YTDLP_PATH in .env is wrong."
  if (error.killed) return "yt-dlp took too long to answer. Try again."
  const line = stderr
    .split("\n")
    .reverse()
    .find((l) => l.startsWith("ERROR:"))
  if (!line) return "yt-dlp couldn't read that link."
  // "ERROR: [youtube] abc: Video unavailable" -> "Video unavailable"
  return line.replace(/^ERROR:\s*(\[[^\]]+\]\s*)?([\w-]+:\s)?/, "").trim()
}
