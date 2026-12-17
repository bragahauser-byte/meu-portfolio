// Mindflow walkthroughs, animated in code like the São Paulo Metro ones
// (src/MetroDemo.tsx): the app's own screens exported at 3x from the Figma
// file, moved with the Web Animations API, and the portfolio's pointer
// (arrow at rest, dot over what can be touched) drawn light for the dark UI.
//   mf-nav   — the colours flow through the check-in ring (the ring stays).
//   mf-mood  — the Mood Meter: the handle is dragged through the four
//              quadrants; its glow, the line under the title and the slide's
//              Gemini-style glow (always drifting) follow the emotion.
//   mf-task  — Home → scroll → open a task → check its four steps →
//              Concluir tarefa → confetti → Ir para a Home, where "Feitas"
//              now counts one more.
//   mf-icons — one icon of the grid at a time grows and lights up like a
//              Gemini spark: bright from the top down to the middle, then
//              dim below it.
// Slide demos cover the whole 1834×1606 slide (their root is a size container,
// so slide lengths can be written in cqw); the task demo sits inside the phone
// screen (393×852) of its slide.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { ICONS } from "./mindflow-icons"
import imgMoodPt from "@/imports/Mindflow/demo/mood-base.webp" // empty grid, no handle, no subtitle, button off
import imgBtnOnPt from "@/imports/Mindflow/demo/btn-on.webp" // "Registrar emoção", on (345×64 at 24,748)
import imgSubNeutroPt from "@/imports/Mindflow/demo/sub-neutro.webp"
import imgSubIrritadoPt from "@/imports/Mindflow/demo/sub-irritado.webp"
import imgSubAnimadoPt from "@/imports/Mindflow/demo/sub-animado.webp"
import imgSubCalmoPt from "@/imports/Mindflow/demo/sub-calmo.webp"
import imgSubTristePt from "@/imports/Mindflow/demo/sub-triste.webp"
import imgHomePt from "@/imports/Mindflow/demo/home.webp" // the whole 393×1271 Home, transparent: no background, no nav
import imgHomeBg from "@/imports/Mindflow/demo/home-bg.webp" // its background (green, the calm check-in), fixed to the screen
import imgNav from "@/imports/Mindflow/demo/nav.webp" // the floating nav, 393×140, transparent
import imgTask1Pt from "@/imports/Mindflow/demo/task-1.webp"
import imgTask2Pt from "@/imports/Mindflow/demo/task-2.webp"
import imgTask3Pt from "@/imports/Mindflow/demo/task-3.webp" // without its confetti
import imgTabsDonePt from "@/imports/Mindflow/demo/tabs-done.webp" // "Novas · 6  Feitas · 2", y 300–342 of the Home

import imgMoodEn from "@/imports/Mindflow/en/demo/mood-base.webp"
import imgBtnOnEn from "@/imports/Mindflow/en/demo/btn-on.webp"
import imgSubNeutroEn from "@/imports/Mindflow/en/demo/sub-neutro.webp"
import imgSubIrritadoEn from "@/imports/Mindflow/en/demo/sub-irritado.webp"
import imgSubAnimadoEn from "@/imports/Mindflow/en/demo/sub-animado.webp"
import imgSubCalmoEn from "@/imports/Mindflow/en/demo/sub-calmo.webp"
import imgSubTristeEn from "@/imports/Mindflow/en/demo/sub-triste.webp"
import imgHomeEn from "@/imports/Mindflow/en/demo/home.webp"
import imgTask1En from "@/imports/Mindflow/en/demo/task-1.webp"
import imgTask2En from "@/imports/Mindflow/en/demo/task-2.webp"
import imgTask3En from "@/imports/Mindflow/en/demo/task-3.webp"
import imgTabsDoneEn from "@/imports/Mindflow/en/demo/tabs-done.webp"
import { locale } from "./i18n"

// The app's screens speak the visitor's language: Portuguese for pt-BR, the
// English version of the Figma file (page "portfolio (EN)") for everyone else.
const PT = locale === "pt-BR"
const imgMood = PT ? imgMoodPt : imgMoodEn
const imgBtnOn = PT ? imgBtnOnPt : imgBtnOnEn
const imgSubNeutro = PT ? imgSubNeutroPt : imgSubNeutroEn
const imgSubIrritado = PT ? imgSubIrritadoPt : imgSubIrritadoEn
const imgSubAnimado = PT ? imgSubAnimadoPt : imgSubAnimadoEn
const imgSubCalmo = PT ? imgSubCalmoPt : imgSubCalmoEn
const imgSubTriste = PT ? imgSubTristePt : imgSubTristeEn
const imgHome = PT ? imgHomePt : imgHomeEn
const imgTask1 = PT ? imgTask1Pt : imgTask1En
const imgTask2 = PT ? imgTask2Pt : imgTask2En
const imgTask3 = PT ? imgTask3Pt : imgTask3En
const imgTabsDone = PT ? imgTabsDonePt : imgTabsDoneEn

