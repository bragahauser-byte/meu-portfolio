import * as THREE from "three"
import type { Rig } from "../stage/stage"
import { canvas, hash, makeNoise, rng } from "../albums/aging"
import { noiseAsync, putNoise } from "./noise"
import { pageTurn } from "../games/sfx"

// ── A book at its real size ──────────────────────────────────────────────────
// Closed: boards (hardcover: 2.6 mm, 3 mm overhang; paperback: a 0.5 mm card
// cover flush with the pages), a spine with the title, and the page block
// with its striped edges. Open (setOpen 0→1): the front cover swings 180°
// about the spine and lies flat on the left, like the books on stripe.press.
//
// Pages: five leaves = the ten pages a visitor can turn (front p01, back p02,
// …), lying on the block whose top shows p11. A turn is a sheet of paper,
// not a hinged card: the leaf rises about the spine while its outer part
// lags behind in a curve (strongest mid-turn), the lower corner leading a
// little — and settles flat on the other side. Each page is lit through
// from behind (a faint mirror of the other side, as in real paper) and
// darkens into the gutter.

export type BookSpec = {
  w: number
  h: number
  d: number
  hard: boolean
  title: string
  author: string
  edge: THREE.Color
  tone: THREE.Color
  pages: string[] // p01…p11
  inside?: string // p00
}

const LEAVES = 5
const TURN = 0.95 // s per page turn
const SEG_X = 36
const SEG_Y = 6
const GAP = 0.12 // mm between stacked leaves

const smoothInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// one placeholder, so materials compile with a map before the scans arrive
let white: THREE.DataTexture | null = null
export const placeholder = () => {
  if (!white) {
    white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
    white.needsUpdate = true
  }
  return white
}

// paper grain (bump), shared by every page
let grain: THREE.CanvasTexture | null = null
export const paperGrain = () => {
  if (grain) return grain
  const [c, x] = canvas(256)
  const N = makeNoise(7)
  const id = x.createImageData(256, 256)
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 256; i++) {
      const k = (j * 256 + i) * 4
      const v = 128 + (N.n(i * 0.9, j * 0.9) - 0.5) * 60 + (N.n(i * 0.25, j * 0.25) - 0.5) * 40
      id.data[k] = id.data[k + 1] = id.data[k + 2] = v
      id.data[k + 3] = 255
    }
  x.putImageData(id, 0, 0)
  grain = new THREE.CanvasTexture(c)
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping
  grain.repeat.set(3, 4.5)
  return grain
}

