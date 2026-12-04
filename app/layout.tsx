import type { Metadata, Viewport } from "next"
import { Geist_Mono } from "next/font/google"
import localFont from "next/font/local"

import "./globals.css"
import { themeScript } from "@/lib/theme-script"
import { cn } from "@/lib/utils"

const generalSans = localFont({
  src: "./fonts/GeneralSans-Variable.woff2",
  weight: "200 700",
  variable: "--font-sans",
  display: "swap",
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const viewport: Viewport = {
  // Lets the bottom sheet and toast sit clear of the iPhone home bar (see env(safe-area-inset-*)).
  viewportFit: "cover",
  // Phone browser bars match the app's canvas.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfc" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e10" },
  ],
}

export const metadata: Metadata = {
  title: "Watch Later Now",
  description: "One watch-later list for YouTube, Instagram and X.",
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The theme script adds .dark before React loads, so the class differs from the server render.
      suppressHydrationWarning
      className={cn("h-full antialiased font-sans", geistMono.variable, generalSans.variable)}
    >
      <head>
        {/* Static string from our own code, not user input. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-medium">{children}</body>
    </html>
  )
}
