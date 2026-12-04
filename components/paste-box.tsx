"use client"

import { useState, type FormEvent } from "react"

import { cn } from "@/lib/utils"
import { detectPlatform, parseLink, PLATFORM_LABEL, type Platform } from "@/lib/platform"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { ArrowRightIcon, LinkIcon, PlatformIcon } from "@/components/platform-icon"

type Status = "idle" | "detected" | "invalid" | "empty" | "fetching" | "failed"

function Hint({ status, platform, value, error }: { status: Status; platform: Platform | null; value: string; error: string | null }) {
  switch (status) {
    case "detected":
      return (
        <span className="flex items-center gap-1.5 text-foreground">
          <PlatformIcon platform={platform!} className="size-4" />
          {PLATFORM_LABEL[platform!].toLowerCase()} link. press enter to save it.
        </span>
      )
    case "fetching":
      return "fetching the details with yt-dlp…"
    case "failed":
      return error?.toLowerCase()
    case "invalid":
      return parseLink(value)
        ? "that link isn't from youtube, instagram or x."
        : "that doesn't look like a link. copy it from the app's share button."
    case "empty":
      return "paste a link first."
    default:
      return ""
  }
}

function getStatus(s: { value: string; detected: boolean; submitted: boolean; failed: boolean; pending: boolean }): Status {
  if (s.detected) return "detected"
  if (s.failed && !s.value) return "failed"
  if (s.submitted) return s.value.trim() ? "invalid" : "empty"
  return s.pending ? "fetching" : "idle"
}

/**
 * The hero paste field from the landing page, wired to the real thing.
 * `onSave` resolves to an error message, or null when the link was saved.
 */
export function PasteBox({
  onSave,
  pending,
  className,
}: {
  onSave: (href: string, platform: Platform) => Promise<string | null>
  pending: boolean
  className?: string
}) {
  const [value, setValue] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const platform = detectPlatform(value)
  const status = getStatus({ value, detected: platform !== null, submitted, failed: error !== null, pending })
  const invalid = status === "invalid" || status === "empty" || status === "failed"

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!platform) {
      setSubmitted(true)
      return
    }
    const href = parseLink(value)?.href ?? value
    setValue("")
    setSubmitted(false)
    setError(null)
    const failure = await onSave(href, platform)
    if (failure) setError(failure)
  }

  return (
    <form onSubmit={onSubmit} className={cn("flex w-full flex-col gap-3", className)}>
      <InputGroup
        data-invalid={invalid || undefined}
        className="paste-field h-14 rounded-full border-transparent bg-muted pl-2 shadow-none"
      >
        <InputGroupAddon className="pl-3">
          {platform ? (
            <PlatformIcon key={platform} platform={platform} className="paste-icon size-5 text-foreground" />
          ) : (
            <LinkIcon className="size-5" />
          )}
        </InputGroupAddon>
        <InputGroupInput
          name="url"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          aria-label="Link to save"
          aria-invalid={invalid || undefined}
          aria-describedby="paste-hint"
          placeholder="paste a youtube, instagram or x link"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setSubmitted(false)
            setError(null)
          }}
          className="text-base placeholder:text-ink-3"
        />
        <InputGroupAddon align="inline-end" className="pr-2">
          <InputGroupButton
            type="submit"
            variant="default"
            size="sm"
            aria-label="Save link"
            // Phones: just the arrow, so the placeholder has room.
            className="h-10 rounded-full px-5 text-[15px] max-sm:w-10 max-sm:px-0"
          >
            <span className="max-sm:hidden">save link</span>
            <ArrowRightIcon data-icon="inline-end" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p
        id="paste-hint"
        aria-live="polite"
        className={cn("flex min-h-5 items-center px-5 font-mono text-[12.5px] text-ink-3", invalid && "text-destructive")}
      >
        <span key={status} className="hint-swap">
          <Hint status={status} platform={platform} value={value} error={error} />
        </span>
      </p>
    </form>
  )
}
