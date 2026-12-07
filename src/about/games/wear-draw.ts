import * as THREE from "three"

// ── Wear: procedural textures (drawing only; wear.ts makes the textures) that make the cases look handled ───────────────
// Generated once on a canvas (seeded, so every visit looks the same) and
// shared by every case on the stage:
//  · grime   — colour map for the plastic: soft finger smudges and fine,
//              lighter hairline scratches; multiplies the shell colour.
//  · scuffs  — roughness map: polished base with rougher scratch strokes,
//              so scratches catch the light only at certain angles.
//  · pebble  — bump map: the fine stipple moulded into Amaray plastic.
//  · scratches (sleeve) — bright hairlines on black for the clear sleeve,
//              mostly running in two or three directions, like real wear.
//  · creases — normal map: soft dents and folds in the paper insert.


const rng = (seed: number) => {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let e = Math.imul(t ^ (t >>> 15), 1 | t)
    e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296
  }
}

// the same code draws on the page or in the wear worker (OffscreenCanvas)
const canvas = (size: number) => {
  if (typeof document === "undefined") {
    const o = new OffscreenCanvas(size, size)
    return [o as unknown as HTMLCanvasElement, o.getContext("2d", { willReadFrequently: true }) as unknown as CanvasRenderingContext2D] as const
  }
  const c = document.createElement("canvas")
  c.width = c.height = size
  return [c, c.getContext("2d", { willReadFrequently: true })!] as const
}

// draw something 9 times, offset by the tile size, so the texture tiles
const tiled = (x: CanvasRenderingContext2D, s: number, draw: () => void) => {
  for (const i of [-1, 0, 1])
    for (const j of [-1, 0, 1]) {
      x.save()
      x.translate(i * s, j * s)
      draw()
      x.restore()
    }
}

function toNormal(x: CanvasRenderingContext2D, s: number, strength: number) {
  const src = x.getImageData(0, 0, s, s).data
  const out = x.createImageData(s, s)
  const h = (i: number, j: number) => src[(((j + s) % s) * s + ((i + s) % s)) * 4] / 255
  for (let j = 0; j < s; j++)
    for (let i = 0; i < s; i++) {
      const dx = (h(i + 1, j) - h(i - 1, j)) * strength
      const dy = (h(i, j + 1) - h(i, j - 1)) * strength
      const l = Math.hypot(dx, dy, 1)
      const k = (j * s + i) * 4
      out.data[k] = (-dx / l * 0.5 + 0.5) * 255
      out.data[k + 1] = (dy / l * 0.5 + 0.5) * 255
      out.data[k + 2] = (1 / l) * 255
      out.data[k + 3] = 255
    }
  x.putImageData(out, 0, 0)
}

export function grime(seed = 37) {
  const S = 512
  const r = rng(seed)
  const [c, x] = canvas(S)
  x.fillStyle = "#ececec"
  x.fillRect(0, 0, S, S)
  for (let i = 0; i < 110; i++) {
    const cx = r() * S
    const cy = r() * S
    const rad = S * (0.04 + r() * 0.16)
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad)
    const v = r() < 0.7 ? 150 : 255
    g.addColorStop(0, `rgba(${v},${v},${v},${0.05 + r() * 0.09})`)
    g.addColorStop(1, `rgba(${v},${v},${v},0)`)
    x.fillStyle = g
    tiled(x, S, () => x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2))
  }
  x.lineCap = "round"
  for (let i = 0; i < 380; i++) {
    const a = r() * Math.PI
    const len = S * (0.01 + r() * r() * 0.12)
    const sx = r() * S
    const sy = r() * S
    x.strokeStyle = `rgba(255,255,255,${0.08 + r() * r() * 0.3})`
    x.lineWidth = 0.4 + r() * 0.8
    tiled(x, S, () => {
      x.beginPath()
      x.moveTo(sx, sy)
      x.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len)
      x.stroke()
    })
  }
  for (let i = 0; i < 1400; i++) {
    x.fillStyle = `rgba(${r() < 0.5 ? 120 : 255},${r() < 0.5 ? 120 : 255},${r() < 0.5 ? 120 : 255},${0.04 + r() * 0.12})`
    x.beginPath()
    x.arc(r() * S, r() * S, 0.3 + r(), 0, Math.PI * 2)
    x.fill()
  }
  return c
}

export function scuffs(seed = 11) {
  const S = 1024
  const r = rng(seed)
  const [c, x] = canvas(S)
  const base = Math.round(0.3 * 255)
  x.fillStyle = `rgb(${base},${base},${base})`
  x.fillRect(0, 0, S, S)
  x.lineCap = "round"
  const dirs = [r() * Math.PI, r() * Math.PI]
  for (let i = 0; i < 420; i++) {
    const a = r() < 0.75 ? dirs[i % 2] + (r() - 0.5) * 0.5 : r() * Math.PI
    const len = S * (0.02 + r() * r() * 0.3)
    const sx = r() * S
    const sy = r() * S
    const v = 120 + Math.floor(r() * 130)
    x.strokeStyle = `rgba(${v},${v},${v},${0.15 + r() * r() * 0.55})`
    x.lineWidth = 0.5 + r() * 1.3
    x.beginPath()
    x.moveTo(sx, sy)
    x.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len)
    x.stroke()
  }
  for (let i = 0; i < 16; i++) {
    const cx = r() * S
    const cy = r() * S
    const rad = S * (0.03 + r() * 0.08)
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad)
    g.addColorStop(0, "rgba(170,170,170,0.18)")
    g.addColorStop(1, "rgba(170,170,170,0)")
    x.fillStyle = g
    x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2)
  }
  return c
}

