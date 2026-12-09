import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import type { Rig } from "../stage/stage"
import type { VinylColor } from "../data"
import { canvas, DISC_R, LABEL_R } from "./aging"
import type { RecordMaps, TexSource } from "./maps"

// ── A 12" record in its sleeve ───────────────────────────────────────────────
// Sleeve: 314 × 314 mm card, 3.2 mm thick, open on the right. Its printed
// faces are the scans after aging (see aging.ts): paper never shines, so the
// roughness stays high and the bump map carries fibres, creases and the
// ring the disc pressed into it.
//
// Disc: 302 mm, 1.6 mm thick. The grooves are an anisotropic sheen whose
// direction runs around the centre, so the highlight stays put while the
// record turns — exactly like a real one under a lamp. Smooth bands between
// tracks catch the light differently. Label 100 mm, spindle hole 7.24 mm.
//
// Extraction (setOpen 0→1, the stage eases the clock with smootherstep), on
// one continuous path — the way a hand takes a record out:
//   1. at rest a sliver of the disc shows at the mouth (hover: a little more);
//   2. it slides out in the sleeve's own plane, never through the card, until
//      it is completely clear of the mouth;
//   3. only then does it rise towards the viewer, its near edge tipping up to
//      clear the sleeve's corner;
//   4. and it settles over the right half of the cover, 8 mm above it.
// A soft contact shadow on the cover follows the disc (darker and sharper as
// it comes down onto it). The return is the same path backwards. The disc
// only turns (33⅓ rpm) once it has landed — never inside the sleeve.

const W = 314
const D = 3.2
const T = 1.6
const HOLE = 3.62
const PEEK = 9 // mm of disc showing at the mouth at rest
const PEEK_HOVER = 30
const CLEAR = W / 2 + 151 + 9 // disc centre once its edge has left the mouth
const LIFT = D / 2 + T / 2 + 8 // height of the disc's centre over the cover when it lies on it
const REST_X = W * 0.64 // where it settles: over the right third of the cover
const TILT = 0.24 // rad: the disc turns its face towards the viewer and the light as it comes out
const RISE = 46 // mm: how far towards the viewer it comes before settling onto the cover
const RPM = (33.333 / 60) * Math.PI * 2

const tex = (c: TexSource, srgb: boolean, aniso: number) => {
  const t = new THREE.CanvasTexture(c)
  // bitmaps from the maps worker arrive already flipped (WebGL ignores
  // UNPACK_FLIP_Y for ImageBitmap in some browsers)
  if (typeof ImageBitmap !== "undefined" && c instanceof ImageBitmap) t.flipY = false
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = aniso
  return t
}

// u, v across the diameter for a ring or circle lying in the XY plane
function planarUV(g: THREE.BufferGeometry, r: number) {
  const pos = g.attributes.position as THREE.BufferAttribute
  const uv = g.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (2 * r) + 0.5, pos.getY(i) / (2 * r) + 0.5)
  uv.needsUpdate = true
  return g
}

function edgeTexture(color: THREE.Color, open: boolean) {
  // the card's cut edge: the board's colour, paler where it rubs; the open
  // side shows the slit between front and back
  const [c, x] = canvas(32, 512)
  x.fillStyle = `#${color.getHexString()}`
  x.fillRect(0, 0, 32, 512)
  for (let j = 0; j < 512; j += 2) {
    x.fillStyle = `rgba(240,232,214,${Math.random() * 0.25})`
    x.fillRect(0, j, 32, 2)
  }
  if (open) {
    x.fillStyle = "rgba(8,6,4,0.85)"
    x.fillRect(12, 0, 8, 512)
  }
  return c
}


