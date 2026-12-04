import fs from "node:fs/promises"
import path from "node:path"

import { isSignedIn } from "@/lib/auth"
import { thumbsDir } from "@/lib/db"
import { THUMB_FILE, THUMB_MIME } from "@/lib/thumbs"

/** Serves saved thumbnails from DATA_DIR/thumbs. Signed-in only. */
export async function GET(_request: Request, { params }: RouteContext<"/thumbs/[file]">) {
  if (!(await isSignedIn())) return new Response(null, { status: 401 })
  const { file } = await params
  if (!THUMB_FILE.test(file)) return new Response(null, { status: 404 })

  try {
    const bytes = await fs.readFile(path.join(/*turbopackIgnore: true*/ thumbsDir(), file))
    return new Response(bytes, {
      headers: {
        "Content-Type": THUMB_MIME[file.split(".").at(-1)!],
        // A file name belongs to one item forever, so the browser can keep it.
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
