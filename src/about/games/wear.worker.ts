/// <reference lib="webworker" />
import { drawWear } from "./wear-draw"

// flipped upside down so the texture can skip flipY, like the album maps
function toBitmap(c: OffscreenCanvas) {
  const o = new OffscreenCanvas(c.width, c.height)
  const x = o.getContext("2d")!
  x.translate(0, c.height)
  x.scale(1, -1)
  x.drawImage(c, 0, 0)
  return o.transferToImageBitmap()
}

try {
  const d = drawWear() as unknown as Record<string, OffscreenCanvas>
  const out = Object.fromEntries(Object.entries(d).map(([k, c]) => [k, toBitmap(c)]))
  ;(self as unknown as Worker).postMessage(out, Object.values(out) as ImageBitmap[])
} catch (err) {
  ;(self as unknown as Worker).postMessage({ error: String(err) })
}
