import { useEffect, useRef } from "react"

// One cursor for the whole site (mouse and trackpad only; touch keeps the
// system's behaviour). Three shapes, one size (22px, the size of the close X):
//   arrow — at rest
//   dot   — over anything that reacts (links, buttons, the 3D objects)
//   ext   — dot + a small red ↗: the link leaves the site
// plus the close X over a project page, where a click anywhere closes it.
// Over the home cards and the albums / books / games stages
// ([data-pointer="invert"]) it paints white with mix-blend-mode: difference,
// so it reads as the colour under it inverted, at the same size.

type Mode = "arrow" | "dot" | "ext" | "close"

const INTERACTIVE =
  'a[href], button:not(:disabled), [role="button"], [role="link"], label[for], select, summary, [data-hover="true"], [data-clickable]'

function isExternal(a: HTMLAnchorElement) {
  if (/^(mailto|tel):/i.test(a.href)) return true
  try {
    return new URL(a.href, location.href).host !== location.host
  } catch {
    return false
  }
}

function modeAt(el: Element | null): { mode: Mode; invert: boolean } {
  if (!el?.closest) return { mode: "arrow", invert: false }
  const invert = !!el.closest('[data-pointer="invert"]')
  const hit = el.closest(INTERACTIVE)
  if (hit) {
    const a = hit.closest("a[href]") as HTMLAnchorElement | null
    return { mode: a && isExternal(a) ? "ext" : "dot", invert }
  }
  if (el.closest('[data-pointer="close"]')) return { mode: "close", invert: false }
  return { mode: "arrow", invert }
}

export default function SiteCursor() {
  const ref = useRef<HTMLDivElement>(null)
  // the red ↗ lives in its own layer: the main layer turns into
  // mix-blend-mode: difference over the cards, and the arrow must stay red
  const extRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const ext = extRef.current
    if (!el || !ext) return
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
    const root = document.documentElement
    let target: Element | null = null
    let x = -100
    let y = -100
    let raf = 0

    const paint = () => {
      raf = 0
      el.style.transform = ext.style.transform = `translate3d(${x}px, ${y}px, 0)`
      const { mode, invert } = modeAt(target)
      if (el.dataset.mode !== mode) el.dataset.mode = ext.dataset.mode = mode
      const inv = String(invert)
      if (el.dataset.invert !== inv) el.dataset.invert = inv
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        el.dataset.on = ext.dataset.on = "false"
        return
      }
      x = e.clientX
      y = e.clientY
      target = e.target as Element | null
      el.dataset.on = ext.dataset.on = "true"
      queue()
    }
    // things under a still pointer can change (a 3D object slides in, a page
    // opens over the home): re-read what is under it
    const recheck = () => {
      if (el.dataset.on !== "true") return
      target = document.elementFromPoint(x, y)
      queue()
    }
    const leave = () => (el.dataset.on = ext.dataset.on = "false")
    const sync = () => root.classList.toggle("site-cursor", fine.matches)

    sync()
    fine.addEventListener("change", sync)
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerdown", move, { passive: true })
    window.addEventListener("stage-hover", recheck)
    window.addEventListener("scroll", recheck, { passive: true, capture: true })
    window.addEventListener("click", recheck)
    root.addEventListener("pointerleave", leave)
    window.addEventListener("blur", leave)
    return () => {
      cancelAnimationFrame(raf)
      fine.removeEventListener("change", sync)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerdown", move)
      window.removeEventListener("stage-hover", recheck)
      window.removeEventListener("scroll", recheck, { capture: true })
      window.removeEventListener("click", recheck)
      root.removeEventListener("pointerleave", leave)
      window.removeEventListener("blur", leave)
      root.classList.remove("site-cursor")
    }
  }, [])

  return (
    <>
    <div ref={ref} className="site-cursor-el" data-mode="arrow" data-invert="false" data-on="false" aria-hidden="true">
      {/* arrow: tip on the pointer */}
      <svg className="sc-arrow" width="22" height="22" viewBox="0 0 22 22">
        <path d="M1 1 L1 19 L6 14 L16 14 Z" fill="currentColor" />
      </svg>
      {/* dot: centred on the pointer */}
      <span className="sc-dot" />
      {/* close: same X as before */}
      <svg className="sc-close" width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M3 3L19 19M19 3L3 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
    {/* ↗ for links that leave the site: never inverted, always red */}
    <div ref={extRef} className="site-cursor-el" data-mode="arrow" data-invert="false" data-on="false" aria-hidden="true">
      <svg className="sc-ext" width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M2 12 L12 2 M4.5 2 H12 V9.5" stroke="var(--link-hover)" strokeWidth="2" strokeLinecap="square" />
      </svg>
    </div>
    </>
  )
}
