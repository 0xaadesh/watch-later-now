"use client"

import { AlertDialog } from "@base-ui/react/alert-dialog"

import { Button } from "@/components/ui/button"
import { Sticker } from "@/components/sticker"

/** Asks before a list is deleted. Says where its items go. */
export function ConfirmDelete({
  open,
  name,
  count,
  pending,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  name: string
  count: number
  pending: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  const items = count === 1 ? "Its 1 saved item moves" : `Its ${count} saved items move`

  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="lightbox-backdrop fixed inset-0 z-50 bg-[#131316]/40 backdrop-blur-[2px]" />
        <AlertDialog.Popup className="lightbox fixed inset-0 z-50 m-auto h-fit w-[min(420px,calc(100vw-32px))] rounded-panel bg-background p-7 shadow-[0_40px_90px_-30px_rgb(10_60_120/0.55)] outline-none max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:mb-0 max-md:w-full max-md:rounded-b-none">
          <Sticker name="bookmark" size={56} rotate={12} className="-top-5 right-8" />
          <AlertDialog.Title className="pr-14 text-[22px] leading-[1.2] font-semibold tracking-[-0.02em]">
            Delete {name}?
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-[15px] text-muted-foreground">
            {count > 0 ? `${items} to Inbox, so nothing you saved is lost.` : "It's empty, so nothing else changes."}{" "}
            You can't undo this.
          </AlertDialog.Description>
          <div className="mt-7 flex gap-2 max-sm:flex-col-reverse sm:justify-end">
            <AlertDialog.Close render={<Button variant="secondary" size="xl" />}>Cancel</AlertDialog.Close>
            <Button
              size="xl"
              disabled={pending}
              onClick={onConfirm}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete list
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
