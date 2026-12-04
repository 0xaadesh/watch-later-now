import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cookies } from "next/headers"
import { after } from "next/server"

import { getItems, getList, getLists } from "@/lib/db"
import { requireSession } from "@/lib/auth"
import { healUnsized } from "@/lib/refresh"
import { parseView, VIEW_COOKIE } from "@/lib/view"
import { ListView } from "@/components/list-view"

async function findList(params: PageProps<"/lists/[id]">["params"]) {
  const id = Number((await params).id)
  return Number.isSafeInteger(id) ? getList(id) : null
}

export async function generateMetadata({ params }: PageProps<"/lists/[id]">): Promise<Metadata> {
  await requireSession()
  const list = await findList(params)
  return { title: list ? `${list.name} · Watch Later Now` : "Watch Later Now" }
}

export default async function ListPage({ params }: PageProps<"/lists/[id]">) {
  await requireSession()
  const list = await findList(params)
  if (!list) notFound()
  const items = getItems(list.id)
  after(() => healUnsized(items))
  return <ListView list={{ id: list.id, name: list.name }} items={items} lists={getLists()} initialView={parseView((await cookies()).get(VIEW_COOKIE)?.value)} />
}
