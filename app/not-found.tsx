import Link from "next/link"
import { QuestionMark } from "trazo-stickers"

import { Brand } from "@/components/brand"
import { buttonVariants } from "@/components/ui/button"
import { ArrowRightIcon } from "@/components/platform-icon"

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-6 bg-canvas p-6 text-center">
      <QuestionMark size={72} aria-hidden className="sticker sticker-load" style={{ rotate: "-8deg" }} />
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em]">nothing saved here.</h1>
        <p className="text-[15px] text-muted-foreground">that list was deleted, or the link is wrong.</p>
      </div>
      <Link href="/" data-slot="button" className={buttonVariants({ size: "xl" })}>
        back to inbox
        <ArrowRightIcon data-icon="inline-end" />
      </Link>
      <Brand className="mt-6 opacity-60" />
    </main>
  )
}
