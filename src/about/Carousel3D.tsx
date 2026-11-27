import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { CSSProperties, RefObject } from "react"
import type { Category, Favorite } from "./data"
import { cases, SPINE_U0, SPINE_U1 } from "./games/platforms"

// ── Looping 3D carousel (Albums, Screen, Books; Games without WebGL) ────────
// Pure CSS 3D, laid out and animated exactly like the WebGL games stage so
// the four Favorites pages feel like one piece:
//  · the item in front stands with its left edge on the Experience column
//    (`anchor`), centred in the band between the header and the credits;
//  · its neighbours peek in from the screen edges, turned towards it, pushed
//    back, faded and out of focus;
//  · one wheel gesture / arrow key / swipe / click on a neighbour moves one
//    item, eased over 0.85 s (cubic in-out), and the line never ends;
//  · at rest everything floats: a slow bob and sway, out of phase per item.
// The perspective matches the stage's camera (24° vertical field of view,
// centred), so depth and turns read the same as the real cases.

const FOV = 24
const STEP_S = 0.85
const BOOK_RATIO = 670 / 966
const CASE_RATIO = 135 / 190

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// Per kind: the object's size from the front height H (px), its on-screen
// width (for the grid edge), and how it is presented when in front.
type Kind = {
  unit: (H: number) => number // the size each object component expects
  width: (u: number) => number // on-screen width of the front item
  pose: (a: number) => { rx: number; ry: number; rz: number } // degrees; a = 1 in front
}
const kinds: Record<Category, Kind> = {
  // sleeve square; the record slides out to the right when in front
  albums: { unit: (H) => H * 0.86, width: (u) => u, pose: () => ({ rx: 0, ry: 0, rz: 0 }) },
  // disc tilted back a little, like held up to the light
  films: { unit: (H) => H * 0.9, width: (u) => u, pose: (a) => ({ rx: 30 - a * 12, ry: 0, rz: -4 + a * 3 }) },
  books: { unit: (H) => H, width: (u) => u * BOOK_RATIO, pose: () => ({ rx: 2, ry: 0, rz: 0 }) },
  games: { unit: (H) => H, width: (u) => u * CASE_RATIO, pose: () => ({ rx: 2, ry: 0, rz: 0 }) },
}

function useStageSize(ref: RefObject<HTMLDivElement | null>) {
  const [s, setS] = useState({
    w: typeof window === "undefined" ? 1920 : window.innerWidth,
    h: typeof window === "undefined" ? 1080 : window.innerHeight,
    top: 140,
  })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const on = () => {
      const r = el.getBoundingClientRect()
      const header = document.querySelector(".about-header")
      setS({ w: r.width || window.innerWidth, h: r.height || window.innerHeight, top: (header?.getBoundingClientRect().bottom ?? 140) - r.top })
    }
    on()
    const ro = new ResizeObserver(on)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return s
}