// Page material: paper (matte, slightly warm), show-through of the other
// side, gutter shadow. `flip` = the back of a leaf (its map runs mirrored).
function pageMaterial(flip: boolean, cast: { value: THREE.Vector2 }) {
  const mat = new THREE.MeshStandardMaterial({
    map: placeholder(),
    color: new THREE.Color(1, 0.985, 0.95),
    roughness: 0.9,
    metalness: 0,
    bumpMap: paperGrain(),
    bumpScale: 0.35,
    side: flip ? THREE.BackSide : THREE.FrontSide,
  })
  const other = { value: placeholder() as THREE.Texture }
  const through = { value: 0.045 }
  const recv = { value: 0 } // 1 = lying in the stack: takes the moving leaf's shadow
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uOther = other
    sh.uniforms.uThrough = through
    sh.uniforms.uCast = cast
    sh.uniforms.uRecv = recv
    if (flip) sh.vertexShader = sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n  vMapUv.x = 1.0 - vMapUv.x;")
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uOther;\nuniform float uThrough;\nuniform vec2 uCast;\nuniform float uRecv;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        vec3 behind = texture2D(uOther, vec2(1.0 - vMapUv.x, vMapUv.y)).rgb;
        diffuseColor.rgb *= mix(vec3(1.0), behind, uThrough);
        float gu = ${flip ? "1.0 - vMapUv.x" : "vMapUv.x"};
        diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 0.14, gu)) * mix(0.985, 1.0, smoothstep(0.85, 1.0, gu));
        // the leaf turning above throws a soft shade, deepest towards its edge
        float cs = uCast.y * uRecv * (1.0 - smoothstep(uCast.x - 0.05, uCast.x + 0.12, gu)) * (0.5 + 0.5 * smoothstep(0.0, max(uCast.x, 0.01), gu));
        diffuseColor.rgb *= 1.0 - cs;`,
      )
  }
  mat.customProgramCacheKey = () => (flip ? "page-back" : "page-front")
  return { mat, other, through, recv }
}

function stripes(w: number, h: number, vertical: boolean, seed: number, base: string) {
  // page edges: a stack of sheets, a hair darker every few
  const [c, x] = canvas(w, h)
  x.fillStyle = base
  x.fillRect(0, 0, w, h)
  const r = rng(seed)
  const n = vertical ? w : h
  for (let i = 0; i < n; i++) {
    const a = r() * 0.12
    x.fillStyle = r() < 0.5 ? `rgba(120,108,90,${a})` : `rgba(255,255,255,${a})`
    if (vertical) x.fillRect(i, 0, 1, h)
    else x.fillRect(0, i, w, 1)
  }
  // the sheets nearest the boards sit in their shade, and a long edge of
  // paper is never one flat tone along its length: two very soft washes
  const across = vertical ? x.createLinearGradient(0, 0, w, 0) : x.createLinearGradient(0, 0, 0, h)
  across.addColorStop(0, "rgba(70,60,48,0.10)")
  across.addColorStop(0.12, "rgba(70,60,48,0)")
  across.addColorStop(0.88, "rgba(70,60,48,0)")
  across.addColorStop(1, "rgba(70,60,48,0.10)")
  x.fillStyle = across
  x.fillRect(0, 0, w, h)
  const along = vertical ? x.createLinearGradient(0, 0, 0, h) : x.createLinearGradient(0, 0, w, 0)
  along.addColorStop(0, "rgba(110,96,76,0.05)")
  along.addColorStop(0.5, "rgba(255,255,255,0.03)")
  along.addColorStop(1, "rgba(110,96,76,0.06)")
  x.fillStyle = along
  x.fillRect(0, 0, w, h)
  return c
}

async function spineCanvas(spec: BookSpec, seed: number) {
  const k = 6 // px per mm
  const W = Math.max(8, Math.round(spec.d * k))
  const H = Math.round(spec.h * k)
  const [c, x] = canvas(W, H)
  // the board's colour (the same sRGB hex the canvas used to be filled with) with grain
  const hex = parseInt(spec.edge.getHexString(), 16)
  const rgb: [number, number, number] = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]
  putNoise(x, await noiseAsync({ w: W, h: H, rgb, seed, scale: 0.6, grain: 10 }), W, H)
  const lum = spec.edge.r * 0.3 + spec.edge.g * 0.59 + spec.edge.b * 0.11
  x.fillStyle = lum > 0.55 ? "rgba(20,18,16,0.9)" : "rgba(250,248,242,0.92)"
  // reads top to bottom (English spines)
  x.save()
  x.translate(W / 2, 0)
  x.rotate(Math.PI / 2)
  const size = Math.min(W * 0.42, 64)
  x.font = `500 ${size}px "PP Neue Montreal", "Helvetica Neue", Arial, sans-serif`
  x.textBaseline = "middle"
  const title = spec.title.split(":")[0]
  const maxW = H * 0.62
  let fs = size
  while (fs > 8 && x.measureText(title).width > maxW) {
    fs -= 2
    x.font = `500 ${fs}px "PP Neue Montreal", "Helvetica Neue", Arial, sans-serif`
  }
  x.fillText(title, H * 0.06, 0)
  x.font = `400 ${Math.max(8, fs * 0.72)}px "PP Neue Montreal", "Helvetica Neue", Arial, sans-serif`
  x.textAlign = "right"
  x.fillText(spec.author.split(",")[0], H * 0.94, 0)
  x.restore()
  return c
}

async function plainCanvas(color: THREE.Color, seed: number, size = 256, grain = 8) {
  const [c, x] = canvas(size)
  putNoise(x, await noiseAsync({ w: size, h: size, rgb: [color.r * 255, color.g * 255, color.b * 255], seed, scale: 0.5, grain }), size, size)
  return c
}

// The back cover: no scan of it exists, so it takes the cover's dominant
// colour (what most back covers continue) with the paper's grain and a
// barcode box, instead of a blank board that reads as missing.
function dominant(img: CanvasImageSource | undefined, fallback: THREE.Color) {
  // components stay in sRGB: plainCanvas writes them straight into the
  // (sRGB) canvas, like the cover scan they were read from
  if (!img) return fallback.clone().convertLinearToSRGB()
  try {
    const [, x] = canvas(32)
    x.drawImage(img, 0, 0, 32, 32)
    const d = x.getImageData(0, 0, 32, 32).data
    const bins = new Map<number, { n: number; r: number; g: number; b: number }>()
    for (let k = 0; k < d.length; k += 4) {
      const key = ((d[k] >> 5) << 6) | ((d[k + 1] >> 5) << 3) | (d[k + 2] >> 5)
      const e = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
      e.n++
      e.r += d[k]
      e.g += d[k + 1]
      e.b += d[k + 2]
      bins.set(key, e)
    }
    let best = { n: 0, r: 0, g: 0, b: 0 }
    for (const e of bins.values()) if (e.n > best.n) best = e
    return new THREE.Color(best.r / best.n / 255, best.g / best.n / 255, best.b / best.n / 255)
  } catch {
    return fallback.clone().convertLinearToSRGB()
  }
}

async function backCanvas(color: THREE.Color, w: number, h: number, seed: number) {
  const W = 512
  const H = Math.round((W * h) / w)
  const [c, x] = canvas(W, H)
  const base = await plainCanvas(color, seed, 256, 7)
  x.drawImage(base, 0, 0, W, H)
  // barcode box, lower right, as on the back of a trade book
  const bw = W * 0.26
  const bh = bw * 0.62
  const bx = W * 0.92 - bw
  const by = H * 0.94 - bh
  x.fillStyle = "#fbfaf6"
  x.fillRect(bx, by, bw, bh)
  const r = rng(seed + 7)
  x.fillStyle = "#151412"
  let px = bx + bw * 0.08
  while (px < bx + bw * 0.92) {
    const lw = 1 + Math.floor(r() * 3)
    if (r() < 0.62) x.fillRect(px, by + bh * 0.1, lw, bh * 0.66)
    px += lw + 1
  }
  x.fillRect(bx + bw * 0.08, by + bh * 0.82, bw * 0.84, 1.5)
  return c
}

export async function buildBook(
  spec: BookSpec,
  cover: THREE.Texture,
  loadTex: (url: string) => Promise<THREE.Texture>,
  aniso: number,
): Promise<{ rig: Rig; textures: THREE.Texture[] }> {
  const seed = hash(spec.title)
  // The binding takes the cover's own dominant colour, read from the scan
  // (sRGB components): spine, boards and their edges — never a
  // generic white. Pages inside stay paper.
  const domS = dominant(cover.image as CanvasImageSource | undefined, spec.tone)
  const dom = domS.clone().convertSRGBToLinear()
  const [backC, spineC] = await Promise.all([backCanvas(domS, spec.w, spec.h, seed), spineCanvas({ ...spec, edge: dom }, seed)])
  const textures: THREE.Texture[] = [cover]
  const ct = (c: HTMLCanvasElement, srgb = true) => {
    const t = new THREE.CanvasTexture(c)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = aniso
    textures.push(t)
    return t
  }
  const { w, h, d, hard } = spec
  const t = hard ? 2.6 : 0.5 // board / cover thickness
  const o = hard ? 3 : 0.3 // overhang
  const s = hard ? 2.2 : 0.5 // spine thickness
  const pw = w - s - o
  const ph = h - 2 * o
  const zb = d / 2 - t - 0.7 // top of the block (leaves lie on it)
  const pd = zb - (-d / 2 + t)
  const xh = -w / 2 + s // hinge of the leaves

  const root = new THREE.Group()
  // Each book's paper has its own shade, bright white to warm cream, picked
  // once from its title (sRGB for the canvases, linear for the materials)
  const pr = rng(seed + 31)()
  const sheet = new THREE.Color().setRGB(0.955 - pr * 0.02, 0.945 - pr * 0.04, 0.915 - pr * 0.09)
  const paper = sheet.clone().convertSRGBToLinear()

  // ── boards ──
  const boardEdge = new THREE.MeshStandardMaterial({ color: dom.clone().multiplyScalar(0.82), roughness: 0.8 })
  // printed paper over board: the paper's grain in the light, a soft satin
  // sheen (laminated on paperbacks, a little rougher on cloth-backed boards)
  const grain = paperGrain()
  const coverMat = new THREE.MeshPhysicalMaterial({ map: cover, roughness: hard ? 0.68 : 0.6, clearcoat: hard ? 0.04 : 0.14, clearcoatRoughness: 0.55, bumpMap: grain, bumpScale: 0.35, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new THREE.Color(1, 1, 1) })
  const insideMat = new THREE.MeshStandardMaterial({ map: placeholder(), color: hard ? spec.tone.clone().lerp(paper, 0.55) : paper.clone(), roughness: 0.9 })
  const backMat = new THREE.MeshPhysicalMaterial({ map: ct(backC), roughness: hard ? 0.68 : 0.6, clearcoat: hard ? 0.04 : 0.14, clearcoatRoughness: 0.55, bumpMap: grain, bumpScale: 0.35 })
  const backInside = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.9 })
  const spineMat = new THREE.MeshPhysicalMaterial({ map: ct(spineC), roughness: 0.64, clearcoat: hard ? 0 : 0.1, clearcoatRoughness: 0.55, bumpMap: grain, bumpScale: 0.3 })

  const pivot = new THREE.Group() // front cover hinge
  const zClosed = d / 2 - t / 2
  const zOpen = zb - 0.15 - t / 2
  pivot.position.set(-w / 2, 0, zClosed)
  const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), [boardEdge, boardEdge, boardEdge, boardEdge, coverMat, insideMat])
  frontBoard.position.x = w / 2
  pivot.add(frontBoard)
  const backBoard = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), [boardEdge, boardEdge, boardEdge, boardEdge, backInside, backMat])
  backBoard.position.z = -d / 2 + t / 2
  const spine = new THREE.Mesh(new THREE.BoxGeometry(s, h, d), [boardEdge, spineMat, boardEdge, boardEdge, boardEdge, boardEdge])
  spine.position.x = -w / 2 + s / 2
  root.add(pivot, backBoard, spine)

  // ── page block ──
  // Two materials, as on the real thing: the binding (boards, spine and
  // their edges) carries the cover's colour; the block of pages is paper on
  // its three open sides — head, tail and fore-edge — a stack of sheets in
  // this book's paper, never the cover's colour.
  const sheetHex = `#${sheet.getHexString(THREE.LinearSRGBColorSpace)}`
  const edgeV = ct(stripes(Math.max(16, Math.round(pd * 8)), 64, true, seed, sheetHex))
  const edgeH = ct(stripes(64, Math.max(16, Math.round(pd * 8)), false, seed + 1, sheetHex))
  // matte, with the paper's grain catching the light across the sheets
  const edgeX = new THREE.MeshStandardMaterial({ map: edgeV, roughness: 0.93, bumpMap: grain, bumpScale: 0.2 })
  const edgeY = new THREE.MeshStandardMaterial({ map: edgeH, roughness: 0.93, bumpMap: grain, bumpScale: 0.2 })
  // shadow the moving leaf casts on the pages under it, per side:
  // x = how far out it reaches (0…1 of the page), y = strength
  const castR = { value: new THREE.Vector2(0, 0) }
  const castL = { value: new THREE.Vector2(0, 0) }
  const under = pageMaterial(false, castR) // p11, under the five leaves
  const blockBottom = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.95 })
  const block = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), [edgeX, edgeX, edgeY, edgeY, under.mat, blockBottom])
  block.position.set(xh + pw / 2, 0, zb - pd / 2)
  root.add(block)

  // ── leaves ──
  // A leaf's shape comes from two numbers: its angle θ (0 = lying on the
  // right, π = lying on the left) and a bend c. Along the page the angle runs
  // from θ − c at the spine to θ + c at the outer edge (an arc of paper), and
  // is clamped to [0, π]: whatever would go below the stack lies flat on it.
  // So a page peels up from its outer corner first and lands spine-first, and
  // a sheet held by its edge bows behind the hand — paper, not a hinged card.
  type Leaf = {
    mesh: THREE.Group
    geo: THREE.PlaneGeometry
    front: ReturnType<typeof pageMaterial>
    back: ReturnType<typeof pageMaterial>
    t: number // turn clock 0 (right) … 1 (left)
    target: 0 | 1
    p: number // angle progress 0…1 (θ = πp)
    c: number // bend (rad)
    cOff: number // bend left over from a drag, fading into the free motion
    held: boolean
    gy: number // where it is held (0 bottom … 1 top): that corner leads
    dirty: boolean
    xMin: number
    xMax: number
    zTop: number
  }
  const leaves: Leaf[] = []
  const baseX: number[] = []
  const baseY: number[] = []
  for (let i = 0; i < LEAVES; i++) {
    const geo = new THREE.PlaneGeometry(pw - 0.6, ph - 0.6, SEG_X, SEG_Y)
    geo.translate((pw - 0.6) / 2, 0, 0) // spine edge at x = 0
    const pos = geo.attributes.position as THREE.BufferAttribute
    if (i === 0) for (let k = 0; k < pos.count; k++) {
      baseX.push(pos.getX(k))
      baseY.push(pos.getY(k))
    }
    const front = pageMaterial(false, castR)
    const back = pageMaterial(true, castL)
    const g = new THREE.Group()
    g.add(new THREE.Mesh(geo, front.mat), new THREE.Mesh(geo, back.mat))
    g.position.x = xh
    g.visible = false
    root.add(g)
    leaves.push({ mesh: g, geo, front, back, t: 0, target: 0, p: 0, c: 0, cOff: 0, held: false, gy: 0.2, dirty: true, xMin: 0, xMax: 0, zTop: 0 })
  }
  under.recv.value = 1
  const L = pw - 0.6

  // free motion: the angle eases (smootherstep: no jerk at either end); the
  // bend leads in the first half and trails in the second, whichever way
  const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)
  const freeBend = (t: number) => 0.4 * Math.sin(2 * Math.PI * t)
  const invSmoother = (y: number) => {
    let lo = 0
    let hi = 1
    for (let k = 0; k < 22; k++) {
      const m = (lo + hi) / 2
      if (smoother(m) < y) lo = m
      else hi = m
    }
    return (lo + hi) / 2
  }

  // shape one leaf from its p and c
  const shape = (lf: Leaf, i: number) => {
    const theta = Math.PI * lf.p
    const lift = Math.sin(Math.PI * lf.p)
    const e = smoother(lf.p)
    const zR = zb + 0.05 + (LEAVES - 1 - i) * GAP
    const zL = zb + 0.05 + i * GAP
    lf.mesh.position.z = zR + (zL - zR) * e + lift * 1.2
    const pos = lf.geo.attributes.position as THREE.BufferAttribute
    const cols = SEG_X + 1
    let xMin = Infinity
    let xMax = -Infinity
    let zTop = 0
    for (let row = 0; row <= SEG_Y; row++) {
      let x = 0
      let z = 0
      let prev = 0
      const yN = baseY[row * cols] / (ph - 0.6) + 0.5 // 0 bottom … 1 top
      const lead = 1 + 0.4 * (1 - 2 * Math.abs(yN - lf.gy)) // the held corner leads
      const c = lf.c * lead
      for (let col = 0; col < cols; col++) {
        const k = row * cols + col
        const sx = baseX[k]
        if (col > 0) {
          const ds = sx - prev
          const u = (sx - ds / 2) / L
          const phi = Math.min(Math.PI, Math.max(0, theta + c * (2 * u - 1)))
          x += Math.cos(phi) * ds
          z += Math.sin(phi) * ds
        }
        prev = sx
        pos.setXYZ(k, x, baseY[k], z)
        if (x < xMin) xMin = x
        if (x > xMax) xMax = x
        if (z > zTop) zTop = z
      }
    }
    lf.xMin = xMin
    lf.xMax = xMax
    lf.zTop = zTop
    pos.needsUpdate = true
    lf.geo.computeVertexNormals()
    lf.geo.computeBoundingSphere()
  }

  // edge position (x from the spine) for a given angle progress and bend
  const edgeAt = (p: number, c: number) => {
    let x = 0
    const n = 24
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n
      x += Math.cos(Math.min(Math.PI, Math.max(0, Math.PI * p + c * (2 * u - 1)))) * (L / n)
    }
    return x
  }
  const dragBend = (p: number, dir: number) => 0.5 * Math.sin(Math.PI * p) * dir

  // ── page scans (loaded when the book comes to the front) ──
  let loading: Promise<void> | null = null
  const hasPages = spec.pages.length > 0
  let base: THREE.Texture[] = [] // p01…p11 as loaded
  let baseInside: THREE.Texture | null = null
  const prepare = () => {
    if (loading || !hasPages) return
    loading = Promise.all([...spec.pages.map(loadTex), spec.inside ? loadTex(spec.inside) : Promise.resolve(null)])
      .then((tx) => {
        const inside = tx.pop()
        const p = tx as THREE.Texture[]
        base = p
        baseInside = inside ?? null
        p.forEach((x) => {
          x.anisotropy = aniso
          textures.push(x)
        })
        leaves.forEach((lf, i) => {
          lf.front.mat.map = p[2 * i]
          lf.back.mat.map = p[2 * i + 1]
          lf.front.other.value = p[2 * i + 1]
          lf.back.other.value = p[2 * i]
        })
        under.mat.map = p[10]
        under.through.value = 0
        if (inside) {
          inside.anisotropy = aniso
          textures.push(inside)
          insideMat.map = inside
          insideMat.color.set(0xffffff)
        }
      })
      .catch(() => undefined)
  }

  let open = 0
  const setOpen = (v: number) => {
    open = v
    pivot.rotation.y = -Math.PI * v
    // the opened cover settles just under the leaves
    pivot.position.z = zClosed + (zOpen - zClosed) * Math.min(1, v * 1.4)
    const show = v > 0.02 && hasPages
    for (const lf of leaves) lf.mesh.visible = show
    if (v < 0.35) {
      // closing: every leaf goes home under the cover
      held = null
      for (const lf of leaves) {
        if (lf.t !== 0 || lf.target !== 0 || lf.p !== 0 || lf.held) {
          lf.t = lf.p = lf.c = lf.cOff = 0
          lf.target = 0
          lf.held = false
          lf.dirty = true
        }
      }
    }
  }

  const turned = () => leaves.filter((l) => l.target === 1).length
  const step = (dir: 1 | -1) => {
    if (!hasPages || open < 0.9 || held) return false
    const n = turned()
    const lf = dir > 0 ? leaves[n] : leaves[n - 1]
    if (!lf) return false
    lf.target = dir > 0 ? 1 : 0
    lf.gy = 0.2
    pageTurn(dir)
    return true
  }

  // ── direct manipulation ──
  const inv = new THREE.Matrix4()
  const lray = new THREE.Ray()
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
  const hitP = new THREE.Vector3()
  let held: { lf: Leaf; dir: 1 | -1; x0: number; moved: boolean } | null = null
  const toPage = (r: THREE.Ray) => {
    root.updateMatrixWorld()
    inv.copy(root.matrixWorld).invert()
    lray.copy(r).applyMatrix4(inv)
    plane.constant = -zb
    return lray.intersectPlane(plane, hitP)
  }
  const grab = (r: THREE.Ray) => {
    if (!hasPages || open < 0.95 || held) return false
    const h = toPage(r)
    if (!h) return false
    // only from the front: seen from the side or from behind, a drag turns
    // the book over instead of a page
    if (lray.direction.z > -0.35 * lray.direction.length()) return false
    const x = h.x - xh
    if (Math.abs(h.y) > ph / 2 + 4 || Math.abs(x) > L + 6) return false
    const n = turned()
    const dir: 1 | -1 = x >= 0 ? 1 : -1
    const lf = dir > 0 ? leaves[n] : leaves[n - 1]
    // a page that is still moving finishes on its own
    if (!lf || (lf.t !== 0 && lf.t !== 1)) return false
    held = { lf, dir, x0: Math.max(0.3 * L, Math.abs(x)), moved: false }
    lf.gy = Math.min(1, Math.max(0, h.y / ph + 0.5))
    return true
  }
  const drag = (r: THREE.Ray) => {
    if (!held) return
    const h = toPage(r)
    if (!h) return
    const { lf, dir } = held
    if (!held.moved) {
      held.moved = true
      lf.held = true
      pageTurn(dir)
    }
    // the point that was grabbed follows the pointer: scale its travel to the edge
    const want = Math.max(-L, Math.min(L, ((h.x - xh) / held.x0) * L))
    // solve p so the edge sits under the pointer (edgeX falls as p grows)
    let lo = 0
    let hi = 1
    for (let k = 0; k < 18; k++) {
      const m = (lo + hi) / 2
      if (edgeAt(m, dragBend(m, dir)) > want) lo = m
      else hi = m
    }
    lf.p = (lo + hi) / 2
    lf.c = dragBend(lf.p, dir)
    lf.dirty = true
  }
  const release = (moved: boolean, vx: number) => {
    if (!held) return
    const { lf, dir } = held
    held = null
    if (!moved || !lf.held) return
    lf.held = false
    // a flick decides on its own; otherwise past halfway it goes over
    const flick = Math.abs(vx) > 380 ? (vx < 0 ? 1 : 0) : null
    const to: 0 | 1 = flick ?? (lf.p > 0.5 ? 1 : 0)
    lf.target = to
    lf.t = invSmoother(lf.p)
    lf.cOff = lf.c - freeBend(lf.t)
    if (to !== (dir > 0 ? 1 : 0)) pageTurn(dir > 0 ? -1 : 1)
  }

  leaves.forEach((lf, i) => shape(lf, i))
  setOpen(0)

  // ── sharper scans while the reader pinches in ──
  // Only the two pages in view get the 2200 px scan (pNN.hi.webp), and only
  // while zoomed: twelve of them would not fit a phone's memory.
  const setPage = (i: number, t: THREE.Texture) => {
    if (i === -1) insideMat.map = t
    else if (i === 10) under.mat.map = t
    else {
      const lf = leaves[i >> 1]
      if (i % 2 === 0) {
        lf.front.mat.map = t
        lf.back.other.value = t
      } else {
        lf.back.mat.map = t
        lf.front.other.value = t
      }
    }
  }
  const hiUrl = (url: string) => url.replace(/\.webp$/, ".hi.webp")
  const hi = new Map<number, THREE.Texture>()
  let detailGen = 0
  const detail = (on: boolean) => {
    const gen = ++detailGen
    // back to the regular scans
    for (const [i, t] of hi) {
      const b = i === -1 ? baseInside : base[i]
      if (b) setPage(i, b)
      t.dispose()
    }
    hi.clear()
    if (!on || !hasPages || !base.length) return
    const n = turned()
    const inView = [n === 0 ? (spec.inside ? -1 : null) : 2 * (n - 1) + 1, n < LEAVES ? 2 * n : 10].filter((i): i is number => i !== null)
    for (const i of inView) {
      const url = i === -1 ? spec.inside! : spec.pages[i]
      void loadTex(hiUrl(url))
        .then((t) => {
          if (gen !== detailGen) return t.dispose()
          t.anisotropy = aniso
          hi.set(i, t)
          setPage(i, t)
        })
        .catch(() => undefined)
    }
  }

  const local = new THREE.Vector3()
  const rig: Rig = {
    root,
    spec: { w, h, d },
    discs: [],
    setOpen,
    focus: prepare,
    tap: (p) => {
      if (!hasPages) return false
      local.copy(p)
      root.worldToLocal(local)
      // the left side with no page turned is the inside of the cover: a tap
      // there (or past the last page) closes the book, like closing it by hand
      return step(local.x > xh ? 1 : -1)
    },
    step,
    grab,
    drag,
    release,
    detail,
    update: (dt) => {
      let mover: Leaf | null = null
      let lift = 0
      leaves.forEach((lf, i) => {
        if (!lf.held && (lf.t !== lf.target || lf.cOff !== 0)) {
          if (lf.t !== lf.target) lf.t = lf.target ? Math.min(1, lf.t + dt / TURN) : Math.max(0, lf.t - dt / TURN)
          lf.cOff *= Math.exp(-7 * dt)
          if (Math.abs(lf.cOff) < 0.002 || lf.t === lf.target) lf.cOff = lf.t === lf.target ? 0 : lf.cOff
          lf.p = smoother(lf.t)
          lf.c = freeBend(lf.t) + lf.cOff
          lf.dirty = true
        }
        if (lf.dirty) {
          shape(lf, i)
          lf.dirty = false
        }
        // the moving leaf (the one highest off the stack) casts the shadow
        const moving = lf.held || (lf.p > 0.001 && lf.p < 0.999)
        lf.front.recv.value = moving ? 0 : 1
        lf.back.recv.value = moving ? 0 : 1
        if (moving && lf.zTop > lift) {
          lift = lf.zTop
          mover = lf
        }
      })
      const m = mover as Leaf | null
      if (m) {
        // darker and tighter while the sheet is close to the paper below
        const k = Math.min(1, lift / (L * 0.25))
        castR.value.set(Math.max(0, m.xMax) / L, m.xMax > 0 ? 0.3 * k : 0)
        castL.value.set(Math.max(0, -m.xMin) / L, m.xMin < 0 ? 0.3 * k : 0)
      } else {
        castR.value.set(0, 0)
        castL.value.set(0, 0)
      }
    },
    dispose: () => {
      detail(false)
      for (const lf of leaves) lf.geo.dispose()
    },
  }
  return { rig, textures }
}
