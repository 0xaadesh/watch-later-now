// Shared by server and client code, so nothing server-only belongs here.

/** How a list's items are laid out. Kept in a cookie so the server renders the right one. */
export type View = "grid" | "list"

export const VIEW_COOKIE = "wln_view"

export const parseView = (value: string | undefined): View => (value === "list" ? "list" : "grid")

/** Remembers the view for a year, for every list. Browser only. */
export function saveView(view: View) {
  document.cookie = `${VIEW_COOKIE}=${view}; path=/; max-age=31536000; samesite=lax`
}
