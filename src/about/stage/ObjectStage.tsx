import { useEffect, useRef, useState } from "react"
import type { Category, Favorite } from "../data"
import { createObjectStage } from "./stage"
import type { ObjectStage as Stage, Profile, StageItem, StageLayout } from "./stage"
import { setSfxMuted } from "../games/sfx"
import { gamesItems, gamesProfile } from "../games/profile"
import { albumsItems, albumsProfile } from "../albums/profile"
import { booksItems, booksProfile } from "../books/profile"

// React wrapper for the WebGL stage (three.js loads with this module, only
// when a Favorites page opens). The stage sits under the header and the
// credits; the front object stands on the Experience column.

const MUTE_KEY = "portfolio:sound"

function measure(container: HTMLElement, anchor: number): StageLayout {
  const header = document.querySelector(".about-header")
  const r = container.getBoundingClientRect()
  const top = (header?.getBoundingClientRect().bottom ?? 140) - r.top
  const pad = 32
  const bottom = r.height - pad - 48 - 24
  return { anchor, top: Math.max(top, 96), bottom: Math.max(bottom, top + 200) }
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

  return <div ref={ref} className="games-stage" data-ready={ready} aria-roledescription="carousel" />
}
