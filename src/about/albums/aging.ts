// ── Aging: what decades on a shelf do to a record ────────────────────────────
// Everything is drawn once per record on a canvas, seeded by its slug, so a
// sleeve looks the same on every visit. `age` goes from 0 (pressed last year)
// to 1 (sixty years of handling); the heavy marks follow age^1.6 so a record
// from the nineties is used, one from the sixties is battered.
//
// Sleeve (colour, roughness and bump maps):
//  · ink fades unevenly (sun on one side), blacks lift towards grey-brown,
//    the paper under it yellows;
//  · ring wear: the disc inside rubs a pale circle through the ink, with the
//    label's smaller ring inside it, and the ridge shows in the bump map;
//  · edges and corners whiten, chip and fray; the opening seam splits;
//  · creases, a folded corner, scuffs and shelf scratches;
//  · foxing, a water stain, old sticky tape on a split seam, the ghost of a
//    price sticker and, on the oldest backs, the sticker itself.
// Label: paper yellowing and spindle marks around the hole.
// Vinyl: grooves (rough, anisotropic) split into tracks by smooth gaps, with
// a glossy lead-in and run-out; scratches and dust grow with age.

export const rng = (seed: number) => {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let e = Math.imul(t ^ (t >>> 15), 1 | t)
    e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296
  }
}

export const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

// smooth value noise on a tiling 64² grid, plus fractal sum
export function makeNoise(seed: number) {
  const G = 64
  const r = rng(seed)
  const v = new Float32Array(G * G).map(() => r())
  const at = (i: number, j: number) => v[(((j % G) + G) % G) * G + (((i % G) + G) % G)]
  const n = (x: number, y: number) => {
    const i = Math.floor(x)
    const j = Math.floor(y)
    const fx = x - i
    const fy = y - j
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const a = at(i, j) + (at(i + 1, j) - at(i, j)) * sx
    const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * sx
    return a + (b - a) * sy
  }
  const fbm = (x: number, y: number, oct = 4) => {
    let s = 0
    let a = 0.5
    let f = 1
    let t = 0
    for (let o = 0; o < oct; o++) {
      s += n(x * f, y * f) * a
      t += a
      a *= 0.5
      f *= 2.03
    }
    return s / t
  }
  return { n, fbm }
}

