import * as THREE from "three"
import type { Rig } from "../stage/stage"
import { canvas, hash, makeNoise, rng } from "../albums/aging"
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
function pageMaterial(flip: boolean) {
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
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uOther = other
    sh.uniforms.uThrough = through
    if (flip) sh.vertexShader = sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n  vMapUv.x = 1.0 - vMapUv.x;")
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uOther;\nuniform float uThrough;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        vec3 behind = texture2D(uOther, vec2(1.0 - vMapUv.x, vMapUv.y)).rgb;
        diffuseColor.rgb *= mix(vec3(1.0), behind, uThrough);
        float gu = ${flip ? "1.0 - vMapUv.x" : "vMapUv.x"};
        diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(0.0, 0.14, gu)) * mix(0.985, 1.0, smoothstep(0.85, 1.0, gu));`,
      )
  }
  mat.customProgramCacheKey = () => (flip ? "page-back" : "page-front")
  return { mat, other, through }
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
  return c
}

function spineCanvas(spec: BookSpec, seed: number) {
  const k = 6 // px per mm
  const W = Math.max(8, Math.round(spec.d * k))
  const H = Math.round(spec.h * k)
  const [c, x] = canvas(W, H)
  x.fillStyle = `#${spec.edge.getHexString()}`
  x.fillRect(0, 0, W, H)
  const N = makeNoise(seed)
  const id = x.getImageData(0, 0, W, H)
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const g = (N.n(i * 0.6, j * 0.6) - 0.5) * 10
      const kk = (j * W + i) * 4
      id.data[kk] += g
      id.data[kk + 1] += g
      id.data[kk + 2] += g
    }
  x.putImageData(id, 0, 0)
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

function plainCanvas(color: THREE.Color, seed: number, size = 256, grain = 8) {
  const [c, x] = canvas(size)
  const N = makeNoise(seed)
  const id = x.createImageData(size, size)
  const [R, G, B] = [color.r * 255, color.g * 255, color.b * 255]
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const k = (j * size + i) * 4
      const g = (N.n(i * 0.5, j * 0.5) - 0.5) * grain
      id.data[k] = R + g
      id.data[k + 1] = G + g
      id.data[k + 2] = B + g
      id.data[k + 3] = 255
    }
  x.putImageData(id, 0, 0)
  return c
}

