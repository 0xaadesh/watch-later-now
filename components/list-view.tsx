"use client"

import { useOptimistic, useRef, useState, useTransition, type FormEvent } from "react"
import { flushSync } from "react-dom"

import { deleteList, moveItem, refreshItem, removeItem, renameList, saveLink } from "@/app/actions"
import type { Item, List } from "@/lib/items"
import { LIST_NAME_MAX } from "@/lib/format"
import type { Platform } from "@/lib/platform"
import { saveView, type View } from "@/lib/view"
import { morphClose, morphOpen } from "@/lib/lightbox-motion"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { ConfirmDelete } from "@/components/confirm-delete"
import { ItemCard, ItemRow, PendingCard, PendingRow, type Target } from "@/components/item-card"
import { ItemDialog } from "@/components/item-dialog"
import { PasteBox } from "@/components/paste-box"
import { PlatformMark } from "@/components/platform-mark"
import { Sticker } from "@/components/sticker"
import { useToast } from "@/components/toast"
import { ViewToggle } from "@/components/view-toggle"
import { MoreIcon, PencilIcon, TrashIcon } from "@/components/platform-icon"

/** Stable ref callback, so focus moves once when the input appears. */
const focusOnMount = (el: HTMLInputElement | null) => el?.focus()

type ViewItem = Item & { pending?: boolean }
type Change = { type: "add"; item: ViewItem } | { type: "remove"; id: number }

function apply(items: ViewItem[], change: Change): ViewItem[] {
  return change.type === "add" ? [change.item, ...items] : items.filter((item) => item.id !== change.id)
}

type DialogState = { id: number; open: boolean }

export function ListView({
  list,
  items,
  lists,
  initialView,
}: {
  list: Target
  items: Item[]
  lists: List[]
  initialView: View
}) {
  const notify = useToast()
  const [view, setView] = useState(initialView)
  const [, startTransition] = useTransition()
  const [shown, change] = useOptimistic<ViewItem[], Change>(items, apply)
  const [freshIds, setFreshIds] = useState<ReadonlySet<number>>(() => new Set())
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const afterClose = useRef<(() => void) | null>(null)
  const tempId = useRef(0)

  const ready = shown.filter((item) => !item.pending)
  const fetching = ready.length < shown.length
  const targets: Target[] = [{ id: null, name: "Inbox" }, ...lists].filter((target) => target.id !== list.id)

  const dialogIndex = dialog ? ready.findIndex((item) => item.id === dialog.id) : -1
  const dialogItem = ready[dialogIndex]

  function save(href: string, platform: Platform) {
    return new Promise<string | null>((resolve) => {
      startTransition(async () => {
        change({
          type: "add",
          item: {
            id: --tempId.current,
            listId: list.id,
            platform,
            url: href,
            title: "",
            caption: href,
            author: null,
            authorUrl: null,
            duration: null,
            width: null,
            height: null,
            thumb: null,
            createdAt: 0,
            pending: true,
          },
        })
        const result = await saveLink(href, list.id)
        if (result.ok) {
          setFreshIds((ids) => new Set(ids).add(result.id))
          notify(`Saved to ${list.name}`)
        }
        resolve(result.ok ? null : result.error)
      })
    })
  }

  function move(item: Item, target: Target) {
    startTransition(async () => {
      change({ type: "remove", id: item.id })
      await moveItem(item.id, target.id)
      notify(`Moved to ${target.name}`)
    })
  }

  function remove(item: Item) {
    startTransition(async () => {
      change({ type: "remove", id: item.id })
      await removeItem(item.id)
      notify("Removed")
    })
  }

  function refreshDetails(item: Item) {
    notify("Refreshing with yt-dlp…")
    startTransition(async () => {
      const result = await refreshItem(item.id)
      notify(result.ok ? "Details refreshed" : result.error, { error: !result.ok })
    })
  }

  function openDialog(item: Item) {
    morphOpen(item.id, () => flushSync(() => setDialog({ id: item.id, open: true })))
  }

  // Morphs back into the card of the item showing now: it may not be the one that opened it.
  function closeDialog() {
    if (!dialog) return
    morphClose(dialog.id, () => flushSync(() => setDialog((d) => d && { ...d, open: false })))
  }

  // Moving or removing from the lightbox waits for it to close, so it never empties while animating out.
  function closeThen(action: () => void) {
    afterClose.current = action
    closeDialog()
  }

  const Entry = view === "grid" ? ItemCard : ItemRow
  const Pending = view === "grid" ? PendingCard : PendingRow

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <ListHeader
        list={list}
        count={ready.length}
        view={view}
        onViewChange={(next) => {
          setView(next)
          saveView(next)
        }}
      />
      <PasteBox onSave={save} pending={fetching} className="max-w-2xl" />

      {shown.length === 0 ? (
        <Empty className="sticker-host min-h-80 rounded-xl bg-muted">
          <EmptyHeader>
            <EmptyMedia className="relative mb-4 size-24">
              <Sticker name={list.id === null ? "popcorn" : "bookmark"} size={96} rotate={-8} className="inset-0" />
              <Sticker name="sparkle" size={38} rotate={14} delay={220} className="-top-3 -right-5" />
            </EmptyMedia>
            <EmptyTitle>Nothing in {list.name} yet</EmptyTitle>
            <EmptyDescription className="max-w-xs leading-[1.9]">
              Paste a <PlatformMark platform="youtube" />, <PlatformMark platform="instagram" /> or{" "}
              <PlatformMark platform="x" /> link above to save one here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="item-grid-zone">
          <ul key={`${list.id ?? "inbox"}-${view}`} className={cn("list-swap", view === "grid" ? "item-grid" : "item-rows")}>
            {shown.map((item, i) =>
              item.pending ? (
                <Pending key={item.id} />
              ) : (
                <Entry
                  key={item.id}
                  item={item}
                  index={i}
                  fresh={freshIds.has(item.id)}
                  targets={targets}
                  onOpen={openDialog}
                  onMove={move}
                  onRemove={remove}
                  onRefresh={refreshDetails}
                />
              ),
            )}
          </ul>
        </div>
      )}

      <ItemDialog
        item={dialogItem}
        open={Boolean(dialog?.open && dialogItem)}
        position={{ index: dialogIndex, total: ready.length }}
        list={list}
        targets={targets}
        onOpenChange={(open) => (open ? setDialog((d) => d && { ...d, open }) : closeDialog())}
        onClosed={() => {
          setDialog(null)
          afterClose.current?.()
          afterClose.current = null
        }}
        onStep={(direction) => {
          const next = ready[dialogIndex + direction]
          if (next) setDialog((d) => d && { ...d, id: next.id })
        }}
        onMove={(item, target) => closeThen(() => move(item, target))}
        onRemove={(item) => closeThen(() => remove(item))}
        onRefresh={refreshDetails}
      />
    </div>
  )
}

