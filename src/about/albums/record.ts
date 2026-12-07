import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import type { Rig } from "../stage/stage"
import type { VinylColor } from "../data"
import { ageLabel, ageSleeve, canvas, DISC_R, LABEL_R, vinylMaps } from "./aging"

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
// setOpen(t): the disc slides out of the open side; update() spins it at
// 33⅓ rpm while it is out.

const W = 314
const D = 3.2
const T = 1.6
const HOLE = 3.62
const OUT = 170 // mm the disc travels out
const RPM = (33.333 / 60) * Math.PI * 2

const tex = (c: HTMLCanvasElement, srgb: boolean, aniso: number) => {
  const t = new THREE.CanvasTexture(c)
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

export type RecordAssets = {
  front: HTMLImageElement | ImageBitmap
  back: HTMLImageElement | ImageBitmap
  label: HTMLImageElement | ImageBitmap
}

export function buildRecord(
  assets: RecordAssets,
  opts: { age: number; seed: number; disc: VinylColor; edge: THREE.Color; aniso: number },
): { rig: Rig; textures: THREE.Texture[] } {
  const { age, seed, disc, aniso } = opts
  const textures: THREE.Texture[] = []
  const T_ = (c: HTMLCanvasElement, srgb = false) => {
    const t = tex(c, srgb, aniso)
    textures.push(t)
    return t
  }
  const root = new THREE.Group()

  // ── sleeve ──
  const fm = ageSleeve(assets.front, age, seed, "front")
  const bm = ageSleeve(assets.back, age, seed, "back")
  const face = (m: typeof fm) =>
    new THREE.MeshStandardMaterial({
      map: T_(m.map, true),
      roughnessMap: T_(m.rough),
      roughness: 1,
      bumpMap: T_(m.bump),
      bumpScale: 1.1,
      metalness: 0,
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
  const vm = vinylMaps(seed, age, disc)
  const coloured = !!disc.color
  const vinylMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: T_(vm.map, true),
    roughnessMap: T_(vm.rough),
    roughness: 1,
    metalness: 0,
    anisotropy: 0.85,
    anisotropyMap: T_(vm.aniso),
    clearcoat: coloured ? 0.4 : 0.15,
    clearcoatRoughness: 0.2,
    specularIntensity: 0.9,
    transparent: coloured,
    opacity: disc.opacity ?? 1,
    depthWrite: !coloured,
    side: THREE.FrontSide,
  })
  const vinylGeo = planarUV(new THREE.RingGeometry(LABEL_R - 0.5, DISC_R, 256, 1), DISC_R)
  const top = new THREE.Mesh(vinylGeo, vinylMat)
  top.position.z = T / 2
  const bottom = new THREE.Mesh(vinylGeo, vinylMat)
  bottom.rotation.y = Math.PI
  bottom.position.z = -T / 2
  // the label area under the paper is vinyl too (seen through clear pressings)
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: coloured ? new THREE.Color().setRGB(disc.color![0] / 255, disc.color![1] / 255, disc.color![2] / 255, THREE.SRGBColorSpace) : 0x0c0c0d,
    roughness: 0.3,
    clearcoat: 0.5,
    transparent: coloured,
    opacity: disc.opacity ?? 1,
  })
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(DISC_R, DISC_R, T, 256, 1, true), rimMat)
  rim.rotation.x = Math.PI / 2
  body.add(top, bottom, rim)

  const labelTex = T_(ageLabel(assets.label, age, seed), true)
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
  if (coloured) {
    // translucent records draw after the sleeve, back face first
    top.renderOrder = 3
    bottom.renderOrder = 2
    rim.renderOrder = 2
  }
  body.rotation.z = (seed % 628) / 100

  let open = 0
  let spin = 0
  const setOpen = (t: number) => {
    open = t
    discGroup.position.x = OUT * t
    // as it clears the sleeve it tips forward a hair, like a hand pulling it
    discGroup.rotation.y = -0.05 * Math.sin(Math.PI * Math.min(1, t))
    discGroup.position.z = 0.3 * t
  }
  setOpen(0)

  const rig: Rig = {
    root,
    spec: { w: W, h: W, d: D },
    discs: [],
    setOpen,
    update: (dt) => {
      const target = open > 0.55 ? RPM : 0
      // a turntable gets up to speed in about a second, coasts down slower
      spin += (target - spin) * (1 - Math.exp(-(target > spin ? 2.4 : 1.2) * dt))
      body.rotation.z -= spin * dt
    },
    dispose: () => {
      sleeveGeo.dispose()
      vinylGeo.dispose()
      labelGeo.dispose()
    },
  }
  return { rig, textures }
}
