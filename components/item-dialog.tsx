"use client"

import type { KeyboardEvent } from "react"
import { flushSync } from "react-dom"
import { Dialog } from "@base-ui/react/dialog"

import { isVertical, type Item } from "@/lib/items"
import { animateStep } from "@/lib/lightbox-motion"
import { formatDuration } from "@/lib/format"
import { PLATFORM_LABEL, PLATFORM_TINT } from "@/lib/platform"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ItemMenuContent, Thumb, type Target } from "@/components/item-card"
import { ArrowUpRightIcon, CaretLeftIcon, CaretRightIcon, ChevronDownIcon, CloseIcon, InboxIcon, ListIcon, PlatformIcon } from "@/components/platform-icon"
import { Sticker } from "@/components/sticker"

const savedOn = (time: number) =>
  new Date(time).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })

/** Lightbox for one item: picture on the left, details on the right. A bottom sheet on small screens. */
export function ItemDialog({
  item,
  open,
  position,
  list,
  targets,
  onOpenChange,
  onClosed,
  onStep,
  onMove,
  onRemove,
  onRefresh,
}: {
  item: Item | undefined
  open: boolean
  position: { index: number; total: number }
  list: Target
  targets: Target[]
  onOpenChange: (open: boolean) => void
  onClosed: () => void
  onStep: (direction: -1 | 1) => void
  onMove: (item: Item, target: Target) => void
  onRemove: (item: Item) => void
  onRefresh: (item: Item) => void
}) {
  const hasPrev = position.index > 0
  const hasNext = position.index < position.total - 1
  const step = (direction: -1 | 1) => animateStep(direction, () => flushSync(() => onStep(direction)))

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Menus opened from inside the dialog use the arrow keys themselves.
    if (event.defaultPrevented || (event.target as HTMLElement).closest("[role=menu]")) return
    if (event.key === "ArrowLeft" && hasPrev) step(-1)
    if (event.key === "ArrowRight" && hasNext) step(1)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange} onOpenChangeComplete={(isOpen) => !isOpen && onClosed()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="lightbox-backdrop fixed inset-0 z-50 bg-background/55 backdrop-blur-[14px]" />
        <Dialog.Popup
          onKeyDown={onKeyDown}
          className={cn(
            "lightbox fixed z-50 flex flex-col overflow-hidden bg-background shadow-[0_40px_90px_-30px_rgb(10_60_120/0.55)] outline-none",
            "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-[28px] pb-[env(safe-area-inset-bottom)]",
            "md:inset-0 md:m-auto md:h-fit md:max-h-[min(680px,calc(100dvh-48px))] md:w-[min(1000px,calc(100vw-48px))] md:flex-row md:rounded-panel",
          )}
        >
          {item && (
            // Not keyed per item: stepping animates the same elements out and back in.
            <Content
              item={item}
              position={position}
              list={list}
              targets={targets}
              hasPrev={hasPrev}
              hasNext={hasNext}
              onStep={step}
              onMove={onMove}
              onRemove={onRemove}
              onRefresh={onRefresh}
            />
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Content({
  item,
  position,
  list,
  targets,
  hasPrev,
  hasNext,
  onStep,
  onMove,
  onRemove,
  onRefresh,
}: {
  item: Item
  position: { index: number; total: number }
  list: Target
  targets: Target[]
  hasPrev: boolean
  hasNext: boolean
  onStep: (direction: -1 | 1) => void
  onMove: (item: Item, target: Target) => void
  onRemove: (item: Item) => void
  onRefresh: (item: Item) => void
}) {
  const vertical = isVertical(item)
  const duration = formatDuration(item.duration)
  const label = PLATFORM_LABEL[item.platform]
  const meta = [duration, `saved ${savedOn(item.createdAt)}`].filter(Boolean).join(" · ")
  const CurrentListIcon = list.id === null ? InboxIcon : ListIcon

  return (
    <>
      {/* Picture */}
      <div className="flex shrink-0 items-center justify-center bg-muted p-3 md:w-[56%] md:p-5">
        <div
          data-lb-move
          className={cn(
            "relative",
            vertical
              ? "aspect-[9/16] h-[min(42dvh,380px)] md:h-[min(600px,calc(100dvh-88px))]"
              : "aspect-video w-full max-md:max-h-[42dvh] max-md:w-auto max-md:max-w-full",
          )}
        >
          <Thumb item={item} sizes="(min-width: 768px) 560px, 100vw" className="size-full" />
          {duration && (
            <Badge className="absolute right-2.5 bottom-2.5 bg-black/70 font-mono text-white tabular-nums">{duration}</Badge>
          )}
          {/* Pops in once the opening morph (420ms) is done: the morphing picture is drawn above it until then. */}
          <Sticker name="popcorn" size={64} rotate={-10} delay={440} className="-bottom-4 -left-4 hidden md:block" />
        </div>
      </div>

      {/* Details */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-5 md:p-7">
        <div className="flex items-center gap-2">
          <span
            data-lb-move
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold",
              PLATFORM_TINT[item.platform],
            )}
          >
            <PlatformIcon platform={item.platform} className="size-3.5" />
            {label}
          </span>
          {position.total > 1 && (
            <span className="ml-1 font-mono text-xs text-ink-3 tabular-nums">
              {position.index + 1} / {position.total}
            </span>
          )}
          <div className="ml-auto flex items-center gap-0.5">
            {position.total > 1 && (
              <>
                <Button variant="ghost" size="icon-sm" aria-label="Previous" disabled={!hasPrev} onClick={() => onStep(-1)} className="rounded-full">
                  <CaretLeftIcon />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Next" disabled={!hasNext} onClick={() => onStep(1)} className="rounded-full">
                  <CaretRightIcon />
                </Button>
              </>
            )}
            <Dialog.Close render={<Button variant="ghost" size="icon-sm" aria-label="Close" className="rounded-full" />}>
              <CloseIcon />
            </Dialog.Close>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Dialog.Title data-lb-move className="line-clamp-4 text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] text-balance">
            {item.title}
          </Dialog.Title>
          <p data-lb-move className="font-mono text-xs text-ink-3">
            {item.author &&
              (item.authorUrl ? (
                <a
                  href={item.authorUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-sm text-muted-foreground underline decoration-current/30 underline-offset-2 transition-colors duration-150 outline-none hover:text-foreground hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {item.author}
                </a>
              ) : (
                item.author
              ))}
            {item.author && " · "}
            {meta}
          </p>
        </div>

        <Dialog.Description
          data-lb-move
          data-lb-scroll
          render={<div />}
          className="min-h-16 flex-1 overflow-y-auto overscroll-contain text-[14px] leading-relaxed whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]"
        >
          {item.caption || <span className="font-mono text-xs text-ink-3">no caption.</span>}
        </Dialog.Description>

        {/* Side by side when they fit; otherwise they stack, each full width. */}
        <div data-lb-move className="flex flex-wrap items-center gap-2 pt-1">
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            data-slot="button"
            aria-label={`Watch on ${label}`}
            // One pill in three parts split by hairlines: platform, label, and the arrow on a lighter shade.
            className="group/watch flex h-12 shrink-0 items-stretch overflow-hidden sm:grow rounded-full bg-foreground text-base text-background transition-[transform,background-color] duration-150 outline-none select-none hover:bg-foreground/90 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]"
          >
            {/* "watch on [logo]", then the arrow. Phones drop the words. */}
            <span className="flex flex-1 items-center justify-center gap-2 px-5 whitespace-nowrap max-sm:px-4">
              <span aria-hidden className="max-sm:hidden">watch on</span>
              <PlatformIcon platform={item.platform} className="size-[18px] shrink-0" />
            </span>
            <span aria-hidden className="w-px shrink-0 bg-background/15" />
            <span className="grid w-13 shrink-0 place-items-center bg-background/8 pr-1 transition-colors duration-150 group-hover/watch:bg-background/15">
              <ArrowUpRightIcon className="nudge-out size-4" />
            </span>
          </a>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="secondary" size="xl" className="max-w-full min-w-0 grow max-sm:basis-0 sm:min-w-40" />}>
              <CurrentListIcon />
              <span className="truncate">{list.name}</span>
              <ChevronDownIcon className="text-ink-3" />
            </DropdownMenuTrigger>
            <ItemMenuContent item={item} targets={targets} onMove={onMove} onRemove={onRemove} onRefresh={onRefresh} showOpen={false} align="start" />
          </DropdownMenu>
        </div>
      </div>
    </>
  )
}