function ListHeader({
  list,
  count,
  view,
  onViewChange,
}: {
  list: Target
  count: number
  view: View
  onViewChange: (view: View) => void
}) {
  const notify = useToast()
  const [renaming, setRenaming] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const id = list.id

  function stopRenaming() {
    setRenaming(false)
    setError(null)
  }

  function onRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get("name") ?? "")
    if (id === null) return
    if (name.trim() === list.name) return stopRenaming()
    startTransition(async () => {
      const result = await renameList(id, name)
      if (!result.ok) {
        setError(result.error)
        return
      }
      stopRenaming()
      notify("Renamed")
    })
  }

  function onDelete() {
    if (id === null) return
    startTransition(async () => {
      notify(`Deleted ${list.name}`)
      await deleteList(id)
    })
  }

  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        {renaming ? (
          <form onSubmit={onRename}>
            <label htmlFor="rename-list" className="sr-only">
              List name
            </label>
            <input
              id="rename-list"
              name="name"
              // Shown by a click on the name or on Rename, so moving focus into it is expected.
              ref={focusOnMount}
              defaultValue={list.name}
              maxLength={LIST_NAME_MAX}
              disabled={pending}
              onFocus={(e) => e.currentTarget.select()}
              onChange={() => setError(null)}
              onKeyDown={(e) => e.key === "Escape" && stopRenaming()}
              // Clicking away cancels, like Esc. Not while saving: the field blurs when it's disabled.
              onBlur={() => !pending && stopRenaming()}
              aria-invalid={error ? true : undefined}
              aria-describedby="rename-hint"
              className="-mx-2 w-[min(28rem,100%)] rounded-xl bg-muted px-2 text-[28px] leading-[1.25] font-semibold tracking-[-0.03em] outline-none aria-invalid:shadow-[0_0_0_1px_var(--destructive)]"
            />
            <p id="rename-hint" className="mt-1 font-mono text-xs text-ink-3">
              {error ? <span className="text-destructive">{error.toLowerCase()}</span> : "enter to save, esc to cancel."}
            </p>
          </form>
        ) : (
          <>
            <h1 className="text-[28px] leading-[1.25] font-semibold tracking-[-0.03em]">
              {id === null ? (
                list.name
              ) : (
                <button
                  type="button"
                  onClick={() => setRenaming(true)}
                  title="Rename"
                  className="group -mx-2 flex max-w-full items-center gap-2 rounded-xl px-2 text-left transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="truncate">{list.name}</span>
                  <PencilIcon
                    aria-hidden
                    className="size-4 shrink-0 text-ink-3 opacity-40 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                  <span className="sr-only">, rename</span>
                </button>
              )}
            </h1>
            <p className="font-mono text-xs text-ink-3">{count} saved</p>
          </>
        )}
      </div>

      {!renaming && count > 0 && <ViewToggle view={view} onChange={onViewChange} />}

      {id !== null && !renaming && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon-sm" aria-label={`Options for ${list.name}`} className="rounded-full" />}
          >
            <MoreIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setRenaming(true)}>
                <PencilIcon />
                Rename
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem variant="destructive" onClick={() => setConfirming(true)}>
                <TrashIcon />
                Delete list…
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <ConfirmDelete
        open={confirming}
        name={list.name}
        count={count}
        pending={pending}
        onOpenChange={setConfirming}
        onConfirm={onDelete}
      />
    </header>
  )
}
