import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js"
import { discLift, swoosh, unlockSfx } from "../games/sfx"

// ── Object stage (WebGL) ─────────────────────────────────────────────────────
// One renderer for a whole Favorites page: a looping carousel of real 3D
// objects — game cases, records in their sleeves, books. What the objects
// are, how they open and what they sound like comes from a Profile; the
// stage owns layout, focus, motion and input, the same for every category.
//
// Layout respects the site grid: the object in front stands with its left
// edge on the Experience column (`anchor`), centred in the band between the
// header and the credits. Its neighbours peek in from the screen edges,
// turned towards it, pushed back and softly out of focus (rendered into a
// blurred layer and blended in by a per-object mask, so focus follows each
// one as it slides).
//
// Motion: every object lives on a slot with a relative index k (0 = in
// front). Changing item eases every k by ±1 in 0.85 s (cubic in-out); the one
// that leaves closes on the way out. In front, the object stands still, turns
// front to back when dragged (settling on one or the other) and opens on click. Games: a disc
// taken off its hub plays the soundtrack. Albums: the record slides out,
// spins and plays. Books: the cover opens and the pages turn.

export type StageItem = {
  slug: string
  openable: boolean
  music: "disc" | "open" | "none" // when the item's music starts
}

export type Rig = {
  root: THREE.Group
  spec: { w: number; h: number; d: number }
  discs: { body: THREE.Group; pick: THREE.Mesh }[]
  setOpen: (t: number) => void
  update?: (dt: number, open: number, hover: boolean) => void // every frame while on stage (hover: pointer over it, in front)
  // direct manipulation of the open object (book pages): grab() decides from
  // the pointer ray whether it takes the gesture; drag() follows it; release()
  // ends it (moved = false → it was a tap, the stage handles that as a click)
  grab?: (ray: THREE.Ray) => boolean
  drag?: (ray: THREE.Ray) => void
  release?: (moved: boolean, vx: number) => void
  focus?: () => void // became the item in front (warm up what opening needs)
  tap?: (pointWorld: THREE.Vector3) => boolean // click on the open object
  step?: (dir: 1 | -1) => boolean // arrows / wheel while open
  detail?: (on: boolean) => void // pinched in close: swap what is in view for sharper scans (and back)
  dispose?: () => void
}

// Does createImageBitmap honour imageOrientation: "flipY"? (checked once:
// red on top of blue, flipped, must read blue first)
let flipCheck: Promise<boolean> | null = null
const bitmapFlipWorks = () =>
  (flipCheck ??= (async () => {
    try {
      if (typeof createImageBitmap === "undefined") return false
      const c = document.createElement("canvas")
      c.width = 1
      c.height = 2
      const x = c.getContext("2d")!
      x.fillStyle = "#f00"
      x.fillRect(0, 0, 1, 1)
      x.fillStyle = "#00f"
      x.fillRect(0, 1, 1, 1)
      const b = await createImageBitmap(c, { imageOrientation: "flipY" })
      const o = document.createElement("canvas")
      o.width = 1
      o.height = 2
      const ox = o.getContext("2d", { willReadFrequently: true })!
      ox.drawImage(b, 0, 0)
      b.close()
      const p = ox.getImageData(0, 0, 1, 1).data
      return p[2] > 200 && p[0] < 50
    } catch {
      return false
    }
  })())

export type Built = { rig: Rig; textures: THREE.Texture[] }

export type BuildContext = {
  loadTex: (url: string) => Promise<THREE.Texture>
  keyDir: THREE.Vector3
  renderer: THREE.WebGLRenderer
}

export type Profile = {
  refH: number // mm: the height that fills the band
  refW: number
  build: (index: number, ctx: BuildContext) => Promise<Built>
  shared?: THREE.Texture[] // textures shared by every rig (never disposed per rig)
  open: {
    dur: number // s
    curve: (t: number) => number
    close: (t: number) => number
    snap?: number // clock position of the "click" (shake + sound)
    onSnap?: () => void
    onClosed?: () => void // sound once the close is almost done
    onStart?: (open: boolean) => void // sound as the opening/closing starts
    pose: { rx: number; ry: number } // how the open object presents itself
  }
  // names of the interaction states, written on the stage element as
  // data-state (closed → opening → open → playing; closing on the way back)
  states?: { closed: string; opening: string; open: string; playing: string; closing: string }
  opened?: (index: number) => void // fully open (music profiles: needle drop…)
  closed?: (index: number) => void // closing or leaving
  musicDelay?: number // ms between "opened" and the music
  dispose?: () => void
}

export type StageLayout = {
  anchor: number // px from the container's left: where the front object's left edge stands
  top: number // px: top of the free band (below the header)
  bottom: number // px: bottom of the free band (above the credits)
  center?: boolean // phones: the front object stands in the middle, the others stack at both edges
}

export type StageOptions = {
  container: HTMLElement
  items: StageItem[]
  profile: Profile
  start?: number
  layout: StageLayout
  reducedMotion: boolean
  onActive?: (index: number) => void
  onMusic?: (index: number | null) => void
  onOpen?: (open: boolean) => void
  // inside the tap that will lead to music (opening a record, taking a disc
  // out): phones only let sound start later if it was started in a gesture
  onGesture?: (index: number) => void
}

export type ObjectStage = {
  ready: Promise<void>
  setLayout: (l: StageLayout) => void
  go: (dir: 1 | -1) => void
  toggleOpen: () => void
  dispose: () => void
}

const FOV = 24
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const bez = (p1: number, p2: number) => (u: number) => 3 * (1 - u) * (1 - u) * u * p1 + 3 * (1 - u) * u * u * p2 + u * u * u
// Carousel steps: the objects set off at once and spend the second half of
// the move settling (cubic-bezier(.22,.61,.24,1)): the arrival in front is
// the slow part, with no overshoot and nothing after it.
const ax = bez(0.22, 0.24)
const ay = bez(0.61, 1)
export const arrive = (t: number) => {
  if (t <= 0) return 0
  if (t >= 1) return 1
  let lo = 0
  let hi = 1
  for (let i = 0; i < 22; i++) {
    const m = (lo + hi) / 2
    if (ax(m) < t) lo = m
    else hi = m
  }
  return ay((lo + hi) / 2)
}
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const outCubic = (t: number) => 1 - Math.pow(1 - t, 3)

// Opening, over 1.5 s: the catch strains (a few percent, with a tremor),
// gives way, the lid swings and settles. `SNAP` is where the click sounds.
export const SNAP = 0.3
export const openCurve = (t: number) => {
  if (t < SNAP) {
    const u = t / SNAP
    return 0.04 * u * u * (3 - 2 * u) + 0.0035 * u * Math.sin(u * 46)
  }
  if (t < SNAP + 0.07) {
    const u = (t - SNAP) / 0.07
    return 0.04 + 0.26 * u * u
  }
  return 0.3 + 0.7 * outCubic((t - SNAP - 0.07) / (1 - SNAP - 0.07))
}
export const closeCurve = (t: number) => inOut(t) * smooth(0, 0.06, t)
// inverse of a monotonic curve on [0, 1] (to swap curves mid-way without a jump)
const invert = (f: (t: number) => number, y: number) => {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2
    if (f(m) < y) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}


type Slot = {
  index: number
  built: Built | null
  pending: Promise<Built> | null
  slot: THREE.Group // carousel position
  float: THREE.Group // idle bob and sway
  spin: THREE.Group // drag rotation
  model: THREE.Group // centres the case
  shadow: THREE.Mesh
  hit: THREE.Mesh // invisible box for hover / clicks while closed
  k: number
  kFrom: number
  kTo: number
  open: number // eased opening 0–1
  openT: number // opening clock 0–1
  openTarget: 0 | 1
  openFrom: number // opening when the slide started (leaving cases close on the way out)
  rx: number
  ry: number
  ryFrom: number
  disc: number | null
  discLift: number[]
  discSpin: number[]
  swayAmt: number
  tilt: { x: number; y: number; z: number } // leaning towards the pointer (see "presentation")
  left: number // distance from the case's centre to its left edge (mm), live
  zf: number // how far its face nearest the camera stands in front of its centre (mm), live
  gone: boolean
}