export type MindflowKind = "mf-nav" | "mf-mood" | "mf-task" | "mf-icons"

// slide and screen spaces, in design px
const SW = 1834
const SH = 1606
const W = 393
const H = 852

// easings (same family as the Metro demos)
const OUT = "cubic-bezier(0.22, 1, 0.36, 1)"
const FADE = "cubic-bezier(0.65, 0, 0.35, 1)"
const STD = "cubic-bezier(0.4, 0, 0.2, 1)"
const MX = "cubic-bezier(0.45, 0, 0.2, 1)"
const MY = "cubic-bezier(0.3, 0, 0.15, 1)"
const DRAG = "cubic-bezier(0.45, 0, 0.25, 1)" // a finger dragging: same on both axes
const SCROLL = "cubic-bezier(0.3, 0, 0.15, 1)" // a flick that settles

// ── keyframes ────────────────────────────────────────────────────────────────
type F = { t: number; e?: string } & Record<string, string | number | undefined>
const at = (t: number, props: Record<string, string | number>, e?: string): F => ({ t, e, ...props })
const op = (t: number, o: number, e?: string) => at(t, { opacity: o }, e)
// opacity + rise (design px, + = lower) + scale; `u` is the element's own
// height in design px, because translate % is of the element itself
const f = (t: number, o: number, y = 0, s = 1, e?: string, u = H): F => ({
  t,
  e,
  opacity: o,
  transform: `translateY(${(y / u) * 100}%) scale(${s})`,
})
const end = (frames: F[], L: number): F[] => [...frames, { ...frames[frames.length - 1], t: L, e: undefined }]

// ── nodes ────────────────────────────────────────────────────────────────────
type N = {
  style?: CSSProperties
  frames?: F[]
  img?: string
  imgStyle?: CSSProperties
  svg?: ReactNode
  kids?: N[]
}
const fill: CSSProperties = { position: "absolute", inset: 0 }
const pc = (v: number, of: number) => `${(v / of) * 100}%`
const boxIn =
  (bw: number, bh: number) =>
  (x: number, y: number, w: number, h: number): CSSProperties => ({
    position: "absolute",
    left: pc(x, bw),
    top: pc(y, bh),
    width: pc(w, bw),
    height: pc(h, bh),
  })
const slide = boxIn(SW, SH)
const screen = boxIn(W, H)
const band = (top: number, bottom: number, h = H): CSSProperties => ({
  ...fill,
  clipPath: `inset(${(top / h) * 100}% 0 ${((h - bottom) / h) * 100}% 0)`,
})
// a length in screen px, for children of a screen that is a size container
const U = (v: number) => `calc(${v} * 100cqw / ${W})`

// ── the pointer ──────────────────────────────────────────────────────────────
// The portfolio's cursor, as in the Metro demos, but light on the dark app.
// A gesture: hover turns the arrow into a dot, press shrinks it (and keeps it
// small while dragging until `release`), a faint ring marks the touch.
type Gesture = { hover: number; press: number; release?: number; leave: number }
type P = [t: number, v: number, e?: string]

function pointer(x: P[], y: P[], show: F[], gs: Gesture[], L: number): N {
  const SIZE = 22
  const A = (o: number, s: number) => ({ opacity: o, transform: `scale(${s})` })
  const arrow: F[] = [at(0, A(1, 1))]
  const dot: F[] = [at(0, A(0, 0.3))]
  const ring: F[] = [at(0, A(0, 1))]
  for (const raw of gs) {
    // the dot has to be full size before the press
    const g = {
      ...raw,
      hover: Math.min(raw.hover, raw.press - 180),
      leave: Math.max(raw.leave, (raw.release ?? raw.press + 90) + 260),
    }
    arrow.push(at(g.hover, A(1, 1), STD), at(g.hover + 160, A(0, 0.4)), at(g.leave, A(0, 0.4), STD), at(g.leave + 160, A(1, 1)))
    dot.push(at(g.hover, A(0, 0.3), STD), at(g.hover + 160, A(1, 1)), at(g.press, A(1, 1), STD))
    if (g.release) dot.push(at(g.press + 90, A(1, 0.72)), at(g.release, A(1, 0.72), OUT), at(g.release + 180, A(1, 1)))
    else dot.push(at(g.press + 90, A(1, 0.72), OUT), at(g.press + 270, A(1, 1)))
    dot.push(at(g.leave, A(1, 1), STD), at(g.leave + 160, A(0, 0.3)))
    ring.push(at(g.press + 90, A(0, 1)), at(g.press + 90, A(0.35, 1), OUT), at(g.press + 640, A(0, 2)))
  }
  const axis = (pts: P[], prop: "X" | "Y", len: number) =>
    end(pts.map(([t, v, e]) => at(t, { transform: `translate${prop}(${(v / len) * 100}%)` }, e)), L)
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
    frames: axis(x, "X", W),
    kids: [
      {
        style: fill,
        frames: axis(y, "Y", H),
        kids: [
          {
            style: { ...screen(0, 0, SIZE, SIZE), color: "#fff" },
            frames: end(show, L),
            kids: [
              { style: { ...centred, border: "1.5px solid currentColor" }, frames: end(ring, L) },
              {
                style: { ...fill, transformOrigin: "4.5% 4.5%" },
                frames: end(arrow, L),
                svg: (
                  <svg width="100%" height="100%" viewBox="0 0 22 22" style={{ display: "block", overflow: "visible" }}>
                    <path d="M1 1 L1 19 L6 14 L16 14 Z" fill="currentColor" stroke="#1d1d1f" strokeWidth="1.25" strokeLinejoin="round" />
                  </svg>
                ),
              },
              { style: { ...centred, background: "currentColor", boxShadow: "0 0 0 1.25px #1d1d1f" }, frames: end(dot, L) },
            ],
          },
        ],
      },
    ],
  }
}

