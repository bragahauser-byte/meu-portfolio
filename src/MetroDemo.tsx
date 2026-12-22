// São Paulo Metro walkthroughs, animated in code from the app's own 393×852
// screens (exported at 3x from the Figma file, flattened on white):
//   ticket — Home → tap Bilhete → 01.1 Ticket QR Code → validation → 01.2
//            Access approved → Home, where the balance rolls from R$ 209,24
//            to R$ 203,84 (one R$ 5,40 fare). 17 s loop.
//   routes — Home → tap Rotas → 04.1 Mapa — Rede (routes start on the map:
//            search, pick a station, "Rotas até aqui") → tap × → Home, as in
//            the Figma prototype. 11 s loop.
// The pointer is the portfolio's own cursor (src/cursor.tsx): an arrow at
// rest that becomes a dot over what can be tapped, with a short press and a
// faint ring on click. Screens fade through white instead of cross-fading
// content over content, motion is a few px, and nothing lands all at once.
// Screens are cut into horizontal bands (clip-path) along rows that are pure
// white in the design, so a band can rise without showing a seam.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { locale } from "./i18n"
import imgHomePt from "@/imports/Metro/demo/home.webp"
import imgHomeBilhetePt from "@/imports/Metro/demo/home-bilhete.webp"
import imgSaldo209Pt from "@/imports/Metro/demo/saldo-209.webp"
import imgSaldo203Pt from "@/imports/Metro/demo/saldo-203.webp"
import imgOlho209Pt from "@/imports/Metro/demo/olho-209.webp"
import imgOlho203Pt from "@/imports/Metro/demo/olho-203.webp"
import imgBilhetePt from "@/imports/Metro/demo/bilhete.webp"
import imgAprovadoPt from "@/imports/Metro/demo/aprovado.webp"
import imgMapaPt from "@/imports/Metro/demo/mapa.webp"
import imgValido41Pt from "@/imports/Metro/demo/valido-41.webp"
import imgValido40Pt from "@/imports/Metro/demo/valido-40.webp"
import imgValido39Pt from "@/imports/Metro/demo/valido-39.webp"
import imgValido38Pt from "@/imports/Metro/demo/valido-38.webp"
import imgHomeEn from "@/imports/Metro/en/demo/home.webp"
import imgHomeBilheteEn from "@/imports/Metro/en/demo/home-bilhete.webp"
import imgSaldo209En from "@/imports/Metro/en/demo/saldo-209.webp"
import imgSaldo203En from "@/imports/Metro/en/demo/saldo-203.webp"
import imgOlho209En from "@/imports/Metro/en/demo/olho-209.webp"
import imgOlho203En from "@/imports/Metro/en/demo/olho-203.webp"
import imgBilheteEn from "@/imports/Metro/en/demo/bilhete.webp"
import imgAprovadoEn from "@/imports/Metro/en/demo/aprovado.webp"
import imgMapaEn from "@/imports/Metro/en/demo/mapa.webp"
import imgValido41En from "@/imports/Metro/en/demo/valido-41.webp"
import imgValido40En from "@/imports/Metro/en/demo/valido-40.webp"
import imgValido39En from "@/imports/Metro/en/demo/valido-39.webp"
import imgValido38En from "@/imports/Metro/en/demo/valido-38.webp"
import imgHomeEs from "@/imports/Metro/es/demo/home.webp"
import imgHomeBilheteEs from "@/imports/Metro/es/demo/home-bilhete.webp"
import imgSaldo209Es from "@/imports/Metro/es/demo/saldo-209.webp"
import imgSaldo203Es from "@/imports/Metro/es/demo/saldo-203.webp"
import imgOlho209Es from "@/imports/Metro/es/demo/olho-209.webp"
import imgOlho203Es from "@/imports/Metro/es/demo/olho-203.webp"
import imgBilheteEs from "@/imports/Metro/es/demo/bilhete.webp"
import imgAprovadoEs from "@/imports/Metro/es/demo/aprovado.webp"
import imgMapaEs from "@/imports/Metro/es/demo/mapa.webp"
import imgValido41Es from "@/imports/Metro/es/demo/valido-41.webp"
import imgValido40Es from "@/imports/Metro/es/demo/valido-40.webp"
import imgValido39Es from "@/imports/Metro/es/demo/valido-39.webp"
import imgValido38Es from "@/imports/Metro/es/demo/valido-38.webp"
// the screens speak the visitor's language, as the case's stills do (App.tsx):
// Portuguese for pt-BR, Spanish (Argentina) for es-AR, English otherwise. The
// Home keeps its balance erased (it lives in the saldo/olho windows below).
const lang = locale === "pt-BR" ? 0 : locale === "es-AR" ? 2 : 1
const pick = <T,>(pt: T, en: T, es: T): T => [pt, en, es][lang]
const imgHome = pick(imgHomePt, imgHomeEn, imgHomeEs)
const imgHomeBilhete = pick(imgHomeBilhetePt, imgHomeBilheteEn, imgHomeBilheteEs)
const imgSaldo209 = pick(imgSaldo209Pt, imgSaldo209En, imgSaldo209Es)
const imgSaldo203 = pick(imgSaldo203Pt, imgSaldo203En, imgSaldo203Es)
const imgOlho209 = pick(imgOlho209Pt, imgOlho209En, imgOlho209Es)
const imgOlho203 = pick(imgOlho203Pt, imgOlho203En, imgOlho203Es)
const imgBilhete = pick(imgBilhetePt, imgBilheteEn, imgBilheteEs)
const imgAprovado = pick(imgAprovadoPt, imgAprovadoEn, imgAprovadoEs)
const imgMapa = pick(imgMapaPt, imgMapaEn, imgMapaEs)
const imgValido41 = pick(imgValido41Pt, imgValido41En, imgValido41Es)
const imgValido40 = pick(imgValido40Pt, imgValido40En, imgValido40Es)
const imgValido39 = pick(imgValido39Pt, imgValido39En, imgValido39Es)
const imgValido38 = pick(imgValido38Pt, imgValido38En, imgValido38Es)

