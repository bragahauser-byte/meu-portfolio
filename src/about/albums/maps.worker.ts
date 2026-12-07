/// <reference lib="webworker" />
import { drawRecordMaps, type MapsJob } from "./maps"

const bitmap = async (url: string) => createImageBitmap(await (await fetch(url)).blob())

// flipped upside down, so the texture can skip flipY (see record.ts)
function toBitmap(c: OffscreenCanvas) {
  const o = new OffscreenCanvas(c.width, c.height)
  const x = o.getContext("2d")!
  x.translate(0, c.height)
  x.scale(1, -1)
  x.drawImage(c, 0, 0)
  return o.transferToImageBitmap()
}

self.onmessage = async (e: MessageEvent<{ id: number; job: MapsJob }>) => {
  const { id, job } = e.data
  try {
    const [front, back, label] = await Promise.all([bitmap(job.front), bitmap(job.back), bitmap(job.label)])
    const m = drawRecordMaps({ front, back, label }, job) as unknown as {
      front: Record<"map" | "rough" | "bump", OffscreenCanvas>
      back: Record<"map" | "rough" | "bump", OffscreenCanvas>
      vinyl: Record<"map" | "rough" | "aniso", OffscreenCanvas>
      label: OffscreenCanvas
    }
    front.close()
    back.close()
    label.close()
    const side = (s: Record<string, OffscreenCanvas>) => Object.fromEntries(Object.entries(s).map(([k, c]) => [k, toBitmap(c)]))
    const maps = { front: side(m.front), back: side(m.back), vinyl: side(m.vinyl), label: toBitmap(m.label) }
    const transfer = [...Object.values(maps.front), ...Object.values(maps.back), ...Object.values(maps.vinyl), maps.label] as ImageBitmap[]
    ;(self as unknown as Worker).postMessage({ id, maps }, transfer)
  } catch (err) {
    ;(self as unknown as Worker).postMessage({ id, error: String(err) })
  }
}
