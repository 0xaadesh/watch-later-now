import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The Docker build sets NEXT_OUTPUT=standalone for a small self-contained server.
  // A plain `bun run build` keeps the normal output, so `bun run start` still works.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