export function buildBook(
  spec: BookSpec,
  cover: THREE.Texture,
  loadTex: (url: string) => Promise<THREE.Texture>,
  aniso: number,
): { rig: Rig; textures: THREE.Texture[] } {
  const seed = hash(spec.title)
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
  const paper = new THREE.Color(0.95, 0.93, 0.88)

  // ── boards ──
  const boardEdge = new THREE.MeshStandardMaterial({ color: spec.edge.clone().multiplyScalar(0.85), roughness: 0.8 })
  const coverMat = new THREE.MeshPhysicalMaterial({ map: cover, roughness: hard ? 0.62 : 0.5, clearcoat: hard ? 0.05 : 0.25, clearcoatRoughness: 0.5 })
  const insideMat = new THREE.MeshStandardMaterial({ map: placeholder(), color: hard ? spec.tone.clone().lerp(paper, 0.55) : paper.clone(), roughness: 0.9 })
  const backMat = new THREE.MeshStandardMaterial({ map: ct(plainCanvas(spec.tone.clone().lerp(spec.edge, 0.5), seed)), roughness: hard ? 0.65 : 0.5 })
  const backInside = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.9 })
  const spineMat = new THREE.MeshPhysicalMaterial({ map: ct(spineCanvas(spec, seed)), roughness: 0.6, clearcoat: hard ? 0 : 0.2 })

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
  const edgeV = ct(stripes(Math.max(16, Math.round(pd * 8)), 64, true, seed, "#efe9dc"))
  const edgeH = ct(stripes(64, Math.max(16, Math.round(pd * 8)), false, seed + 1, "#efe9dc"))
  const edgeX = new THREE.MeshStandardMaterial({ map: edgeV, roughness: 0.95 })
  const edgeY = new THREE.MeshStandardMaterial({ map: edgeH, roughness: 0.95 })
  const under = pageMaterial(false) // p11, under the five leaves
  const blockBottom = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.95 })
  const block = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), [edgeX, edgeX, edgeY, edgeY, under.mat, blockBottom])
  block.position.set(xh + pw / 2, 0, zb - pd / 2)
  root.add(block)

  // ── leaves ──
  type Leaf = { mesh: THREE.Group; geo: THREE.PlaneGeometry; front: ReturnType<typeof pageMaterial>; back: ReturnType<typeof pageMaterial>; t: number; target: 0 | 1; dir: 1 | -1; dirty: boolean }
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
    const front = pageMaterial(false)
    const back = pageMaterial(true)
    const g = new THREE.Group()
    g.add(new THREE.Mesh(geo, front.mat), new THREE.Mesh(geo, back.mat))
    g.position.x = xh
    g.visible = false
    root.add(g)
    leaves.push({ mesh: g, geo, front, back, t: 0, target: 0, dir: 1, dirty: true })
  }
  const L = pw - 0.6

  // shape one leaf for its turn clock (0 = right, 1 = left)
  const shape = (lf: Leaf, i: number) => {
    const e = smoothInOut(lf.t)
    const theta = Math.PI * e
    const lift = Math.sin(Math.PI * lf.t)
    const curl = 0.95 * lift * -lf.dir
    const zR = zb + 0.05 + (LEAVES - 1 - i) * GAP
    const zL = zb + 0.05 + i * GAP
    lf.mesh.position.z = zR + (zL - zR) * e + lift * 1.5
    const pos = lf.geo.attributes.position as THREE.BufferAttribute
    const cols = SEG_X + 1
    for (let row = 0; row <= SEG_Y; row++) {
      let x = 0
      let z = 0
      let prev = 0
      const yN = baseY[row * cols] / (ph - 0.6) + 0.5 // 0 bottom … 1 top
      const lead = 1 + 0.45 * (0.5 - yN) // the lower corner leads
      for (let c = 0; c < cols; c++) {
        const k = row * cols + c
        const sx = baseX[k]
        if (c > 0) {
          const ds = sx - prev
          const u = sx / L
          const phi = theta + curl * lead * Math.pow(u, 1.25)
          x += Math.cos(phi) * ds
          z += Math.sin(phi) * ds
        }
        prev = sx
        pos.setXYZ(k, x, baseY[k], z)
      }
    }
    pos.needsUpdate = true
    lf.geo.computeVertexNormals()
    lf.geo.computeBoundingSphere()
  }

  // ── page scans (loaded when the book comes to the front) ──
  let loading: Promise<void> | null = null
  const hasPages = spec.pages.length > 0
  const prepare = () => {
    if (loading || !hasPages) return
    loading = Promise.all([...spec.pages.map(loadTex), spec.inside ? loadTex(spec.inside) : Promise.resolve(null)])
      .then((tx) => {
        const inside = tx.pop()
        const p = tx as THREE.Texture[]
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
      for (const lf of leaves) {
        if (lf.t !== 0 || lf.target !== 0) {
          lf.t = 0
          lf.target = 0
          lf.dirty = true
        }
      }
    }
  }

  const turned = () => leaves.filter((l) => l.target === 1).length
  const step = (dir: 1 | -1) => {
    if (!hasPages || open < 0.9) return false
    const n = turned()
    const lf = dir > 0 ? leaves[n] : leaves[n - 1]
    if (!lf) return false
    lf.target = dir > 0 ? 1 : 0
    lf.dir = dir
    pageTurn(dir)
    return true
  }

  leaves.forEach((lf, i) => shape(lf, i))
  setOpen(0)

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
      step(local.x > xh ? 1 : -1)
      return true
    },
    step,
    update: (dt) => {
      leaves.forEach((lf, i) => {
        if (lf.t !== lf.target) {
          lf.t = lf.target ? Math.min(1, lf.t + dt / TURN) : Math.max(0, lf.t - dt / TURN)
          lf.dirty = true
        }
        if (lf.dirty) {
          shape(lf, i)
          lf.dirty = false
        }
      })
    },
    dispose: () => {
      for (const lf of leaves) lf.geo.dispose()
    },
  }
  return { rig, textures }
}