type Demo = { loop: number; rest: number; nodes: N[]; bg?: string; round?: boolean }

// ── the check-in ring: the colours flow through it ───────────────────────────
// The ring itself stays still; what moves is the colour inside it — the Mood
// Meter's red-magenta, purple, blue, aqua and green, as a long diagonal band
// (there and back again, so it repeats seamlessly) sliding through the ring.
// Each pair of neighbours has a hand-mixed middle tone, so pink → purple →
// blue → aqua → green melt into each other instead of crossing through grey.
// `stroke` is the ring's width in % of its radius; `periods` per loop.
const RING_HALF = ["#FF3D6E", "#D93CB0", "#A93CE6", "#7A3CFF", "#5548FF", "#2F5BFF", "#1F82DA", "#12A7B6", "#25B988", "#3CC45A"]
const RING = [...RING_HALF, ...RING_HALF.slice(0, -1).reverse()]
function flowRing(box: CSSProperties, stroke: number, L: number, periods: number, frames?: F[]): N {
  const ring = `radial-gradient(farthest-side, transparent ${100 - stroke - 0.8}%, #000 ${100 - stroke}%)`
  // The band is 6× the ring and starts with 4 rings of it up and to the left,
  // so after sliding `periods` × P% of its own size (2.88 rings for 2) it still
  // covers the whole ring: nothing is ever uncovered at the end of the loop.
  // One period (P% of the gradient line) = 1.44 rings, as before.
  const P = 24
  const n = RING.length - 1
  const band = `repeating-linear-gradient(135deg, ${RING.map((c, i) => `${c} ${((i * P) / n).toFixed(3)}%`).join(", ")})`
  return {
    style: { ...box, borderRadius: "9999px", overflow: "hidden", WebkitMaskImage: ring, maskImage: ring },
    frames,
    kids: [
      {
        // one period along the 135° line is P% of its own size on both axes,
        // so moving a whole number of periods loops without a seam
        style: { position: "absolute", left: "-400%", top: "-400%", width: "600%", height: "600%", background: band },
        frames: [at(0, { transform: "translate(0%, 0%)" }), at(L, { transform: `translate(${P * periods}%, ${P * periods}%)` })],
      },
    ],
  }
}

// ── nav ──────────────────────────────────────────────────────────────────────
// Over the slide image: the ring is 156.1 px at 848.9,724.7 with an 8.16 px
// stroke inside; a full pass of the colours every 3 s.
const nav: Demo = {
  loop: 6000,
  rest: 0,
  nodes: [flowRing(slide(848.9, 724.7, 156.1, 156.1), (8.16 / 78.05) * 100, 6000, 2)],
}

// ── mood: the Mood Meter ─────────────────────────────────────────────────────
// One phone, at the Home's place on the slide (393×852 at 720.5,377). The
// glow under the handle never sits still: its soft layers keep drifting and
// breathing, Gemini-style, in the colours of the emotion. "Registrar emoção"
// turns on as soon as the handle leaves the centre.
type Mood = { sub: string; at: [number, number]; a: string; b: string }