export const canvas = (w: number, h = w) => {
  // in the maps worker there is no document: the same drawing code runs on an
  // OffscreenCanvas, whose 2D context has the same API for everything used here
  if (typeof document === "undefined") {
    const o = new OffscreenCanvas(w, h)
    const ox = o.getContext("2d", { willReadFrequently: true })!
    return [o as unknown as HTMLCanvasElement, ox as unknown as CanvasRenderingContext2D] as const
  }
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return [c, c.getContext("2d", { willReadFrequently: true })!] as const
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

export type SleeveMaps = { map: HTMLCanvasElement; rough: HTMLCanvasElement; bump: HTMLCanvasElement }

// Size of the generated maps: colour at full size, the others at half.
const S = 1024
const M = 512

export function ageSleeve(img: CanvasImageSource, age: number, seed: number, side: "front" | "back"): SleeveMaps {
  const a = clamp01(age)
  const h = Math.pow(a, 1.6)
  const r = rng(seed ^ (side === "back" ? 0x9e3779b9 : 0))
  const N = makeNoise(seed)

  // ── colour ──
  const [cc, cx] = canvas(S)
  cx.drawImage(img, 0, 0, S, S)
  const id = cx.getImageData(0, 0, S, S)
  const d = id.data
  // sun: one side of the sleeve faded more (it stood next to a window)
  const sunA = r() * Math.PI * 2
  const sx = Math.cos(sunA)
  const sy = Math.sin(sunA)
  const paper = [238, 226, 198]
  // edge and corner wear: the card shows through where the ink is rubbed
  // off, in a band whose width wanders slowly along each edge and grows into
  // the corners; fibres break it up so the edge frays instead of fading
  const cornerW = [0, 1, 2, 3].map(() => (4 + 34 * h) * (0.5 + r()))
  const edgeSeed = r() * 100
  const edgeWear = (X: number, Y: number) => {
    const dl = X
    const dr = S - 1 - X
    const dt = Y
    const db = S - 1 - Y
    const ed = Math.min(dl, dr, dt, db)
    const e = ed === dl ? 0 : ed === dr ? 1 : ed === dt ? 2 : 3
    const along = e < 2 ? Y : X
    const wN = N.n(along * 0.011 + e * 17 + edgeSeed, e * 5.3)
    let W = (0.8 + 3.5 * a + 6 * h) * (0.3 + 1.4 * wN * wN)
    const cx0 = X < S / 2 ? dl : dr
    const cy0 = Y < S / 2 ? dt : db
    const ci = (X < S / 2 ? 0 : 1) + (Y < S / 2 ? 0 : 2)
    const cd = Math.hypot(cx0, cy0)
    const cw = cornerW[ci]
    let v = 0
    if (ed < W * 1.8) v = Math.pow(clamp01(1 - ed / W), 1.3)
    if (cd < cw * 1.6) v = Math.max(v, Math.pow(clamp01(1 - cd / cw), 0.9))
    if (v <= 0) return 0
    const fray = N.n(X * 0.33 + 9, Y * 0.33)
    return clamp01(v * (0.45 + 0.75 * fray) * (0.25 + 0.75 * a))
  }
    for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const k = (j * S + i) * 4
      const u = i / S
      const v = j / S
      const lo = N.fbm(u * 3.2, v * 3.2, 3)
      const sun = 0.5 + 0.5 * ((u - 0.5) * sx + (v - 0.5) * sy) * 1.6
      const fade = a * (0.45 + 0.4 * lo + 0.35 * clamp01(sun))
      let R = d[k]
      let Gc = d[k + 1]
      let B = d[k + 2]
      const L = 0.3 * R + 0.59 * Gc + 0.11 * B
      // desaturate
      const ds = 0.38 * fade
      R += (L - R) * ds
      Gc += (L - Gc) * ds
      B += (L - B) * ds
      // lift the blacks and veil everything with yellowed paper
      const lift = 0.2 * fade * (1 - L / 255) + 0.06 * fade
      R += (paper[0] - R) * lift
      Gc += (paper[1] - Gc) * lift
      B += (paper[2] - B) * lift
      // warm cast
      Gc *= 1 - 0.035 * fade
      B *= 1 - 0.12 * fade
      // fibre grain of the board, stronger on older card
      const g = (N.n(i * 0.9, j * 0.9) - 0.5) * (6 + 14 * a)
      const ew = edgeWear(i, j)
      if (ew > 0) {
        R += (236 - R) * ew
        Gc += (228 - Gc) * ew
        B += (210 - B) * ew
      }
      d[k] = R + g
      d[k + 1] = Gc + g
      d[k + 2] = B + g
    }
  }
  cx.putImageData(id, 0, 0)

  // rough + bump at half size, drawn with the same features (scaled)
  const [rc, rx] = canvas(M)
  const [bc, bx] = canvas(M)
  const baseRough = 0.58 + 0.24 * a
  const rimg = rx.createImageData(M, M)
  const bimg = bx.createImageData(M, M)
  for (let j = 0; j < M; j++)
    for (let i = 0; i < M; i++) {
      const k = (j * M + i) * 4
      const ew = edgeWear((i * S) / M, (j * S) / M)
      const f = 128 + (N.n(i * 1.7, j * 1.7) - 0.5) * 34 + (N.n(i * 0.35 + 50, j * 0.35) - 0.5) * 20 - ew * 60
      bimg.data[k] = bimg.data[k + 1] = bimg.data[k + 2] = f
      bimg.data[k + 3] = 255
      rimg.data[k + 1] = Math.round((baseRough + (1 - baseRough) * ew * 0.8) * 255)
      rimg.data[k + 3] = 255
    }
  bx.putImageData(bimg, 0, 0)
  rx.putImageData(rimg, 0, 0)
  const sc = M / S
  const all = (fn: (x: CanvasRenderingContext2D, s: number, layer: "map" | "rough" | "bump") => void) => {
    for (const [x, s, l] of [
      [cx, 1, "map"],
      [rx, sc, "rough"],
      [bx, sc, "bump"],
    ] as const) {
      x.save()
      x.scale(s, s)
      fn(x, s, l)
      x.restore()
    }
  }

  // ── ring wear: the disc and its label rub through the ink ──
  if (h > 0.02) {
    const ox = S / 2 + (r() - 0.5) * S * 0.01
    const oy = S / 2 + (r() - 0.5) * S * 0.01
    const R0 = S * 0.481
    // two arcs carry most of the wear (the record sat a little tilted)
    const arcA = r() * Math.PI * 2
    const arcB = arcA + Math.PI * (0.7 + r() * 0.6)
    const strokes: [number, number, number, number, number][] = []
    const count = Math.round(5200 * h)
    for (let n = 0; n < count; n++) {
      const pick = r()
      const c = pick < 0.4 ? arcA : pick < 0.7 ? arcB : r() * Math.PI * 2
      const ang = c + (r() - 0.5) * (pick < 0.7 ? 1.6 : 6.3)
      const rr = R0 + (r() + r() + r() - 1.5) * S * 0.012
      const len = 0.006 + r() * 0.035
      const w = 0.5 + r() * 1.4
      strokes.push([ang, rr, len, w, 0.025 + r() * 0.07])
    }
    const labelR = S * 0.165
    all((x, _s, l) => {
      x.lineCap = "round"
      if (l === "map") x.globalCompositeOperation = "screen"
      for (const [ang, rr, len, w, al] of strokes) {
        x.beginPath()
        x.arc(ox, oy, rr, ang, ang + len)
        x.lineWidth = w
        x.strokeStyle =
          l === "map" ? `rgba(196,186,166,${al * 1.4})` : l === "rough" ? `rgba(0,255,0,${al * 0.6})` : `rgba(255,255,255,${al * 0.7})`
        x.stroke()
      }
      // the label's ring, fainter
      for (let n = 0; n < count * 0.25; n++) {
        const ang = (n / (count * 0.25)) * Math.PI * 2 + Math.sin(n) * 0.3
        x.beginPath()
        x.arc(ox, oy, labelR + Math.sin(n * 7.1) * 3, ang, ang + 0.05)
        x.lineWidth = 1.2
        x.strokeStyle = l === "map" ? `rgba(190,180,160,${0.05 * h})` : l === "rough" ? `rgba(0,255,0,${0.06 * h})` : `rgba(255,255,255,${0.12 * h})`
        x.stroke()
      }
      // the whole disc area is a touch paler and smoother where it rubbed
      if (l === "map") {
        const gr = x.createRadialGradient(ox, oy, R0 * 0.2, ox, oy, R0 * 1.01)
        gr.addColorStop(0, "rgba(255,248,232,0)")
        gr.addColorStop(0.85, `rgba(255,248,232,${0.05 * h})`)
        gr.addColorStop(1, `rgba(255,248,232,${0.1 * h})`)
        x.fillStyle = gr
        x.beginPath()
        x.arc(ox, oy, R0 * 1.01, 0, Math.PI * 2)
        x.fill()
      }
      x.globalCompositeOperation = "source-over"
    })
  }

  // ── split seam (the opening side, top or bottom edge) and old tape ──
  if (h > 0.35) {
    const len = S * (0.18 + 0.45 * h * r())
    const startY = S * 0.5 + (r() - 0.5) * S * 0.3
    const onTop = r() < 0.5
    all((x, _s, l) => {
      // the split: a ragged white tear along the right (open) edge
      x.beginPath()
      x.moveTo(S, startY - len / 2)
      for (let y = startY - len / 2; y <= startY + len / 2; y += 6) x.lineTo(S - 1.5 - 5 * N.n(y * 0.05, 3) * h, y)
      x.lineTo(S, startY + len / 2)
      x.closePath()
      x.fillStyle = l === "map" ? "rgba(236,228,206,0.6)" : l === "rough" ? "rgba(0,240,0,1)" : "rgba(40,40,40,0.9)"
      x.fill()
      // the tape somebody put over it, long ago (only on the oldest)
      if (h > 0.6) {
        const ty = onTop ? startY - len * 0.2 : startY + len * 0.1
        x.save()
        x.translate(S - 26, ty)
        x.rotate((r() - 0.5) * 0.06)
        const tw = 46
        const th = len * 0.6
        x.fillStyle = l === "map" ? "rgba(206,166,82,0.2)" : l === "rough" ? "rgba(0,90,0,0.9)" : "rgba(170,170,170,0.5)"
        x.fillRect(-tw / 2, -th / 2, tw, th)
        x.restore()
      }
    })
  }

  // ── creases and a folded corner ──
  const creases: [number, number, number, number][] = []
  const nC = Math.round(4 * h * h * (0.6 + r()))
  for (let n = 0; n < nC; n++) {
    const edge = Math.floor(r() * 4)
    const t = r() * S
    const len = S * (0.03 + 0.1 * r())
    const ang = (edge * Math.PI) / 2 + Math.PI / 2 + (r() - 0.5) * 1.1
    const x0 = edge === 0 ? t : edge === 1 ? S : edge === 2 ? t : 0
    const y0 = edge === 0 ? 0 : edge === 1 ? t : edge === 2 ? S : t
    creases.push([x0, y0, x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len])
  }
  if (h > 0.25) {
    const c = Math.floor(r() * 4)
    const k = S * (0.04 + 0.08 * h)
    const cx0 = c % 2 ? S : 0
    const cy0 = c > 1 ? S : 0
    creases.push([cx0 + (c % 2 ? -k : k), cy0, cx0, cy0 + (c > 1 ? -k : k)])
  }
  all((x, _s, l) => {
    x.lineCap = "round"
    for (const [x0, y0, x1, y1] of creases) {
      const nx = -(y1 - y0)
      const ny = x1 - x0
      const ln = Math.hypot(nx, ny) || 1
      const ox = (nx / ln) * 1.5
      const oy = (ny / ln) * 1.5
      x.beginPath()
      x.moveTo(x0, y0)
      x.lineTo(x1, y1)
      x.lineWidth = l === "map" ? 1.2 : 3
      x.strokeStyle = l === "map" ? "rgba(255,250,236,0.14)" : l === "rough" ? "rgba(0,255,0,0.6)" : "rgba(255,255,255,0.75)"
      x.stroke()
      x.beginPath()
      x.moveTo(x0 + ox, y0 + oy)
      x.lineTo(x1 + ox, y1 + oy)
      x.lineWidth = l === "map" ? 1.2 : 3
      x.strokeStyle = l === "map" ? "rgba(50,36,20,0.07)" : l === "rough" ? "rgba(0,255,0,0.3)" : "rgba(0,0,0,0.6)"
      x.stroke()
    }
  })

  // ── scuffs and shelf scratches ──
  const scuffs: [number, number, number, number, number][] = []
  const nS = Math.round(900 * a)
  const shelfA = (r() - 0.5) * 0.4
  for (let n = 0; n < nS; n++) {
    const shelf = r() < 0.6
    const ang = shelf ? shelfA + (r() - 0.5) * 0.25 : r() * Math.PI
    const len = 4 + r() * (shelf ? 46 : 18)
    const x0 = r() * S
    const y0 = r() * S
    scuffs.push([x0, y0, x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len, 0.015 + r() * 0.05 * (0.4 + a)])
  }
  all((x, _s, l) => {
    x.lineCap = "round"
    x.lineWidth = l === "map" ? 0.8 : 1.6
    for (const [x0, y0, x1, y1, al] of scuffs) {
      x.beginPath()
      x.moveTo(x0, y0)
      x.lineTo(x1, y1)
      x.strokeStyle = l === "map" ? `rgba(255,252,244,${al})` : l === "rough" ? `rgba(0,255,0,${al * 1.5})` : `rgba(90,90,90,${al * 1.4})`
      x.stroke()
    }
  })

  // ── foxing and a water stain ──
  const spots: [number, number, number, number][] = []
  const nF = Math.round(260 * h * h)
  let fx = r() * S
  let fy = r() * S
  for (let n = 0; n < nF; n++) {
    if (r() < 0.1) {
      fx = r() * S
      fy = r() * S
    }
    spots.push([fx + (r() - 0.5) * 140, fy + (r() - 0.5) * 140, 0.8 + r() * r() * 5, 0.1 + r() * 0.3])
  }
  const stain = h > 0.45 && r() < 0.75 ? { x: r() * S, y: r() * S, rad: S * (0.08 + 0.12 * r()), seed: r() * 100 } : null
  all((x, _s, l) => {
    if (l === "rough") return
    for (const [px, py, rad, al] of spots) {
      x.beginPath()
      x.arc(px, py, rad, 0, Math.PI * 2)
      x.fillStyle = l === "map" ? `rgba(146,102,52,${al})` : `rgba(110,110,110,${al * 0.4})`
      x.fill()
    }
    if (stain) {
      // tide line: an irregular ring, darker at its edge, faint inside
      x.beginPath()
      for (let t = 0; t <= 64; t++) {
        const ang = (t / 64) * Math.PI * 2
        const rr = stain.rad * (0.75 + 0.5 * N.n(Math.cos(ang) * 2 + stain.seed, Math.sin(ang) * 2 + stain.seed))
        const px = stain.x + Math.cos(ang) * rr
        const py = stain.y + Math.sin(ang) * rr
        if (t === 0) x.moveTo(px, py)
        else x.lineTo(px, py)
      }
      x.closePath()
      if (l === "map") {
        x.fillStyle = "rgba(168,128,70,0.07)"
        x.fill()
        x.lineWidth = 3
        x.strokeStyle = "rgba(128,90,44,0.22)"
        x.stroke()
      } else {
        x.lineWidth = 4
        x.strokeStyle = "rgba(255,255,255,0.35)"
        x.stroke()
      }
    }
  })

  // ── stickers: the ghost of a peeled price tag; on old backs, the tag ──
  if (h > 0.3 && r() < 0.7) {
    const w = 120 + r() * 60
    const ht = 56 + r() * 20
    const px = side === "front" ? S - w - 40 - r() * 80 : 40 + r() * 120
    const py = 40 + r() * 90
    const keep = side === "back" && h > 0.5
    const price = keep ? (r() < 0.5 ? "$ 4.99" : "$ 3.49") : ""
    all((x, _s, l) => {
      x.save()
      x.translate(px + w / 2, py + ht / 2)
      x.rotate((r() - 0.5) * 0.08)
      if (keep) {
        x.fillStyle = l === "map" ? "rgba(246,240,224,0.96)" : l === "rough" ? "rgba(0,150,0,1)" : "rgba(170,170,170,1)"
        x.fillRect(-w / 2, -ht / 2, w, ht)
        if (l === "map") {
          x.fillStyle = "rgba(170,40,40,0.75)"
          x.font = `600 ${Math.round(ht * 0.5)}px "Courier New", monospace`
          x.textAlign = "center"
          x.textBaseline = "middle"
          x.fillText(price, 0, 2)
          x.strokeStyle = "rgba(80,60,30,0.25)"
          x.lineWidth = 2
          x.strokeRect(-w / 2, -ht / 2, w, ht)
        }
      } else {
        // residue: torn paper fibres and the dust stuck to the glue
        x.filter = "blur(3px)"
        x.fillStyle = l === "map" ? "rgba(214,200,160,0.1)" : l === "rough" ? "rgba(0,110,0,0.5)" : "rgba(150,150,150,0.4)"
        x.fillRect(-w / 2, -ht / 2, w, ht)
        x.filter = "none"
      }
      x.restore()
    })
  }

  return { map: cc, rough: rc, bump: bc }
}

