import "server-only"

import fs from "node:fs"
import path from "node:path"
import { DatabaseSync } from "node:sqlite"

import { env } from "@/lib/env"
import { imageSize, type Size } from "@/lib/image-size"
import type { Platform } from "@/lib/platform"
import type { Item, List } from "@/lib/items"

export type { Item, List }

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS lists (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS items (
    -- AUTOINCREMENT: ids are never reused, so a cached thumbnail never shows on another item.
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    list_id INTEGER REFERENCES lists(id) ON DELETE SET NULL,
    platform TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    author TEXT,
    author_url TEXT,
    duration INTEGER,
    width INTEGER,
    height INTEGER,
    thumb TEXT,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS items_list ON items (list_id, created_at DESC);
`

export const thumbsDir = () => path.join(/*turbopackIgnore: true*/ env.dataDir, "thumbs")

// One connection per server process. Kept on globalThis so dev reloads don't open more.
const globalForDb = globalThis as unknown as { wlnDb?: DatabaseSync }

function db(): DatabaseSync {
  if (!globalForDb.wlnDb) {
    fs.mkdirSync(thumbsDir(), { recursive: true })
    const conn = new DatabaseSync(path.join(/*turbopackIgnore: true*/ env.dataDir, "watch-later-now.db"))
    conn.exec(SCHEMA)
    migrate(conn)
    globalForDb.wlnDb = conn
  }
  return globalForDb.wlnDb
}

/** Adds columns that newer versions introduced to databases made by older ones. */
function migrate(conn: DatabaseSync) {
  const columns = new Set(conn.prepare("PRAGMA table_info(items)").all().map((c) => String(c.name)))
  for (const [column, type] of [["width", "INTEGER"], ["height", "INTEGER"], ["author_url", "TEXT"]]) {
    if (!columns.has(column)) conn.exec(`ALTER TABLE items ADD COLUMN ${column} ${type}`)
  }

  // Items saved before sizes were stored: take the size from the saved thumbnail. Not for
  // YouTube, where a Short's thumbnail is landscape; Refresh details fixes those.
  const unsized = conn
    .prepare("SELECT id, thumb FROM items WHERE width IS NULL AND thumb IS NOT NULL AND platform != 'youtube'")
    .all()
  const update = conn.prepare("UPDATE items SET width = ?, height = ? WHERE id = ?")
  for (const row of unsized) {
    try {
      const size = imageSize(fs.readFileSync(path.join(/*turbopackIgnore: true*/ thumbsDir(), String(row.thumb))))
      if (size) update.run(size.width, size.height, Number(row.id))
    } catch {
      // Missing file: leave it landscape.
    }
  }
}

type Row = Record<string, unknown>

const num = (value: unknown) => (value == null ? null : Number(value))

function toItem(row: Row): Item {
  return {
    id: Number(row.id),
    listId: row.list_id == null ? null : Number(row.list_id),
    platform: row.platform as Platform,
    url: String(row.url),
    title: String(row.title),
    caption: String(row.caption),
    author: row.author == null ? null : String(row.author),
    authorUrl: row.author_url == null ? null : String(row.author_url),
    duration: num(row.duration),
    width: num(row.width),
    height: num(row.height),
    thumb: row.thumb == null ? null : String(row.thumb),
    createdAt: Number(row.created_at),
  }
}

/* ---------- Lists ---------- */

export function getLists(): List[] {
  const rows = db()
    .prepare(
      `SELECT lists.id, lists.name, COUNT(items.id) AS count
       FROM lists LEFT JOIN items ON items.list_id = lists.id
       GROUP BY lists.id ORDER BY lists.created_at, lists.id`,
    )
    .all()
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name), count: Number(row.count) }))
}

export function getInboxCount(): number {
  const row = db().prepare("SELECT COUNT(*) AS count FROM items WHERE list_id IS NULL").get()
  return Number(row?.count ?? 0)
}

export function getList(id: number): List | null {
  return getLists().find((list) => list.id === id) ?? null
}

export function findListByName(name: string): List | null {
  const row = db().prepare("SELECT id FROM lists WHERE name = ?").get(name)
  return row ? getList(Number(row.id)) : null
}

export function createList(name: string): number {
  const result = db().prepare("INSERT INTO lists (name, created_at) VALUES (?, ?)").run(name, Date.now())
  return Number(result.lastInsertRowid)
}

export function renameList(id: number, name: string) {
  db().prepare("UPDATE lists SET name = ? WHERE id = ?").run(name, id)
}

/** Deletes a list. Its items move to the Inbox. */
export function deleteList(id: number) {
  db().prepare("DELETE FROM lists WHERE id = ?").run(id)
}

/* ---------- Items ---------- */

export function getItems(listId: number | null): Item[] {
  const rows =
    listId === null
      ? db().prepare("SELECT * FROM items WHERE list_id IS NULL ORDER BY created_at DESC, id DESC").all()
      : db().prepare("SELECT * FROM items WHERE list_id = ? ORDER BY created_at DESC, id DESC").all(listId)
  return rows.map(toItem)
}

export function getItem(id: number): Item | null {
  const row = db().prepare("SELECT * FROM items WHERE id = ?").get(id)
  return row ? toItem(row) : null
}

export function findItemByUrl(url: string): Item | null {
  const row = db().prepare("SELECT * FROM items WHERE url = ?").get(url)
  return row ? toItem(row) : null
}

export function insertItem(item: Omit<Item, "id" | "createdAt" | "thumb">): number {
  const result = db()
    .prepare(
      `INSERT INTO items (list_id, platform, url, title, caption, author, author_url, duration, width, height, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(item.listId, item.platform, item.url, item.title, item.caption, item.author, item.authorUrl, item.duration, item.width, item.height, Date.now())
  return Number(result.lastInsertRowid)
}

/** Stores the thumbnail file, and its size as the item's size when one is given. */
export function setItemThumb(id: number, thumb: string, size: Size | null = null) {
  if (size) {
    db().prepare("UPDATE items SET thumb = ?, width = ?, height = ? WHERE id = ?").run(thumb, size.width, size.height, id)
  } else {
    db().prepare("UPDATE items SET thumb = ? WHERE id = ?").run(thumb, id)
  }
}

/** Replaces what yt-dlp reported, after Refresh details. Keeps the list and the save date. */
export function updateItemDetails(
  id: number,
  details: Pick<Item, "url" | "title" | "caption" | "author" | "authorUrl" | "duration" | "width" | "height">,
) {
  db()
    .prepare("UPDATE items SET url = ?, title = ?, caption = ?, author = ?, author_url = ?, duration = ?, width = ?, height = ? WHERE id = ?")
    .run(details.url, details.title, details.caption, details.author, details.authorUrl, details.duration, details.width, details.height, id)
}

export function moveItem(id: number, listId: number | null) {
  db().prepare("UPDATE items SET list_id = ? WHERE id = ?").run(listId, id)
}

export function deleteItem(id: number) {
  db().prepare("DELETE FROM items WHERE id = ?").run(id)
}