const mood: Demo = (() => {
  const L = 15000
  // the handle at rest: the crossing of the grid's two axes (grid 24–369 ×
  // 305–650, gaps at x 194–199 and y 475–480)
  const C: [number, number] = [196.5, 477.5]
  // the handle centres of the four check-in screens (Figma), with their
  // quadrant gradient (a → b)
  const IR: Mood = { sub: imgSubIrritado, at: [102, 376], a: "255,59,47", b: "255,61,154" }
  const AN: Mood = { sub: imgSubAnimado, at: [286, 360], a: "255,138,31", b: "255,200,61" }
  const CA: Mood = { sub: imgSubCalmo, at: [276, 564], a: "18,167,182", b: "60,196,90" }
  const TR: Mood = { sub: imgSubTriste, at: [119, 532], a: "47,91,255", b: "122,60,255" }
  // drags: start → end; the handle eases back to the centre at the end
  const D = [1600, 3300, 5000, 6700]
  const DUR = 850
  const BACK = 12600
  const seq: Mood[] = [IR, AN, CA, TR]
  // each emotion is on from its drag to the next one
  const span = (i: number): [number, number] => [D[i], i < 3 ? D[i + 1] : BACK]
  const on = (a: number, b: number, delay: number, dur: number): F[] => [
    op(0, 0),
    op(a + delay, 0, STD),
    op(a + delay + dur, 1),
    op(b + delay, 1, STD),
    op(b + delay + dur, 0),
    op(L, 0),
  ]
  // on before the first drag and after the handle is back
  const idle = (delay: number, dur: number): F[] => [
    op(0, 1),
    op(D[0] + delay, 1, STD),
    op(D[0] + delay + dur, 0),
    op(BACK + delay, 0, STD),
    op(BACK + delay + dur, 1),
    op(L, 1),
  ]

  // where the handle is
  const hx: P[] = [[0, C[0]], [D[0], C[0], DRAG]]
  const hy: P[] = [[0, C[1]], [D[0], C[1], DRAG]]
  seq.forEach((m, i) => {
    hx.push([D[i] + DUR, m.at[0]])
    hy.push([D[i] + DUR, m.at[1]])
    const next = i < 3 ? D[i + 1] : BACK
    hx.push([next, m.at[0], DRAG])
    hy.push([next, m.at[1], DRAG])
  })
  hx.push([BACK + 1000, C[0]], [L, C[0]])
  hy.push([BACK + 1000, C[1]], [L, C[1]])
  const move = hx.map(([t, x, e], i) =>
    at(t, { transform: `translate(${(x / W) * 100}%, ${(hy[i][1] / H) * 100}%)` }, e),
  )

  // the glow under the handle (the "Brilho do humor" layers of the file)
  // each layer drifts and breathes on its own period, so the light keeps
  // moving softly even while the handle is held still
  const SINE = "cubic-bezier(0.45, 0, 0.55, 1)"
  const swing = (vals: string[], period: number): F[] => {
    const out: F[] = []
    for (let t = 0, k = 0; t <= L; t += period / 2, k++) out.push(at(t, { transform: vals[k % vals.length] }, SINE))
    return out
  }
  const drift = [
    ["translate(0%, 0%) scale(1)", "translate(9%, -7%) scale(1.12)"],
    ["translate(-6%, 4%) scale(1.06)", "translate(7%, -5%) scale(0.92)"],
    ["translate(0%, 0%) scale(0.94)", "translate(-5%, 6%) scale(1.1)"],
    ["translate(0%, 0%) scale(1)", "translate(0%, 0%) scale(1.25)"],
  ]
  const periods = [L / 2, L / 3, L / 5, L / 4]
  const glow = (m: Mood, i: number): N => ({
    style: fill,
    frames: on(...span(i), 120, 650),
    kids: (
      [
        [-92, -73, 150, 120, `rgb(${m.a})`, 0.62, 45],
        [-52, -55, 140, 140, `rgb(${m.b})`, 0.58, 45],
        [-32.5, -32.5, 65, 65, `rgb(${m.b})`, 0.85, 19],
        [-19, -18, 32, 32, "#fff", 0.35, 11],
      ] as const
    ).map(([x, y, w, h, color, o, blur], k) => ({
      style: {
        ...screen(x, y, w, h),
        borderRadius: "9999px",
        background: color,
        opacity: o,
        filter: `blur(${U(blur / 2)})`,
      },
      frames: swing(drift[k], periods[k]),
    })),
  })
  const halo = (m: Mood, i: number): N => ({
    style: { ...screen(-24, -24, 48, 48), borderRadius: "9999px" },
    frames: on(...span(i), 120, 650),
    kids: [
      {
        style: {
          ...fill,
          borderRadius: "9999px",
          boxShadow: `0 0 ${U(22)} ${U(2)} rgba(${m.b},0.95), 0 0 ${U(56)} ${U(6)} rgba(${m.a},0.6)`,
        },
      },
    ],
  })
  const dots = [12, 21.6, 31.2].flatMap((y) => [12, 21.6, 31.2].map((x) => [x, y]))
  const handle: N = {
    style: { ...screen(-24, -24, 48, 48), borderRadius: "9999px", background: "#fff" },
    svg: (
      <svg width="100%" height="100%" viewBox="0 0 48 48" style={{ display: "block" }}>
        {dots.map(([x, y]) => (
          <circle key={`${x},${y}`} cx={x + 2.4} cy={y + 2.4} r={2.4} fill="#bebebe" />
        ))}
      </svg>
    ),
  }

  // the line under "Como você está?"
  const subOn = (i: number): F[] => on(span(i)[0], span(i)[1], 300, 380)

  // the pointer comes in, holds the handle through the four drags, lets go
  const LET = D[3] + DUR + 700
  const px: P[] = [[0, 330], [600, 330, MX], [1350, C[0]], ...hx.filter(([t]) => t >= D[0] && t <= D[3] + DUR), [LET + 300, TR.at[0], MX], [LET + 1100, 250], [L, 250]]
  const py: P[] = [[0, 740], [600, 740, MY], [1350, C[1]], ...hy.filter(([t]) => t >= D[0] && t <= D[3] + DUR), [LET + 300, TR.at[1], MY], [LET + 1100, 700], [L, 700]]

  return {
    loop: L,
    rest: 0, // the handle at the centre, as the screen opens
    bg: "#131313",
    nodes: [
      {
        style: {
          ...slide(720.5, 377, W, H),
          containerType: "size",
          clipPath: `inset(0 round ${(48 / W) * 100}% / ${(48 / H) * 100}%)`,
        },
        kids: [
          { style: fill, img: imgMood },
          { style: screen(24, 171, 345, 48), img: imgSubNeutro, frames: idle(300, 380) },
          // the button turns on once an emotion is picked, off when back home
          {
            style: screen(24, 748, 345, 64),
            img: imgBtnOn,
            frames: [op(0, 0), op(D[0] + 350, 0, STD), op(D[0] + 650, 1), op(BACK + 250, 1, STD), op(BACK + 550, 0), op(L, 0)],
          },
          ...seq.map((m, i): N => ({ style: screen(24, 171, 345, 48), img: m.sub, frames: subOn(i) })),
          { style: fill, frames: end(move, L), kids: [...seq.map(glow), ...seq.map(halo), handle] },
          pointer(px, py, [op(0, 0), op(500, 0, OUT), op(800, 1), op(LET + 750, 1, FADE), op(LET + 1100, 0)], [{ hover: 1250, press: 1480, release: LET, leave: LET + 260 }], L),
        ],
      },
    ],
  }
})()