// Label: yellowed paper, and spindle marks — the hairline arcs a record
// player's spindle leaves around the hole after years of missed landings.
export function ageLabel(img: CanvasImageSource, age: number, seed: number) {
  const a = clamp01(age)
  const h = Math.pow(a, 1.4)
  const r = rng(seed ^ 0x51ed)
  const L = 512
  const [c, x] = canvas(L)
  x.drawImage(img, 0, 0, L, L)
  if (a > 0.02) {
    const id = x.getImageData(0, 0, L, L)
    const d = id.data
    for (let k = 0; k < d.length; k += 4) {
      const lum = (d[k] + d[k + 1] + d[k + 2]) / 765
      const f = 0.22 * a * lum
      d[k] = d[k] * (1 - f * 0.1) + 236 * f * 0.1
      d[k + 1] *= 1 - 0.04 * a * lum
      d[k + 2] *= 1 - 0.14 * a * lum
    }
    x.putImageData(id, 0, 0)
  }
  const n = Math.round(46 * h)
  x.lineCap = "round"
  for (let i = 0; i < n; i++) {
    const ang = r() * Math.PI * 2
    const rr = L * (0.03 + r() * 0.1)
    x.beginPath()
    x.arc(L / 2 + (r() - 0.5) * 6, L / 2 + (r() - 0.5) * 6, rr, ang, ang + 0.3 + r() * 1.4)
    x.lineWidth = 0.6 + r() * 1.2
    x.strokeStyle = r() < 0.6 ? `rgba(20,16,12,${0.25 + 0.4 * r()})` : `rgba(255,250,240,${0.2 + 0.3 * r()})`
    x.stroke()
  }
  return c
}

