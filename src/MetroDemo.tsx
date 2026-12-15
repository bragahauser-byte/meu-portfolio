// São Paulo Metro walkthrough, animated in code from the app's own 393×852
// screens (exported at 3x from the Figma file):
//   Home → Viajar on the tab bar → 01.1 Ticket QR Code → 01.2 Access approved
//   → back to Home, looping every 14 s.
// No cursor, no tap marks: the tab bar changing state and the screens moving
// are what tell the story. Motion is kept tiny (a few px, ≤6% scale) and
// layers have their own delays, so nothing lands all at once.
// Screens are cut into horizontal bands (clip-path) along rows that are pure
// white in the design, so a band can rise a few px without showing a seam.
import { useEffect, useRef, useState, type CSSProperties } from "react"
import imgHome from "@/imports/Metro/demo/home.webp"
import imgHomeViajar from "@/imports/Metro/demo/home-viajar.webp"
import imgBilhete from "@/imports/Metro/demo/bilhete.webp"
import imgAprovado from "@/imports/Metro/demo/aprovado.webp"
import imgSinal from "@/imports/Metro/demo/aprovado-sinal.webp"

const LOOP = 14000
const H = 852 // screen height in design px

// easings
const OUT = "cubic-bezier(0.22, 1, 0.36, 1)" // settles gently
const SOFT = "cubic-bezier(0.16, 1, 0.3, 1)" // the success mark
const FADE = "cubic-bezier(0.65, 0, 0.35, 1)" // cross-fades
const SWITCH = "cubic-bezier(0.4, 0, 0.2, 1)" // tab bar state

// a key: time (ms), opacity, rise (design px, + = lower), scale, easing to the next key
type Key = [t: number, o: number, y?: number, s?: number, e?: string]

type Layer = {
  img?: string
  // band of the screen shown, in design px: [top, bottom]
  band?: [number, number]
  // a smaller picture placed on the screen, in design px: x, y, w, h
  box?: [number, number, number, number]
  keys: Key[]
}

// Screens never cross-fade content over content (that reads as ghosting):
// the outgoing one clears to white first, then the next one arrives
// ("fade through"). The × of the ticket stays put from 01.1 into 01.2.

// Home, in three bands (greeting + balance, line status, tab bar): it clears
// before the ticket opens and comes back band by band, each a little later.
function homeBand(band: [number, number], delay: number, rise: number): Layer {
  return {
    img: imgHome,
    band,
    keys: [
      [0, 1, 0],
      [3450, 1, 0, 1, FADE],
      [3680, 0, 0],
      [3680, 0, rise],
      [11300 + delay, 0, rise, 1, OUT],
      [11300 + delay + 820, 1, 0],
      [LOOP, 1, 0],
    ],
  }
}

// everything of 01.1/01.2 that is still on screen leaves together at 11 s
const leave = (o: number, y = 0, s = 1): Key[] => [
  [11000, o, y, s, FADE],
  [11240, 0, y, s],
]

// the ticket opens: a short rise with the fade
const open = (o = 1): Key[] => [
  [0, 0, 14],
  [3620, 0, 14, 1, OUT],
  [4360, o, 0],
]

const layers: Layer[] = [
  // 1 · Home, Início active
  homeBand([0, 418], 0, 6),
  homeBand([418, 700], 80, 6),
  homeBand([700, H], 160, 0),
  // 2 · Viajar becomes the active tab, then Home clears
  {
    img: imgHomeViajar,
    band: [700, H],
    keys: [
      [0, 0],
      [3000, 0, 0, 1, SWITCH],
      [3220, 1],
      [3450, 1, 0, 1, FADE],
      [3680, 0],
      [LOOP, 0],
    ],
  },
  // 3 · 01.1 Ticket QR Code: header (×) and body arrive together…
  {
    img: imgBilhete,
    band: [0, 120],
    keys: [...open(), ...leave(1), [11240, 0, 14], [LOOP, 0, 14]],
  },
  // …but only the body leaves for 01.2: the × is the same in both screens
  {
    img: imgBilhete,
    band: [120, H],
    keys: [...open(), [7600, 1, 0, 1, FADE], [7840, 0, 0], [7840, 0, 14], [LOOP, 0, 14]],
  },
  // 4 · 01.2 Access approved: the mark, the message and the balance, one by one
  {
    img: imgSinal,
    box: [149, 300, 96, 96],
    keys: [
      [0, 0, 0, 0.94],
      [7900, 0, 0, 0.94, SOFT],
      [8560, 1, 0, 1],
      ...leave(1),
      [11240, 0, 0, 0.94],
      [LOOP, 0, 0, 0.94],
    ],
  },
  {
    img: imgAprovado,
    band: [420, 490],
    keys: [
      [0, 0, 4],
      [8060, 0, 4, 1, OUT],
      [8660, 1, 0],
      ...leave(1),
      [11240, 0, 4],
      [LOOP, 0, 4],
    ],
  },
  {
    img: imgAprovado,
    band: [760, H],
    keys: [[0, 0], [8240, 0, 0, 1, OUT], [8800, 1], ...leave(1), [LOOP, 0]],
  },
]

