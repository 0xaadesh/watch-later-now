import { cookies } from "next/headers"
import { after } from "next/server"

import { getItems, getLists } from "@/lib/db"
import { requireSession } from "@/lib/auth"
import { healUnsized } from "@/lib/refresh"
import { parseView, VIEW_COOKIE } from "@/lib/view"
import { ListView } from "@/components/list-view"

export default async function InboxPage() {
  await requireSession()
  const items = getItems(null)
  after(() => healUnsized(items))
  return <ListView list={{ id: null, name: "Inbox" }} items={items} lists={getLists()} initialView={parseView((await cookies()).get(VIEW_COOKIE)?.value)} />
}
