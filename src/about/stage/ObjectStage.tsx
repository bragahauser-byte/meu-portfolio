import { useEffect, useRef, useState } from "react"
import type { Category, Favorite } from "../data"
import { createObjectStage, prewarmRenderer, webglSupport } from "./stage"
import type { ObjectStage as Stage, Profile, StageItem, StageLayout } from "./stage"
import { setSfxMuted } from "../games/sfx"
import { gamesItems, gamesProfile } from "../games/profile"
import { albumsItems, albumsProfile } from "../albums/profile"
import { booksItems, booksProfile } from "../books/profile"
import { prepareWear } from "../games/wear"
import { primeTrack } from "../useTrack"

// Called by the About page when the visitor is idle there: the WebGL context,
// its reflection environment and the game cases' wear (drawn in a worker) are
// ready before a Favorites page opens, instead of being made during its
// entrance.
export function prewarm() {
  prepareWear()
  if (webglSupport()) prewarmRenderer()
}

// React wrapper for the WebGL stage (three.js loads with this module, only
// when a Favorites page opens). The stage sits under the header and the
// credits; the front object stands on the Experience column.

const MUTE_KEY = "portfolio:sound"

// Viewport Segments API (foldables; experimental, behind flags in Safari 27.1):
// only an enhancement — without it the layout below is the regular one
type Seg = { top: number; bottom: number; left: number; right: number }
const segments = () => (window as unknown as { viewport?: { segments?: Seg[] } }).viewport?.segments ?? null

function measure(container: HTMLElement, anchor: number): StageLayout {
  const header = document.querySelector(".about-header")
  const r = container.getBoundingClientRect()
  const hr = header?.getBoundingClientRect()
  const pad = 32
  const segs = segments()
  // half-folded like a laptop (two segments, one above the other): the
  // object stands in the upper half, header and credits move to the lower one
  if (segs && segs.length === 2 && segs[1].top > segs[0].top + 10) {
    return { anchor, top: 24, bottom: Math.max(segs[0].bottom - r.top - 24, 224) }
  }
  // header confined to the left half (open Duo with a hinge): the stage band
  // is the full height of the right half
  const headerLeftOnly = !!hr && hr.right < r.left + r.width * 0.6
  const top = headerLeftOnly ? 24 : (hr?.bottom ?? 140) - r.top
  // credits under that left column too: the band reaches the bottom
  const credit = document.querySelector(".about-credit")?.getBoundingClientRect()
  const creditsAside = headerLeftOnly && !!credit && credit.width > 0 && credit.right < r.left + anchor
  const bottom = creditsAside ? r.height - 16 : r.height - pad - 48 - 24
  // phones and tablets held upright: the object in the middle, a sliver of
  // the others at both edges (below 900 px the header has no Experience
  // column to stand on, so the front object would start at the margin and
  // its left neighbour would have no room to show)
  const center = r.width < 900 && r.height > r.width && !headerLeftOnly
  return { anchor, top: Math.max(top, headerLeftOnly ? 24 : 96), bottom: Math.max(bottom, top + 200), center }
}

function setup(kind: Category, items: Favorite[]): { items: StageItem[]; profile: Profile } {
  if (kind === "albums") return { items: albumsItems(items), profile: albumsProfile(items) }
  if (kind === "books") return { items: booksItems(items), profile: booksProfile(items) }
  return { items: gamesItems(items), profile: gamesProfile(items) }
}

export default function ObjectStage({
  kind,
  items,
  anchor,
  reducedMotion,
  onActive,
  onMusic,
}: {
  kind: Category
  items: Favorite[]
  anchor: number
  reducedMotion: boolean
  onActive: (index: number) => void
  onMusic: (index: number | null) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const stage = useRef<Stage | null>(null)
  const [ready, setReady] = useState(false)
  const cb = useRef({ onActive, onMusic })
  cb.current = { onActive, onMusic }
  const anchorRef = useRef(anchor)
  anchorRef.current = anchor

  useEffect(() => {
    const el = ref.current
    if (!el) return
    try {
      setSfxMuted(localStorage.getItem(MUTE_KEY) === "off")
    } catch {
      /* private mode */
    }
    const { items: stageItems, profile } = setup(kind, items)
    const s = createObjectStage({
      container: el,
      items: stageItems,
      profile,
      layout: measure(el, anchorRef.current),
      reducedMotion,
      onActive: (i) => cb.current.onActive(i),
      onMusic: (i) => cb.current.onMusic(i),
      // the song that this tap will lead to starts now, muted (iOS)
      onGesture: (i) => primeTrack(kind === "albums" ? items[i]?.track?.src : items[i]?.game?.ost?.src),
    })
    stage.current = s
    void s.ready.then(() => setReady(true))
    const ro = new ResizeObserver(() => s.setLayout(measure(el, anchorRef.current)))
    ro.observe(el)
    return () => {
      ro.disconnect()
      s.dispose()
      stage.current = null
    }
  }, [kind, items, reducedMotion])

  useEffect(() => {
    const el = ref.current
    if (el && stage.current) stage.current.setLayout(measure(el, anchor))
  }, [anchor])

  const label =
    kind === "albums"
      ? "Albums: left and right arrows browse, Enter takes the record out of its sleeve and plays it"
      : kind === "books"
        ? "Books: left and right arrows browse and turn pages, Enter opens or closes the book"
        : "Games: left and right arrows browse, Enter opens the case"
  return <div ref={ref} className="games-stage" data-pointer="invert" data-ready={ready} role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0} />
}
