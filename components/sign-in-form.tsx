"use client"

import { useActionState } from "react"

import { signIn } from "@/app/actions"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ArrowRightIcon, SpinnerIcon } from "@/components/platform-icon"

const field =
  "paste-field h-12 w-full rounded-full bg-muted px-5 text-base outline-none placeholder:text-ink-3 aria-invalid:shadow-[0_0_0_1px_var(--destructive)]"

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, null)
  const error = state?.error

  return (
    <form action={action} className="mt-7 flex flex-col gap-3">
      <label className="sr-only" htmlFor="username">
        Username
      </label>
      <input
        id="username"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        placeholder="username"
        aria-invalid={error ? true : undefined}
        className={field}
      />
      <label className="sr-only" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        placeholder="password"
        aria-invalid={error ? true : undefined}
        aria-describedby="sign-in-hint"
        className={field}
      />
      <Button type="submit" size="xl" disabled={pending} className="mt-2">
        {pending ? <SpinnerIcon className="animate-spin" /> : null}
        sign in
        {!pending && <ArrowRightIcon data-icon="inline-end" />}
      </Button>
      <p
        id="sign-in-hint"
        aria-live="polite"
        className={cn("flex min-h-5 items-center justify-center font-mono text-[12.5px] text-ink-3", error && "text-destructive")}
      >
        {error && (
          <span key={error} className="hint-swap">
            {error}
          </span>
        )}
      </p>
    </form>
  )
}
