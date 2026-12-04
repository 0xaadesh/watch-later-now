"use client"

import type { CSSProperties } from "react"
import Image from "next/image"

import { isVertical, openOriginal, type Item } from "@/lib/items"
import { fallbackThumb, formatDuration } from "@/lib/format"
import { PLATFORM_LABEL } from "@/lib/platform"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowUpRightIcon, InboxIcon, ListIcon, MoreIcon, PlatformIcon, RefreshIcon, TrashIcon } from "@/components/platform-icon"
import { Sticker } from "@/components/sticker"

export type Target = { id: number | null; name: string }

/** Thumbnail image, or the item's gradient when there is none. */
export function Thumb({ item, sizes, className }: { item: Item; sizes: string; className?: string }) {
  return (
    <div className={cn("thumb relative overflow-hidden rounded-xl", !item.thumb && fallbackThumb(item.id), className)}>
      {item.thumb && (
        <Image src={`/thumbs/${item.thumb}`} alt="" fill unoptimized sizes={sizes} className="object-cover" />
      )}
    </div>
  )
}

export function PendingCard() {
  return (
    <li className="item-card relative flex flex-col rounded-xl bg-muted">
      <Skeleton className="min-h-0 flex-1 rounded-xl bg-skeleton" />
      <div className="flex h-(--meta) flex-col justify-center gap-1 px-3">
        <Skeleton className="h-4 w-3/4 bg-skeleton" />
        <span className="truncate font-mono text-[11px] text-ink-3">fetching with yt-dlp…</span>
      </div>
      <Sticker name="link" size={40} rotate={10} still className="pointer-events-none -top-3 -right-3 z-10" />
    </li>
  )
}

export function ItemCard({
  item,
  index,
  fresh,
  targets,
  onOpen,
  onMove,
  onRemove,
  onRefresh,
}: {
  item: Item
  index: number
  /** Saved a moment ago: gets a sparkle. */
  fresh: boolean
  targets: Target[]
  onOpen: (item: Item) => void
  onMove: (item: Item, target: Target) => void
  onRemove: (item: Item) => void
  onRefresh: (item: Item) => void
}) {
  const duration = formatDuration(item.duration)
  const label = PLATFORM_LABEL[item.platform]

  return (
    <li
      data-item-id={item.id}
      style={{ "--i": Math.min(index, 12) } as CSSProperties}
      className={cn(
        "item-card card-in sticker-host relative flex flex-col rounded-xl bg-muted",
        isVertical(item) && "is-vertical",
      )}
    >
      <Thumb
        item={item}
        sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="min-h-0 flex-1"
      />
      {duration && (
        <Badge className="pointer-events-none absolute right-2 bottom-[calc(var(--meta)+8px)] bg-black/70 font-mono text-white tabular-nums">
          {duration}
        </Badge>
      )}
      <div className="flex h-(--meta) flex-col justify-center gap-0.5 px-3">
        <p className="flex items-center gap-1.5 text-[13px] font-medium">
          <PlatformIcon platform={item.platform} className="size-3.5 shrink-0" aria-label={label} />
          {/* The button covers the whole card; the menu button sits above it. */}
          <button
            type="button"
            onClick={() => onOpen(item)}
            title={item.title}
            className="truncate text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {item.title}
          </button>
        </p>
        <p className="line-clamp-1 text-xs text-muted-foreground">{item.caption || item.author || label}</p>
      </div>

      {fresh && <Sticker name="sparkle" size={44} rotate={-12} className="pointer-events-none -top-4 -left-4 z-10" />}

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="inverse"
              size="icon-xs"
              aria-label={`Options for ${item.title}`}
              className="card-menu absolute top-2 right-2 z-10 rounded-full shadow-sm pointer-coarse:size-8"
            />
          }
        >
          <MoreIcon />
        </DropdownMenuTrigger>
        <ItemMenuContent item={item} targets={targets} onMove={onMove} onRemove={onRemove} onRefresh={onRefresh} />
      </DropdownMenu>
    </li>
  )
}