// ── confetti ─────────────────────────────────────────────────────────────────
// Pieces thrown up and out from one point, slowed by the air and pulled down
// by gravity; each turns on itself and flips (a paper strip catching the
// light), then fades as it falls. Positions are sampled from the physics so
// the motion stays fluid; the same seed gives the same burst every loop.
function confetti(t0: number, L: number): N[] {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const colors = ["#FF3D6E", "#FF3D9A", "#7A3CFF", "#2F5BFF", "#12A7B6", "#3CC45A", "#FFC83D", "#FF8A1F", "#FFFFFF"]
  const COUNT = 46
  const ox = 196.5
  const oy = 235 // just under "Tarefa concluída"
  const STEPS = 18
  return Array.from({ length: COUNT }, (_, i): N => {
    const round = i % 5 === 0
    const w = round ? 8 : 6 + rnd() * 3
    const h = round ? 8 : 10 + rnd() * 6
    const angle = (-90 + (rnd() * 2 - 1) * 80) * (Math.PI / 180) // up and out
    const speed = 380 + rnd() * 420 // px/s
    const drag = 2.6 + rnd() * 1.2 // 1/s
    const g = 1300 // px/s²
    const life = 1300 + rnd() * 500 // ms
    const delay = rnd() * 90
    const spin = (rnd() < 0.5 ? -1 : 1) * (360 + rnd() * 540) // deg over its life
    const flips = 2 + rnd() * 3
    const sway = (rnd() * 2 - 1) * 24 // px of side to side
    const vx = Math.cos(angle) * speed
    const vy = Math.sin(angle) * speed
    const frames: F[] = [at(0, { opacity: 0, transform: "translate(0%, 0%) rotate(0deg) scaleY(1)" })]
    const start = t0 + delay
    frames.push(at(start, { opacity: 0, transform: "translate(0%, 0%) rotate(0deg) scaleY(1)" }))
    for (let k = 1; k <= STEPS; k++) {
      const u = k / STEPS
      const t = (life * u) / 1000
      // velocity decays as e^(-drag t); gravity tends to a terminal speed
      const decay = (1 - Math.exp(-drag * t)) / drag
      const x = vx * decay + sway * Math.sin(u * Math.PI * flips)
      const y = vy * decay + (g / drag) * (t - decay)
      const o = k === 1 ? 1 : u < 0.62 ? 1 : Math.max(0, 1 - (u - 0.62) / 0.38)
      frames.push(
        at(start + life * u, {
          opacity: o,
          transform: `translate(${(x / w) * 100}%, ${(y / h) * 100}%) rotate(${spin * u}deg) scaleY(${Math.cos(u * Math.PI * 2 * flips).toFixed(3)})`,
        }),
      )
    }
    return {
      style: {
        ...screen(ox - w / 2, oy - h / 2, w, h),
        background: colors[i % colors.length],
        borderRadius: round ? "9999px" : "1px",
      },
      frames: end(frames, L),
    }
  })
}

