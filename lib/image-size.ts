import "server-only"

export type Size = { width: number; height: number }

/** Reads the pixel size from a JPEG, PNG or WebP header. Null when the format isn't recognised. */
export function imageSize(bytes: Uint8Array): Size | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const ascii = (at: number, length: number) => String.fromCharCode(...bytes.subarray(at, at + length))

  try {
    // PNG: width and height sit in the IHDR chunk.
    if (ascii(1, 3) === "PNG") return valid(view.getUint32(16), view.getUint32(20))

    // WebP: three container flavours.
    if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
      const chunk = ascii(12, 4)
      if (chunk === "VP8X") return valid(1 + (view.getUint32(24, true) & 0xffffff), 1 + (view.getUint32(27, true) & 0xffffff))
      if (chunk === "VP8L") {
        const bits = view.getUint32(21, true)
        return valid(1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff))
      }
      if (chunk === "VP8 ") return valid(view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff)
      return null
    }

    // JPEG: walk the segments to the first start-of-frame marker.
    if (view.getUint16(0) === 0xffd8) {
      let at = 2
      while (at + 9 < bytes.length) {
        if (bytes[at] !== 0xff) return null
        const marker = bytes[at + 1]
        const length = view.getUint16(at + 2)
        const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
        if (isFrame) return valid(view.getUint16(at + 7), view.getUint16(at + 5))
        at += 2 + length
      }
    }
  } catch {
    // Truncated or odd file: fall through.
  }
  return null
}

const valid = (width: number, height: number): Size | null => (width > 0 && height > 0 ? { width, height } : null)
