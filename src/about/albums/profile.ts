import * as THREE from "three"
import { needleSound } from "../data"
import type { Favorite } from "../data"
import type { Profile, StageItem } from "../stage/stage"
import { needleDrop, preloadNeedle, sleeveSlide, stopNeedle } from "../games/sfx"
import { hash } from "./aging"
import { buildRecord } from "./record"

// Albums: records in their sleeves. A click slides the disc out, it starts
// turning, the needle drops (quietly, the real recording) and the song comes
// in on top of the crackle. Another click, or moving on, puts it back.

const THIS_YEAR = 2026

// 0 = new, 1 = sixty years of shelf life (wear grows with the pressing's age)
export const ageOf = (year: number) => Math.min(1, Math.max(0, (THIS_YEAR - year - 2) / 56))

export function albumsItems(items: Favorite[]): StageItem[] {
  return items.map((it) => ({ slug: it.slug, openable: true, music: it.track ? "open" : "none" }))
}

// smootherstep: starts and lands with zero velocity and zero acceleration —
// no jerk at either end, no overshoot, no bounce
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)

export function albumsProfile(items: Favorite[]): Profile {
  preloadNeedle(needleSound)
  return {
    refH: 314,
    refW: 314,
    build: async (index, { loadTex, renderer }) => {
      const it = items[index]
      const v = it.vinyl!
      const [front, back, label] = await Promise.all([loadTex(v.front), loadTex(v.back), loadTex(v.label)])
      // the scans only feed the aging canvases; they are never uploaded
      const imgs = { front: front.image, back: back.image, label: label.image }
      const built = buildRecord(imgs, {
        age: ageOf(v.year),
        seed: hash(it.slug),
        disc: v.disc,
        edge: new THREE.Color(it.edge),
        aniso: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
      })
      front.dispose()
      back.dispose()
      label.dispose()
      return built
    },
    open: {
      dur: 1.9,
      curve: smoother,
      close: smoother,
      onStart: (open) => sleeveSlide(open),
      pose: { rx: 0, ry: 0 },
    },
    states: { closed: "in-sleeve", opening: "extracting", open: "extracted", playing: "playing", closing: "returning" },
    opened: () => needleDrop(needleSound, 0.2),
    closed: () => stopNeedle(0.5),
    musicDelay: 1900, // the needle lands ~2 s into the recording
    dispose: () => stopNeedle(0.3),
  }
}
