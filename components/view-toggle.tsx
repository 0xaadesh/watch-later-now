"use client"

import type { View } from "@/lib/view"
import { cn } from "@/lib/utils"
import { GridIcon, RowsIcon } from "@/components/platform-icon"

const VIEWS: { value: View; label: string; Icon: typeof GridIcon }[] = [
  { value: "grid", label: "Grid view", Icon: GridIcon },
  { value: "list", label: "List view", Icon: RowsIcon },
]

/** Grid or list, as a small segmented control. Same look as the theme switch. */
export function ViewToggle({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <div role="radiogroup" aria-label="View" className="flex gap-0.5 rounded-full bg-muted p-0.5">
      {VIEWS.map(({ value, label, Icon }) => {
        const active = view === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => onChange(value)}
            className={cn(
              "grid size-8 place-items-center rounded-full transition-[color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active
                ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_var(--border)]"
                : "text-ink-3 hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
          </button>
        )
      })}
    </div>
  )
}