export type DemoKind = "ticket" | "routes"

const W = 393
const H = 852

// easings
const OUT = "cubic-bezier(0.22, 1, 0.36, 1)" // settles gently
const SOFT = "cubic-bezier(0.16, 1, 0.3, 1)" // the success mark
const FADE = "cubic-bezier(0.65, 0, 0.35, 1)" // screens leaving
const STD = "cubic-bezier(0.4, 0, 0.2, 1)" // small state changes
// the pointer: x and y ease differently, so every move is a slight arc
const MX = "cubic-bezier(0.45, 0, 0.2, 1)"
const MY = "cubic-bezier(0.3, 0, 0.15, 1)"

// ── keyframes ────────────────────────────────────────────────────────────────
type F = { t: number; e?: string } & Record<string, string | number | undefined>

// opacity + rise (design px, + = lower) + scale; `u` is the element's own
// height in design px, because translate % is of the element itself
const f = (t: number, o: number, y = 0, s = 1, e?: string, u = H): F => ({
  t,
  e,
  opacity: o,
  transform: `translateY(${(y / u) * 100}%) scale(${s})`,
})
const at = (t: number, props: Record<string, string | number>, e?: string): F => ({ t, e, ...props })

// ── nodes ────────────────────────────────────────────────────────────────────
type N = { style?: CSSProperties; frames?: F[]; img?: string; svg?: ReactNode; kids?: N[] }

const fill: CSSProperties = { position: "absolute", inset: 0 }
const band = (top: number, bottom: number): CSSProperties => ({
  ...fill,
  clipPath: `inset(${(top / H) * 100}% 0 ${((H - bottom) / H) * 100}% 0)`,
})
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({
  position: "absolute",
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
})

// the balance on Home: "R$ 20" stays in the screen, the rest sits in two
// windows (digits, eye) so it can roll to the new value
const SALDO = { x0: 244 / 3, xm: 140, x1: 521 / 3, y: 232, h: 42 }

function home(frames: (delay: number, rise: number, u?: number) => F[], digits: N[], eye: N[]): N[] {
  const win = (x: number, w: number, kids: N[]): N => ({
    style: { ...box(x, SALDO.y, w, SALDO.h), overflow: "hidden" },
    frames: frames(0, 6, SALDO.h),
    kids,
  })
  return [
    { style: band(0, 418), frames: frames(0, 6), img: imgHome },
    win(SALDO.x0, SALDO.xm - SALDO.x0, digits),
    win(SALDO.xm, SALDO.x1 - SALDO.xm, eye),
    { style: band(418, 700), frames: frames(80, 6), img: imgHome },
    { style: band(700, H), frames: frames(160, 0), img: imgHome },
  ]
}
const still = (img: string): N => ({ style: fill, img })

