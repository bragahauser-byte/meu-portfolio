import * as THREE from "three"
import { isLeafable } from "../data"
import type { Favorite } from "../data"
import { inOut } from "../stage/stage"
import type { Profile, StageItem } from "../stage/stage"
import { pageTurn } from "../games/sfx"
import { buildBook, paperGrain, placeholder } from "./book"

// Books at their real sizes: a click opens the cover, then clicks (right
// page → forward, left page → back), arrows or the wheel turn the ten pages.
// Past the last page the carousel moves on to the next book.

export function booksItems(items: Favorite[]): StageItem[] {
  return items.map((it) => ({ slug: it.slug, openable: isLeafable(it), music: "none" }))
}

// the cover swings open with weight: a slow start, a soft landing
const openCurve = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function booksProfile(items: Favorite[]): Profile {
  return {
    refH: 300, // mm: the tallest books (Senna, 310) fill the band; the smallest stand visibly shorter
    refW: 200,
    shared: [placeholder(), paperGrain()],
    build: async (index, { loadTex, renderer }) => {
      const it = items[index]
      const b = it.book!
      const cover = await loadTex(it.cover)
      return buildBook(
        {
          ...b,
          title: it.title,
          author: it.credit,
          edge: new THREE.Color(it.edge),
          tone: new THREE.Color(it.tone),
        },
        cover,
        loadTex,
        Math.min(8, renderer.capabilities.getMaxAnisotropy()),
      )
    },
    states: { closed: "closed", opening: "opening", open: "open", playing: "open", closing: "closing" },
    open: {
      dur: 1.3,
      curve: openCurve,
      close: (t) => inOut(t),
      onStart: () => pageTurn(1),
      pose: { rx: -0.3, ry: 0 },
    },
  }
}