// ── task: complete a task ────────────────────────────────────────────────────
const task: Demo = (() => {
  const L = 15000
  const HH = 1271 // the whole Home
  const S = 419 // scrolled to the bottom: "Responder os e-mails parados" in view
  const DRAG0 = 1500
  const DRAG1 = 2400
  const OPEN = 3550 // Home clears, the task rises in
  const STEPS = [5100, 5850, 6600, 7350] // taps on the four "+"
  const ROWS: [number, number][] = [[183, 300], [300, 437], [437, 574], [574, 690]]
  const BTN = [207, 324, 461, 598] // the 40×40 buttons, at x 329
  const DONE = 8300 // Concluir tarefa
  const CLEAR = DONE + 150
  const T3 = CLEAR + 250 // "Tarefa concluída" rises in
  const BACKTAP = 11000 // Ir para a Home
  const OUT3 = BACKTAP + 150
  const HOME = BACKTAP + 250
  const LOOP = L - 650 // fades to black and back, so the counts can reset

  const homeF = (d: number, u: number): F[] => [
    f(0, 1, 0, 1, undefined, u),
    f(OPEN, 1, 0, 1, FADE, u),
    f(OPEN + 240, 0, 0, 1, undefined, u),
    f(OPEN + 240, 0, 6, 1, undefined, u),
    f(HOME + d, 0, 6, 1, OUT, u),
    f(HOME + d + 800, 1, 0, 1, undefined, u),
    f(L, 1, 0, 1, undefined, u),
  ]
  const scrolled = (y: number) => ({ transform: `translateY(${(-y / H) * 100}%)` })
  const opened = (t: number, d: number): F[] => [f(0, 0, 14), f(t + d, 0, 14, 1, OUT), f(t + d + 720, 1, 0)]
  const cleared = (t: number): F[] => [f(t, 1, 0, 1, FADE), f(t + 240, 0, 0), f(t + 240, 0, 14), f(L, 0, 14)]

  const S1 = OPEN + 150
  const nodes: N[] = [
    // the Home's background (the calm check-in's green) is fixed to the screen…
    { style: fill, img: imgHomeBg, frames: homeF(0, H) },
    // …and only the content scrolls over it, in three bands that come back one by one
    {
      style: fill,
      frames: [at(0, scrolled(0)), at(DRAG0, scrolled(0), SCROLL), at(DRAG1, scrolled(S)), at(OPEN + 400, scrolled(S)), at(OPEN + 400, scrolled(0)), at(L, scrolled(0))],
      kids: [
        {
          style: screen(0, 0, W, HH),
          kids: ([[0, 300, 0], [300, 700, 80], [700, HH, 160]] as const).map(([a, b, d]) => ({
            style: band(a, b, HH),
            img: imgHome,
            frames: homeF(d, HH),
          })),
        },
      ],
    },
    // the list fades to black under the floating nav, as on the slide
    {
      style: { ...screen(0, 690, W, 162), background: "linear-gradient(to bottom, rgba(0,0,0,0), #000 62%)" },
      frames: homeF(160, 162),
    },
    { style: screen(0, 708, W, 140), img: imgNav, frames: homeF(160, 140) },
    // the colours keep flowing through the check-in ring of the nav (44 px at
    // 177.3,754, 2.3 px stroke), a pass every 3 s
    flowRing(screen(177.3, 754, 44, 44), (2.3 / 22) * 100, L, L / 3000, homeF(160, 44)),
    // back Home, the finished task counts as done
    {
      style: screen(0, 300, W, 42),
      img: imgTabsDone,
      frames: [f(0, 0, 6, 1, undefined, 42), f(HOME, 0, 6, 1, OUT, 42), f(HOME + 800, 1, 0, 1, undefined, 42), f(L, 1, 0, 1, undefined, 42)],
    },
    // Tarefa — 01 Passos
    { style: band(0, 183), img: imgTask1, frames: [...opened(S1, 0), ...cleared(CLEAR)] },
    { style: band(183, 690), img: imgTask1, frames: [...opened(S1, 80), ...cleared(CLEAR)] },
    { style: band(690, H), img: imgTask1, frames: [...opened(S1, 160), ...cleared(CLEAR)] },
    // each tap checks its step: the row turns to the checked one…
    ...ROWS.map(([a, b], i): N => ({
      style: band(a, b),
      img: imgTask2,
      frames: [f(0, 0), f(STEPS[i] + 90, 0, 0, 1, STD), f(STEPS[i] + 260, 1), ...cleared(CLEAR)],
    })),
    // …and its button pops
    ...BTN.map((y, i): N => ({
      style: { ...screen(329, y, 40, 40), overflow: "hidden", borderRadius: "9999px" },
      img: imgTask2,
      imgStyle: { left: pc(-329, 40), top: pc(-y, 40), width: pc(W, 40), height: pc(H, 40) },
      frames: [
        at(0, { opacity: 0, transform: "scale(0.82)" }),
        at(STEPS[i] + 90, { opacity: 0, transform: "scale(0.82)" }, OUT),
        at(STEPS[i] + 300, { opacity: 1, transform: "scale(1.08)" }, STD),
        at(STEPS[i] + 480, { opacity: 1, transform: "scale(1)" }),
        at(CLEAR, { opacity: 1, transform: "scale(1)" }, FADE),
        at(CLEAR + 240, { opacity: 0, transform: "scale(1)" }),
        at(L, { opacity: 0, transform: "scale(1)" }),
      ],
    })),
    // Tarefa — 03 Concluída, with its confetti falling through
    ...([[0, 215, 0], [215, 722, 80], [722, H, 160]] as const).map(([a, b, d]): N => ({
      style: band(a, b),
      img: imgTask3,
      frames: [...opened(T3, d), ...cleared(OUT3)],
    })),
    // confetti, drawn here: a burst from under "Tarefa concluída" that opens
    // out, flutters and falls away in about a second and a half
    ...confetti(T3 + 120, L),
  ]

  // the pointer: drags the list up, opens the task, checks the steps,
  // concludes, and goes back Home
  const px: P[] = [
    [0, 300], [300, 300, MX], [1200, 250], [DRAG0, 250, SCROLL], [DRAG1, 250], [2700, 250, MX], [3200, 196],
    [3800, 196, MX], [4800, 349], [5400, 349, MX], [5750, 349], [6150, 349, MX], [6500, 349], [6900, 349, MX], [7250, 349],
    [7650, 349, MX], [8150, 196.5], [8700, 196.5, MX], [9600, 232], [10300, 232, MX], [10900, 196.5],
    [11400, 196.5, MX], [12200, 300],
  ]
  const py: P[] = [
    [0, 760], [300, 760, MY], [1200, 640], [DRAG0, 640, SCROLL], [DRAG1, 640 - S], [2700, 640 - S, MY], [3200, 663],
    [3800, 663, MY], [4800, BTN[0] + 20], [5400, BTN[0] + 20, MY], [5750, BTN[1] + 20], [6150, BTN[1] + 20, MY], [6500, BTN[2] + 20],
    [6900, BTN[2] + 20, MY], [7250, BTN[3] + 20], [7650, BTN[3] + 20, MY], [8150, 784], [8700, 784, MY], [9600, 700],
    [10300, 700, MY], [10900, 784], [11400, 784, MY], [12200, 760],
  ]
  nodes.push(
    pointer(
      px,
      py,
      [op(0, 0), op(300, 0, OUT), op(650, 1), op(11700, 1, FADE), op(12100, 0)],
      [
        { hover: 1250, press: 1400, release: DRAG1, leave: 2650 },
        { hover: 3150, press: 3300, leave: 3650 },
        { hover: 4850, press: STEPS[0], leave: 5300 },
        { hover: 5700, press: STEPS[1], leave: 6050 },
        { hover: 6450, press: STEPS[2], leave: 6800 },
        { hover: 7200, press: STEPS[3], leave: 7550 },
        { hover: 8100, press: DONE, leave: 8600 },
        { hover: 10850, press: BACKTAP, leave: 11350 },
      ],
      L,
    ),
  )
  // the loop closes through black, and opens on the Home again
  nodes.push({ style: { ...fill, background: "#000" }, frames: [op(0, 1, FADE), op(450, 0), op(LOOP, 0, FADE), op(L - 120, 1), op(L, 1)] })
  return { loop: L, rest: 600, nodes, bg: "#000", round: true }
})()