export function pebble(seed = 5) {
  const S = 512
  const r = rng(seed)
  const [c, x] = canvas(S)
  const img = x.createImageData(S, S)
  for (let i = 0; i < S * S; i++) {
    const v = 110 + r() * 70
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  x.putImageData(img, 0, 0)
  x.globalAlpha = 0.5
  x.filter = "blur(0.7px)"
  x.drawImage(c, 0, 0)
  x.filter = "none"
  x.globalAlpha = 1
  for (let i = 0; i < 1800; i++) {
    const cx = r() * S
    const cy = r() * S
    const rad = 1.5 + r() * 3
    const v = r() < 0.5 ? 70 : 190
    x.fillStyle = `rgba(${v},${v},${v},0.35)`
    tiled(x, S, () => {
      x.beginPath()
      x.arc(cx, cy, rad, 0, Math.PI * 2)
      x.fill()
    })
  }
  return c
}

export function sleeveScratches(seed = 23) {
  const S = 1024
  const r = rng(seed)
  const [c, x] = canvas(S)
  x.fillStyle = "#000"
  x.fillRect(0, 0, S, S)
  x.lineCap = "round"
  const dirs = [r() * Math.PI, r() * Math.PI, r() * Math.PI]
  for (let i = 0; i < 300; i++) {
    const a = r() < 0.7 ? dirs[i % 3] + (r() - 0.5) * 0.4 : r() * Math.PI
    const len = S * (0.02 + r() * r() * 0.25)
    const sx = r() * S
    const sy = r() * S
    x.strokeStyle = `rgba(255,255,255,${0.12 + r() * r() * 0.5})`
    x.lineWidth = 0.4 + r() * 0.9
    x.beginPath()
    x.moveTo(sx, sy)
    x.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len)
    x.stroke()
  }
  // a few dull, rubbed patches (where the case was gripped)
  for (let i = 0; i < 10; i++) {
    const cx = r() * S
    const cy = r() * S
    const rad = S * (0.05 + r() * 0.12)
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad)
    g.addColorStop(0, "rgba(255,255,255,0.05)")
    g.addColorStop(1, "rgba(255,255,255,0)")
    x.fillStyle = g
    x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2)
  }
  return c
}

export function creases(seed = 7) {
  const S = 512
  const r = rng(seed)
  const [c, x] = canvas(S)
  x.fillStyle = "#808080"
  x.fillRect(0, 0, S, S)
  for (let i = 0; i < 120; i++) {
    const cx = r() * S
    const cy = r() * S
    const rad = S * (0.04 + r() * 0.2)
    const sc = 0.5 + r() * 1.5
    const g = x.createRadialGradient(0, 0, 0, 0, 0, rad)
    const v = r() < 0.5 ? 255 : 0
    g.addColorStop(0, `rgba(${v},${v},${v},${0.1 + r() * 0.18})`)
    g.addColorStop(1, "rgba(128,128,128,0)")
    x.save()
    x.translate(cx, cy)
    x.rotate(r() * Math.PI)
    x.scale(sc, 1 / sc)
    x.fillStyle = g
    x.fillRect(-rad, -rad, rad * 2, rad * 2)
    x.restore()
  }
  x.lineCap = "round"
  x.lineJoin = "round"
  for (let i = 0; i < 9; i++) {
    let px = r() * S
    let py = r() * S
    let a = r() * Math.PI * 2
    const v = r() < 0.6 ? 255 : 0
    const w = 1.2 + r() * 2
    x.strokeStyle = `rgba(${v},${v},${v},${0.1 + r() * 0.14})`
    x.lineWidth = w
    x.shadowColor = x.strokeStyle
    x.shadowBlur = w * 2.5
    x.beginPath()
    x.moveTo(px, py)
    for (let k = 0; k < 5; k++) {
      a += (r() - 0.5) * 0.9
      const l = S * (0.03 + r() * 0.1)
      px += Math.cos(a) * l
      py += Math.sin(a) * l
      x.lineTo(px, py)
    }
    x.stroke()
  }
  x.shadowBlur = 0
  toNormal(x, S, 1.2)
  return c
}

export const WEAR_SRGB = { grime: true, scuffs: false, pebble: false, sleeve: false, creases: false } as const
export type WearKey = keyof typeof WEAR_SRGB
export function drawWear(): Record<WearKey, HTMLCanvasElement> {
  return { grime: grime(), scuffs: scuffs(), pebble: pebble(), sleeve: sleeveScratches(), creases: creases() }
}
