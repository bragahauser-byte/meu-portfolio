import { useEffect, useRef, useState } from "react"
import type { Favorite } from "../data"
import { createGamesStage } from "./stage"
import type { GamesStage as Stage, StageLayout } from "./stage"
import { setSfxMuted } from "./sfx"

// React wrapper for the WebGL games stage (three.js is loaded with this
// module, only when the Games page opens). The stage sits under the header
// and the credits; the front case stands on the Experience column.

const MUTE_KEY = "portfolio:sound"

function measure(container: HTMLElement, anchor: number): StageLayout {
  const header = document.querySelector(".about-header")
  const credit = document.querySelector(".about-bottom")
  const r = container.getBoundingClientRect()
  const top = (header?.getBoundingClientRect().bottom ?? 140) - r.top
  const pad = 32
  const bottom = r.height - pad - 48 - 24 - (credit ? 0 : 0)
  return { anchor, top: Math.max(top, 96), bottom: Math.max(bottom, top + 200) }
}

export default function GamesStage({
  items,
  anchor,
  reducedMotion,
  onActive,
  onMusic,
}: {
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
    const s = createGamesStage({
      container: el,
      items: items.map((it) => ({
        slug: it.slug,
        platform: it.game!.platform,
        wrap: it.game!.wrap,
        discs: it.game!.discs,
        hasOst: !!it.game!.ost,
      })),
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
  }, [items, reducedMotion])

  useEffect(() => {
    const el = ref.current
    if (el && stage.current) stage.current.setLayout(measure(el, anchor))
  }, [anchor])

  return <div ref={ref} className="games-stage" data-ready={ready} aria-roledescription="carousel" />
}
