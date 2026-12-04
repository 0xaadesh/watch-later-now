/** 75 -> "1:15", 3725 -> "1:02:05" */
export function formatDuration(seconds: number | null): string | null {
  if (seconds === null) return null
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = String(seconds % 60).padStart(2, "0")
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`
}

const THUMBS = ["thumb-amber", "thumb-rose", "thumb-stone", "thumb-sage", "thumb-lemon", "thumb-sky"]

/** Gradient shown when an item has no saved image. Stable per item. */
export const fallbackThumb = (id: number) => THUMBS[id % THUMBS.length]

export const LIST_NAME_MAX = 40