// Vinyl maps over the disc's square (u, v = x, y across the diameter).
//  rough (G) + metal-free: grooves 0.32–0.42, gaps / lead-in / run-out glossy;
//  aniso: RG = tangential direction, B = strength (grooves only);
//  color: the pressing's colour (+ smoke for marbled ones), scratches, dust.
export const DISC_R = 151
export const LABEL_R = 50

export function vinylMaps(seed: number, age: number, style: { color?: [number, number, number]; marble?: boolean }) {
  const a = clamp01(age)
  const r = rng(seed ^ 0xabc)
  const N = makeNoise(seed ^ 0x77)
  const V = 1024
  const [cc, cx] = canvas(V)
  const [rc, rx] = canvas(V)
  const [ac, ax] = canvas(V)
  const col = cx.createImageData(V, V)
  const rou = rx.createImageData(V, V)
  const ani = ax.createImageData(V, V)
  // groove layout (mm from the centre): lead-in at the rim, tracks separated
  // by gaps, run-out down to the label
  const outer = DISC_R - 3
  const inner = 60 + r() * 6
  const tracks = 4 + Math.floor(r() * 3)
  const gaps: number[] = []
  for (let t = 1; t < tracks; t++) gaps.push(inner + ((outer - inner) * t) / tracks + (r() - 0.5) * 8)
  // per-radius jitter (each turn of the groove is a little different)
  const jit = new Float32Array(2048).map(() => r())
  // black vinyl is a deep charcoal, not a hole: under light it reads grey
  // with a brown cast (as the photographed records on belinatti.com do)
  const base = style.color ?? [30, 29, 28]
  for (let j = 0; j < V; j++) {
    for (let i = 0; i < V; i++) {
      const k = (j * V + i) * 4
      const x = ((i + 0.5) / V - 0.5) * 2 * DISC_R
      const y = (0.5 - (j + 0.5) / V) * 2 * DISC_R
      const rr = Math.hypot(x, y)
      const gap = gaps.some((g) => Math.abs(rr - g) < 0.5)
      const groove = rr < outer && rr > inner && !gap
      const jj = jit[Math.min(2047, Math.floor(rr * 6))]
      let R = base[0]
      let G = base[1]
      let B = base[2]
      if (style.marble) {
        // black smoke drifting through clear vinyl
        const u = x / DISC_R
        const v = y / DISC_R
        const w1 = N.fbm(u * 2.4 + 3, v * 2.4, 4)
        const w2 = N.fbm(u * 2.4, v * 2.4 + 7, 4)
        const q = N.fbm(u * 3.4 + w1 * 3, v * 3.4 + w2 * 3, 5)
        const q2 = N.fbm(u * 7 + w2 * 4 + 11, v * 7 + w1 * 4, 4)
        const thin = Math.pow(1 - Math.abs(q * 2 - 1), 28)
        const hair = Math.pow(1 - Math.abs(q2 * 2 - 1), 40)
        const smoke = Math.min(1, thin * 0.85 + hair * 0.55 + Math.pow(1 - Math.abs(q * 2 - 1), 6) * 0.12)
        R *= 1 - smoke
        G *= 1 - smoke
        B *= 1 - smoke * 0.95
        col.data[k + 3] = Math.round(255 * Math.min(1, 0.5 + smoke * 0.6))
      } else col.data[k + 3] = 255
      // the turns of the groove: each a hair lighter or darker than the next
      // (fine, irregular), the bands between tracks a little darker and
      // smoother, the lead-in at the rim darker still — no drawn rings
      let shade = 1 - (style.color ? 0.07 : 0.16) * (jj - 0.5)
      if (gap && rr > inner && rr < outer) shade *= style.color ? 0.86 : 0.7
      if (rr >= outer) shade *= style.color ? 0.8 : 0.62
      R *= shade
      G *= shade
      B *= shade
      col.data[k] = R
      col.data[k + 1] = G
      col.data[k + 2] = B
      const ro = groove ? 0.32 + 0.1 * jj + 0.12 * a : 0.22 + 0.05 * a
      rou.data[k + 1] = Math.round(ro * 255)
      rou.data[k + 3] = 255
      const t = rr > 0.001 ? 1 / rr : 0
      ani.data[k] = Math.round((-y * t * 0.5 + 0.5) * 255)
      ani.data[k + 1] = Math.round((x * t * 0.5 + 0.5) * 255)
      ani.data[k + 2] = groove ? Math.round((0.75 + 0.25 * jj) * 255) : 0
      ani.data[k + 3] = 255
    }
  }
  cx.putImageData(col, 0, 0)
  rx.putImageData(rou, 0, 0)
  ax.putImageData(ani, 0, 0)

  // scratches: mostly along the grooves (slid in and out of sleeves), some
  // across them; dust specks
  const px = V / (2 * DISC_R)
  const nScr = Math.round(120 * a * a)
  cx.lineCap = rx.lineCap = ax.lineCap = "round"
  for (let n = 0; n < nScr; n++) {
    const along = r() < 0.7
    const rr = (inner + r() * (outer - inner)) * px
    const ang = r() * Math.PI * 2
    const bright = 0.08 + 0.25 * r() * (0.3 + a)
    for (const [x, l] of [
      [cx, "c"],
      [rx, "r"],
      [ax, "a"],
    ] as const) {
      x.beginPath()
      if (along) x.arc(V / 2, V / 2, rr, ang, ang + 0.05 + r() * 0.5)
      else {
        const len = (6 + r() * 30) * px
        const sx = V / 2 + Math.cos(ang) * rr
        const sy = V / 2 + Math.sin(ang) * rr
        const d = ang + (r() - 0.5) * 1.2
        x.moveTo(sx, sy)
        x.lineTo(sx + Math.cos(d) * len, sy + Math.sin(d) * len)
      }
      x.lineWidth = 0.6 + r() * 0.9
      x.strokeStyle = l === "c" ? `rgba(200,200,200,${bright})` : l === "r" ? "rgba(0,170,0,0.8)" : "rgba(128,128,0,1)"
      x.stroke()
    }
  }
  const nDust = Math.round(500 * a)
  for (let n = 0; n < nDust; n++) {
    const ang = r() * Math.PI * 2
    const rr = (LABEL_R + r() * (DISC_R - LABEL_R)) * px
    cx.fillStyle = `rgba(230,228,220,${0.15 + 0.4 * r()})`
    cx.fillRect(V / 2 + Math.cos(ang) * rr, V / 2 + Math.sin(ang) * rr, 0.8 + r() * 1.4, 0.8 + r() * 1.4)
  }
  return { map: cc, rough: rc, aniso: ac }
}