// ── icons: one at a time lights up ───────────────────────────────────────────
// The spark of the reference: near-white lilac at the top, most saturated at
// the middle (in turn blue, red-pink, yellow and green: the four quadrants of
// the Mood Meter), then a sharp step down to a dimmer — but still clearly
// visible on the #131313 slide — tone below.
const SPARK = {
  blue: [[0, "#FBF2FF", 1], [0.18, "#E4CCFF", 1], [0.32, "#B99EFF", 1], [0.44, "#79A6FF", 1], [0.5, "#3D96FF", 1], [0.52, "#3474DC", 0.66], [0.75, "#2A5DB8", 0.54], [1, "#244E9E", 0.46]],
  magenta: [[0, "#FFF2F8", 1], [0.18, "#F9CCEA", 1], [0.32, "#EBA1DC", 1], [0.44, "#FF7898", 1], [0.5, "#FF5468", 1], [0.52, "#D84A5E", 0.66], [0.75, "#B73E52", 0.54], [1, "#983447", 0.46]],
  yellow: [[0, "#FFFBEF", 1], [0.18, "#FFF0C9", 1], [0.32, "#FFDF94", 1], [0.44, "#FFC955", 1], [0.5, "#FFB531", 1], [0.52, "#D99A2A", 0.66], [0.75, "#B88124", 0.54], [1, "#976A1E", 0.46]],
  green: [[0, "#F1FFF5", 1], [0.18, "#CDF5DA", 1], [0.32, "#A0E9BC", 1], [0.44, "#5FD993", 1], [0.5, "#3CC45A", 1], [0.52, "#35A852", 0.66], [0.75, "#2D8E46", 0.54], [1, "#25743B", 0.46]],
} as const
type Tone = keyof typeof SPARK
const TONES: Tone[] = ["blue", "magenta", "yellow", "green"]
// a faint halo in the spark's top colour, so it reads on the grey slide
const SPARK_GLOW: Record<Tone, string> = {
  blue: "rgba(160,150,255,0.45)",
  magenta: "rgba(255,140,190,0.45)",
  yellow: "rgba(255,215,130,0.45)",
  green: "rgba(140,230,170,0.45)",
}

