"use client"

import { useState, useTransition, type FormEvent } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { createList, signOut } from "@/app/actions"
import type { List } from "@/lib/items"
import { LIST_NAME_MAX } from "@/lib/format"
import { GITHUB_URL } from "@/lib/site"
import { cn } from "@/lib/utils"
import { Brand } from "@/components/brand"
import { AddIcon, GitHubIcon, InboxIcon, ListIcon, SignOutIcon } from "@/components/platform-icon"
import { Button } from "@/components/ui/button"
import { ThemeCycle, ThemeToggle } from "@/components/theme"

/** Stable ref callback, so focus moves once when the input appears. */
const focusOnMount = (el: HTMLInputElement | null) => el?.focus()

type NavProps = { lists: List[]; inboxCount: number }

const href = (id: number | null) => (id === null ? "/" : `/lists/${id}`)

function useEntries({ lists, inboxCount }: NavProps) {
  return [{ id: null, name: "Inbox", count: inboxCount }, ...lists]
}

export function Sidebar(props: NavProps) {
  const pathname = usePathname()
  const entries = useEntries(props)

  return (
    <aside className="hidden w-60 shrink-0 flex-col gap-6 p-3 md:flex">
      <Link href="/" className="rounded-lg px-2 pt-2">
        <Brand />
      </Link>

      <nav aria-label="Lists" className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
        <p className="mb-2 px-2 text-sm font-semibold">Lists</p>
        {entries.map((list) => {
          const current = pathname === href(list.id)
          const Icon = list.id === null ? InboxIcon : ListIcon
          return (
            <Link
              key={list.id ?? "inbox"}
              href={href(list.id)}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors duration-150",
                current ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{list.name}</span>
              <span className="ml-auto font-mono text-xs text-ink-3 tabular-nums">{list.count}</span>
            </Link>
          )
        })}
        <NewList />
      </nav>

      <div className="flex flex-col gap-0.5">
        <div className="flex items-center justify-between py-1 pr-1 pl-2.5 text-sm text-muted-foreground">
          Theme
          <ThemeToggle />
        </div>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
        >
          <GitHubIcon className="size-4" />
          GitHub
        </a>
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
          >
            <SignOutIcon className="size-4" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}

/** Small screens: brand bar plus the lists as chips. */
export function MobileNav(props: NavProps) {
  const pathname = usePathname()
  const entries = useEntries(props)

  return (
    <div className="flex flex-col gap-3 px-4 pt-4 md:hidden">
      <div className="flex items-center justify-between">
        <Link href="/">
          <Brand />
        </Link>
        <div className="flex items-center gap-1">
          <ThemeCycle />
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="icon-sm" aria-label="Sign out">
              <SignOutIcon />
            </Button>
          </form>
        </div>
      </div>
      <nav aria-label="Lists" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
        {entries.map((list) => {
          const current = pathname === href(list.id)
          return (
            <Link
              key={list.id ?? "inbox"}
              href={href(list.id)}
              aria-current={current ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-[13px] transition-colors duration-150",
                current ? "bg-foreground text-background" : "bg-muted text-muted-foreground",
              )}
            >
              {list.name}
            </Link>
          )
        })}
        <NewList compact />
      </nav>
    </div>
  )
}

function NewList({ compact = false }: { compact?: boolean }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function close() {
    setOpen(false)
    setName("")
    setError(null)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    startTransition(async () => {
      const result = await createList(name)
      if (!result.ok) {
        setError(result.error)
        return
      }
      close()
      router.push(href(result.id))
    })
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "flex shrink-0 items-center gap-2.5 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground",
          compact ? "rounded-full bg-muted px-3 py-1.5 text-[13px]" : "rounded-xl px-2.5 py-2 hover:bg-muted",
        )}
      >
        <AddIcon className={compact ? "size-3.5" : "size-4"} />
        New list
      </button>
    )
  }

  return (
    <form onSubmit={onSubmit} className={cn("flex shrink-0 flex-col gap-1", compact ? "w-44" : "mt-1")}>
      <label htmlFor={compact ? "new-list-m" : "new-list"} className="sr-only">
        New list name
      </label>
      <input
        id={compact ? "new-list-m" : "new-list"}
        // Shown by a click on New list, so moving focus into it is expected.
        ref={focusOnMount}
        value={name}
        maxLength={LIST_NAME_MAX}
        disabled={pending}
        placeholder="Name it, then press enter"
        onChange={(e) => {
          setName(e.target.value)
          setError(null)
        }}
        onKeyDown={(e) => e.key === "Escape" && close()}
        onBlur={() => !name.trim() && !pending && close()}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "new-list-error" : undefined}
        className={cn(
          "w-full bg-background text-sm shadow-[0_0_0_1px_var(--border)] outline-none placeholder:text-ink-3 aria-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          compact ? "rounded-full px-3 py-1 text-base" : "rounded-xl px-2.5 py-2",
        )}
      />
      {error && (
        <p id="new-list-error" className="hint-swap px-2.5 font-mono text-[11.5px] text-destructive">
          {error.toLowerCase()}
        </p>
      )}
    </form>
  )
}