/** List view placeholder while yt-dlp fetches. */
export function PendingRow() {
  return (
    <li className="item-row relative flex items-center gap-3 rounded-xl bg-muted p-2 pr-3">
      <Skeleton className="h-16 w-28 shrink-0 rounded-lg bg-skeleton" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-2/3 max-w-80 bg-skeleton" />
        <span className="truncate font-mono text-[11px] text-ink-3">fetching with yt-dlp…</span>
      </div>
      <Sticker name="link" size={36} rotate={10} still className="pointer-events-none -top-3 -right-2 z-10" />
    </li>
  )
}

/** List view: thumbnail on the left, title and details beside it, menu on the right. */
export function ItemRow({
  item,
  index,
  fresh,
  targets,
  onOpen,
  onMove,
  onRemove,
  onRefresh,
}: Parameters<typeof ItemCard>[0]) {
  const duration = formatDuration(item.duration)
  const label = PLATFORM_LABEL[item.platform]
  const vertical = isVertical(item)
  const details = [item.author, item.caption && item.caption !== item.author ? item.caption : null].filter(Boolean)

  return (
    <li
      data-item-id={item.id}
      style={{ "--i": Math.min(index, 12) } as CSSProperties}
      className="item-row card-in sticker-host relative flex items-center gap-3 rounded-xl bg-muted p-2 pr-2 transition-colors duration-150 hover:bg-secondary"
    >
      {/* Same slot for every row so titles line up; a vertical video sits centred in it. */}
      <div className="relative grid h-16 w-28 shrink-0 place-items-center overflow-hidden rounded-lg bg-skeleton">
        <Thumb
          item={item}
          sizes="112px"
          className={cn("rounded-lg", vertical ? "aspect-[9/16] h-full" : "size-full")}
        />
        {duration && (
          <Badge className="pointer-events-none absolute right-1 bottom-1 h-4 bg-black/70 px-1 font-mono text-[10px] text-white tabular-nums">
            {duration}
          </Badge>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <button
          type="button"
          onClick={() => onOpen(item)}
          title={item.title}
          className="truncate text-left text-[14px] font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
        >
          {item.title}
        </button>
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <PlatformIcon platform={item.platform} className="size-3.5 shrink-0" aria-label={label} />
          <span className="truncate">{details.join(" · ") || label}</span>
        </p>
      </div>

      {fresh && <Sticker name="sparkle" size={36} rotate={-12} className="pointer-events-none -top-3 -left-3 z-10" />}

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Options for ${item.title}`}
              className="card-menu relative z-10 shrink-0 rounded-full"
            />
          }
        >
          <MoreIcon />
        </DropdownMenuTrigger>
        <ItemMenuContent item={item} targets={targets} onMove={onMove} onRemove={onRemove} onRefresh={onRefresh} />
      </DropdownMenu>
    </li>
  )
}

/** Open, move and remove. Shared by the card menu and the lightbox. */
export function ItemMenuContent({
  item,
  targets,
  onMove,
  onRemove,
  onRefresh,
  showOpen = true,
  align = "end",
}: {
  item: Item
  targets: Target[]
  onMove: (item: Item, target: Target) => void
  onRemove: (item: Item) => void
  onRefresh: (item: Item) => void
  showOpen?: boolean
  align?: "start" | "end"
}) {
  return (
    <DropdownMenuContent align={align} className="w-48">
      {showOpen && (
        <>
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => openOriginal(item)}>
              <ArrowUpRightIcon className="nudge-out" />
              Open on {PLATFORM_LABEL[item.platform]}
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
        </>
      )}
      {targets.length > 0 && (
        <>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Move to</DropdownMenuLabel>
            {targets.map((target) => {
              const Icon = target.id === null ? InboxIcon : ListIcon
              return (
                <DropdownMenuItem key={target.id ?? "inbox"} onClick={() => onMove(item, target)}>
                  <Icon />
                  <span className="truncate">{target.name}</span>
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
        </>
      )}
      <DropdownMenuGroup>
        <DropdownMenuItem onClick={() => onRefresh(item)}>
          <RefreshIcon />
          Refresh details
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onRemove(item)}>
          <TrashIcon />
          Remove
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  )
}