function frames(layer: Layer): Keyframe[] {
  // a rise is in design px; translate % is of the layer's own height
  const unit = layer.box ? layer.box[3] : H
  return layer.keys.map(([t, o, y = 0, s = 1, e]) => ({
    offset: t / LOOP,
    opacity: o,
    transform: `translateY(${(y / unit) * 100}%) scale(${s})`,
    easing: e ?? "linear",
  }))
}

function layerStyle(layer: Layer): CSSProperties {
  const [, o0, y0 = 0, s0 = 1] = layer.keys[0]
  const unit = layer.box ? layer.box[3] : H
  const base: CSSProperties = {
    position: "absolute",
    opacity: o0,
    transform: `translateY(${(y0 / unit) * 100}%) scale(${s0})`,
    willChange: "transform, opacity",
  }
  if (layer.box) {
    const [x, y, w, h] = layer.box
    return {
      ...base,
      left: `${(x / 393) * 100}%`,
      top: `${(y / H) * 100}%`,
      width: `${(w / 393) * 100}%`,
      height: `${(h / H) * 100}%`,
    }
  }
  return {
    ...base,
    inset: 0,
    clipPath: layer.band
      ? `inset(${(layer.band[0] / H) * 100}% 0 ${((H - layer.band[1]) / H) * 100}% 0)`
      : undefined,
  }
}

export default function MetroDemo({ armed, playing }: { armed: boolean; playing: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const anims = useRef<Animation[]>([])
  const [ready, setReady] = useState(false)

  // start only once every screen is decoded, so nothing pops in mid-move
  useEffect(() => {
    if (!armed || ready) return
    const el = root.current
    if (!el) return
    let alive = true
    const imgs = Array.from(el.querySelectorAll("img"))
    Promise.all(imgs.map((i) => i.decode().catch(() => undefined))).then(() => {
      if (alive) setReady(true)
    })
    return () => {
      alive = false
    }
  }, [armed, ready])

  useEffect(() => {
    const el = root.current
    if (!ready || !el || typeof el.animate !== "function") return
    const nodes = Array.from(el.children) as HTMLElement[]
    anims.current = nodes.map((n, i) => {
      const a = n.animate(frames(layers[i]), { duration: LOOP, iterations: Infinity, fill: "both" })
      a.pause()
      return a
    })
    return () => {
      anims.current.forEach((a) => a.cancel())
      anims.current = []
    }
  }, [ready])

  useEffect(() => {
    anims.current.forEach((a) => (playing ? a.play() : a.pause()))
  }, [playing, ready])

  if (!armed) return null
  return (
    // the still Home of the slide sits underneath, so until the screens are
    // ready (or with reduced motion, when playing stays false) the first
    // frame is exactly what is already there
    <div ref={root} className="absolute inset-0 bg-white" style={{ visibility: ready ? "visible" : "hidden" }}>
      {layers.map((l, i) => (
        <div key={i} style={layerStyle(l)}>
          {l.img && (
            <img
              src={l.img}
              alt=""
              draggable={false}
              decoding="async"
              className="absolute inset-0 h-full w-full max-w-none select-none"
            />
          )}
        </div>
      ))}
    </div>
  )
}
