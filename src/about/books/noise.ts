import { makeNoise } from "../albums/aging"

// A flat colour with the paper's fine grain: value noise added to every pixel.
// That loop is ~50 ms per book spine on a fast phone, so it runs in a worker
// and only the finished pixels come back; the same function runs here when
// workers are not available.

export type NoiseJob = { w: number; h: number; rgb: [number, number, number]; seed: number; scale: number; grain: number }

export function noisePixels(j: NoiseJob): Uint8ClampedArray {
  const N = makeNoise(j.seed)
  const d = new Uint8ClampedArray(j.w * j.h * 4)
  const [R, G, B] = j.rgb
  for (let y = 0; y < j.h; y++)
    for (let x = 0; x < j.w; x++) {
      const k = (y * j.w + x) * 4
      const g = (N.n(x * j.scale, y * j.scale) - 0.5) * j.grain
      d[k] = R + g
      d[k + 1] = G + g
      d[k + 2] = B + g
      d[k + 3] = 255
    }
  return d
}

let worker: Worker | null | undefined
let seq = 0
const waiting = new Map<number, { job: NoiseJob; ok: (d: Uint8ClampedArray) => void }>()

function getWorker() {
  if (worker !== undefined) return worker
  worker = null
  if (typeof Worker === "undefined") return null
  try {
    const w = new Worker(new URL("./noise.worker.ts", import.meta.url), { type: "module" })
    w.onmessage = (e: MessageEvent<{ id: number; data: Uint8ClampedArray }>) => {
      const p = waiting.get(e.data.id)
      if (!p) return
      waiting.delete(e.data.id)
      p.ok(e.data.data)
    }
    w.onerror = () => {
      worker = null
      w.terminate()
      for (const [id, p] of waiting) {
        waiting.delete(id)
        p.ok(noisePixels(p.job))
      }
    }
    worker = w
  } catch {
    worker = null
  }
  return worker
}

export function noiseAsync(job: NoiseJob): Promise<Uint8ClampedArray> {
  const w = getWorker()
  if (!w) return Promise.resolve(noisePixels(job))
  return new Promise((ok) => {
    const id = ++seq
    waiting.set(id, { job, ok })
    w.postMessage({ id, job })
  })
}

/** the pixels on a canvas of the given 2D context */
export function putNoise(x: CanvasRenderingContext2D, d: Uint8ClampedArray, w: number, h: number) {
  const id = x.createImageData(w, h)
  id.data.set(d)
  x.putImageData(id, 0, 0)
}