// ── the pointer ──────────────────────────────────────────────────────────────
type P = [t: number, v: number, e?: string]
type Clicks = { arrow: F[]; dot: F[]; ring: F[] }
type Cursor = Clicks & { x: P[]; y: P[]; show: F[] }

function cursor(c: Cursor): N {
  const SIZE = 22 // the site cursor: 22px, the size of the app's ×
  const axis = (pts: P[], prop: "X" | "Y", len: number) =>
    pts.map(([t, v, e]) => at(t, { transform: `translate${prop}(${(v / len) * 100}%)` }, e))
  const centred: CSSProperties = {
    position: "absolute",
    left: "-50%",
    top: "-50%",
    width: "100%",
    height: "100%",
    borderRadius: "9999px",
  }
  return {
    style: fill,
    frames: axis(c.x, "X", W),
    kids: [
      {
        style: fill,
        frames: axis(c.y, "Y", H),
        kids: [
          {
            style: { ...box(0, 0, SIZE, SIZE), color: "#1d1d1f" },
            frames: c.show,
            kids: [
              // faint ring on click, centred on the tip
              { style: { ...centred, border: "1.5px solid currentColor" }, frames: c.ring },
              {
                style: { ...fill, transformOrigin: "4.5% 4.5%" },
                frames: c.arrow,
                svg: (
                  <svg width="100%" height="100%" viewBox="0 0 22 22" style={{ display: "block", overflow: "visible" }}>
                    <path d="M1 1 L1 19 L6 14 L16 14 Z" fill="currentColor" stroke="#fff" strokeWidth="1.25" strokeLinejoin="round" />
                  </svg>
                ),
              },
              { style: { ...centred, background: "currentColor", boxShadow: "0 0 0 1.25px #fff" }, frames: c.dot },
            ],
          },
        ],
      },
    ],
  }
}

// a click: hovering turns the arrow into a dot, a short press, a ring
function click(hover: number, press: number, leave: number, loop: number): Clicks {
  return {
    arrow: [
      at(0, { opacity: 1, transform: "scale(1)" }),
      at(hover, { opacity: 1, transform: "scale(1)" }, STD),
      at(hover + 160, { opacity: 0, transform: "scale(0.4)" }),
      at(leave, { opacity: 0, transform: "scale(0.4)" }, STD),
      at(leave + 160, { opacity: 1, transform: "scale(1)" }),
      at(loop, { opacity: 1, transform: "scale(1)" }),
    ],
    dot: [
      at(0, { opacity: 0, transform: "scale(0.3)" }),
      at(hover, { opacity: 0, transform: "scale(0.3)" }, STD),
      at(hover + 160, { opacity: 1, transform: "scale(1)" }),
      at(press, { opacity: 1, transform: "scale(1)" }, STD),
      at(press + 90, { opacity: 1, transform: "scale(0.72)" }, OUT),
      at(press + 270, { opacity: 1, transform: "scale(1)" }),
      at(leave, { opacity: 1, transform: "scale(1)" }, STD),
      at(leave + 160, { opacity: 0, transform: "scale(0.3)" }),
      at(loop, { opacity: 0, transform: "scale(0.3)" }),
    ],
    ring: [
      at(0, { opacity: 0, transform: "scale(1)" }),
      at(press + 90, { opacity: 0, transform: "scale(1)" }),
      at(press + 90, { opacity: 0.3, transform: "scale(1)" }, OUT),
      at(press + 640, { opacity: 0, transform: "scale(2)" }),
      at(loop, { opacity: 0, transform: "scale(2)" }),
    ],
  }
}
// two clicks in one loop (routes: Rotas, then ←)
function clicks(a: Clicks, b: Clicks, split: number): Clicks {
  const join = (p: F[], q: F[]) => [...p.filter((k) => k.t < split), ...q.filter((k) => k.t >= split)]
  return { arrow: join(a.arrow, b.arrow), dot: join(a.dot, b.dot), ring: join(a.ring, b.ring) }
}

type Demo = { loop: number; rest: number; nodes: N[]; tick?: [number, number, number] }

