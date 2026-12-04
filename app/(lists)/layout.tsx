import type { ReactNode } from "react"

import { getInboxCount, getLists } from "@/lib/db"
import { requireSession } from "@/lib/auth"
import { MobileNav, Sidebar } from "@/components/sidebar"
import { ToastProvider } from "@/components/toast"

export default async function ListsLayout({ children }: { children: ReactNode }) {
  await requireSession()
  const lists = getLists()
  const inboxCount = getInboxCount()

  return (
    <ToastProvider>
      <div className="flex h-dvh bg-canvas">
        <Sidebar lists={lists} inboxCount={inboxCount} />
        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-background md:my-2 md:mr-2 md:rounded-[14px] md:shadow-[0_0_0_1px_var(--border)]">
          <MobileNav lists={lists} inboxCount={inboxCount} />
          {children}
        </main>
      </div>
    </ToastProvider>
  )
}