const blurFrag = /* glsl */ `
  uniform sampler2D tex;
  uniform vec2 dir;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(tex, vUv) * 0.19648;
    c += (texture2D(tex, vUv + dir * 1.41176) + texture2D(tex, vUv - dir * 1.41176)) * 0.29691;
    c += (texture2D(tex, vUv + dir * 3.29412) + texture2D(tex, vUv - dir * 3.29412)) * 0.09447;
    c += (texture2D(tex, vUv + dir * 5.17647) + texture2D(tex, vUv - dir * 5.17647)) * 0.01038;
    gl_FragColor = c;
  }
`
// down to a third of the size, filtered in both directions (a 6×6 px box
// from four bilinear taps): sampling one row per output pixel combed thin
// horizontal edges into steps under the glass
const downFrag = /* glsl */ `
  uniform sampler2D tex;
  uniform vec2 texel;
  varying vec2 vUv;
  // A clear case's sharpest highlight can come out of the scene as a
  // non-finite pixel (half float); the blur would spread it into a round
  // hole. Keep each tap finite and a valid premultiplied colour.
  vec4 tap(vec2 o) {
    vec4 c = texture2D(tex, vUv + texel * o);
    if (!(c.r == c.r) || !(c.g == c.g) || !(c.b == c.b) || !(c.a == c.a)) return vec4(0.0);
    c.a = clamp(c.a, 0.0, 1.0);
    c.rgb = clamp(c.rgb, vec3(0.0), vec3(c.a * 8.0));
    return c;
  }
  void main() {
    gl_FragColor = 0.25 * (tap(vec2(-1.5, -1.5)) + tap(vec2(1.5, -1.5)) + tap(vec2(-1.5, 1.5)) + tap(vec2(1.5, 1.5)));
  }
`
const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`
const compositeFrag = /* glsl */ `
  uniform sampler2D tScene;
  uniform sampler2D tBlur;   // frosted: the scene, heavily blurred
  uniform sampler2D tSoft;   // the scene, lightly blurred
  uniform sampler2D tMask;   // how out of focus each object is (r), blurred
  varying vec2 vUv;
  void main() {
    vec4 s = texture2D(tScene, vUv);
    if (!(s.r == s.r) || !(s.g == s.g) || !(s.b == s.b) || !(s.a == s.a)) s = vec4(0.0);
    vec4 b1 = texture2D(tSoft, vUv);
    vec4 b2 = texture2D(tBlur, vUv);
    // clear plastic writes its highlights brighter than its coverage; once
    // blurred, dividing by that thin coverage turned them into white blots.
    // Keep each sample a valid premultiplied colour (no brighter than the
    // light it actually covers with, plus the hdr headroom where it is solid).
    b1.rgb = min(b1.rgb, vec3(b1.a * 4.0));
    b2.rgb = min(b2.rgb, vec3(b2.a * 4.0));
    // Focus belongs to each object, not to a place on the screen: its blur
    // follows where it stands in the carousel (sharp in front, frosted at the
    // sides) and changes continuously as it travels — sharp, then softly
    // out of focus, then frosted — so nothing seems to pass behind a pane.
    // Every object keeps its own colours throughout; the frosted look is the
    // Figma "Glass" (frost 40, a 10 % white veil), worn by each object as it
    // reaches the side.
    float f = clamp(texture2D(tMask, vUv).r, 0.0, 1.0);
    vec4 c = mix(s, b1, smoothstep(0.0, 0.5, f));
    c = mix(c, b2, smoothstep(0.45, 1.0, f));
    if (c.a > 0.0001) c.rgb /= c.a;
    gl_FragColor = c;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb *= gl_FragColor.a;
    // the glass veil (#FFFFFF at 10 %), in display colour (after tone
    // mapping, which would turn white into grey), only over the object
    float veil = 0.1 * f * gl_FragColor.a;
    gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - veil) + veil;
  }
