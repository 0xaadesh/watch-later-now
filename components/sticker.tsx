import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

export type StickerName = "popcorn" | "bookmark" | "play" | "link" | "sparkle" | "heart"

/**
 * A decorative hand-cut sticker, the same set as the landing page. Pops in after `delay` ms
 * and wiggles on hover (or when a `.sticker-host` parent is hovered). Positioned absolutely.
 */
export function Sticker({
  name,
  size,
  rotate = 0,
  delay = 0,
  still = false,
  className,
}: {
  name: StickerName
  size: number
  rotate?: number
  delay?: number
  /** No hover wiggle. */
  still?: boolean
  className?: string
}) {
  return (
    // Static decorative SVG from /public; next/image adds nothing here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/stickers/${name}.svg`}
      alt=""
      aria-hidden
      draggable={false}
      width={size}
      height={size}
      style={{ "--r": `${rotate}deg`, "--d": `${delay}ms` } as CSSProperties}
      className={cn("sticker sticker-load absolute select-none", still && "sticker-still", className)}
    />
  )
}
