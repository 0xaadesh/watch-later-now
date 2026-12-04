import type { Metadata } from "next"

import { Bands } from "@/components/bands"
import { Brand } from "@/components/brand"
import { SignInForm } from "@/components/sign-in-form"
import { Sticker } from "@/components/sticker"

export const metadata: Metadata = { title: "Sign in · Watch Later Now" }

export default function LoginPage() {
  return (
    <main className="banded flex min-h-dvh flex-1 items-center justify-center p-4">
      <Bands />
      <div className="enter relative w-full max-w-[400px] rounded-panel bg-background p-7 shadow-[0_40px_90px_-30px_rgb(10_60_120/0.55)] sm:p-9">
        <Sticker name="popcorn" size={84} rotate={-12} delay={300} className="-top-10 -left-10 hidden sm:block" />
        <Sticker name="heart" size={64} rotate={14} delay={450} className="-right-8 -bottom-7 hidden sm:block" />
        <Brand />
        <h1 className="mt-8 text-[28px] leading-[1.1] font-semibold tracking-[-0.03em]">sign in to your lists.</h1>
        <p className="mt-2 text-[15px] text-muted-foreground">use the username and password from your .env file.</p>
        <SignInForm />
      </div>
    </main>
  )
}