export default function Carousel3D({
  kind,
  items,
  anchor,
  playing,
  reducedMotion,
  onActiveChange,
  onActivate,
}: {
  kind: Category
  items: Favorite[]
  anchor: number // x (px) where the front item's left edge stands
  playing: boolean
  reducedMotion: boolean
  onActiveChange: (index: number) => void
  onActivate: (index: number) => void // click on the item in front
}) {
  const K = kinds[kind]
  const n = items.length
  const stageRef = useRef<HTMLDivElement>(null)
  const vp = useStageSize(stageRef)

  // the same band and size rule as the games stage
  const top = Math.max(vp.top, 96)
  const bottom = Math.max(vp.h - 32 - 48 - 24, top + 200)
  const band = Math.max(160, bottom - top)
  const roomRight = Math.max(160, vp.w - anchor - 24)
  const H = Math.min(band * 0.86, roomRight * 0.62 * (190 / 136), 640)
  const u = K.unit(H)
  const w = K.width(u)
  const persp = vp.h / 2 / Math.tan(((FOV / 2) * Math.PI) / 180)
  const midY = (top + bottom) / 2 - vp.h / 2

  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const cb = useRef({ onActiveChange, onActivate })
  cb.current = { onActiveChange, onActivate }
  const geo = useRef({ anchor, w, H, vw: vp.w, midY, persp })
  geo.current = { anchor, w, H, vw: vp.w, midY, persp }

  const state = useRef({ pos: 0, from: 0, to: 0, t: 1, active: -1, time: 0 })
  const [active, setActive] = useState(0)

  // ── frame loop ──
  useLayoutEffect(() => {
    const s = state.current
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      s.time += dt
      if (s.t < 1) {
        s.t = Math.min(1, s.t + dt / (reducedMotion ? 0.25 : STEP_S))
        s.pos = s.from + (s.to - s.from) * inOut(s.t)
      }
      const g = geo.current
      const peek = g.w * 0.36
      const front = g.anchor + g.w / 2 - g.vw / 2
      const right = g.vw / 2 - peek + g.w / 2
      const left = g.anchor > g.w * 0.55 ? -g.vw / 2 + peek - g.w / 2 : -g.vw / 2 - g.w * 0.9
      const far = g.w * 1.6
      const still = reducedMotion ? 0 : 1
      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i]
        if (!el) continue
        let k = i - s.pos
        k -= n * Math.round(k / n)
        const ak = Math.abs(k)
        if (ak > 2.2) {
          if (el.style.visibility !== "hidden") el.style.visibility = "hidden"
          continue
        }
        el.style.visibility = "visible"
        const x =
          k >= 0
            ? k <= 1
              ? front + (right - front) * k
              : right + far * (k - 1)
            : k >= -1
              ? front + (front - left) * k
              : left + far * (k + 1)
        // depth: pushed back with distance; x/y scaled so items land where
        // they would on the z = 0 plane (as in the WebGL stage)
        const z = -(Math.min(ak, 2) ** 2) * g.H * 0.63
        const depth = (g.persp - z) / g.persp
        const a = Math.max(0, 1 - ak)
        const p = K.pose(a)
        const bob = Math.sin(s.time * 0.9 + i * 1.3) * g.H * 0.017 * still
        const swayX = Math.sin(s.time * 0.7 + i) * 2.6 * still
        const swayZ = Math.sin(s.time * 0.5 + i * 0.7) * 1.3 * still
        const ry = -clamp(k, -1.5, 1.5) * 25.8
        el.style.transform =
          `translate3d(${(x * depth).toFixed(2)}px, ${(g.midY * depth + bob).toFixed(2)}px, ${z.toFixed(2)}px) ` +
          `rotateY(${(ry + p.ry).toFixed(2)}deg) rotateX(${(p.rx + swayX).toFixed(2)}deg) rotateZ(${(p.rz + swayZ).toFixed(2)}deg)`
        const blur = smooth(0.08, 0.92, Math.min(1, ak))
        el.style.setProperty("--o", (1 - 0.5 * blur).toFixed(3))
        el.style.setProperty("--a", a.toFixed(3))
        el.style.setProperty("--blur", `${(blur * g.H * 0.022).toFixed(2)}px`)
        el.dataset.far = String(blur > 0.01)
        el.dataset.hover = String(ak > 0.5 && ak < 1.5 ? s.t >= 1 : kind === "albums")
        el.style.zIndex = String(10 - Math.round(ak * 3))
      }
      const idx = ((Math.round(s.to) % n) + n) % n
      if (idx !== s.active) {
        s.active = idx
        setActive(idx)
        cb.current.onActiveChange(idx)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [K, n, kind, reducedMotion])

  // ── input: one item per gesture ──
  useEffect(() => {
    const s = state.current
    const stage = stageRef.current
    if (!stage) return
    const go = (dir: number) => {
      if (s.t < 1) return
      s.from = s.pos
      s.to = Math.round(s.pos) + dir
      s.t = 0
    }
    let acc = 0
    let lastWheel = 0
    let used = false
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const now = performance.now()
      if (now - lastWheel > 220) {
        acc = 0
        used = false
      }
      lastWheel = now
      if (used && s.t < 1) return
      const unit = e.deltaMode === 1 ? 16 : 1
      acc += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX * unit : e.deltaY * unit
      if (Math.abs(acc) > 28 && s.t >= 1) {
        go(acc > 0 ? 1 : -1)
        acc = 0
        used = true
      }
    }
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as Element | null
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) go(1)
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) go(-1)
      else if ((e.key === "Enter" || e.key === " ") && !t?.closest?.("button, a, input")) cb.current.onActivate(((Math.round(s.to) % n) + n) % n)
      else return
      e.preventDefault()
    }
    let down: { x: number; y: number; t: number; id: number } | null = null
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return
      down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }
    }
    const onUp = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.id) return
      const dx = e.clientX - down.x
      const dy = e.clientY - down.y
      const dt = performance.now() - down.t
      down = null
      if (Math.hypot(dx, dy) < 6 && dt < 800) {
        const hit = (e.target as Element).closest<HTMLElement>("[data-idx]")
        if (!hit) return
        let k = Number(hit.dataset.idx) - s.pos
        k -= n * Math.round(k / n)
        if (Math.abs(k) < 0.5) cb.current.onActivate(Number(hit.dataset.idx))
        else go(k > 0 ? 1 : -1)
        return
      }
      // a sideways swipe or drag moves one item
      if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(dy) && dt < 900) go(dx < 0 ? 1 : -1)
    }
    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("keydown", onKey)
    stage.addEventListener("pointerdown", onDown)
    stage.addEventListener("pointerup", onUp)
    stage.addEventListener("pointercancel", onUp)
    return () => {
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKey)
      stage.removeEventListener("pointerdown", onDown)
      stage.removeEventListener("pointerup", onUp)
      stage.removeEventListener("pointercancel", onUp)
    }
  }, [n])

  return (
    <div
      ref={stageRef}
      className={`c3d-stage c3d-${kind}`}
      style={{ perspective: `${persp.toFixed(1)}px`, perspectiveOrigin: "50% 50%" } as CSSProperties}
      aria-roledescription="carousel"
    >
      <div className="c3d-origin" style={{ left: "50%", top: "50%" }}>
        <div className="c3d-world">
          {items.map((it, i) => (
            <div
              key={it.slug}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              data-idx={i}
              className="c3d-item"
              data-active={i === active}
              aria-hidden={i !== active}
            >
              {kind === "albums" && <Record item={it} u={u} spinning={i === active && playing} />}
              {kind === "films" && <Disc item={it} u={u} />}
              {kind === "books" && <Book item={it} u={u} index={i} />}
              {kind === "games" && <GameBox item={it} u={u} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Vinyl record + sleeve ────────────────────────────────────────────────────
function Record({ item, u, spinning }: { item: Favorite; u: number; spinning: boolean }) {
  const t = Math.max(4, u * 0.014) // sleeve thickness
  const s = u
  const face = (extra: CSSProperties): CSSProperties => ({ position: "absolute", left: "50%", top: "50%", ...extra })
  return (
    <div className="rec" style={{ "--s": `${s}px`, "--t": `${t}px` } as CSSProperties}>
      {/* the disc lives between the sleeve's front and back faces */}
      <div className="rec-vinyl">
        <div className="rec-disc face" data-spin={spinning}>
          <div className="rec-label" style={{ backgroundImage: `url(${item.cover})` }} />
          <div className="rec-hole" />
        </div>
        <div className="rec-sheen face" />
      </div>
      <div className="rec-sleeve">
        <div
          className="face rec-front"
          style={face({ width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2, transform: `translateZ(${t / 2}px)`, backgroundImage: `url(${item.cover})` })}
        />
        <div
          className="face rec-back"
          style={face({ width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2, transform: `rotateY(180deg) translateZ(${t / 2}px)`, background: item.tone })}
        />
        {/* edges */}
        <div className="face rec-edge" style={face({ width: t, height: s, marginLeft: -t / 2, marginTop: -s / 2, transform: `rotateY(90deg) translateZ(${s / 2}px)`, background: item.edge })} />
        <div className="face rec-edge" style={face({ width: t, height: s, marginLeft: -t / 2, marginTop: -s / 2, transform: `rotateY(-90deg) translateZ(${s / 2}px)`, background: item.edge })} />
        <div className="face rec-edge rec-edge-top" style={face({ width: s, height: t, marginLeft: -s / 2, marginTop: -t / 2, transform: `rotateX(90deg) translateZ(${s / 2}px)`, background: item.edge })} />
        <div className="face rec-edge" style={face({ width: s, height: t, marginLeft: -s / 2, marginTop: -t / 2, transform: `rotateX(-90deg) translateZ(${s / 2}px)`, background: item.edge })} />
      </div>
    </div>
  )
}

// ── CD / DVD ─────────────────────────────────────────────────────────────────
function Disc({ item, u }: { item: Favorite; u: number }) {
  // Real CD proportions (120 mm): 15 mm hole, clear hub to ~33 mm with a
  // stacking ring, a mirror band, the printed area out to ~117 mm and a clear
  // polycarbonate lip at the very edge.
  return (
    <div className="cd" style={{ "--d": `${u}px` } as CSSProperties}>
      <div className="face cd-shadow" />
      <div className="cd-spin">
        <div className="face cd-edge cd-edge-1" />
        <div className="face cd-edge cd-edge-2" />
        <div className="face cd-edge cd-edge-3" />
        <div className="face cd-clear" />
        <div className="face cd-art" style={{ backgroundImage: `url(${item.cover})` }} />
        <div className="face cd-grooves" />
        <div className="face cd-mirror" />
        <div className="face cd-hub" />
      </div>
      {/* light stays put while the disc turns underneath it */}
      <div className="face cd-iris" />
      <div className="face cd-glint" />
      <div className="face cd-rim" />
    </div>
  )
}

// ── Book ─────────────────────────────────────────────────────────────────────
const lum = (rgb: string) => {
  const [r, g, b] = rgb.match(/\d+/g)!.map(Number)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function Book({ item, u, index }: { item: Favorite; u: number; index: number }) {
  const h = u
  const w = (u * 670) / 966
  const d = u * (0.085 + ((index * 37) % 5) * 0.012) // thickness varies a little per book
  const face = (fw: number, fh: number, transform: string, extra: CSSProperties = {}): CSSProperties => ({
    position: "absolute",
    left: "50%",
    top: "50%",
    width: fw,
    height: fh,
    marginLeft: -fw / 2,
    marginTop: -fh / 2,
    transform,
    ...extra,
  })
  const ink = lum(item.edge) > 150 ? "#1A1A1A" : "#F5F5F2"
  const [main, sub] = item.title.split(":")
  return (
    <div className="book" style={{ "--bw": `${w}px`, "--bh": `${h}px`, "--bd": `${d}px` } as CSSProperties}>
      <div className="face book-cover" style={face(w, h, `translateZ(${d / 2}px)`, { backgroundImage: `url(${item.cover})` })} />
      <div className="face book-back" style={face(w, h, `rotateY(180deg) translateZ(${d / 2}px)`, { background: item.edge })} />
      <div className="face book-spine" style={face(d, h, `rotateY(-90deg) translateZ(${w / 2}px)`, { background: item.edge, color: ink })}>
        <span className="book-spine-title" style={{ fontSize: Math.max(8, Math.min(d * 0.3, h * 0.03)) }}>
          {main}
          {sub && <span className="book-spine-sub">{sub}</span>}
        </span>
        <span className="book-spine-author" style={{ fontSize: Math.max(7, Math.min(d * 0.22, h * 0.022)) }}>
          {item.credit.split(",")[0]}
        </span>
      </div>
      <div className="face book-pages book-pages-side" style={face(d - 4, h - 6, `rotateY(90deg) translateZ(${w / 2 - 3}px)`)} />
      <div className="face book-pages book-pages-top" style={face(w - 4, d - 4, `rotateX(90deg) translateZ(${h / 2 - 3}px)`)} />
      <div className="face book-pages book-pages-bottom" style={face(w - 4, d - 4, `rotateX(-90deg) translateZ(${h / 2 - 3}px)`)} />
    </div>
  )
}

// ── Game case ────────────────────────────────────────────────────────────────
// Shelf version of the case (CSS 3D, no WebGL): plastic shell in the
// platform's colour, the scanned insert under the clear sleeve on the front,
// spine and back. The full articulated model lives in GameViewer.
const css = (c: [number, number, number], a = 1) =>
  `rgb(${Math.round(c[0] * 255)} ${Math.round(c[1] * 255)} ${Math.round(c[2] * 255)} / ${a})`

function GameBox({ item, u }: { item: Favorite; u: number }) {
  const spec = cases[item.game!.platform]
  const k = u / 190
  const h = spec.h * k
  const w = spec.w * k
  const d = spec.d * k
  const lift = (u - h) / 2 // stand on the same shelf line as the 190 mm cases
  const face = (fw: number, fh: number, transform: string, extra: CSSProperties = {}): CSSProperties => ({
    position: "absolute",
    left: "50%",
    top: "50%",
    width: fw,
    height: fh,
    marginLeft: -fw / 2,
    marginTop: -fh / 2,
    transform,
    ...extra,
  })
  const shell = css(spec.plastic, spec.opacity < 1 ? 0.92 : 1)
  const wrap = `url(${item.cover})`
  const spineW = (SPINE_U1 - SPINE_U0) * 100
  return (
    <div
      className="gbox"
      data-platform={item.game!.platform}
      style={{ transform: `translateY(${lift}px)`, "--shell": shell } as CSSProperties}
    >
      <div className="face gbox-front" style={face(w, h, `translateZ(${d / 2}px)`)}>
        <div className="gbox-insert" style={{ backgroundImage: wrap, backgroundSize: `${(284 / 135) * 100}% 100%`, backgroundPosition: "100% 0" }} />
      </div>
      <div className="face gbox-back" style={face(w, h, `rotateY(180deg) translateZ(${d / 2}px)`)}>
        <div className="gbox-insert" style={{ backgroundImage: wrap, backgroundSize: `${(284 / 135) * 100}% 100%`, backgroundPosition: "0 0" }} />
      </div>
      <div className="face gbox-spine" style={face(d, h, `rotateY(-90deg) translateZ(${w / 2}px)`)}>
        <div className="gbox-insert" style={{ backgroundImage: wrap, backgroundSize: `${(100 / spineW) * 100}% 100%`, backgroundPosition: "50% 0" }} />
      </div>
      <div className="face gbox-edge gbox-edge-side" style={face(d, h, `rotateY(90deg) translateZ(${w / 2}px)`)} />
      <div className="face gbox-edge" style={face(w, d, `rotateX(90deg) translateZ(${h / 2}px)`)} />
      <div className="face gbox-edge" style={face(w, d, `rotateX(-90deg) translateZ(${h / 2}px)`)} />
    </div>
  )
}