// ── ticket ───────────────────────────────────────────────────────────────────
const ticket: Demo = (() => {
  const L = 17000
  // Home fades in at the start of the loop (the seam is a short white rest),
  // clears for the ticket, comes back band by band and fades out at the end,
  // so the next loop starts again at R$ 209,24
  const homeF = (d: number, rise: number, u = H): F[] => [
    f(0, 0, 4, 1, OUT, u),
    f(600, 1, 0, 1, undefined, u),
    f(2480, 1, 0, 1, FADE, u),
    f(2700, 0, 0, 1, undefined, u),
    f(2700, 0, rise, 1, undefined, u),
    f(10220 + d, 0, rise, 1, OUT, u),
    f(10220 + d + 820, 1, 0, 1, undefined, u),
    f(16200, 1, 0, 1, FADE, u),
    f(16600, 0, 0, 1, undefined, u),
    f(16600, 0, 4, 1, undefined, u),
    f(L, 0, 4, 1, undefined, u),
  ]
  // once Home is back the balance rolls: the old value leaves upwards and
  // the new one follows from below, inside the balance's own window
  const ROLL = 11400
  const u = SALDO.h
  const digits: N[] = [
    {
      style: fill,
      img: imgSaldo209,
      frames: [
        f(0, 1, 0, 1, undefined, u),
        f(ROLL, 1, 0, 1, OUT, u),
        f(ROLL + 460, 0, -16, 1, undefined, u),
        f(16600, 0, -16, 1, undefined, u),
        f(16600, 1, 0, 1, undefined, u),
        f(L, 1, 0, 1, undefined, u),
      ],
    },
    {
      style: fill,
      img: imgSaldo203,
      frames: [
        f(0, 0, 16, 1, undefined, u),
        f(ROLL + 70, 0, 16, 1, OUT, u),
        f(ROLL + 640, 1, 0, 1, undefined, u),
        f(16600, 1, 0, 1, undefined, u),
        f(16600, 0, 16, 1, undefined, u),
        f(L, 0, 16, 1, undefined, u),
      ],
    },
  ]
  // the eye moves by 1px with the new value: a plain cross-fade
  const eye: N[] = [
    { style: fill, img: imgOlho209, frames: [f(0, 1), f(ROLL, 1, 0, 1, STD), f(ROLL + 400, 0), f(16600, 0), f(16600, 1), f(L, 1)] },
    { style: fill, img: imgOlho203, frames: [f(0, 0), f(ROLL, 0, 0, 1, STD), f(ROLL + 400, 1), f(16600, 1), f(16600, 0), f(L, 0)] },
  ]
  const OPEN = 2640 // 01.1 rises in
  const VAL = 6780 // validation: the QR card dips a touch, as if read
  const GONE = 7300 // 01.1 clears (its × stays for 01.2)
  const LEAVE = 9900 // 01.2 leaves
  const opened: F[] = [f(0, 0, 14), f(OPEN, 0, 14, 1, OUT), f(OPEN + 720, 1, 0)]
  const cleared = (t: number, rise: number): F[] => [f(t, 1, 0, 1, FADE), f(t + 240, 0, 0), f(t + 240, 0, rise), f(L, 0, rise)]
  const nodes: N[] = [
    ...home(homeF, digits, eye),
    // Bilhete becomes the active tab
    {
      style: band(700, H),
      img: imgHomeBilhete,
      frames: [f(0, 0), f(2230, 0, 0, 1, STD), f(2420, 1), f(2480, 1, 0, 1, FADE), f(2700, 0), f(L, 0)],
    },
    // 01.1 Ticket QR Code
    { style: band(0, 120), img: imgBilhete, frames: [...opened, ...cleared(LEAVE, 14)] },
    { style: band(120, 262), img: imgBilhete, frames: [...opened, ...cleared(GONE, 14)] },
    {
      style: { ...band(262, 584), transformOrigin: `50% ${(420.5 / H) * 100}%` },
      img: imgBilhete,
      frames: [...opened, f(VAL, 1, 0, 1, FADE), f(VAL + 200, 1, 0, 0.982, STD), f(VAL + 420, 1, 0, 1), ...cleared(GONE, 14)],
    },
    { style: band(584, H), img: imgBilhete, frames: [...opened, ...cleared(GONE, 14)] },
    // "Válido por 0:42" counts down once a second while the code is shown;
    // each value is the line itself (white ground), laid over the one before
    {
      style: band(584, H),
      frames: [...opened, ...cleared(GONE, 14)],
      kids: [imgValido41, imgValido40, imgValido39, imgValido38].map((img, i) => ({
        style: box(48, 593, 297, 17),
        img,
        frames: [at(0, { opacity: 0 }), at(3600 + i * 1000, { opacity: 0 }), at(3600 + i * 1000, { opacity: 1 }), at(L, { opacity: 1 })],
      })),
    },
    // 01.2 Access approved: a soft disc of light spreads once, the mark
    // grows in, the tick draws itself, then the message and the balance
    {
      style: { ...box(149, 300, 96, 96), borderRadius: "9999px", background: "#2EA966" },
      frames: [f(0, 0, 0, 1.55), f(8020, 0, 0, 1.55), f(8020, 0.16, 0, 1, OUT, 96), f(8980, 0, 0, 1.55, undefined, 96), f(L, 0, 0, 1.55)],
    },
    {
      style: box(149, 300, 96, 96),
      frames: [
        f(0, 0, 0, 0.7, undefined, 96),
        f(7600, 0, 0, 0.7, SOFT, 96),
        f(8220, 1, 0, 1, undefined, 96),
        f(LEAVE, 1, 0, 1, FADE, 96),
        f(LEAVE + 240, 0, 0, 1, undefined, 96),
        f(LEAVE + 240, 0, 0, 0.7, undefined, 96),
        f(L, 0, 0, 0.7, undefined, 96),
      ],
      svg: (
        <svg width="100%" height="100%" viewBox="0 0 96 96" style={{ display: "block" }}>
          <circle cx="48" cy="48" r="48" fill="#2EA966" />
          <path
            data-tick=""
            d="M33.3333 48L42.5 57.1667L62.6667 37"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1}
            fill="none"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    { style: band(420, 490), img: imgAprovado, frames: [f(0, 0, 6), f(8060, 0, 6, 1, OUT), f(8660, 1, 0), ...cleared(LEAVE, 6)] },
    { style: band(760, H), img: imgAprovado, frames: [f(0, 0), f(8260, 0, 0, 1, OUT), f(8820, 1), ...cleared(LEAVE, 0)] },
    // the pointer comes in, goes to Bilhete and taps; then the phone is held
    // to the reader and the pointer steps away
    cursor({
      x: [[0, 296], [1000, 296, MX], [1900, 197], [2700, 197, OUT], [3000, 206], [3000, 296], [L, 296]],
      y: [[0, 566], [1000, 566, MY], [1900, 786], [2700, 786, OUT], [3000, 800], [3000, 566], [L, 566]],
      show: [at(0, { opacity: 0 }), at(760, { opacity: 0 }, OUT), at(1040, { opacity: 1 }), at(2600, { opacity: 1 }, FADE), at(2940, { opacity: 0 }), at(L, { opacity: 0 })],
      ...click(1880, 2120, 2700, L),
    }),
  ]
  // tick: starts drawing, done, rubbed out (while 01.2 is gone)
  return { loop: L, rest: 700, nodes, tick: [7900, 8360, LEAVE + 240] }
})()

// ── routes ───────────────────────────────────────────────────────────────────
const routes: Demo = (() => {
  const L = 11000
  const OPEN = 2240 // Home clears, 04.1 grows out of the Rotas block
  const CLOSE = 6560 // 04.1 settles back as × is tapped
  const homeF = (d: number, rise: number, u = H): F[] => [
    f(0, 1, 0, 1, undefined, u),
    f(OPEN, 1, 0, 1, FADE, u),
    f(OPEN + 230, 0, 0, 1, undefined, u),
    f(OPEN + 230, 0, rise, 1, undefined, u),
    f(CLOSE + 300 + d, 0, rise, 1, OUT, u),
    f(CLOSE + 300 + d + 800, 1, 0, 1, undefined, u),
    f(L, 1, 0, 1, undefined, u),
  ]
  const nodes: N[] = [
    ...home(homeF, [still(imgSaldo209)], [still(imgOlho209)]),
    {
      // grows from the Rotas block's centre on Home (319.5, 337): Rotas is the
      // right block, Extrato the middle one
      style: { ...fill, transformOrigin: `${(319.5 / W) * 100}% ${(337 / H) * 100}%` },
      img: imgMapa,
      frames: [f(0, 0, 0, 0.985), f(OPEN + 120, 0, 0, 0.985, OUT), f(OPEN + 820, 1, 0, 1), f(CLOSE, 1, 0, 1, FADE), f(CLOSE + 260, 0, 0, 0.985), f(L, 0, 0, 0.985)],
    },
    // the pointer taps Rotas, looks over the network (the Lentidão chip, then
    // the "Buscar estação" field), then taps ×
    cursor({
      x: [[0, 236], [980, 236, MX], [1880, 320], [3450, 320, MX], [4300, 120], [5000, 120, MX], [5500, 160], [6180, 355], [7000, 355, OUT], [7700, 340], [7700, 236], [L, 236]],
      y: [[0, 560], [980, 560, MY], [1880, 337], [3450, 337, MY], [4300, 142], [5000, 142, MY], [5500, 90], [6180, 86], [7000, 86, OUT], [7700, 128], [7700, 560], [L, 560]],
      show: [at(0, { opacity: 0 }), at(760, { opacity: 0 }, OUT), at(1020, { opacity: 1 }), at(7250, { opacity: 1 }, FADE), at(7650, { opacity: 0 }), at(L, { opacity: 0 })],
      ...clicks(click(1800, 2050, 3450, L), click(6100, 6400, 7050, L), 5000),
    }),
  ]
  return { loop: L, rest: 0, nodes }
})()

const demos: Record<DemoKind, Demo> = { ticket, routes }

// ── player ───────────────────────────────────────────────────────────────────
function toKeyframes(frames: F[], loop: number): Keyframe[] {
  return frames.map(({ t, e, ...props }) => ({ ...props, offset: t / loop, easing: e ?? "linear" }))
}

export default function MetroDemo({
  kind = "ticket",
  armed,
  playing,
}: {
  kind?: DemoKind
  armed: boolean
  playing: boolean
}) {
  const demo = demos[kind]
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
    const L = demo.loop
    const list: Animation[] = []
    const opts = { duration: L, iterations: Infinity, fill: "both" as const }
    const walk = (nodes: N[], parent: Element) => {
      const els = Array.from(parent.children).filter((c) => (c as HTMLElement).dataset.n !== undefined)
      nodes.forEach((n, i) => {
        const e = els[i] as HTMLElement
        if (n.frames) list.push(e.animate(toKeyframes(n.frames, L), opts))
        if (n.kids) walk(n.kids, e)
      })
    }
    walk(demo.nodes, el)
    const tick = el.querySelector("[data-tick]")
    if (tick && demo.tick) {
      const [from, to, off] = demo.tick
      list.push(
        tick.animate(
          [
            { offset: 0, strokeDashoffset: 1 },
            { offset: from / L, strokeDashoffset: 1, easing: FADE },
            { offset: to / L, strokeDashoffset: 0 },
            { offset: off / L, strokeDashoffset: 0 },
            { offset: off / L, strokeDashoffset: 1 },
            { offset: 1, strokeDashoffset: 1 },
          ],
          opts,
        ),
      )
    }
    // paused on a resting frame (Home, no pointer) until asked to play;
    // with reduced motion it simply stays there
    list.forEach((a) => {
      a.pause()
      a.currentTime = demo.rest
    })
    anims.current = list
    return () => {
      list.forEach((a) => a.cancel())
      anims.current = []
    }
  }, [ready, demo])

  useEffect(() => {
    anims.current.forEach((a) => (playing ? a.play() : a.pause()))
  }, [playing, ready])

  if (!armed) return null
  const render = (nodes: N[]): ReactNode =>
    nodes.map((n, i) => (
      <div key={i} data-n="" style={{ ...n.style, willChange: n.frames ? "transform, opacity" : undefined }}>
        {n.img && (
          <img
            src={n.img}
            alt=""
            draggable={false}
            decoding="async"
            className="absolute inset-0 h-full w-full max-w-none select-none"
          />
        )}
        {n.svg}
        {n.kids && render(n.kids)}
      </div>
    ))
  return (
    // the screen's own rounded corners clip everything (clip-path also holds
    // composited layers, which overflow + border-radius can let through)
    <div
      ref={root}
      className="absolute inset-0 bg-white"
      style={{
        visibility: ready ? "visible" : "hidden",
        clipPath: `inset(0 round ${(32 / W) * 100}% / ${(32 / H) * 100}%)`,
      }}
    >
      {render(demo.nodes)}
    </div>
  )
}
