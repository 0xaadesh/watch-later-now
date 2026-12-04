export type Platform = "youtube" | "instagram" | "x"

export const PLATFORM_LABEL: Record<Platform, string> = {
  youtube: "YouTube",
  instagram: "Instagram",
  x: "X",
}

const HOSTS: Record<Platform, string[]> = {
  youtube: ["youtube.com", "youtu.be", "youtube-nocookie.com"],
  instagram: ["instagram.com", "instagr.am"],
  x: ["x.com", "twitter.com"],
}

/**
 * Parses a pasted string into a URL. Accepts links without a scheme
 * ("youtu.be/abc") because that is how share sheets often copy them.
 */
export function parseLink(input: string): URL | null {
  const value = input.trim()
  if (!value) return null
  try {
    return new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`)
  } catch {
    return null
  }
}

/** Returns the platform a link belongs to, or null when it is not supported. */
export function detectPlatform(input: string): Platform | null {
  const url = parseLink(input)
  if (!url) return null
  const host = url.hostname.toLowerCase().replace(/^www\.|^m\.|^mobile\./, "")
  for (const platform of Object.keys(HOSTS) as Platform[]) {
    if (HOSTS[platform].some((h) => host === h || host.endsWith(`.${h}`))) {
      return platform
    }
  }
  return null
}

/** Soft background per site, the same tints the landing page uses. */
export const PLATFORM_TINT: Record<Platform, string> = {
  youtube: "bg-tint-pink",
  instagram: "bg-tint-lemon",
  x: "bg-tint-sky",
}