const icons: Demo = (() => {
  const STEP = 1500
  const order = ["check-circle", "heart", "zap", "moon", "target", "smile", "calendar", "activity"]
  const L = order.length * STEP + 400
  const GROW = 104 / 44
  const svg = (paths: string[], stroke: string, width: number, defs?: ReactNode) => (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", overflow: "visible" }}>
      {defs}
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
  const nodes = ICONS.map(([name, paths], i): N => {
    const cx = 317 + 240 * (i % 6)
    const cy = 398 + 270 * Math.floor(i / 6)
    const k = order.indexOf(name)
    const gray = svg(paths, "#6B6F76", 1.6)
    if (k < 0) return { style: slide(cx - 22, cy - 22, 44, 44), svg: gray }
    const t = k * STEP
    const id = `mf-spark-${name}`
    const tone = TONES[k % TONES.length]
    const stops = SPARK[tone]
    const lit = svg(
      paths,
      `url(#${id})`,
      1.6,
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="22">
          {stops.map(([o, c, a]) => (
            <stop key={o} offset={o} stopColor={c} stopOpacity={a} />
          ))}
        </linearGradient>
      </defs>,
    )
    const s = (v: number) => ({ transform: `scale(${v})` })
    const lift = (a: number, b: number): F[] => [op(0, a), op(t, a, STD), op(t + 420, b), op(t + 1150, b, STD), op(t + 1600, a), op(L, a)]
    return {
      style: slide(cx - 22, cy - 22, 44, 44),
      frames: [at(0, s(1)), at(t, s(1), OUT), at(t + 520, s(GROW)), at(t + 1150, s(GROW), STD), at(t + 1650, s(1)), at(L, s(1))],
      kids: [
        { style: fill, svg: gray, frames: lift(1, 0) },
        { style: { ...fill, filter: `drop-shadow(0 0 1.5px ${SPARK_GLOW[tone]})` }, svg: lit, frames: lift(0, 1) },
      ],
    }
  })
  return { loop: L, rest: 700, nodes, bg: "#131313" }
})()

const demos: Record<MindflowKind, Demo> = { "mf-nav": nav, "mf-mood": mood, "mf-task": task, "mf-icons": icons }

// ── player (as in MetroDemo) ─────────────────────────────────────────────────
function toKeyframes(frames: F[], loop: number): Keyframe[] {
  return frames.map(({ t, e, ...props }) => ({ ...props, offset: t / loop, easing: e ?? "linear" }))
}

export default function MindflowDemo({
  kind,
  armed,
  playing,
}: {
  kind: MindflowKind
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
    // paused on a resting frame until asked to play; with reduced motion it
    // simply stays there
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
            style={n.imgStyle}
          />
        )}
        {n.svg}
        {n.kids && render(n.kids)}
      </div>
    ))
  return (
    <div
      ref={root}
      className="absolute inset-0 overflow-hidden"
      style={{
        visibility: ready ? "visible" : "hidden",
        background: demo.bg,
        containerType: "size",
        clipPath: demo.round ? `inset(0 round ${(48 / W) * 100}% / ${(48 / H) * 100}%)` : undefined,
      }}
    >
      {render(demo.nodes)}
    </div>
  )
}
