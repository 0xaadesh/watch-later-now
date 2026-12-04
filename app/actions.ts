"use server"

import { createHash, timingSafeEqual } from "node:crypto"
import { refresh, revalidatePath } from "next/cache"
import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"

import * as db from "@/lib/db"
import { requireSession } from "@/lib/auth"
import { env } from "@/lib/env"
import { LIST_NAME_MAX } from "@/lib/format"
import { detectPlatform, parseLink } from "@/lib/platform"
import { createSessionToken, SESSION_COOKIE } from "@/lib/session"
import { refreshDetails, type RefreshResult } from "@/lib/refresh"
import { removeThumb, saveThumb } from "@/lib/thumbs"
import { fetchMetadata, YtdlpError } from "@/lib/ytdlp"

/* ---------- Sign in ---------- */

const digest = (value: string) => createHash("sha256").update(value).digest()
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b))

export async function signIn(_prev: { error: string } | null, formData: FormData) {
  const username = String(formData.get("username") ?? "")
  const password = String(formData.get("password") ?? "")
  // Check both, always, so a wrong username takes as long as a wrong password.
  const userOk = same(username, env.username)
  const passOk = same(password, env.password)
  if (!userOk || !passOk) {
    await new Promise((r) => setTimeout(r, 600))
    return { error: "that username and password don't match." }
  }

  const { token, expires } = await createSessionToken(env.username, env.secret)
  const origin = (await headers()).get("origin") ?? ""
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Secure only over https, so the app still works on a plain-http home server.
    secure: origin.startsWith("https://"),
    expires,
    path: "/",
  })
  redirect("/")
}

export async function signOut() {
  ;(await cookies()).delete(SESSION_COOKIE)
  redirect("/login")
}

/* ---------- Items ---------- */

export type SaveResult = { ok: true; id: number; title: string } | { ok: false; error: string }

const listName = (listId: number | null) => (listId === null ? "Inbox" : (db.getList(listId)?.name ?? "Inbox"))

function parseListId(value: unknown): number | null {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 && db.getList(id) ? id : null
}

export async function saveLink(input: string, listIdInput: number | null): Promise<SaveResult> {
  await requireSession()
  const platform = detectPlatform(input)
  const url = parseLink(input)
  if (!platform || !url || !/^https?:$/.test(url.protocol)) {
    return { ok: false, error: "That isn't a YouTube, Instagram or X link." }
  }
  const listId = parseListId(listIdInput)

  const existing = db.findItemByUrl(url.href)
  if (existing) return { ok: false, error: `Already saved in ${listName(existing.listId)}.` }

  let meta
  try {
    meta = await fetchMetadata(url.href)
  } catch (error) {
    return { ok: false, error: error instanceof YtdlpError ? error.message : "yt-dlp couldn't read that link." }
  }

  // yt-dlp gives back the canonical link, so youtu.be/x and youtube.com/watch?v=x count as one.
  const canonical = db.findItemByUrl(meta.url)
  if (canonical) return { ok: false, error: `Already saved in ${listName(canonical.listId)}.` }

  const id = db.insertItem({
    listId,
    platform,
    url: meta.url,
    title: meta.title,
    caption: meta.caption,
    author: meta.author,
    authorUrl: meta.authorUrl,
    duration: meta.duration,
    width: meta.width,
    height: meta.height,
  })
  const thumb = await saveThumb(id, meta.thumbnails)
  if (thumb) {
    // Video size first. Only when yt-dlp didn't report one, fall back to the image's shape:
    // YouTube Shorts thumbnails are landscape with bars, so the image alone can mislead.
    db.setItemThumb(id, thumb.file, meta.width === null ? thumb.size : null)
  }

  refresh()
  return { ok: true, id, title: meta.title }
}

export async function refreshItem(id: number): Promise<RefreshResult> {
  await requireSession()
  const result = await refreshDetails(id)
  if (result.ok) refresh()
  return result
}

export async function moveItem(id: number, listIdInput: number | null) {
  await requireSession()
  if (!db.getItem(id)) return
  db.moveItem(id, parseListId(listIdInput))
  refresh()
}

export async function removeItem(id: number) {
  await requireSession()
  const item = db.getItem(id)
  if (!item) return
  db.deleteItem(id)
  await removeThumb(item.thumb)
  refresh()
}

/* ---------- Lists ---------- */

export type ListResult = { ok: true; id: number } | { ok: false; error: string }

function checkName(input: string, exceptId?: number): string | { error: string } {
  const name = input.replace(/\s+/g, " ").trim()
  if (!name) return { error: "Give the list a name." }
  if (name.length > LIST_NAME_MAX) return { error: `Keep it under ${LIST_NAME_MAX} characters.` }
  if (name.toLowerCase() === "inbox") return { error: "Inbox is already a list." }
  const clash = db.findListByName(name)
  if (clash && clash.id !== exceptId) return { error: `You already have a list called ${clash.name}.` }
  return name
}

export async function createList(input: string): Promise<ListResult> {
  await requireSession()
  const name = checkName(input)
  if (typeof name !== "string") return { ok: false, ...name }
  const id = db.createList(name)
  refresh()
  return { ok: true, id }
}

export async function renameList(id: number, input: string): Promise<ListResult> {
  await requireSession()
  if (!db.getList(id)) return { ok: false, error: "That list no longer exists." }
  const name = checkName(input, id)
  if (typeof name !== "string") return { ok: false, ...name }
  db.renameList(id, name)
  refresh()
  return { ok: true, id }
}

/** Deletes the list and moves what was in it to the Inbox. */
export async function deleteList(id: number) {
  await requireSession()
  db.deleteList(id)
  // The sidebar lives in the shared layout, which a plain redirect keeps as it was.
  revalidatePath("/", "layout")
  redirect("/")
}
