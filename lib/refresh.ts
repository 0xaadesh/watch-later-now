import "server-only"

import * as db from "@/lib/db"
import type { Item } from "@/lib/items"
import { removeThumb, saveThumb } from "@/lib/thumbs"
import { fetchMetadata, YtdlpError } from "@/lib/ytdlp"

export type RefreshResult = { ok: true } | { ok: false; error: string }

/** Runs yt-dlp on a saved item again: newer details, the right shape, a fresh thumbnail. */
export async function refreshDetails(id: number): Promise<RefreshResult> {
  const item = db.getItem(id)
  if (!item) return { ok: false, error: "That item no longer exists." }

  let meta
  try {
    meta = await fetchMetadata(item.url)
  } catch (error) {
    return { ok: false, error: error instanceof YtdlpError ? error.message : "yt-dlp couldn't read that link." }
  }

  // Keep the old link if the new canonical one already belongs to another saved item.
  const clash = meta.url !== item.url && db.findItemByUrl(meta.url)
  db.updateItemDetails(id, { ...meta, url: clash ? item.url : meta.url })
  const thumb = await saveThumb(id, meta.thumbnails, Date.now().toString(36))
  if (thumb) {
    db.setItemThumb(id, thumb.file, meta.width === null ? thumb.size : null)
    await removeThumb(item.thumb)
  }
  return { ok: true }
}

// Tried once per server run, so an item yt-dlp can't read isn't fetched on every page load.
const globalForHeal = globalThis as unknown as { wlnHealed?: Set<number> }
const tried = (globalForHeal.wlnHealed ??= new Set())

/**
 * Fetches older items again, one at a time, to fill in what wasn't stored when they were saved:
 * a YouTube video's shape (a Short's thumbnail is landscape, so only yt-dlp can tell) and the
 * author's link. Run it with after().
 */
export async function healUnsized(items: Item[]) {
  for (const item of items) {
    const unsized = item.platform === "youtube" && item.width === null
    const unlinked = item.author !== null && item.authorUrl === null
    if (!(unsized || unlinked) || tried.has(item.id)) continue
    tried.add(item.id)
    await refreshDetails(item.id)
  }
}
