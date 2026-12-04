import "server-only"

import fs from "node:fs/promises"
import path from "node:path"

import { thumbsDir } from "@/lib/db"
import { imageSize, type Size } from "@/lib/image-size"

const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }
const MAX_BYTES = 5 * 1024 * 1024

// "12.jpg", or "12-lx3k9a.jpg" after a refresh: a new name, so browsers don't keep showing the old image.
export const THUMB_FILE = /^\d+(-[a-z\d]+)?\.(jpg|png|webp)$/

export const THUMB_MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }

type Saved = { file: string; size: Size | null }

/**
 * Saves an item's thumbnail to disk. Instagram and X serve signed image links that expire,
 * so keeping only the link would break the image in a few days. Tries each link in turn and
 * returns the file name and the image's size, or null.
 */
export async function saveThumb(itemId: number, urls: string[], version?: string): Promise<Saved | null> {
  const name = version ? `${itemId}-${version}` : String(itemId)
  for (const url of urls) {
    const saved = await saveOne(url, name)
    if (saved) return saved
  }
  return null
}

async function saveOne(url: string, name: string): Promise<Saved | null> {
  try {
    if (new URL(url).protocol !== "https:") return null
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: "follow" })
    const type = res.headers.get("content-type")?.split(";")[0].trim() ?? ""
    const ext = TYPES[type]
    if (!res.ok || !ext) return null
    const bytes = new Uint8Array(await res.arrayBuffer())
    if (bytes.byteLength > MAX_BYTES) return null
    const file = `${name}.${ext}`
    await fs.writeFile(path.join(/*turbopackIgnore: true*/ thumbsDir(), file), bytes)
    return { file, size: imageSize(bytes) }
  } catch {
    return null
  }
}

export async function removeThumb(file: string | null) {
  if (!file || !THUMB_FILE.test(file)) return
  await fs.rm(path.join(/*turbopackIgnore: true*/ thumbsDir(), file), { force: true })
}
