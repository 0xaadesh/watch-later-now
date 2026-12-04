// Shared by server and client code, so nothing server-only belongs here.

import type { Platform } from "@/lib/platform"

export type List = { id: number; name: string; count: number }

/** An item with `listId: null` is in the Inbox. */
export type Item = {
  id: number
  listId: number | null
  platform: Platform
  url: string
  title: string
  caption: string
  author: string | null
  /** The author's profile or channel page. Null when yt-dlp didn't give one. */
  authorUrl: string | null
  duration: number | null
  /** Video size from yt-dlp, used to give vertical videos a tall card. Null when unknown. */
  width: number | null
  height: number | null
  thumb: string | null
  createdAt: number
}

/** Shorts, reels and other clearly portrait videos. */
export const isVertical = (item: Pick<Item, "width" | "height">) =>
  item.width !== null && item.height !== null && item.height > item.width * 1.2


/** Opens the saved link on its own site, in a new tab. Browser only. */
export const openOriginal = (item: Pick<Item, "url">) => window.open(item.url, "_blank", "noopener,noreferrer")
