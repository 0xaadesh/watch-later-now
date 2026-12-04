import { cn } from "@/lib/utils"

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("text-[17px] font-semibold tracking-[-0.02em]", className)}>
      watch <s className="strike text-ink-3">later</s> now
    </span>
  )
}

/** Stacked saves: two lists fanned behind the card you're about to watch, with a live dot for "now". */
export function Logo() {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-[linear-gradient(#2a2a30,#131316)]">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect className="brand-back" x="10.5" y="5.5" width="14.5" height="11" rx="2.75" fill="#cdbcff" />
        <rect className="brand-mid" x="8" y="8.25" width="15" height="11" rx="2.75" fill="#fff3a0" />
        <rect x="6.5" y="12.5" width="19" height="13.5" rx="3.5" fill="#fff" />
        <path
          className="brand-play"
          d="M13.6 16.1v6.3c0 .5.55.8.98.55l5.2-3.15a.64.64 0 0 0 0-1.1l-5.2-3.15a.64.64 0 0 0-.98.55z"
          fill="#131316"
        />
        <circle cx="23.6" cy="14.4" r="2.6" fill="#ef4a41" stroke="#131316" strokeWidth="1.4" />
      </svg>
    </span>
  )
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("brand inline-flex items-center gap-2", className)}>
      <Logo />
      <Wordmark />
    </span>
  )
}
