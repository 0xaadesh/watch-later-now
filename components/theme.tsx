"use client"

import { useEffect, useSyncExternalStore } from "react"

import { THEME_KEY } from "@/lib/theme-script"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { MonitorIcon, MoonIcon, SunIcon } from "@/components/platform-icon"

export type Theme = "light" | "dark" | "system"

const CHANGE = "wln-theme-change"
const THEMES: { value: Theme; label: string; Icon: typeof SunIcon }[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "Match system", Icon: MonitorIcon },
]

const read = (): Theme => {
  const value = localStorage.getItem(THEME_KEY)
  return value === "light" || value === "dark" ? value : "system"
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGE, onChange)
    window.removeEventListener("storage", onChange)
  }
}

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches)
  const root = document.documentElement
  // Swap every colour at once instead of letting each element's own transition fade it.
  root.classList.add("theme-switching")
  root.classList.toggle("dark", dark)
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")))
}

function setTheme(theme: Theme) {
  localStorage.setItem(THEME_KEY, theme)
  apply(theme)
  window.dispatchEvent(new Event(CHANGE))
}

function useTheme(): Theme {
  const theme = useSyncExternalStore(subscribe, read, () => "system" as const)

  // On "system", follow the OS when it switches (sunset schedules, manual changes).
  useEffect(() => {
    if (theme !== "system") return
    const media = matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => apply("system")
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [theme])

  return theme
}

/** Light, dark or system, as a small segmented control. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme()
  return (
    <div role="radiogroup" aria-label="Theme" className={cn("flex gap-0.5 rounded-full bg-muted p-0.5", className)}>
      {THEMES.map(({ value, label, Icon }) => {
        const active = theme === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              "grid size-7 place-items-center rounded-full transition-[color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active
                ? "bg-background text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_var(--border)]"
                : "text-ink-3 hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" />
          </button>
        )
      })}
    </div>
  )
}

/** One button that steps light, dark, system. For tight spots like the mobile header. */
export function ThemeCycle() {
  const theme = useTheme()
  const index = THEMES.findIndex((t) => t.value === theme)
  const { Icon, label } = THEMES[index]
  const next = THEMES[(index + 1) % THEMES.length]
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Theme: ${label}. Switch to ${next.label.toLowerCase()}`}
      onClick={() => setTheme(next.value)}
    >
      <Icon />
    </Button>
  )
}