export function buildRecord(
  maps: RecordMaps,
  opts: { age: number; seed: number; disc: VinylColor; edge: THREE.Color; aniso: number },
): { rig: Rig; textures: THREE.Texture[] } {
  const { age, seed, disc, aniso } = opts
  const textures: THREE.Texture[] = []
  const T_ = (c: TexSource, srgb = false) => {
    const t = tex(c, srgb, aniso)
    textures.push(t)
    return t
  }
  const root = new THREE.Group()

  // ── sleeve ──
  const fm = maps.front
  const bm = maps.back
  const face = (m: typeof fm) =>
    // printed board: matte with a soft satin sheen — a broad, faint highlight
    // that slides across the print as the sleeve turns, never a glare
    new THREE.MeshPhysicalMaterial({
      map: T_(m.map, true),
      roughnessMap: T_(m.rough),
      roughness: 0.74,
      bumpMap: T_(m.bump),
      bumpScale: 1.1,
      metalness: 0,
      specularIntensity: 0.7,
      // the press varnish over the ink: a thin, rough coat that lifts the
      // print a little where the light grazes it (card, never gloss)
      clearcoat: 0.08,
      clearcoatRoughness: 0.62,
      sheen: 0.3,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color(1, 1, 1),
    })
  const edgeCol = opts.edge.clone().lerp(new THREE.Color(0.86, 0.82, 0.74), 0.25 + 0.35 * age)
  const edgeMat = new THREE.MeshStandardMaterial({ map: T_(edgeTexture(edgeCol, false), true), roughness: 0.9 })
  const openMat = new THREE.MeshStandardMaterial({ map: T_(edgeTexture(edgeCol, true), true), roughness: 0.9 })
  const sleeveGeo = new RoundedBoxGeometry(W, W, D, 2, 0.9)
  const sleeve = new THREE.Mesh(sleeveGeo, [openMat, edgeMat, edgeMat, edgeMat, face(fm), face(bm)])
  root.add(sleeve)

  // ── disc ──
  const discGroup = new THREE.Group() // slides out
  const body = new THREE.Group() // spins
  discGroup.add(body)
  root.add(discGroup)
  const vm = maps.vinyl
  const coloured = !!disc.color
  const clear = coloured && (disc.opacity ?? 1) < 0.999 // see-through pressing
  const vinylMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: T_(vm.map, true),
    roughnessMap: T_(vm.rough),
    roughness: 1,
    metalness: 0,
    anisotropy: 0.85,
    anisotropyMap: T_(vm.aniso),
    clearcoat: coloured ? 0.4 : 0.18,
    // pressed PVC is smooth: a crisper coat draws a tighter line of light
    clearcoatRoughness: 0.14,
    specularIntensity: 0.9,
    transparent: clear,
    opacity: disc.opacity ?? 1,
    depthWrite: !clear,
    side: THREE.FrontSide,
  })
  // The sheen a lamp draws on a record: two opposite fans of light across the
  // grooves, pointing at the light, fixed in the room while the disc turns
  // under them (uRot cancels the spin), finely broken by the turns of the
  // groove. Three's anisotropic BRDF alone barely shows it with the camera
  // straight on, which left the disc reading as flat black.
  const glowCol = disc.glow ? new THREE.Color().setRGB(disc.color![0] / 255, disc.color![1] / 255, disc.color![2] / 255, THREE.SRGBColorSpace) : new THREE.Color(0, 0, 0)
  const sheen = { uRot: { value: 0 }, uLight: { value: Math.atan2(260, -180) }, uGlow: { value: glowCol } }
  vinylMat.onBeforeCompile = (sh) => {
    sh.uniforms.uRot = sheen.uRot
    sh.uniforms.uLight = sheen.uLight
    sh.uniforms.uGlow = sheen.uGlow
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", "uniform float uRot;\nuniform float uLight;\nuniform vec3 uGlow;\nvoid main() {")
      .replace(
        "#include <opaque_fragment>",
        `{
          vec2 dp = vMapUv * 2.0 - 1.0;
          float dr = length(dp);
          float ang = atan(dp.y, dp.x) + uRot;
          float fan = pow(abs(cos(ang - uLight)), 18.0);
          float wide = pow(abs(cos(ang - uLight)), 3.0);
          // grooved bands only (the glossy gaps between tracks stay dark)
          float grooves = smoothstep(0.24, 0.3, roughnessFactor);
          // turns of the groove: visible rings where the screen can hold them
          float ring = 0.75 + 0.25 * sin(dr * 760.0);
          float aa = clamp(1.0 - fwidth(dr * 760.0) * 0.35, 0.0, 1.0);
          ring = mix(0.75, ring, aa);
          float inDisc = smoothstep(0.335, 0.35, dr) * (1.0 - smoothstep(0.975, 0.985, dr));
          float lit = (fan * 0.55 + wide * 0.08) * grooves * ring * inDisc;
          outgoingLight += vec3(0.92, 0.95, 1.0) * lit * 0.32;
          // the lead-in at the rim: a thin bright bevel
          // translucent pressings carry light to the edge: a lit rim
          outgoingLight += uGlow * 0.9 * smoothstep(0.955, 0.985, dr) * (1.0 - smoothstep(0.993, 1.0, dr));
          outgoingLight += vec3(0.5) * smoothstep(0.965, 0.985, dr) * (1.0 - smoothstep(0.99, 1.0, dr)) * (0.25 + 0.75 * wide) * 0.35;
        }
        #include <opaque_fragment>`,
      )
  }
  vinylMat.customProgramCacheKey = () => "vinyl-sheen"
  const vinylGeo = planarUV(new THREE.RingGeometry(LABEL_R - 0.5, DISC_R, 256, 1), DISC_R)
  const top = new THREE.Mesh(vinylGeo, vinylMat)
  top.position.z = T / 2
  const bottom = new THREE.Mesh(vinylGeo, vinylMat)
  bottom.rotation.y = Math.PI
  bottom.position.z = -T / 2
  // the label area under the paper is vinyl too (seen through clear pressings)
  const rimMat = new THREE.MeshPhysicalMaterial({
    // the rim: a deeper shade of the pressing (crimson on the red one); a
    // translucent disc carries light to its edge, which glows
    color: coloured ? new THREE.Color().setRGB(disc.color![0] / 255, disc.color![1] / 255, disc.color![2] / 255, THREE.SRGBColorSpace).multiplyScalar(clear ? 1 : 0.62) : 0x0c0c0c,
    emissive: disc.glow ? new THREE.Color().setRGB(disc.color![0] / 255, disc.color![1] / 255, disc.color![2] / 255, THREE.SRGBColorSpace).multiplyScalar(0.55) : 0x000000,
    roughness: 0.22,
    clearcoat: 0.5,
    transparent: clear,
    opacity: disc.opacity ?? 1,
  })
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(DISC_R, DISC_R, T, 256, 1, true), rimMat)
  rim.rotation.x = Math.PI / 2
  body.add(top, bottom, rim)

  const labelTex = T_(maps.label, true)
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.82, metalness: 0 })
  const labelGeo = planarUV(new THREE.RingGeometry(HOLE, LABEL_R, 128, 1), LABEL_R)
  const lt = new THREE.Mesh(labelGeo, labelMat)
  lt.position.z = T / 2 + 0.02
  const lb = new THREE.Mesh(labelGeo, labelMat)
  lb.rotation.y = Math.PI
  lb.position.z = -T / 2 - 0.02
  // a little of the vinyl stays dark around the hole (through the paper on clear discs)
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(HOLE, HOLE, T, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.6, side: THREE.DoubleSide }))
  hole.rotation.x = Math.PI / 2
  body.add(lt, lb, hole)
  if (clear) {
    // translucent records draw after the sleeve, back face first
    top.renderOrder = 3
    bottom.renderOrder = 2
    rim.renderOrder = 2
  }
  body.rotation.z = (seed % 628) / 100
  sheen.uRot.value = body.rotation.z

  // ── contact shadow on the cover ──
  // a soft disc of shade where the record hangs over the sleeve, offset away
  // from the key light; the plane is exactly the cover, so it never spills
  const shadeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uC: { value: new THREE.Vector2(9999, 0) }, uR: { value: DISC_R }, uSoft: { value: 6 }, uOp: { value: 0 } },
    vertexShader: `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec2 uC; uniform float uR; uniform float uSoft; uniform float uOp; varying vec2 vP;
      void main() {
        float d = length(vP - uC);
        float a = uOp * (1.0 - smoothstep(uR - uSoft, uR + uSoft * 1.6, d));
        // the rim of the disc sits closest to the paper: a slightly denser ring
        a *= 0.82 + 0.18 * smoothstep(uR * 0.55, uR, d);
        gl_FragColor = vec4(0.0, 0.0, 0.0, a);
      }`,
  })
  const shadeGeo = new THREE.PlaneGeometry(W - 1.2, W - 1.2)
  const shade = new THREE.Mesh(shadeGeo, shadeMat)
  shade.position.z = D / 2 + 0.05
  shade.renderOrder = 1
  root.add(shade)

  // one continuous path for the disc centre (x out of the mouth, z towards the
  // viewer): out in the plane, up once clear, back over the cover
  const path = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(CLEAR * 0.62, 0, 0),
      new THREE.Vector3(CLEAR, 0, 0),
      // free of the sleeve it comes forward, towards the viewer, in an arc...
      new THREE.Vector3(CLEAR + 14, 0, RISE * 0.55),
      new THREE.Vector3(REST_X + 70, 0, RISE),
      // ...and is laid down over the cover, the last stretch slow
      new THREE.Vector3(REST_X + 12, 0, LIFT + 6),
      new THREE.Vector3(REST_X, 0, LIFT),
    ],
    false,
    "centripetal",
  )
  const pt = new THREE.Vector3()
  // how far along the path the disc is completely out of the mouth: before
  // that it may not leave the sleeve plane (it would cut through the card)
  let uClear = 1
  for (let u = 0; u <= 1; u += 0.002) {
    if (path.getPointAt(u, pt).x >= CLEAR - 0.5) {
      uClear = u
      break
    }
  }
  // light direction in the sleeve's frame (key light: up-left-front)
  const lx = 180 / 420
  const ly = -260 / 420

  let open = 0
  let peek = PEEK
  let peekTo = PEEK
  let spin = 0
  const place = () => {
    path.getPointAt(Math.min(1, Math.max(0, open)), pt)
    // the start of the path is the peek; it fades out of the sum as it goes
    const x = pt.x + peek * (1 - open)
    // still inside (or crossing) the mouth: stays exactly in the sleeve's plane
    const z = open < uClear ? 0 : Math.max(0, pt.z)
    discGroup.position.set(x, 0, z)
    // turned towards the viewer while it is up in the air, flat again as it
    // lands (follows the height of the arc, so it never snaps)
    const h = Math.min(1, Math.max(0, (z - LIFT) / (RISE - LIFT)))
    discGroup.rotation.y = TILT * Math.sin((Math.PI / 2) * h)
    discGroup.rotation.x = -0.06 * Math.sin((Math.PI / 2) * h)
    // shadow: only once the disc is over the card
    const over = z > 0.5 && x - DISC_R < W / 2
    const u = shadeMat.uniforms
    u.uC.value.set(x + lx * (z + 6), ly * (z + 6))
    // higher up: wider, softer, lighter; closer: tighter and denser
    u.uSoft.value = 3 + z * 0.9
    u.uOp.value = over ? 0.34 * Math.min(1, z / (LIFT * 0.5)) * (1 - 0.55 * Math.min(1, Math.max(0, (z - LIFT) / (RISE - LIFT)))) : 0
    shade.visible = u.uOp.value > 0.002
  }
  const setOpen = (t: number) => {
    open = t
    place()
  }
  setOpen(0)

  const rig: Rig = {
    root,
    spec: { w: W, h: W, d: D },
    discs: [],
    setOpen,
    update: (dt, _open, hover) => {
      // hover (closed): the record shows a little more of itself
      peekTo = hover && open < 0.01 ? PEEK_HOVER : PEEK
      if (Math.abs(peekTo - peek) > 0.01) {
        peek += (peekTo - peek) * (1 - Math.exp(-(peekTo > peek ? 7 : 5) * dt))
        if (open < 0.25) place()
      }
      // only once it has landed on the cover (never inside the sleeve)
      const target = open > 0.97 ? RPM : 0
      // a turntable gets up to speed in about a second, coasts down slower
      spin += (target - spin) * (1 - Math.exp(-(target > spin ? 2.4 : 1.2) * dt))
      body.rotation.z -= spin * dt
      sheen.uRot.value = body.rotation.z
    },
    dispose: () => {
      sleeveGeo.dispose()
      shadeGeo.dispose()
      shadeMat.dispose()
      vinylGeo.dispose()
      labelGeo.dispose()
    },
  }
  return { rig, textures }
}