`

function blobTexture() {
  const c = document.createElement("canvas")
  c.width = c.height = 256
  const x = c.getContext("2d")!
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, "rgba(0,0,0,1)")
  g.addColorStop(0.45, "rgba(0,0,0,0.5)")
  g.addColorStop(1, "rgba(0,0,0,0)")
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

// One WebGL renderer for the whole visit. Albums, Books and Games used to make
// (and throw away) their own context: every entry rebuilt the reflection
// environment (PMREM, ~70 ms on a fast phone), recompiled every shader and
// re-uploaded every texture. Kept here, the next stage starts warm. A stage
// that opens while another still holds it gets a renderer of its own.
type Hub = { renderer: THREE.WebGLRenderer; env: THREE.Texture | null; busy: boolean }
let hub: Hub | null = null
function makeRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.domElement.className = "games-canvas"
  return renderer
}
function takeHub(): { hub: Hub; shared: boolean } {
  if (hub && !hub.busy && !hub.renderer.getContext().isContextLost()) {
    hub.busy = true
    return { hub, shared: true }
  }
  const own: Hub = { renderer: makeRenderer(), env: null, busy: true }
  if (!hub || hub.renderer.getContext().isContextLost()) {
    hub = own
    const r = own.renderer
    r.domElement.addEventListener("webglcontextlost", () => {
      if (hub?.renderer === r) hub = null
    })
    return { hub: own, shared: true }
  }
  return { hub: own, shared: false }
}
const envFor = (h: Hub) => {
  if (!h.env) {
    const pmrem = new THREE.PMREMGenerator(h.renderer)
    h.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
  }
  return h.env
}

/** make the shared renderer and its environment ahead of time (idle, on About) */
export function prewarmRenderer() {
  if (hub && !hub.renderer.getContext().isContextLost()) return
  const { hub: h } = takeHub()
  envFor(h)
  h.busy = false
}

export function createObjectStage(opts: StageOptions): ObjectStage {
  const { container, items, reducedMotion, profile } = opts
  const H_REF = profile.refH
  const W_REF = profile.refW
  const P = profile.open
  const n = items.length
  const mod = (i: number) => ((i % n) + n) % n
  let layout = opts.layout
  let disposed = false

  // ── renderer ──
  const held = takeHub()
  const renderer = held.hub.renderer
  // pixel density: up to 2.5 on phones (small screens, dense displays: at
  // 1.75 covers and pages looked soft) and 2 elsewhere, lowered (never below
  // 1) when the device cannot hold the frame rate — see `adapt` in the frame loop
  let dpr = Math.min(window.devicePixelRatio || 1, Math.min(window.innerWidth, window.innerHeight) < 600 ? 2.5 : 2)
  renderer.setPixelRatio(dpr)
  const canvas = renderer.domElement
  container.appendChild(canvas)
  const ST = profile.states ?? { closed: "closed", opening: "opening", open: "open", playing: "playing", closing: "closing" }
  const setState = (k: keyof typeof ST) => {
    if (container.dataset.state !== ST[k]) container.dataset.state = ST[k]
  }
  setState("closed")

  const scene = new THREE.Scene()
  scene.environment = envFor(held.hub)
  scene.environmentIntensity = 0.45
  scene.environmentRotation.set(0.5, 2.4, 0)
  const keyDir = new THREE.Vector3(-180, 260, 420).normalize()
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.copy(keyDir).multiplyScalar(1000)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5)
  fill.position.set(300, 40, 200)
  scene.add(fill)
  const rim = new THREE.DirectionalLight(0xffffff, 0.55)
  rim.position.set(0, -300, -500)
  scene.add(rim)
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9a9a, 0.35))

  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 8000)
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
  const blob = blobTexture()
  const shared = new Set<THREE.Texture>(profile.shared ?? [])
  const loader = new THREE.TextureLoader()
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  // ── render targets: sharp scene, blurred scene, focus mask ──
  // dense screens need less multisampling (and the memory goes to pixels)
  const rtScene = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: dpr > 2 ? 2 : 4 })
  const rtA = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const rtB = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const rtC = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  // the focus mask in half float: at 8 bits its soft edges, widened in the
  // composite, broke into visible steps (pale blocks at the neighbours' feet)
  const rtMask = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
  const rtM1 = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const rtM2 = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false })
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } },
    vertexShader: quadVert,
    fragmentShader: blurFrag,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  })
  const compositeMat = new THREE.ShaderMaterial({
    uniforms: { tScene: { value: rtScene.texture }, tBlur: { value: rtB.texture }, tSoft: { value: rtC.texture }, tMask: { value: rtM2.texture } },
    vertexShader: quadVert,
    fragmentShader: compositeFrag,
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  })
  const downMat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: null }, texel: { value: new THREE.Vector2() } },
    vertexShader: quadVert,
    fragmentShader: downFrag,
    depthTest: false,
    depthWrite: false,
  })
  const quad = new FullScreenQuad(blurMat)
  const maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff })

  // ── layout maths ──
  const size = { w: 1, h: 1 }
  let wpp = 1 // world units (mm) per screen pixel on the z = 0 plane
  let dist = 1000
  let caseWpx = 300

  const resize = () => {
    size.w = container.clientWidth || 1
    size.h = container.clientHeight || 1
    renderer.setSize(size.w, size.h, false)
    camera.aspect = size.w / size.h
    const band = Math.max(160, layout.bottom - layout.top)
    const roomRight = layout.center ? size.w * 0.58 / 0.62 : Math.max(160, size.w - layout.anchor - 24)
    const caseHpx = Math.min(band * 0.86, roomRight * 0.62 * (H_REF / W_REF), 640)
    wpp = H_REF / caseHpx
    caseWpx = W_REF / wpp
    dist = (size.h * wpp) / (2 * tan)
    camera.position.set(0, 0, dist)
    camera.lookAt(0, 0, 0)
    camera.near = dist * 0.1
    camera.far = dist * 4
    camera.updateProjectionMatrix()
    const pw = Math.floor(size.w * dpr)
    const ph = Math.floor(size.h * dpr)
    rtScene.setSize(pw, ph)
    const lw = Math.max(1, Math.ceil(pw / 3))
    const lh = Math.max(1, Math.ceil(ph / 3))
    for (const rt of [rtA, rtB, rtC, rtMask, rtM1, rtM2]) rt.setSize(lw, lh)
  }

  // screen px → world on the z = 0 plane
  const toWorldX = (px: number) => (px - size.w / 2) * wpp
  const bandY = () => -((layout.top + layout.bottom) / 2 - size.h / 2) * wpp

  // x (world, z = 0 plane) of a slot's centre for relative index k.
  // k = ±1 peeks in at the screen edge, only a sliver of it (PEEK of its
  // apparent width, the same on both sides): the object in front is the
  // only protagonist, the others just say there is more. Beyond, off screen.
  // `zf`: how far the object's nearest face stands in front of its slot.
  // Perspective draws that face a little larger, so it is that face's left
  // edge that has to land on the grid (the Experience column), not the
  // centre plane's — otherwise a case sits a few pixels left of the column.
  const PEEK = 0.14
  const slotX = (k: number, left: number, zf = 0) => {
    const front = layout.center ? toWorldX(size.w / 2) : (toWorldX(layout.anchor) * (dist - zf)) / dist + left
    // a neighbour stands 120 mm back and turned 0.3 rad: its apparent half width
    const appHalf = (caseWpx / 2) * Math.cos(0.3) * (dist / (dist + 120))
    let vis = PEEK * appHalf * 2
    // phones: the sliver never reaches the object in front
    if (layout.center) vis = Math.max(12, Math.min(vis, (size.w - caseWpx) / 2 - 16))
    const right = toWorldX(size.w - vis + appHalf)
    const roomLeft = layout.center || layout.anchor > vis + 24
    const leftX = roomLeft ? toWorldX(vis - appHalf) : toWorldX(-caseWpx * 0.9)
    const far = W_REF * 1.6
    // one object on each side, never two: the next in line waits off screen
    // and slides in from there
    const past = (a: number) => far * a
    if (k >= 0) return k <= 1 ? front + (right - front) * k : right + past(k - 1)
    return k >= -1 ? front + (front - leftX) * k : leftX - past(-k - 1)
  }

  // ── slots ──
  const slots: Slot[] = []
  const cache = new Map<number, Promise<Built>>()
  const built = new Map<number, Built>()

  // Covers and scans: decoded off the main thread into a bitmap that is
  // already upside down (what WebGL wants), so the upload is a straight copy.
  // An HTMLImageElement with flipY costs a CPU flip on every upload, 20–40 ms
  // for a cover — a dropped frame each time a new object comes in. Browsers
  // that cannot flip while decoding get the image loader, as before.
  const loadTex = async (url: string) => {
    if (await bitmapFlipWorks()) {
      try {
        const blob = await (await fetch(url)).blob()
        const bmp = await createImageBitmap(blob, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" })
        const t = new THREE.Texture(bmp)
        t.flipY = false
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = aniso
        t.needsUpdate = true
        t.addEventListener("dispose", () => bmp.close())
        return t
      } catch {
        // fall through to the image loader
      }
    }
    const t = await loader.loadAsync(url)
    await (t.image as HTMLImageElement).decode?.().catch(() => undefined)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = aniso
    return t
  }

  // Before an object first shows up, get its GPU work out of the way so the
  // frame it appears in does not stall: shaders compile in parallel where the
  // browser supports it (KHR_parallel_shader_compile), and textures go up one
  // per frame instead of all at once.
  const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()))
  // Compile for the target the scene is really drawn into (rtScene): three
  // picks tone mapping and colour space from the current render target, so
  // compiling against the canvas would build shader variants never used.
  const precompile = (root: THREE.Object3D, target: THREE.Scene | null) => {
    const prev = renderer.getRenderTarget()
    renderer.setRenderTarget(rtScene)
    const p = renderer.compileAsync(root, camera, target).catch(() => undefined)
    renderer.setRenderTarget(prev)
    return p
  }
  const warm = async (index: number, b: Built) => {
    // three compiles only what is visible; parts that appear on opening (book
    // leaves, the disc's shade) would otherwise compile in the opening frame
    const hidden: THREE.Object3D[] = []
    b.rig.root.traverse((o) => {
      if (!o.visible) {
        hidden.push(o)
        o.visible = true
      }
    })
    const compiled = precompile(b.rig.root, scene)
    for (const o of hidden) o.visible = false
    await compiled
    const seen = new Set<THREE.Texture>()
    b.rig.root.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
      for (const m of Array.isArray(mat) ? mat : mat ? [mat] : [])
        for (const v of Object.values(m)) if (v instanceof THREE.Texture) seen.add(v)
    })
    for (const t of seen) {
      if (disposed || built.get(index) !== b) return
      renderer.initTexture(t)
      await nextFrame()
    }
  }

  // Builds run one after another with a frame between them, the one the
  // visitor is looking at first: several at once used to land their
  // canvases and geometry in the same frame.
  let queue: Promise<unknown> = Promise.resolve()
  const serial = <T,>(job: () => Promise<T>): Promise<T> => {
    const run = queue.then(nextFrame).then(job)
    queue = run.catch(() => undefined)
    return run
  }
  const build = (index: number): Promise<Built> => {
    const hit = cache.get(index)
    if (hit) return hit
    const p = serial(() => (disposed ? Promise.reject(new Error("disposed")) : profile.build(index, { loadTex, keyDir, renderer }))).then(async (b) => {
      built.set(index, b)
      await warm(index, b)
      return b
    })
    cache.set(index, p)
    return p
  }

  const disposeBuilt = (index: number) => {
    const b = built.get(index)
    cache.delete(index)
    built.delete(index)
    if (!b) return
    b.rig.root.removeFromParent()
    b.rig.dispose?.()
    b.rig.root.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.geometry?.userData.shared) m.geometry?.dispose()
      const mat = m.material as THREE.Material | THREE.Material[] | undefined
      for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) {
        // only the per-case clones: shared textures stay for the other cases
        for (const v of Object.values(x)) if (v instanceof THREE.Texture && !shared.has(v) && !v.userData.shared && !b.textures.includes(v)) v.dispose()
        x.dispose()
      }
    })
    b.textures.forEach((t) => t.dispose())
  }

  const makeSlot = (index: number, k: number): Slot => {
    const slot = new THREE.Group()
    const float = new THREE.Group()
    const spin = new THREE.Group()
    const model = new THREE.Group()
    slot.add(float)
    float.add(spin)
    spin.add(model)
    scene.add(slot)
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, opacity: 0.3 }),
    )
    // a soft ellipse facing the camera, just under the case (the camera looks
    // straight on, so a floor plane would collapse into a line)
    shadow.renderOrder = -1
    scene.add(shadow)
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))
    hit.visible = true
    // hit areas live on layer 1: the raycaster sees them, the renders (scene
    // and focus mask) do not — the mask draws every mesh it is given in
    // white, and an invisible hit area became a pale hole in a neighbour
    hit.layers.set(1)
    spin.add(hit)
    const s: Slot = {
      index,
      built: null,
      pending: null,
      slot,
      float,
      spin,
      model,
      shadow,
      hit,
      k,
      kFrom: k,
      kTo: k,
      open: 0,
      openT: 0,
      openTarget: 0,
      openFrom: 0,
      rx: 0,
      ry: 0,
      ryFrom: 0,
      disc: null,
      discLift: [],
      discSpin: [],
      swayAmt: 0,
      tilt: { x: 0, y: 0, z: 0 },
      left: W_REF / 2,
      zf: 0,
      gone: false,
    }
    s.pending = build(index).then((b) => {
      if (disposed || !slots.includes(s)) return b
      s.built = b
      b.rig.setOpen(0)
      model.add(b.rig.root)
      s.discLift = b.rig.discs.map(() => 0)
      s.discSpin = b.rig.discs.map(() => 0)
      const sp = b.rig.spec
      hit.scale.set(sp.w, sp.h, sp.d)
      center(s)
      if (s.kTo === 0 && !slide) b.rig.focus?.()
      return b
    })
    slots.push(s)
    return s
  }

  const removeSlot = (s: Slot) => {
    slots.splice(slots.indexOf(s), 1)
    s.built?.rig.root.removeFromParent()
    scene.remove(s.slot, s.shadow)
    s.shadow.geometry.dispose()
    ;(s.shadow.material as THREE.Material).dispose()
    s.hit.geometry.dispose()
    ;(s.hit.material as THREE.Material).dispose()
  }

  // centre the case on its slot for the current opening, and measure how far
  // its left edge sits from that centre (the front case keeps that edge on
  // the grid while it opens)
  const box3 = new THREE.Box3()
  const vC = new THREE.Vector3()
  const center = (s: Slot) => {
    const b = s.built
    if (!b) return
    b.rig.setOpen(s.open)
    b.rig.root.position.set(0, 0, 0)
    // Measure in the rig's own frame, composing each part's local matrices up
    // to the rig: world matrices carry the slot's turn and are only as fresh
    // as the last render, and a neighbour measured that way (turned 0.3 rad)
    // came out a few millimetres wide and 50 mm deep — so every case that
    // slid in stood off the Experience column until the next re-measure.
    const root = b.rig.root
    const rel = (o: THREE.Object3D) => {
      const r = new THREE.Matrix4()
      for (let x: THREE.Object3D | null = o; x && x !== root; x = x.parent) {
        x.updateMatrix()
        r.premultiply(x.matrix)
      }
      return r
    }
    box3.makeEmpty()
    const tmp = new THREE.Box3()
    b.rig.root.traverse((o) => {
      const m = o as THREE.Mesh
      // tori (hub and tray rings) sit inside the case but their boxes overshoot when turned
      if (!m.isMesh || !m.geometry || m.name === "pick" || m.geometry.type === "TorusGeometry") return
      // round parts (a record, its label, its rim): the box of a turned
      // circle is up to √2 too wide — a record spun to 45° pushed the sleeve
      // a few centimetres right of the grid. Measure their real outline.
      const p = (m.geometry as THREE.BufferGeometry & { parameters?: Record<string, number> }).parameters
      const ring = m.geometry.type === "RingGeometry" ? p?.outerRadius : m.geometry.type === "CircleGeometry" ? p?.radius : 0
      const cyl = m.geometry.type === "CylinderGeometry" ? Math.max(p?.radiusTop ?? 0, p?.radiusBottom ?? 0) : 0
      if (ring || cyl) {
        const mw = rel(m)
        const hh = cyl ? (p?.height ?? 0) / 2 : 0
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * Math.PI * 2
          for (const y of cyl ? [-hh, hh] : [0]) {
            if (ring) vC.set(Math.cos(a) * ring, Math.sin(a) * ring, 0)
            else vC.set(Math.cos(a) * cyl, y, Math.sin(a) * cyl)
            box3.expandByPoint(vC.applyMatrix4(mw))
          }
        }
        return
      }
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      tmp.copy(m.geometry.boundingBox!).applyMatrix4(rel(m))
      box3.union(tmp)
    })
    box3.getCenter(vC)
    s.model.position.copy(vC).multiplyScalar(-1)
    s.left = vC.x - box3.min.x
    s.zf = box3.max.z - vC.z
    if (s.open > 0.02) {
      const sz = box3.getSize(new THREE.Vector3())
      s.hit.scale.set(sz.x, sz.y, sz.z)
    } else {
      const sp = b.rig.spec
      s.hit.scale.set(sp.w, sp.h, sp.d)
    }
  }

  let active = mod(opts.start ?? 0)
  // how many stand on each side: two (a stack) when there are enough items
  const reach = n > 4 ? 2 : 1
  const front = () => slots.find((s) => s.kTo === 0 && !s.gone) ?? null

  const neighbours = () => {
    for (const k of reach > 1 ? [-2, -1, 1, 2] : [-1, 1]) {
      const idx = mod(active + k)
      if (!slots.some((s) => !s.gone && s.kTo === k && s.index === idx)) makeSlot(idx, k)
    }
    // release what is far away
    const keep = new Set([-2, -1, 0, 1, 2].map((k) => mod(active + k)))
    for (const s of slots) keep.add(s.index)
    for (const i of [...built.keys()]) if (!keep.has(i)) disposeBuilt(i)
  }

  // ── carousel ──
  let slide: { t: number; dur: number } | null = null
  let slideEndAt = 0
  const onActive = opts.onActive
  let musicTimer = 0
  const music = (i: number | null) => {
    window.clearTimeout(musicTimer)
    opts.onMusic?.(i)
  }
  const musicLater = (i: number) => {
    window.clearTimeout(musicTimer)
    const ms = profile.musicDelay ?? 0
    if (ms <= 0) {
      setState("playing")
      return opts.onMusic?.(i)
    }
    musicTimer = window.setTimeout(() => {
      opts.onMusic?.(i)
      setState("playing")
    }, ms)
  }

  const go = (dir: 1 | -1) => {
    if (disposed || slide) return
    unlockSfx()
    const cur = front()
    if (cur) {
      cur.openTarget = 0
      cur.openFrom = cur.open
      cur.ryFrom = cur.ry
      if (cur.disc !== null) cur.disc = null
      if (cur.open > 0.01) profile.closed?.(cur.index)
      if (cur.built && grabbing) {
        grabbing = false
        cur.built.rig.release?.(true, 0)
      }
    }
    setState("closed")
    music(null)
    opened = false
    opts.onOpen?.(false)
    active = mod(active + dir)
    for (const s of slots) {
      s.kFrom = s.k
      s.kTo = s.k - dir
      if (Math.abs(s.kTo) > reach) s.gone = true
    }
    // the case that arrives from beyond the edge, at the back of the stack
    const inc = makeSlot(mod(active + reach * dir), (reach + 1) * dir)
    inc.kTo = reach * dir
    neighbours()
    slide = { t: 0, dur: reducedMotion ? 0.25 : 0.95 }
    swoosh(dir)
    idle = 0
    onActive?.(active)
  }

  const toggleOpen = () => {
    const s = front()
    if (!s || !s.built || slide) return
    unlockSfx()
    if (!items[s.index].openable) {
      shake = 0.6
      return
    }
    const to: 0 | 1 = s.openTarget ? 0 : 1
    // keep the lid where it is when reversing mid-way
    if (s.openT > 0 && s.openT < 1) {
      const y = s.openTarget ? P.curve(s.openT) : P.close(s.openT)
      s.openT = invert(to ? P.curve : P.close, y)
    }
    s.openTarget = to
    if (to && items[s.index].music === "open") opts.onGesture?.(s.index)
    snapped = false
    closing = !to
    if (!to) {
      if (s.disc !== null) s.disc = null
      music(null)
      profile.closed?.(s.index)
    }
    opened = false
    setState(to ? "opening" : "closing")
    P.onStart?.(!!to)
    opts.onOpen?.(!!to)
    drag.vx = drag.vy = 0
  }

  // ── reading zoom (touch): two fingers bring the open object close ──
  let zoom = 1
  let zoomTo = 1
  const pan = { x: 0, y: 0 } // screen px
  const panTo = { x: 0, y: 0 }
  const base0 = { x: 0, y: 0 } // screen px of the front object's centre, before zoom and pan
  const objPx = { w: 1, h: 1, cw: 1 } // its size on screen, before zoom (cw: the closed object itself, without room kept for what comes out of it)
  const touches = new Map<number, { x: number; y: number }>()
  let pinch: { d0: number; z0: number; mx: number; my: number; ox: number; oy: number } | null = null
  let gestured = false // pinched or panned: the lift of the finger is not a tap
  let detailSlot: Slot | null = null
  const ZMAX = 3.4
  const canZoom = () => {
    const f = front()
    return !!f && f.open > 0.95 && !!f.openTarget && !slide
  }
  const clampPan = () => {
    const lx = Math.max(0, (objPx.w * zoomTo - size.w) / 2 + 24) + (objPx.w * (zoomTo - 1)) / 2
    const ly = Math.max(0, (objPx.h * zoomTo - size.h) / 2 + 24) + (objPx.h * (zoomTo - 1)) / 2
    panTo.x = clamp(panTo.x, -lx, lx)
    panTo.y = clamp(panTo.y, -ly, ly)
  }
  const zoomOut = () => {
    zoomTo = 1
    panTo.x = panTo.y = 0
  }
  const pinchState = () => {
    const [a, b] = [...touches.values()]
    return { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }
  }

  // ── input ──
  const drag = { on: false, x: 0, y: 0, x0: 0, y0: 0, lx: 0, ly: 0, t0: 0, tl: 0, vx: 0, vy: 0, id: -1, type: "mouse" }
  let grabbing = false // the open object (a page) follows the pointer
  let grabVx = 0
  let idle = 0
  let shake = 0
  let snapped = false
  let closing = false
  let opened = false
  let hover: { slot: Slot | null; disc: number } = { slot: null, disc: -1 }
  const mouse = { x: 0, y: 0, in: false, lx: 0, ly: 0, t: 0 } // lx, ly: on the canvas
  let frameNo = 0
  let frontOpen = 0
  let dtFrame = 0.016
  const ray = new THREE.Raycaster()
  ray.layers.enableAll()
  const ndc = new THREE.Vector2()

  const pick = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    let best: { slot: Slot | null; disc: number; d: number } = { slot: null, disc: -1, d: Infinity }
    for (const s of slots) {
      if (s.gone || !s.built || Math.abs(s.k) > 1.2 || !s.slot.visible) continue
      if (s.k === 0 && s.open > 0.6) {
        s.built.rig.discs.forEach((dr, i) => {
          const h = ray.intersectObject(dr.pick, false)[0]
          if (h && h.distance < best.d) best = { slot: s, disc: i, d: h.distance - 0.01 }
        })
      }
      const h = ray.intersectObject(s.hit, false)[0]
      // a disc wins over its own case (the case box encloses it)
      if (h && h.distance < best.d && best.slot !== s) best = { slot: s, disc: -1, d: h.distance }
    }
    return best
  }

  const rayAt = (cx: number, cy: number) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    return ray.ray
  }

  const setHover = (h: { slot: Slot | null; disc: number }) => {
    const was = !!hover.slot
    hover = h
    canvas.dataset.hover = String(!!h.slot)
    // the page cursor only re-checks on pointer moves: tell it when what is
    // under a still pointer changes
    if (was !== !!h.slot) window.dispatchEvent(new CustomEvent("stage-hover", { detail: !!h.slot }))
  }

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    if (e.pointerType !== "mouse") {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.size === 1) gestured = false
      if (touches.size >= 2) {
        canvas.setPointerCapture?.(e.pointerId)
        if (!canZoom()) return
        // a second finger: the page in hand (if any) goes back, the pinch begins
        if (grabbing) {
          grabbing = false
          front()?.built?.rig.release?.(true, 0)
        }
        drag.on = false
        gestured = true
        const p = pinchState()
        pinch = { d0: p.d, z0: zoomTo, mx: p.mx, my: p.my, ox: base0.x + panTo.x, oy: base0.y + panTo.y }
        return
      }
    }
    unlockSfx()
    drag.on = true
    drag.id = e.pointerId
    drag.type = e.pointerType
    drag.x = drag.x0 = e.clientX
    drag.y = drag.y0 = e.clientY
    {
      const r = canvas.getBoundingClientRect()
      drag.lx = e.clientX - r.left
      drag.ly = e.clientY - r.top
    }
    drag.t0 = drag.tl = performance.now()
    drag.vx = drag.vy = 0
    idle = 0
    canvas.setPointerCapture?.(e.pointerId)
    const s = front()
    grabbing = false
    grabVx = 0
    if (s?.built?.rig.grab && s.open > 0.95 && !slide && zoomTo < 1.05) grabbing = s.built.rig.grab(rayAt(e.clientX, e.clientY))
  }
  // one defined movement only: a closed object turns to show its back (and
  // back again). Open, it is not handled: a record playing is not touched.
  const rotating = () => drag.type === "mouse" && (front()?.open ?? 0) < 0.02 && !front()?.openTarget
  const onMove = (e: PointerEvent) => {
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch) {
      if (touches.size < 2) return
      const p = pinchState()
      const z = clamp((pinch.z0 * p.d) / pinch.d0, 1, ZMAX)
      // the point between the fingers stays under them
      zoomTo = zoom = z
      panTo.x = p.mx - (pinch.mx - pinch.ox) * (z / pinch.z0) - base0.x
      panTo.y = p.my - (pinch.my - pinch.oy) * (z / pinch.z0) - base0.y
      clampPan()
      pan.x = panTo.x
      pan.y = panTo.y
      return
    }
    if (!drag.on || e.pointerId !== drag.id) {
      if (e.pointerType === "mouse") {
        mouse.x = e.clientX
        mouse.y = e.clientY
        const r = canvas.getBoundingClientRect()
        mouse.lx = e.clientX - r.left
        mouse.ly = e.clientY - r.top
        mouse.in = true
        mouse.t = performance.now()
        setHover(pick(e.clientX, e.clientY))
      }
      return
    }
    const now = performance.now()
    const dt = Math.max(1, now - drag.tl) / 1000
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    drag.x = e.clientX
    drag.y = e.clientY
    drag.tl = now
    const s = front()
    // zoomed in: one finger moves the view over the page
    if (!grabbing && zoomTo > 1.04 && canZoom()) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) >= 6) gestured = true
      panTo.x += dx
      panTo.y += dy
      clampPan()
      pan.x = panTo.x
      pan.y = panTo.y
      return
    }
    if (grabbing && s?.built?.rig.drag) {
      grabVx = grabVx * 0.6 + (dx / dt) * 0.4
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) >= 4) s.built.rig.drag(rayAt(e.clientX, e.clientY))
      return
    }
    if (!s || slide || !rotating()) return
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 4) return
    const k = 0.006
    s.ry += dx * k
    drag.vy = (dx * k) / dt
  }
  const onUp = (e: PointerEvent) => {
    touches.delete(e.pointerId)
    if (pinch) {
      if (touches.size < 2) {
        pinch = null
        // barely zoomed: back to the whole object
        if (zoomTo < 1.15) zoomOut()
      }
      return
    }
    if (!drag.on || e.pointerId !== drag.id) return
    drag.on = false
    const dx = e.clientX - drag.x0
    const dy = e.clientY - drag.y0
    const dt = performance.now() - drag.t0
    if (performance.now() - drag.tl > 90) drag.vx = drag.vy = 0
    if (grabbing) {
      grabbing = false
      const moved = Math.hypot(dx, dy) >= 6
      if (performance.now() - drag.tl > 90) grabVx = 0
      front()?.built?.rig.release?.(moved, grabVx)
      drag.vx = drag.vy = 0
      if (moved || e.type !== "pointerup") return
    }
    if (e.type !== "pointerup") return
    if (gestured) return
    // zoomed in, a tap gives the whole view back
    if (zoomTo > 1.04 && Math.hypot(dx, dy) < 6) {
      zoomOut()
      return
    }
    if (Math.hypot(dx, dy) < 6 && dt < 800) {
      drag.vx = drag.vy = 0
      const h = pick(e.clientX, e.clientY)
      if (!h.slot) {
        // a click on the empty stage puts the open object away, so the
        // carousel is free again
        const f = front()
        if (f?.openTarget) toggleOpen()
        return
      }
      if (h.slot.kTo !== 0) return go(h.slot.kTo > 0 ? 1 : -1)
      if (h.disc >= 0) return tapDisc(h.slot, h.disc)
      const rig = h.slot.built?.rig
      if (rig?.tap && h.slot.open > 0.9) {
        const hit = ray.intersectObject(rig.root, true).find((x) => (x.object as THREE.Mesh).isMesh && x.object.name !== "pick")
        if (hit && rig.tap(hit.point)) return
      }
      return toggleOpen()
    }
    // touch: a sideways swipe changes item — a quick flick, or a slower but
    // clear drag across (a calm swipe used to be ignored past 0.7 s)
    if (!rotating() && Math.abs(dx) > 1.4 * Math.abs(dy) && ((Math.abs(dx) > 40 && dt < 700) || Math.abs(dx) > 80)) go(dx < 0 ? 1 : -1)
  }
  const onLeave = () => {
    mouse.in = false
    setHover({ slot: null, disc: -1 })
  }

  const tapDisc = (s: Slot, i: number) => {
    if (s.disc === i) {
      s.disc = null
      music(null)
      return
    }
    s.disc = i
    opts.onGesture?.(s.index)
    discLift()
    music(s.index)
  }

  const stepOpen = (d: 1 | -1) => {
    const s = front()
    if (!s?.built?.rig.step || s.open < 0.9 || slide) return false
    return s.built.rig.step(d)
  }

  let wheelAcc = 0
  let wheelLast = 0
  let wheelUsed = false
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    const now = performance.now()
    if (now - wheelLast > 220) {
      wheelAcc = 0
      wheelUsed = false
    }
    wheelLast = now
    if (wheelUsed && slide) return
    const unit = e.deltaMode === 1 ? 16 : 1
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX * unit : e.deltaY * unit
    wheelAcc += d
    if (Math.abs(wheelAcc) > 28 && !slide) {
      const d = wheelAcc > 0 ? 1 : -1
      if (!stepOpen(d)) go(d)
      wheelAcc = 0
      wheelUsed = true
    }
  }
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as Element | null
    if (t?.closest?.("input, textarea")) return
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) {
      if (!stepOpen(1)) go(1)
    } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
      if (!stepOpen(-1)) go(-1)
    }
    else if ((e.key === "Enter" || e.key === " ") && !t?.closest?.("button, a")) toggleOpen()
    else return
    e.preventDefault()
  }

  canvas.addEventListener("pointerdown", onDown)
  canvas.addEventListener("pointermove", onMove)
  canvas.addEventListener("pointerup", onUp)
  canvas.addEventListener("pointercancel", onUp)
  canvas.addEventListener("lostpointercapture", onUp)
  canvas.addEventListener("pointerleave", onLeave)
  window.addEventListener("wheel", onWheel, { passive: false })
  window.addEventListener("keydown", onKey)
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  // ── frame ──
  const clock = new THREE.Timer()
  let raf = 0
  let elapsed = 0
  const nearestTurn = (a: number) => Math.round(a / (2 * Math.PI)) * 2 * Math.PI

  const place = (s: Slot, time: number, e: number) => {
    const k = s.k
    const ak = Math.abs(k)
    // One trajectory, as on a wheel turning about a vertical axis (studied on
    // belinatti.com/playground): depth and turn are functions of the slot's
    // place k alone, never of time, so an object that travels does not dip
    // back mid-way and come forward again on arrival. Both curves flatten at
    // k = 0 (cosine / sine of a quarter turn): the front object arrives with
    // no last push towards the viewer, only the slide's own deceleration.
    const u = Math.min(ak, 1)
    const bend = 1 - Math.cos((u * Math.PI) / 2) + Math.max(0, Math.min(ak, 2.5) - 1) * 1.6
    const z = -bend * 120
    const depth = (dist - z) / dist
    // while the object in front is open its neighbours step aside (further on
    // narrow screens), so an open book or a record out of its sleeve has room
    const aside = k !== 0 ? Math.sign(k) * frontOpen * caseWpx * wpp * (size.w < 900 ? 0.95 : 0.55) : 0
    s.slot.position.set((slotX(k, ak < 1 ? s.left * (1 - ak) + (W_REF / 2) * ak : W_REF / 2, ak < 1 ? s.zf * (1 - ak) : 0) + aside) * depth, bandY() * depth, z)
    const turn = Math.sin((u * Math.PI) / 2) + Math.max(0, Math.min(ak, 1.5) - 1) * 0.5
    s.slot.rotation.set(0.04, -Math.sign(k) * turn * 0.3, 0)
    // narrow screens: an open case shrinks to fit beside the anchor (centred
    // on phones: across the whole width)
    if (s.built && k === 0 && s.open > 0) {
      const roomPx = layout.center ? size.w - 24 : size.w - layout.anchor - 16
      const needPx = ((s.left * 2) / wpp) * 1.02
      const f = Math.min(1, roomPx / needPx)
      s.slot.scale.setScalar(1 + (f - 1) * s.open)
    } else s.slot.scale.setScalar(1)
    // reading zoom (pinch): the object in front comes closer about the
    // fingers; the others step out of the way
    if (s.kTo === 0 && !slide) {
      base0.x = s.slot.position.x / wpp + size.w / 2
      base0.y = size.h / 2 - s.slot.position.y / wpp
      objPx.w = ((s.left * 2) / wpp) * s.slot.scale.x
      objPx.h = ((s.built?.rig.spec.h ?? H_REF) / wpp) * s.slot.scale.x
      objPx.cw = ((s.built?.rig.spec.w ?? s.left * 2) / wpp) * s.slot.scale.x
      if (zoom !== 1 || pan.x || pan.y) {
        s.slot.scale.multiplyScalar(zoom)
        s.slot.position.x += pan.x * wpp
        s.slot.position.y -= pan.y * wpp
      }
    }
    s.slot.visible = k === 0 || zoom < 1.04
    // at rest the objects stand still: only a breath of lift, no sway
    const still = reducedMotion ? 0 : 1
    const bob = Math.sin(time * 0.6 + s.index * 1.3) * 1.2 * still
    s.float.position.y = bob
    s.float.rotation.x = 0
    s.float.rotation.z = (k === 0 ? shake * 0.035 * Math.sin(time * 70) : 0) * still
    // presentation: closed faces the camera, open tilts back to show inside
    const o = s.open
    // (fades out as the object opens, so the opening never starts with a jump)
    s.swayAmt += ((k === 0 && !drag.on && !s.openTarget ? 1 : 0) - s.swayAmt) * Math.min(1, dtFrame * 3)
    const sway = 0
    if (slide && s.ryFrom !== 0 && Math.abs(s.kTo) >= 1) s.ry = s.ryFrom + (nearestTurn(s.ryFrom) - s.ryFrom) * e
    // Leaning towards the pointer: the object in front, closed, answers the
    // cursor over it like something held lightly — the point under the
    // cursor sinks a little (a few degrees at the edges) and the whole object
    // comes a touch closer. On a touch screen a finger resting on it does the
    // same while it stays put, and lets go when it lifts: nothing stays
    // tilted. Eased in and out, never with a jump; off with reduced motion.
    {
      let tx = 0
      let ty = 0
      let on = 0
      if (k === 0 && !reducedMotion && !s.openTarget && s.open < 0.02 && !slide && zoomTo < 1.05 && objPx.w > 0) {
        let px = NaN
        let py = NaN
        // a cursor resting where the new object lands does not lean it: only
        // a pointer that moves after the slide does (no push on arrival)
        if (mouse.in && mouse.t > slideEndAt && !drag.on && hover.slot === s && hover.disc < 0) {
          px = mouse.lx
          py = mouse.ly
        } else if (drag.on && drag.type !== "mouse" && touches.size === 1 && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 14) {
          px = drag.lx
          py = drag.ly
        }
        if (px === px) {
          const nx = clamp((px - base0.x) / (objPx.w / 2), -1, 1)
          const ny = clamp((py - base0.y) / (objPx.h / 2), -1, 1)
          if (Math.abs(nx) < 1.05 && Math.abs(ny) < 1.05) {
            tx = ny * 0.075
            ty = nx * 0.1
            on = 1
          }
        }
      }
      const tl = s.tilt
      const kIn = 1 - Math.exp(-(on ? 7 : 4.5) * dtFrame)
      tl.x += (tx - tl.x) * kIn
      tl.y += (ty - tl.y) * kIn
      tl.z += (on * 10 - tl.z) * kIn
    }
    s.float.position.z = s.tilt.z
    // The half turn (studied on atmos.earth/volumes): whatever waits on the
    // right shows its back, and on its way to the front it turns about its
    // own vertical axis, spine first, until the cover faces the viewer.
    // What leaves to the left keeps its cover on. A function of k alone, so
    // the turn rides the slide's own easing and a drag scrubs it.
    const fk = Math.min(1, Math.max(0, k))
    const flip = reducedMotion ? 0 : Math.PI * fk * fk * (3 - 2 * fk)
    s.spin.rotation.set(s.rx + P.pose.rx * o + s.tilt.x, s.ry + sway + P.pose.ry * o + s.tilt.y + flip, 0)
    // shadow
    const spec = s.built?.rig.spec
    const hgt = spec?.h ?? H_REF
    s.shadow.position.set(s.slot.position.x, s.slot.position.y - (hgt / 2) * s.slot.scale.x - 16, s.slot.position.z - 40)
    const wide = (s.left * 2) * s.slot.scale.x
    s.shadow.scale.set(wide * 0.92 + 30 + bob * 2, 15 + 8 * o + bob * 0.6, 1)
    // no shadow on the floor: there is no floor. Volume comes from the light
    // on the objects themselves (and the shade their own parts cast).
    s.shadow.visible = false
    ;(s.shadow.material as THREE.MeshBasicMaterial).opacity = (0.26 - bob * 0.012 - 0.03 * o) * (1 - 0.45 * Math.min(1, ak)) * (s.slot.visible ? 1 : 0)
  }

  // Adaptive resolution: if frames keep running long (a slow phone, a weak
  // GPU), render fewer pixels, a step at a time down to 1×. Only steps down,
  // and only from steady frames (not the ones that load a new object).
  let slowFor = 0
  let settle = 2
  const adapt = (raw: number) => {
    if (settle > 0) {
      settle -= raw
      return
    }
    if (raw > 0.25) return // a hitch (loading, tab switch), not a steady pace
    slowFor = raw > 1 / 40 ? slowFor + raw : Math.max(0, slowFor - raw * 0.5)
    if (slowFor > 1.2 && dpr > 1) {
      dpr = Math.max(1, dpr - 0.25)
      renderer.setPixelRatio(dpr)
      resize()
      slowFor = 0
      settle = 1
    }
  }

  const frame = () => {
    raf = requestAnimationFrame(frame)
    if (disposed) return
    clock.update()
    const raw = clock.getDelta()
    const dt = Math.min(0.05, raw)
    dtFrame = dt
    adapt(raw)
    elapsed += dt
    const s0 = front()

    // carousel slide
    let e = 1
    if (slide) {
      slide.t = Math.min(1, slide.t + dt / slide.dur)
      e = reducedMotion ? inOut(slide.t) : arrive(slide.t)
    }
    for (const s of [...slots]) {
      s.k = s.kFrom + (s.kTo - s.kFrom) * e
      if (slide && s.kFrom === 0 && s.kTo !== 0) {
        // the case leaving closes as it goes
        s.open = s.openFrom * (1 - e)
        s.openT = 0
        s.rx *= 1 - e
        if (s.built) center(s)
      }
    }
    if (slide && slide.t >= 1) {
      slide = null
      slideEndAt = performance.now()
      front()?.built?.rig.focus?.()
      for (const s of [...slots]) {
        s.k = s.kFrom = s.kTo
        if (s.gone) removeSlot(s)
        else if (s.k !== 0) {
          s.open = s.openFrom = 0
          s.openTarget = 0
          s.rx = s.ry = s.ryFrom = 0
        }
      }
    }

    // the case in front: opening, drag inertia, discs
    if (s0) {
      if (!drag.on) {
        // released: it settles on its front or its back, whichever the
        // gesture was heading for, never left standing on its edge
        const aim = s0.ry + clamp(drag.vy * 0.25, -1.2, 1.2)
        drag.vx = drag.vy = 0
        // (opening, it comes back to its front)
        const rest = s0.openTarget ? Math.round(s0.ry / (2 * Math.PI)) * 2 * Math.PI : Math.round(aim / Math.PI) * Math.PI
        if (!slide) s0.ry += (rest - s0.ry) * (1 - Math.exp(-7 * dt))
        s0.rx *= Math.exp(-6 * dt)
        idle += dt
      }
      if (s0.built && (s0.openT !== s0.openTarget || (s0.openTarget === 1 && s0.openT < 1))) {
        const prev = s0.openT
        const dur = reducedMotion ? 0.45 : P.dur
        s0.openT = clamp(s0.openT + (s0.openTarget ? 1 : -1) * (dt / dur), 0, 1)
        if (P.snap !== undefined && s0.openTarget && prev < P.snap && s0.openT >= P.snap && !snapped) {
          snapped = true
          shake = 1
          P.onSnap?.()
        }
        if (closing && s0.openT < 0.12 && prev >= 0.12) {
          closing = false
          P.onClosed?.()
        }
        s0.open = s0.openTarget ? P.curve(s0.openT) : P.close(s0.openT)
        center(s0)
        if (!s0.openTarget && s0.openT <= 0) setState("closed")
        if (s0.openTarget && s0.openT >= 1 && !opened) {
          opened = true
          setState("open")
          profile.opened?.(s0.index)
          if (items[s0.index].music === "open") musicLater(s0.index)
        }
      }
      // discs: the one in hand lifts off its hub and spins; hover lifts a little
      const b = s0.built
      if (b) {
        b.rig.discs.forEach((dr, i) => {
          const target = s0.disc === i ? 1 : hover.slot === s0 && hover.disc === i ? 0.22 : 0
          s0.discLift[i] += (target - s0.discLift[i]) * (1 - Math.exp(-(target > s0.discLift[i] ? 7 : 5) * dt))
          const spinTo = s0.disc === i ? 0.9 : 0
          s0.discSpin[i] += (spinTo - s0.discSpin[i]) * (1 - Math.exp(-1.4 * dt))
          dr.body.position.set(0, 0, 16 * s0.discLift[i])
          dr.body.rotation.z -= s0.discSpin[i] * dt
        })
      }
    }
    shake *= Math.exp(-9 * dt)
    for (const s of slots) s.built?.rig.update?.(dt, s.open, mouse.in && !drag.on && hover.slot === s && s.kTo === 0 && !slide)

    frontOpen = slots.reduce((m, s) => (Math.abs(s.k) < 0.5 ? Math.max(m, s.open) : m), 0)
    if (zoomTo !== 1 && !canZoom()) {
      pinch = null
      zoomOut()
    }
    const ez = 1 - Math.exp(-12 * dt)
    zoom += (zoomTo - zoom) * ez
    pan.x += (panTo.x - pan.x) * ez
    pan.y += (panTo.y - pan.y) * ez
    if (Math.abs(zoom - zoomTo) < 0.002 && Math.abs(pan.x - panTo.x) < 0.3 && Math.abs(pan.y - panTo.y) < 0.3) {
      zoom = zoomTo
      pan.x = panTo.x
      pan.y = panTo.y
    }
    const zoomed = zoomTo > 1.04 ? "true" : "false"
    if (container.dataset.zoom !== zoomed) container.dataset.zoom = zoomed
    const want = zoomTo > 1.3 ? front() : null
    if (want !== detailSlot) {
      detailSlot?.built?.rig.detail?.(false)
      detailSlot = want
      want?.built?.rig.detail?.(true)
    }
    for (const s of slots) place(s, elapsed, e)
    // things move under a still pointer (slides, lids): refresh the hover now and then
    if (mouse.in && !drag.on && ++frameNo % 6 === 0) setHover(pick(mouse.x, mouse.y))
    render()
  }

  // ── render: sharp scene, blurred copy, per-case focus mask, composite ──
  // How out of focus a case is, from where it stands (k). The change happens
  // in a narrow band near the edge: a case is fully sharp for most of its way
  // across and turns into a ghost only as it reaches its place at the side
  // (and the one arriving sharpens just after it leaves the edge). Spread over
  // the whole slide, both spent most of it half sharp, half pale: the white
  // veil seen over the covers while moving between games.
  const weight = (s: Slot) => smooth(0, 1, Math.min(1, Math.abs(s.k)))
  const blurPass = (src: THREE.Texture, srcW: number, srcH: number, dst: THREE.WebGLRenderTarget, dx: number, dy: number) => {
    quad.material = blurMat
    blurMat.uniforms.tex.value = src
    blurMat.uniforms.dir.value.set(dx / srcW, dy / srcH)
    renderer.setRenderTarget(dst)
    quad.render(renderer)
  }
  const render = () => {
    renderer.setRenderTarget(rtScene)
    renderer.clear()
    renderer.render(scene, camera)

    // focus mask: every visible object drawn flat in how out of focus it is
    // (the one in front in 0, so it hides what stands behind it)
    renderer.setRenderTarget(rtMask)
    renderer.clear()
    const any = slots.some((s) => s.slot.visible && weight(s) > 0.002)
    if (any) {
      scene.overrideMaterial = maskMat
      const vis = slots.map((s) => s.slot.visible)
      // the mask draws every mesh it is given, so hide the ones the scene
      // never shows (invisible hit areas, faded-out shades): drawn flat they
      // became pale holes in a neighbour
      const unseen: THREE.Object3D[] = []
      for (const s of slots)
        s.slot.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.Material | undefined
          if (!o.visible || !m || Array.isArray(m)) return
          if (m.visible === false || m.colorWrite === false || (m.transparent && m.opacity < 0.02) || m.type === "ShaderMaterial") {
            o.visible = false
            unseen.push(o)
          }
        })
      for (const s of slots) s.shadow.visible = false
      renderer.autoClear = false
      scene.matrixWorldAutoUpdate = false
      slots.forEach((s, i) => {
        if (!vis[i]) return
        const w = weight(s)
        for (const o of slots) o.slot.visible = o === s
        // drawn a little larger, so thin edges seen side-on are inside the blur
        const grow = w > 0.002 ? 1.04 : 1
        s.slot.scale.multiplyScalar(grow)
        s.slot.updateMatrixWorld(true)
        maskMat.color.setRGB(w, 0, 0)
        renderer.render(scene, camera)
        s.slot.scale.multiplyScalar(1 / grow)
        s.slot.updateMatrixWorld(true)
      })
      renderer.autoClear = true
      scene.matrixWorldAutoUpdate = true
      slots.forEach((s, i) => (s.slot.visible = vis[i]))
      for (const o of unseen) o.visible = true
      scene.overrideMaterial = null
    }
    const lw = rtA.width
    const lh = rtA.height
    blurPass(rtMask.texture, lw, lh, rtM1, 1.6, 0)
    blurPass(rtM1.texture, lw, lh, rtM2, 0, 1.6)
    if (any) {
      // down to a third (filtered both ways), a light blur kept aside, then
      // on to the frosted one
      quad.material = downMat
      downMat.uniforms.tex.value = rtScene.texture
      downMat.uniforms.texel.value.set(1 / rtScene.width, 1 / rtScene.height)
      renderer.setRenderTarget(rtB)
      quad.render(renderer)
      blurPass(rtB.texture, lw, lh, rtA, 1.2, 0)
      blurPass(rtA.texture, lw, lh, rtC, 0, 1.2)
      blurPass(rtC.texture, lw, lh, rtA, 1.6, 0)
      blurPass(rtA.texture, lw, lh, rtB, 0, 1.6)
      blurPass(rtB.texture, lw, lh, rtA, 1.6, 0)
      blurPass(rtA.texture, lw, lh, rtB, 0, 1.6)
      blurPass(rtB.texture, lw, lh, rtA, 1.6, 0)
      blurPass(rtA.texture, lw, lh, rtB, 0, 1.6)
    }
    renderer.setRenderTarget(null)
    quad.material = compositeMat
    quad.render(renderer)
  }

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
    } else if (!raf) {
      clock.reset()
      frame()
    }
  }
  document.addEventListener("visibilitychange", onVisibility)

  // ── start ──
  const first = makeSlot(active, 0)
  neighbours()
  const ready = (async () => {
    await first.pending
    if (disposed) return
    await precompile(scene, null)
    frame()
  })()

  return {
    ready,
    setLayout: (l) => {
      layout = l
      resize()
    },
    go,
    toggleOpen,
    dispose: () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.clearTimeout(musicTimer)
      document.removeEventListener("visibilitychange", onVisibility)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerup", onUp)
      canvas.removeEventListener("pointercancel", onUp)
      canvas.removeEventListener("lostpointercapture", onUp)
      canvas.removeEventListener("pointerleave", onLeave)
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKey)
      ro.disconnect()
      for (const s of [...slots]) removeSlot(s)
      for (const i of [...built.keys()]) disposeBuilt(i)
      void Promise.allSettled([...cache.values()]).then((all) =>
        all.forEach((r) => {
          if (r.status === "fulfilled" && !built.size) r.value.textures.forEach((t) => t.dispose())
        }),
      )
      profile.dispose?.()
      blob.dispose()
      for (const rt of [rtScene, rtA, rtB, rtC, rtMask, rtM1, rtM2]) rt.dispose()
      blurMat.dispose()
      downMat.dispose()
      compositeMat.dispose()
      maskMat.dispose()
      quad.dispose()
      canvas.remove()
      if (held.shared) {
        // keep the context, its programs and the environment for the next stage
        renderer.setRenderTarget(null)
        held.hub.busy = false
      } else {
        held.hub.env?.dispose()
        renderer.dispose()
        renderer.forceContextLoss()
      }
    },
  }
}

export function webglSupport(): boolean {
  try {
    const c = document.createElement("canvas")
    const gl = c.getContext("webgl2") || c.getContext("webgl")
    if (!gl) return false
    ;(gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext()
    return true
  } catch {
    return false
  }
}
