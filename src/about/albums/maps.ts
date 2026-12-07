import type { VinylColor } from "../data"
import { ageLabel, ageSleeve, vinylMaps } from "./aging"

// The aged sleeve, vinyl and label maps of one record: about ten 512–1024²
// canvases drawn pixel by pixel. On a phone that is seconds of work, so it
// runs in a worker (OffscreenCanvas) and comes back as bitmaps; the main
// thread only uploads them. Browsers without OffscreenCanvas 2D draw them
// here, as before.

export type TexSource = HTMLCanvasElement | ImageBitmap
export type RecordMaps = {
  front: { map: TexSource; rough: TexSource; bump: TexSource }
  back: { map: TexSource; rough: TexSource; bump: TexSource }
  vinyl: { map: TexSource; rough: TexSource; aniso: TexSource }
  label: TexSource
}
export type MapsJob = { front: string; back: string; label: string; age: number; seed: number; disc: VinylColor }

export function drawRecordMaps(imgs: { front: CanvasImageSource; back: CanvasImageSource; label: CanvasImageSource }, job: MapsJob) {
  return {
    front: ageSleeve(imgs.front, job.age, job.seed, "front"),
    back: ageSleeve(imgs.back, job.age, job.seed, "back"),
    vinyl: vinylMaps(job.seed, job.age, job.disc),
    label: ageLabel(imgs.label, job.age, job.seed),
  }
}

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const i = new Image()
    i.decoding = "async"
    i.onload = () => ok(i)
    i.onerror = fail
    i.src = url
  })

async function onMainThread(job: MapsJob): Promise<RecordMaps> {
  const [front, back, label] = await Promise.all([loadImage(job.front), loadImage(job.back), loadImage(job.label)])
  return drawRecordMaps({ front, back, label }, job)
}

let worker: Worker | null | undefined
let seq = 0
const waiting = new Map<number, { job: MapsJob; ok: (m: RecordMaps) => void; fail: (e: unknown) => void }>()

function getWorker() {
  if (worker !== undefined) return worker
  worker = null
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") return null
  try {
    const w = new Worker(new URL("./maps.worker.ts", import.meta.url), { type: "module" })
    w.onmessage = (e: MessageEvent<{ id: number; maps?: RecordMaps; error?: string }>) => {
      const p = waiting.get(e.data.id)
      if (!p) return
      waiting.delete(e.data.id)
      if (e.data.maps) p.ok(e.data.maps)
      // the worker could not draw (no 2D OffscreenCanvas): stop using it
      else {
        worker = null
        w.terminate()
        onMainThread(p.job).then(p.ok, p.fail)
      }
    }
    w.onerror = () => {
      worker = null
      w.terminate()
      for (const [id, p] of waiting) {
        waiting.delete(id)
        onMainThread(p.job).then(p.ok, p.fail)
      }
    }
    worker = w
  } catch {
    worker = null
  }
  return worker
}

export function recordMaps(job: MapsJob): Promise<RecordMaps> {
  const abs = (u: string) => new URL(u, location.href).href
  const j = { ...job, front: abs(job.front), back: abs(job.back), label: abs(job.label) }
  const w = getWorker()
  if (!w) return onMainThread(j)
  return new Promise((ok, fail) => {
    const id = ++seq
    waiting.set(id, { job: j, ok, fail })
    w.postMessage({ id, job: j })
  })
}
