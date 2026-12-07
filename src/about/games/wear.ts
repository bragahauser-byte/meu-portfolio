import * as THREE from "three"
import { drawWear, WEAR_SRGB, type WearKey } from "./wear-draw"

// Wear textures for the game cases (drawn in wear-draw.ts). Drawing them is
// ~100 ms of pixel loops on a phone, so it happens once per visit, in a worker
// when the browser has OffscreenCanvas, and every Games stage after that
// reuses the same textures.

type Src = HTMLCanvasElement | ImageBitmap
const tex = (c: Src, srgb = false) => {
  const t = new THREE.CanvasTexture(c)
  // bitmaps from the worker come pre-flipped (see wear.worker.ts)
  if (typeof ImageBitmap !== "undefined" && c instanceof ImageBitmap) t.flipY = false
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.userData.shared = true
  return t
}

let drawn: Promise<Record<WearKey, Src>> | null = null
function wearImages(): Promise<Record<WearKey, Src>> {
  if (drawn) return drawn
  drawn = new Promise((ok) => {
    const local = () => ok(drawWear())
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return local()
    try {
      const w = new Worker(new URL("./wear.worker.ts", import.meta.url), { type: "module" })
      w.onmessage = (e: MessageEvent<Record<WearKey, ImageBitmap> | { error: string }>) => {
        w.terminate()
        if ("error" in e.data) local()
        else ok(e.data)
      }
      w.onerror = () => {
        w.terminate()
        local()
      }
    } catch {
      local()
    }
  })
  return drawn
}

/** start drawing early (when the About page opens) */
export const prepareWear = () => void wearImages()

export type Wear = {
  grime: THREE.Texture
  scuffs: THREE.Texture
  pebble: THREE.Texture
  sleeve: THREE.Texture
  creases: THREE.Texture
  // the same maps repeating once every `size` mm (extruded parts use their mm
  // coordinates as UVs); made once and shared by every case
  tile: (t: THREE.Texture, size: number) => THREE.Texture
  all: () => THREE.Texture[]
  dispose: () => void
}

// Tilings the case models use (map → sizes in mm). Every clone is made here,
// up front: in three.js a clone marks the shared image as changed, so making
// one per case re-uploaded every wear map (with mipmaps) for each new case.
const TILES = { grime: [140, 180], scuffs: [220, 260], pebble: [60] } as const

let made: Promise<Wear> | null = null
/** the wear textures, made once per visit and kept (never disposed per stage) */
export function getWear(): Promise<Wear> {
  return (made ??= wearImages().then((imgs) => createWear(imgs)))
}

function createWear(imgs: Record<WearKey, Src>): Wear {
  const w = {
    grime: tex(imgs.grime, WEAR_SRGB.grime),
    scuffs: tex(imgs.scuffs, WEAR_SRGB.scuffs),
    pebble: tex(imgs.pebble, WEAR_SRGB.pebble),
    sleeve: tex(imgs.sleeve, WEAR_SRGB.sleeve),
    creases: tex(imgs.creases, WEAR_SRGB.creases),
  }
  const tiles = new Map<THREE.Texture, Map<number, THREE.Texture>>()
  for (const [k, sizes] of Object.entries(TILES)) {
    const t = w[k as keyof typeof TILES]
    const m = new Map<number, THREE.Texture>()
    for (const s of sizes) {
      const c = t.clone()
      c.repeat.set(1 / s, 1 / s)
      m.set(s, c)
    }
    tiles.set(t, m)
  }
  const tile = (t: THREE.Texture, size: number) => {
    const c = tiles.get(t)?.get(size)
    if (!c) throw new Error(`wear tile ${size} mm not prepared`)
    return c
  }
  const clones = [...tiles.values()].flatMap((m) => [...m.values()])
  const all = () => [...Object.values(w), ...clones]
  return { ...w, tile, all, dispose: () => all().forEach((t) => t.dispose()) }
}
