import type { ReactNode } from "react"

import { PLATFORM_LABEL, PLATFORM_TINT, type Platform } from "@/lib/platform"
import { cn } from "@/lib/utils"
import { PlatformIcon } from "@/components/platform-icon"

/** Inline platform chip that sits inside running text and scales with it, as on the landing page. */
export function PlatformMark({ platform, children }: { platform: Platform; children?: ReactNode }) {
  return (
    <span
      className={cn(
        "mx-[0.05em] inline-flex h-[1.4em] items-center gap-[0.25em] rounded-[0.35em] px-[0.35em] align-[-0.2em] leading-none font-semibold whitespace-nowrap text-foreground",
        PLATFORM_TINT[platform],
      )}
    >
      <PlatformIcon platform={platform} className="size-[0.9em]" />
      {children ?? PLATFORM_LABEL[platform]}
    </span>
  )
}
