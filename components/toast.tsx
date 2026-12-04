"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { CheckIcon, CloseIcon } from "@/components/platform-icon"

type Toast = { id: number; text: string; error?: boolean }

const ToastContext = createContext<(text: string, options?: { error?: boolean }) => void>(() => {})

const TOAST_MS = 2600

/** The black pill from the landing demo: one message at a time, bottom centre. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null)
  const nextId = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const notify = useCallback((text: string, options?: { error?: boolean }) => {
    const id = ++nextId.current
    setToast({ id, text, error: options?.error })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast((current) => (current?.id === id ? null : current)), TOAST_MS)
  }, [])

  return (
    <ToastContext value={notify}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            className="toast flex max-w-full items-center gap-2 rounded-full bg-foreground py-2 pr-4 pl-3 text-[13px] text-background dark:bg-secondary dark:text-foreground dark:ring-1 dark:ring-border shadow-[0_12px_32px_-12px_rgb(0_0_0/0.45)]"
          >
            {toast.error ? (
              <CloseIcon className="size-3.5 shrink-0 text-[#ff8a82]" />
            ) : (
              <CheckIcon className="size-3.5 shrink-0 text-[#5ee39a]" />
            )}
            <span className="truncate">{toast.text}</span>
          </div>
        )}
      </div>
    </ToastContext>
  )
}

export const useToast = () => useContext(ToastContext)
