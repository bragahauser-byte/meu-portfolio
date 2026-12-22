import {
  Fragment,
  useState,
  useEffect,
  useLayoutEffect,
  useCallback,
  useRef,
} from "react"
import type { CSSProperties, ReactNode, RefObject } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import seo from "./seo.json"
import AboutPage from "./about/AboutPage"
import type { AboutView } from "./about/AboutPage"

// ── Home carousel images ──────────────────────────────────────────────────────
import imgC0 from "@/imports/Playstation/01.webp"
import imgC1 from "@/imports/Playstation/card-2.webp"
import imgC2 from "@/imports/Decolar/card-1.webp"
import imgC3 from "@/imports/Decolar/card-2.webp"
import imgC4 from "@/imports/Decolar/card-3.webp"
import imgC5 from "@/imports/Soundroom/card-1.webp"
import imgPedroC1 from "@/imports/PedroBraga/card-1.webp"
import imgMaluC1 from "@/imports/MaluRoque/card-1.webp"
import vidMaluWebm from "@/imports/MaluRoque/navegacao.webm"
import vidMaluMp4 from "@/imports/MaluRoque/navegacao.mp4"
import vidMetroWebm from "@/imports/Metro/mapa.webm"
import vidMetroMp4 from "@/imports/Metro/mapa.mp4"

// ── Playstation detail ────────────────────────────────────────────────────────
import imgPS1 from "@/imports/Playstation/01.webp"
import imgPS2 from "@/imports/Playstation/02.webp"
import imgPS3 from "@/imports/Playstation/03.webp"
import imgPS4 from "@/imports/Playstation/04.webp"
import imgPS5 from "@/imports/Playstation/05.webp"
import imgPS6 from "@/imports/Playstation/06.webp"

// ── Decolar detail ────────────────────────────────────────────────────────────
import imgDec1 from "@/imports/Decolar/01.webp"
import imgDec2 from "@/imports/Decolar/02.webp"
import imgDec3 from "@/imports/Decolar/03.webp"
import imgDec4 from "@/imports/Decolar/04.webp"
import imgDec5 from "@/imports/Decolar/05.webp"
import imgDec6 from "@/imports/Decolar/06.webp"
import imgDec7 from "@/imports/Decolar/07.webp"
import imgDec8 from "@/imports/Decolar/08.webp"
import imgDec9 from "@/imports/Decolar/09.webp"
import imgDec10 from "@/imports/Decolar/10.webp"

import MetroDemo, { type DemoKind } from "./MetroDemo"
import MindflowDemo, { type MindflowKind } from "./MindflowDemo"

// ── Mindflow detail ───────────────────────────────────────────────────────────
import imgMf1Pt from "@/imports/Mindflow/01.webp"
import imgMf1En from "@/imports/Mindflow/en/01.webp"
import imgMf2 from "@/imports/Mindflow/02.webp"
import imgMf3Pt from "@/imports/Mindflow/03.webp"
import imgMf3En from "@/imports/Mindflow/en/03.webp"
import imgMfC1Pt from "@/imports/Mindflow/card-1.webp"
import imgMfC1En from "@/imports/Mindflow/en/card-1.webp"
import imgMf4Pt from "@/imports/Mindflow/04.webp"
import imgMf4En from "@/imports/Mindflow/en/04.webp"
import imgMf5Pt from "@/imports/Mindflow/05.webp"
import imgMf5En from "@/imports/Mindflow/en/05.webp"
import imgMf6Pt from "@/imports/Mindflow/06.webp"
import imgMf6En from "@/imports/Mindflow/en/06.webp"
import imgMf7Pt from "@/imports/Mindflow/07.webp"
import imgMf7En from "@/imports/Mindflow/en/07.webp"
import imgMf8 from "@/imports/Mindflow/08.webp"
import imgMf9Pt from "@/imports/Mindflow/09.webp"
import imgMf9En from "@/imports/Mindflow/en/09.webp"
// the app's screens in the visitor's language: Portuguese for pt-BR, English otherwise
const mfPT = locale === "pt-BR"
const [imgMf1, imgMf3, imgMfC1, imgMf4, imgMf5, imgMf6, imgMf7, imgMf9] = mfPT
  ? [imgMf1Pt, imgMf3Pt, imgMfC1Pt, imgMf4Pt, imgMf5Pt, imgMf6Pt, imgMf7Pt, imgMf9Pt]
  : [imgMf1En, imgMf3En, imgMfC1En, imgMf4En, imgMf5En, imgMf6En, imgMf7En, imgMf9En]

// ── São Paulo Metro detail ────────────────────────────────────────────────────
import imgMt1Pt from "@/imports/Metro/01.webp"
import imgMtC1 from "@/imports/Metro/card-1.webp"
import imgMt2Pt from "@/imports/Metro/02.webp"
import imgMt3Pt from "@/imports/Metro/03.webp"
import imgMt4Pt from "@/imports/Metro/04.webp"
import imgMt5 from "@/imports/Metro/05.webp"
import imgMt6Pt from "@/imports/Metro/06.webp"
import imgMt7Pt from "@/imports/Metro/07.webp"
import imgMt8Pt from "@/imports/Metro/08.webp"
import imgMt1En from "@/imports/Metro/en/01.webp"
import imgMt2En from "@/imports/Metro/en/02.webp"
import imgMt3En from "@/imports/Metro/en/03.webp"
import imgMt4En from "@/imports/Metro/en/04.webp"
import imgMt6En from "@/imports/Metro/en/06.webp"
import imgMt7En from "@/imports/Metro/en/07.webp"
import imgMt8En from "@/imports/Metro/en/08.webp"
import imgMt1Es from "@/imports/Metro/es/01.webp"
import imgMt2Es from "@/imports/Metro/es/02.webp"
import imgMt3Es from "@/imports/Metro/es/03.webp"
import imgMt4Es from "@/imports/Metro/es/04.webp"
import imgMt6Es from "@/imports/Metro/es/06.webp"
import imgMt7Es from "@/imports/Metro/es/07.webp"
import imgMt8Es from "@/imports/Metro/es/08.webp"
// the app's screens in the visitor's language: Portuguese for pt-BR, Spanish
// (Argentina) for es-AR, English for everything else (French included). The
// map recording (05) and the home card are the live app, in Portuguese.
const mtLang = locale === "pt-BR" ? "pt" : locale === "es-AR" ? "es" : "en"
const [imgMt1, imgMt2, imgMt3, imgMt4, imgMt6, imgMt7, imgMt8] = {
  pt: [imgMt1Pt, imgMt2Pt, imgMt3Pt, imgMt4Pt, imgMt6Pt, imgMt7Pt, imgMt8Pt],
  en: [imgMt1En, imgMt2En, imgMt3En, imgMt4En, imgMt6En, imgMt7En, imgMt8En],
  es: [imgMt1Es, imgMt2Es, imgMt3Es, imgMt4Es, imgMt6Es, imgMt7Es, imgMt8Es],
}[mtLang]

// ── Soundroom detail ──────────────────────────────────────────────────────────
import imgSnd1 from "@/imports/Soundroom/01.webp"
import imgSnd2 from "@/imports/Soundroom/02.webp"
import imgSnd3 from "@/imports/Soundroom/03.webp"
import imgSnd4 from "@/imports/Soundroom/04.webp"
import imgSnd5 from "@/imports/Soundroom/05.webp"
import imgSnd6 from "@/imports/Soundroom/06.webp"
import { responsive } from "./responsive"
import { t, locale, type HeroWord } from "./i18n"

// ── Types & data ──────────────────────────────────────────────────────────────
// Aviva is off the site for now (dec/2026): its images stay in src/imports/Aviva
// and the commit that removed it can be reverted to bring it back.
type ProjectId = "playstation" | "decolar" | "metro" | "mindflow" | "soundroom"

// A screen recording placed inside the flat screen of a mockup image.
// The recordings show the 1067.43×690 prototype screen centred on a #2C2C2C
// canvas; only that screen is shown, cropped exactly, on top of the same
// screen in the still image (which stays underneath as its poster).
type ScreenVideo = {
  // a recording, or "demo": an animation built in code (src/MetroDemo.tsx,
  // src/MindflowDemo.tsx)
  src?: string
  // the same recording in VP9/WebM: smaller, used wherever it plays; src
  // (H.264/MP4) stays as the fallback for Safari versions without WebM
  webm?: string
  demo?: DemoKind | MindflowKind
  // the image's own aspect ratio (width / height)
  frame: number
  // the screen inside the image, in % of the image: left, top, width, height
  rect: [number, number, number, number]
  // the screen inside the recording, in px: x, y, width, height
  crop: [number, number, number, number]
  // the recording's size in px
  size: [number, number]
  // corner radius of the screen, as a fraction of its width (phone screens)
  radius?: number
}

// The Metro walkthroughs are animated in code from the 393×852 screens
// (src/MetroDemo.tsx), not recordings: crop and size are the screen itself.
// The real recording of the live map on a phone (393×852 at 3x, encoded at
// 786×1704), with the same cursor as the demos (MetroDemo): zoom and drag,
// search Luz, Esquemático | Geográfico, Rotas até aqui, the route in
// Esquemático. No footer in the recording; the screen keeps the Figma margins
// (60 top, 16 sides, 40 bottom), on the same grey slide as 01/04, no frame.
const metroMapVideo = {
  src: vidMetroMp4,
  webm: vidMetroWebm,
  crop: [0, 0, 786, 1704] as [number, number, number, number],
  size: [786, 1704] as [number, number],
  radius: 32 / 393,
}

const metroVideo = {
  demo: "ticket" as DemoKind,
  crop: [0, 0, 393, 852] as [number, number, number, number],
  size: [393, 852] as [number, number],
  radius: 32 / 393,
}

// Mindflow: the slide demos cover the whole 1834×1606 slide; the task demo
// sits on the phone screen (393×852 at 720.5,377 on its slide, as Metro's)
const mindflowSlide = (demo: MindflowKind): ScreenVideo => ({
  demo,
  frame: 1834 / 1606,
  rect: [0, 0, 100, 100],
  crop: [0, 0, 1834, 1606],
  size: [1834, 1606],
})

// "bg" marks a mockup slide with a flat background: the mobile gallery shows
// these whole (object-contain, blending into bg) instead of cropping them.
// Full-bleed photos have no bg and are always object-cover.
// Order on the home: Decolar, São Paulo Metro, Maria Luiza Roque (site),
// Mindflow, Pedro Braga (site), PlayStation, Soundroom.
// The two phone walkthroughs use their project's first slide (one 393×852
// phone on the 1834×1606 slide) cropped around its centre, so the phone shows
// a little larger (CARD_ZOOM) than on the project page.
const CARD_ZOOM = 1.2
const cardCrop = (() => {
  const w = 1834 / CARD_ZOOM
  const h = 1606 / CARD_ZOOM
  return { x: (1834 - w) / 2, y: (1606 - h) / 2, w, h }
})()
// a box of the slide, in % of the cropped card
const onCard = (x: number, y: number, w: number, h: number): [number, number, number, number] => [
  ((x - cardCrop.x) / cardCrop.w) * 100,
  ((y - cardCrop.y) / cardCrop.h) * 100,
  (w / cardCrop.w) * 100,
  (h / cardCrop.h) * 100,
]
// Work shown on the home that lives on its own site: the card is a link that
// opens the site in a new tab, with no case study or route here.
type SiteId = "phbraga" | "maluroque"
const sites: Record<SiteId, { href: string }> = {
  phbraga: { href: "https://phbraga.com.br/" },
  maluroque: { href: "https://maluroque.com.br/" },
}

// The PlayStation slide is the frame every desktop card follows: a 1440×939
// screen drawn 2770×1807 at 450,690 of the 3668×3212 slide, 24 px corners.
const SLIDE = { w: 3668, h: 3212, screen: [450, 690, 2770, 1807] as const, radius: 24 }
const slideScreen: [number, number, number, number] = [
  (SLIDE.screen[0] / SLIDE.w) * 100,
  (SLIDE.screen[1] / SLIDE.h) * 100,
  (SLIDE.screen[2] / SLIDE.w) * 100,
  (SLIDE.screen[3] / SLIDE.h) * 100,
]

// Maria Luiza Roque: a real walkthrough of maluroque.com.br (post-its, the
// dancing name, the passage to the other side, the notebook cards), recorded
// at 1440×939 and encoded at 1600×1044, on the site's own cream (--creme-2).
const maluVideo: ScreenVideo = {
  src: vidMaluMp4,
  webm: vidMaluWebm,
  frame: SLIDE.w / SLIDE.h,
  rect: slideScreen,
  crop: [0, 0, 1600, 1044],
  size: [1600, 1044],
  radius: SLIDE.radius / SLIDE.screen[2],
}

// Which picture an image shows, and how much closer it is cropped than the
// project's own slide: a home card made from a slide is the same picture.
type Picture = { src: string; zoom: number }

type CarouselItem = {
  img: string
  bg?: string
  // the project slide this card shows, when its file is another export of it
  slide?: Picture
  // photographs have no bg: their average colour, used only while flying
  tone?: string
  video?: ScreenVideo
} & ({ project: ProjectId; site?: never } | { site: SiteId; project?: never })

const itemTitle = (item: CarouselItem) =>
  item.site ? t.home.sites[item.site].title : projects[item.project].title
const itemAlt = (item: CarouselItem) =>
  item.site
    ? t.alt(t.home.sites[item.site].title, t.home.sites[item.site].subtitle)
    : t.alt(projects[item.project].title, projects[item.project].subtitle)

const carouselItems: CarouselItem[] = [
  { img: imgC2, project: "decolar", bg: "#F4F5F0", slide: { src: imgDec2, zoom: 1 } },
  { img: imgC3, project: "decolar", tone: "#99604A", slide: { src: imgDec5, zoom: 1 } },
  { img: imgC4, project: "decolar", bg: "#F4F5F0", slide: { src: imgDec6, zoom: 1 } },
  {
    img: imgMtC1,
    project: "metro",
    bg: "#EBEBEB",
    slide: { src: imgMt5, zoom: CARD_ZOOM },
    // the map recording on the phone screen of the slide: 393×852 at 720,377 (of 1834×1606)
    video: { ...metroMapVideo, frame: cardCrop.w / cardCrop.h, rect: onCard(720, 377, 393, 852) },
  },
  { img: imgMaluC1, site: "maluroque", bg: "#F4EDDB", video: maluVideo },
  {
    img: imgMfC1,
    project: "mindflow",
    bg: "#131313",
    slide: { src: imgMf3, zoom: CARD_ZOOM },
    // the Mood Meter demo covers the whole slide
    video: { ...mindflowSlide("mf-mood"), frame: cardCrop.w / cardCrop.h, rect: onCard(0, 0, 1834, 1606) },
  },
  // the real home of phbraga.com.br over an editorial photograph made for it
  { img: imgPedroC1, site: "phbraga" },
  { img: imgC0, project: "playstation", bg: "#0B0C10" },
  { img: imgC1, project: "playstation", tone: "#6C788C", slide: { src: imgPS2, zoom: 1 } },
  { img: imgC5, project: "soundroom", bg: "#0B0C10", slide: { src: imgSnd1, zoom: 1 } },
]
const cardPicture = (item: CarouselItem): Picture => item.slide ?? { src: item.img, zoom: 1 }

// closes the Metro text, in grey, with its external links
const ext = "text-secondary underline underline-offset-[3px] decoration-1 transition-colors hover:text-[var(--link-hover)] focus-visible:text-[var(--link-hover)]"
const metroNote = (
  <div className="type-body m-0 text-secondary [word-break:break-word]">
    <p className="m-0">
      {t.projects.metro.note.before}
      <a className={ext} href="https://work.co/clients/mta/" target="_blank" rel="noopener noreferrer">
        {t.projects.metro.note.link}
      </a>
      {t.projects.metro.note.after}
    </p>
    <p className="m-0 mt-[28px]">
      <a
        className={ext}
        href="https://bragahauser-byte.github.io/metro-sp/?v=-46.6562%2C-23.5663%2C11.5"
        target="_blank"
        rel="noopener noreferrer"
      >
        {t.projects.metro.note.beta}
      </a>
    </p>
  </div>
)

// closes the Mindflow text: the people who made it with me
const mindflowNote = (
  <div className="type-body m-0 text-secondary [word-break:break-word]">
    <p className="m-0">
      {t.projects.mindflow.note.before}
      {t.projects.mindflow.note.people.map(([name, href], i, all) => (
        <Fragment key={href}>
          <a className={ext} href={href} target="_blank" rel="noopener noreferrer">
            {name}
          </a>
          {i < all.length - 2 ? ", " : i === all.length - 2 ? t.projects.mindflow.note.and : ""}
        </Fragment>
      ))}
      {t.projects.mindflow.note.after}
    </p>
  </div>
)

const projects: Record<ProjectId, {
  title: string
  subtitle: string
  paragraphs: string[]
  // shown after the paragraphs, e.g. a note with outside links
  note?: ReactNode
  images: string[]
  // background of the first image: what the card opens onto when the pictures differ
  tone: string
  // screen recordings layered on top of some images, by image index
  videos?: Record<number, ScreenVideo>
  // where the cover crop is anchored, by image index (default: center).
  // Slides whose phone bleeds off the bottom keep their top margin with "top".
  positions?: Record<number, string>
  shortText?: boolean
}> = {
  decolar: {
    title: t.projects.decolar.title,
    subtitle: t.projects.decolar.subtitle,
    paragraphs: t.projects.decolar.paragraphs,
    tone: "#E8E8E8",
    images: [
      imgDec1,
      imgDec2,
      imgDec3,
      imgDec4,
      imgDec5,
      imgDec6,
      imgDec7,
      imgDec8,
      imgDec9,
      imgDec10,
    ],
  },
  metro: {
    title: t.projects.metro.title,
    subtitle: t.projects.metro.subtitle,
    paragraphs: t.projects.metro.paragraphs,
    note: metroNote,
    tone: "#EBEBEB",
    // Two acts, ticket and top-up first, then the map, alternating scale and
    // background (one phone, three, a component up close), as Paravela does.
    // map act: the three still screens (search, routes, trip details) first,
    // then the live map working (the recording) below them
    images: [imgMt1, imgMt2, imgMt3, imgMt4, imgMt6, imgMt5, imgMt7, imgMt8],
    // 02 · ticket: enlarged phone bleeding off the bottom
    positions: { 1: "top" },
    videos: {
      // 01 · overview: the phone screen, 393×852 at 720,377 on the 1834×1606 slide
      0: {
        ...metroVideo,
        frame: 1834 / 1606,
        rect: [(720 / 1834) * 100, (377 / 1606) * 100, (393 / 1834) * 100, (852 / 1606) * 100],
      },
      // 04 · Home → Rotas (04.1 Mapa — Rede) → × → Home, the phone at the same spot
      3: {
        ...metroVideo,
        demo: "routes",
        frame: 1834 / 1606,
        rect: [(720 / 1834) * 100, (377 / 1606) * 100, (393 / 1834) * 100, (852 / 1606) * 100],
      },
      // 06 · the live map recording (05.png), under the three still screens
      5: {
        ...metroMapVideo,
        frame: 1834 / 1606,
        rect: [(720 / 1834) * 100, (377 / 1606) * 100, (393 / 1834) * 100, (852 / 1606) * 100],
      },
    },
  },
  mindflow: {
    title: t.projects.mindflow.title,
    subtitle: t.projects.mindflow.subtitle,
    paragraphs: t.projects.mindflow.paragraphs,
    note: mindflowNote,
    tone: "#131313",
    // Mood Meter → Home → navbar → adapted Homes → new task → complete a task
    // → history → icons → settings
    images: [imgMf3, imgMf1, imgMf2, imgMf4, imgMf5, imgMf6, imgMf7, imgMf8, imgMf9],
    videos: {
      0: mindflowSlide("mf-mood"),
      2: mindflowSlide("mf-nav"),
      5: {
        demo: "mf-task",
        frame: 1834 / 1606,
        rect: [(720.5 / 1834) * 100, (377 / 1606) * 100, (393 / 1834) * 100, (852 / 1606) * 100],
        crop: [0, 0, 393, 852],
        size: [393, 852],
        radius: 48 / 393,
      },
      7: mindflowSlide("mf-icons"),
    },
  },
  playstation: {
    title: t.projects.playstation.title,
    subtitle: t.projects.playstation.subtitle,
    paragraphs: t.projects.playstation.paragraphs,
    tone: "#0B0C10",
    images: [imgPS1, imgPS2, imgPS3, imgPS4, imgPS5, imgPS6],
  },
  soundroom: {
    title: t.projects.soundroom.title,
    subtitle: t.projects.soundroom.subtitle,
    paragraphs: t.projects.soundroom.paragraphs,
    tone: "#0A0C10",
    images: [imgSnd1, imgSnd2, imgSnd3, imgSnd4, imgSnd5, imgSnd6],
  },
}

// ── Shared media-query hook ───────────────────────────────────────────────────
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  )

  useEffect(() => {
    const mq = window.matchMedia(query)
    const update = () => setMatches(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [query])

  return matches
}

// Hover-only affordances (the site cursor lives in src/cursor.tsx) only
// make sense on pointer devices with real hover: on touch, there is no
// mouseleave when a finger lifts, so they would stay stuck floating at the
// last tap position. Callers gate rendering on this and fall back to the
// browser's normal cursor.
function useHasHover() {
  return useMediaQuery("(hover: hover) and (pointer: fine)")
}

// The scroll-controlled project navigation and the vertical gallery are two
// different interactions for the same data — this is the single switch
// between them, matching the `lg` (1024px) Tailwind breakpoint used for the
// rest of the responsive layout.
function useIsDesktop() {
  return useMediaQuery("(min-width: 1024px)")
}

function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)")
}

// ── Screen recordings inside mockups ──────────────────────────────────────────
// Sits over an <img> that fills the same box with object-fit cover/contain.
// The wrapper is a size container, so the inner box reproduces exactly the
// rectangle the image is drawn into (cqw/cqh), and the video is placed in %
// of that rectangle: it stays locked to the screen at any size and is never
// stretched, because the cropped screen keeps the recording's proportions.
// Only one recording plays at a time: the most visible one. Every
// MockupVideo reports how much of it is on screen; the bus elects a leader.
// On phones several short slides are fully on screen at once (two at ratio 1):
// among the nearly as visible ones (within 0.15) the leader is the one nearest
// the middle of the screen, re-elected while scrolling, so the recording the
// visitor is looking at is the one that plays.
const videoBus = {
  ratios: new Map<number, number>(),
  els: new Map<number, HTMLElement>(),
  leader: -1,
  subs: new Set<() => void>(),
  next: 1,
  frame: 0,
  set(id: number, r: number, el?: HTMLElement | null) {
    if (r > 0) {
      this.ratios.set(id, r)
      if (el) this.els.set(id, el)
    } else {
      this.ratios.delete(id)
      this.els.delete(id)
    }
    this.elect()
  },
  elect() {
    let top = 0
    this.ratios.forEach((v) => (top = Math.max(top, v)))
    let best = -1
    let bestD = Infinity
    const mid = window.innerHeight / 2
    this.ratios.forEach((v, k) => {
      if (v < top - 0.15) return
      const r = this.els.get(k)?.getBoundingClientRect()
      const d = r ? Math.abs(r.top + r.height / 2 - mid) : 0
      if (d < bestD - 0.5) {
        best = k
        bestD = d
      }
    })
    if (best !== this.leader) {
      this.leader = best
      this.subs.forEach((f) => f())
    }
  },
  // scrolling (window or the case overlay) re-elects, once a frame, only
  // while there is more than one candidate
  onScroll() {
    if (videoBus.ratios.size < 2 || videoBus.frame) return
    videoBus.frame = requestAnimationFrame(() => {
      videoBus.frame = 0
      videoBus.elect()
    })
  },
}
if (typeof document !== "undefined") {
  document.addEventListener("scroll", videoBus.onScroll, { capture: true, passive: true })
}

// VP9/WebM where the browser plays it, H.264/MP4 everywhere else
let webmOk: boolean | undefined
const videoSource = (v: ScreenVideo) => {
  if (v.webm) {
    webmOk ??= document.createElement("video").canPlayType('video/webm; codecs="vp9"') === "probably"
    if (webmOk) return v.webm
  }
  return v.src
}

function MockupVideo({
  video,
  fit,
  playing = true,
}: {
  video: ScreenVideo
  fit: "cover" | "contain"
  playing?: boolean
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const reduceMotion = usePrefersReducedMotion()
  // near: within about a screen of the viewport → attach the source and fetch
  // metadata only. inView: at least a quarter on screen → play. Leaving pauses.
  // Nothing is downloaded for recordings the visitor never gets close to.
  const [near, setNear] = useState(false)
  const [inView, setInView] = useState(false)
  const [ratio, setRatio] = useState(0)
  const idRef = useRef(0)
  if (!idRef.current) idRef.current = videoBus.next++
  const [leader, setLeader] = useState(videoBus.leader)
  useEffect(() => {
    const on = () => setLeader(videoBus.leader)
    videoBus.subs.add(on)
    return () => {
      videoBus.subs.delete(on)
      videoBus.set(idRef.current, 0)
    }
  }, [])

  useEffect(() => {
    const el = boxRef.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true)
      setInView(true)
      return
    }
    const nearIO = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true)
      },
      { rootMargin: "35% 25% 35% 25%" },
    )
    const viewIO = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting && e.intersectionRatio >= 0.25)
        setRatio(e.isIntersecting ? e.intersectionRatio : 0)
      },
      { threshold: [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1] },
    )
    nearIO.observe(el)
    viewIO.observe(el)
    return () => {
      nearIO.disconnect()
      viewIO.disconnect()
    }
  }, [])

  // the source is attached only once the recording is close AND its slide is
  // the active one (stacked, faded-out slides are "in view" too); after that
  // it stays attached so scrolling back doesn't refetch
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (near && playing) setArmed(true)
  }, [near, playing])
  useEffect(() => {
    videoBus.set(idRef.current, playing && armed && inView ? ratio : 0, boxRef.current)
  }, [playing, armed, inView, ratio])
  const shouldPlay = playing && inView && armed && !reduceMotion && leader === idRef.current
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!shouldPlay) {
      if (!el.paused) el.pause()
      return
    }
    // start only with enough buffered to play through: starting on the first
    // bytes made the long recordings freeze for a moment in their first seconds
    if (el.readyState >= 4) {
      el.play().catch(() => undefined)
      return
    }
    const go = () => el.play().catch(() => undefined)
    el.addEventListener("canplaythrough", go, { once: true })
    return () => el.removeEventListener("canplaythrough", go)
  }, [shouldPlay])

  // pause while the tab is hidden
  useEffect(() => {
    const on = () => {
      const el = ref.current
      if (!el) return
      if (document.hidden) el.pause()
      else if (shouldPlay) el.play().catch(() => undefined)
    }
    document.addEventListener("visibilitychange", on)
    return () => document.removeEventListener("visibilitychange", on)
  }, [shouldPlay])

  const [l, t, w, h] = video.rect
  const [cx, cy, cw, ch] = video.crop
  const [vw, vh] = video.size
  const ar = video.frame
  const boxW =
    fit === "cover"
      ? `max(100cqw, calc(100cqh * ${ar}))`
      : `min(100cqw, calc(100cqh * ${ar}))`

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ containerType: "size" }}
    >
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: boxW,
          aspectRatio: String(ar),
          transform: "translate(-50%, -50%)",
        }}
      >
        <div
          className="absolute overflow-hidden"
          style={{
            left: `${l}%`,
            top: `${t}%`,
            width: `${w}%`,
            height: `${h}%`,
            // circular corners: % of the width horizontally, of the height vertically
            borderRadius: video.radius
              ? `${video.radius * 100}% / ${video.radius * 100 * ((w * ar) / h)}%`
              : undefined,
          }}
        >
          {video.demo?.startsWith("mf-") ? (
            <MindflowDemo kind={video.demo as MindflowKind} armed={armed} playing={shouldPlay} />
          ) : video.demo ? (
            <MetroDemo kind={video.demo as DemoKind} armed={armed} playing={shouldPlay} />
          ) : (
          <video
            ref={ref}
            src={armed ? videoSource(video) : undefined}
            muted
            loop
            playsInline
            disablePictureInPicture
            // no autoplay attribute: playback is driven by visibility (above)
            preload={armed ? (shouldPlay ? "auto" : "metadata") : "none"}
            className="absolute max-w-none"
            style={{
              left: `${(-cx / cw) * 100}%`,
              top: `${(-cy / ch) * 100}%`,
              width: `${(vw / cw) * 100}%`,
              height: `${(vh / ch) * 100}%`,
            }}
          />
          )}
        </div>
      </div>
    </div>
  )
}

// ── Home page ─────────────────────────────────────────────────────────────────
// Words (not lines) are the animated unit: after fonts load we measure which
// visual line each word landed on and stagger by line. "Work & Co" is a single
// unbreakable unit and carries its trailing comma outside the link.
const heroWords: HeroWord[] = t.hero

const footerLinks = [
  { label: "Linkedin", href: "https://www.linkedin.com/in/gabriel-bragaa/" },
  { label: "Medium", href: "https://medium.com/@bragahauser" },
  { label: "Github", href: "https://github.com/bragahauser-byte" },
]

// Where a desktop project transition starts: the on-screen box of the image
// being flown, a still copy of what it shows and which picture that is.
type FlightOrigin = { rect: DOMRect; layer: HTMLElement; picture: Picture }

// A still copy of an image and whatever plays over it (recording or coded
// demo), exactly as it looks right now, so taking off never jumps from the
// frame on screen back to the poster underneath.
function stillCopy(parts: Element[]): HTMLElement {
  const layer = document.createElement("div")
  layer.style.cssText = "position:absolute;inset:0"
  for (const part of parts) {
    const copy = part.cloneNode(true) as HTMLElement
    copy.style.opacity = "1"
    copy.style.transition = "none"
    const from = [part, ...part.querySelectorAll("*")]
    const to = [copy, ...copy.querySelectorAll("*")]
    for (const a of part.getAnimations({ subtree: true })) {
      const effect = a.effect as KeyframeEffect | null
      const target = effect?.target
      const twin = target && !effect.pseudoElement ? (to[from.indexOf(target)] as HTMLElement | undefined) : undefined
      if (!effect || !target || !twin?.style) continue
      const now = getComputedStyle(target)
      for (const prop of new Set(effect.getKeyframes().flatMap((k) => Object.keys(k)))) {
        if (["offset", "computedOffset", "easing", "composite"].includes(prop)) continue
        const value = now[prop as keyof CSSStyleDeclaration]
        if (typeof value === "string") twin.style.setProperty(prop.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), value)
      }
    }
    from.forEach((el, i) => {
      if (el instanceof HTMLImageElement) (to[i] as HTMLImageElement).loading = "eager"
      if (!(el instanceof HTMLVideoElement)) return
      const still = document.createElement("canvas")
      still.className = el.className
      still.style.cssText = el.style.cssText
      if (el.readyState >= 2) {
        still.width = el.videoWidth
        still.height = el.videoHeight
        still.getContext("2d")?.drawImage(el, 0, 0)
      }
      to[i].replaceWith(still)
    })
    layer.append(copy)
  }
  return layer
}

// the home card on screen: its image and the recording or demo over it
const homeCardParts = () => [...document.querySelectorAll("[data-home-panel] [data-active='true']")]

type EnterPhase = "wait" | "run"

// Safety net: never keep the page hidden longer than this waiting on the font
// and the first image. The entrance must never read as a loading screen.
const ENTER_GATE_TIMEOUT_MS = 700
// Fallback open/close for the project overlay (mobile, direct links, browser
// back): a quick scale + fade.
const TRANSITION_MS = 200
const REDUCED_MOTION_MS = 150

// Desktop scroll between projects: the current image fades out to the dark
// frame (--c-media), then the new one fades in — fade, dark, fade. Input stays
// locked for the whole sequence so a single wheel gesture can't fire more
// than one change.
const SWAP_OUT_MS = 110
const SWAP_IN_MS = 170
const SWAP_LOCK_MS = SWAP_OUT_MS + SWAP_IN_MS

// Desktop home ↔ project: the card grows from the home frame to the project's
// first image (its left edge travels right → left) while the text on the left
// swaps with a short fade.
const FLIGHT_MS = 600
const FLIGHT_EASE = "cubic-bezier(0.6, 0, 0.2, 1)"
// When the incoming text starts fading in, relative to the flight's start.
const FLIGHT_TEXT_IN_MS = 280
// Same picture on both sides: it simply grows; the landing copy settles over
// it at the end. Different pictures: the first leaves, then the second comes
// in together with the text — never one over the other.
const FLIGHT_SETTLE_MS = 220
const FLIGHT_OUT_MS = 220
const FLIGHT_IN_DELAY_MS = 240
const FLIGHT_IN_MS = 340
// never hold the landing longer than this for an image still downloading
const FLIGHT_IMAGE_WAIT_MS = 1500

// Index of the visual line each hero word sits on (0, 1, 2…).
function measureHeroLines(root: HTMLElement | null): number[] {
  if (!root) return []
  let line = -1
  let lastTop = Number.NaN
  return Array.from(root.querySelectorAll<HTMLElement>(".hero-word")).map(
    (el) => {
      if (el.offsetTop !== lastTop) {
        lastTop = el.offsetTop
        line++
      }
      return line
    },
  )
}

// Holds the Home in its hidden "from" state until the font and the first
// panel image are ready (or 0.7 s passes), so the panel never fades in empty
// and the image never "jumps" in afterwards. Then the text on the left and the
// image on the right fade in (index.css, "Entrada da Home"). It plays on every
// full load or reload; the Home stays mounted while projects and the About
// open over it, so ordinary navigation never replays it.
function useHomeEntrance(heroRef: RefObject<HTMLElement | null>) {
  const [phase, setPhase] = useState<EnterPhase>("wait")
  const [lines, setLines] = useState<number[]>([])

  useEffect(() => {
    let cancelled = false

    const fontReady = Promise.all([
      document.fonts?.load('400 16px "PP Neue Montreal"'),
      document.fonts?.ready,
    ]).catch(() => undefined)

    // the same candidate the carousel <img> will pick (srcset + sizes), so
    // this warms the cache instead of downloading the full-size original
    const firstImage = new Image()
    const firstSet = responsive(carouselItems[0].img)
    if (firstSet.srcSet) {
      firstImage.sizes = firstSet.sizes
      firstImage.srcset = firstSet.srcSet
    }
    firstImage.src = carouselItems[0].img
    const imageReady = firstImage.decode().catch(() => undefined)

    const timeout = new Promise<void>((resolve) =>
      setTimeout(resolve, ENTER_GATE_TIMEOUT_MS),
    )

    Promise.race([Promise.all([fontReady, imageReady]), timeout]).then(() => {
      if (cancelled) return
      setLines(measureHeroLines(heroRef.current))
      setPhase("run")
    })

    return () => {
      cancelled = true
    }
  }, [heroRef])

  return { phase, lines }
}

function HomePage({
  onOpenProject,
  onOpenAbout,
  isActive,
  chromeVisible,
  panelHidden,
}: {
  onOpenProject: (id: ProjectId, origin?: FlightOrigin) => void
  onOpenAbout: () => void
  isActive: boolean
  // hero, footer and image counter — faded out while a project is open
  chromeVisible: boolean
  // the image frame itself — hidden while its flying copy is on screen
  panelHidden: boolean
}) {
  const [idx, setIdx] = useState(0)
  // Desktop panel: every image sits in the same spot of the viewport, so the
  // browser's lazy loading never kicks in and all of them (tens of MB) would
  // download at once. Instead each one mounts when it is at most two steps
  // ahead, so the next image is ready before it's needed and the current one
  // never waits in line behind the rest.
  const [reach, setReach] = useState(2)
  useEffect(() => setReach((r) => Math.max(r, idx + 2)), [idx])
  const isNear = (i: number) => i <= reach || Math.abs(i - idx) <= 1
  const heroRef = useRef<HTMLHeadingElement>(null)
  const { phase, lines } = useHomeEntrance(heroRef)
  const hasHover = useHasHover()
  const isDesktop = useIsDesktop()
  // Synchronous lock (not state) so a burst of wheel events arriving in the
  // same tick can never slip past the check before the first one lands.
  const isAnimatingRef = useRef(false)
  const panelRef = useRef<HTMLDivElement>(null)

  const goTo = useCallback((delta: 1 | -1) => {
    if (isAnimatingRef.current) return
    setIdx((current) => {
      const next = Math.min(
        Math.max(current + delta, 0),
        carouselItems.length - 1,
      )
      if (next === current) return current
      isAnimatingRef.current = true
      window.setTimeout(() => {
        isAnimatingRef.current = false
      }, SWAP_LOCK_MS)
      return next
    })
  }, [])

  const goToIndex = useCallback((next: number) => {
    if (isAnimatingRef.current) return
    setIdx((current) => {
      if (next === current) return current
      isAnimatingRef.current = true
      window.setTimeout(() => {
        isAnimatingRef.current = false
      }, SWAP_LOCK_MS)
      return next
    })
  }, [])

  // Desktop-only: one wheel gesture or arrow-key press moves exactly one
  // project, forward or back. Never a free-running or looping carousel.
  useEffect(() => {
    if (!isDesktop || !isActive) return

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return
      e.preventDefault()
      goTo(e.deltaY > 0 ? 1 : -1)
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "PageDown") goTo(1)
      else if (e.key === "ArrowUp" || e.key === "PageUp") goTo(-1)
    }

    window.addEventListener("wheel", handleWheel, { passive: false })
    window.addEventListener("keydown", handleKey)
    return () => {
      window.removeEventListener("wheel", handleWheel)
      window.removeEventListener("keydown", handleKey)
    }
  }, [isDesktop, isActive, goTo])

  const activeProject = carouselItems[idx].project
  const activeSite = carouselItems[idx].site

  // the project's first image is ready before its card is clicked
  useEffect(() => {
    if (!isDesktop || !isActive || !activeProject) return
    const timer = window.setTimeout(() => {
      const first = projects[activeProject].images[0]
      const img = new Image()
      img.fetchPriority = "low"
      const set = responsive(first)
      if (set.srcSet) {
        img.sizes = set.sizes
        img.srcset = set.srcSet
      }
      img.src = first
    }, SWAP_LOCK_MS)
    return () => window.clearTimeout(timer)
  }, [isDesktop, isActive, activeProject])

  const openActive = () => {
    // a site card is a real link (the <a> over the panel) and opens itself
    if (!activeProject) return
    const rect = panelRef.current?.getBoundingClientRect()
    onOpenProject(
      activeProject,
      rect
        ? { rect, layer: stillCopy(homeCardParts()), picture: cardPicture(carouselItems[idx]) }
        : undefined,
    )
  }

  return (
    // Two different "media" blocks below (desktop scroll-panel / mobile
    // vertical gallery) are shown one at a time via `hidden lg:block` /
    // `lg:hidden` — their behaviour genuinely differs, so they're not forced
    // into one shared markup. The hero and footer stay single elements whose
    // *position* (sticky header → absolute corner) simply changes at `lg`.
    <div
      className="home relative w-full min-h-[100svh] bg-white lg:h-full lg:min-h-0"
      data-enter={phase}
      data-chrome={chromeVisible ? "visible" : "hidden"}
      style={{ cursor: hasHover ? "none" : "auto" }}
    >
      {/* Desktop width: 428px (Figma), never reaching into the counter's
          column — viewport minus image, 3×32px gaps/margins, the 8px counter
          and 32px of air before it. */}
      <h1
        ref={heroRef}
        className="hero home-chrome type-hero safe-x sticky top-0 z-20 m-0 w-full select-none bg-white px-4 pt-16 pb-6 [@media(max-height:560px)]:pt-6 [@media(max-height:560px)]:pb-4 lg:absolute lg:top-[32px] lg:left-[32px] lg:z-auto lg:w-[min(428px,calc(100vw_-_var(--home-img-w)_-_136px))] lg:bg-transparent lg:p-0"
      >
        {heroWords.map((w, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            {w.breakBefore && <br className="hidden lg:inline" />}
            <span
              className="hero-word inline-block whitespace-nowrap"
              style={
                {
                  // gray copy trails the dark copy by half a step
                  "--i": (lines[i] ?? 0) + (w.tone === "gray" ? 0.5 : 0),
                  color: w.tone === "gray" ? "var(--c-secondary)" : "var(--c-label)",
                } as CSSProperties
              }
            >
              {w.href ? (
                <>
                  <a
                    href={w.href}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline"
                    style={
                      {
                        cursor: hasHover ? "none" : "auto",
                        "--u-bottom": "0.125em", // underline 2.5 px under the baseline, as everywhere
                      } as CSSProperties
                    }
                  >
                    {w.text}
                  </a>
                  {w.after}
                </>
              ) : (
                w.text
              )}
            </span>
          </Fragment>
        ))}
      </h1>

      {/* ── Desktop (lg+): one project fills the frame (1074×1016 at 1920,
          32px from the top/right/bottom); scrolling or the arrow keys move
          to the next/previous one — fade out to the media tone (--c-media), fade the new one in. */}
      <div className="hidden lg:block lg:absolute lg:top-[32px] lg:bottom-[32px] lg:right-[32px] lg:w-[var(--home-img-w)]">
        <div
          ref={panelRef}
          data-home-panel
          className="panel relative h-full w-full overflow-hidden rounded-[12px] bg-media bg-clip-content p-px"
          style={{
            cursor: hasHover ? "none" : "pointer",
            visibility: panelHidden ? "hidden" : "visible",
          }}
          data-pointer="invert"
          data-clickable
          onClick={openActive}
        >
          <div className="panel-media absolute inset-0">
            {carouselItems.map((item, i) => {
              const fade: CSSProperties = {
                opacity: i === idx ? 1 : 0,
                // incoming waits for the outgoing to clear: fade → --c-media → fade
                transition:
                  i === idx
                    ? `opacity ${SWAP_IN_MS}ms var(--ease-standard) ${SWAP_OUT_MS}ms`
                    : `opacity ${SWAP_OUT_MS}ms linear`,
              }
              if (!isNear(i)) return null
              return (
                <Fragment key={i}>
                  <img
                    // srcset before src, or some browsers start fetching the original
                    {...responsive(item.img)}
                    src={item.img}
                    alt={itemAlt(item)}
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    fetchPriority={i === idx || i === 0 ? "high" : "low"}
                    data-active={i === idx}
                    data-index={i}
                    className="absolute inset-0 h-full w-full object-cover pointer-events-none select-none"
                    style={fade}
                  />
                  {item.video && isDesktop && (
                    <div className="absolute inset-0" data-active={i === idx} style={fade}>
                      <MockupVideo
                        video={item.video}
                        fit="cover"
                        playing={i === idx && isActive && !panelHidden}
                      />
                    </div>
                  )}
                </Fragment>
              )
            })}
          </div>
          {/* a site card leaves the portfolio: the whole frame is a real link
              to it (new tab), so the cursor turns into the external-link dot */}
          {activeSite && (
            <a
              href={sites[activeSite].href}
              target="_blank"
              rel="noopener"
              aria-label={t.home.visit(t.home.sites[activeSite].title)}
              className="absolute inset-0 z-[1] rounded-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--link-hover)]"
              style={{ cursor: hasHover ? "none" : "pointer" }}
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
      </div>

      {/* Image counter: one 6px dot per home image, 12px apart, vertically
          centred, 32px to the left of the frame. */}
      <div className="home-chrome hidden lg:block lg:absolute lg:top-1/2 lg:-translate-y-1/2 lg:right-[calc(64px_+_var(--home-img-w))] lg:w-1.5">
        <div className="dots flex flex-col gap-[12px]" aria-label={t.home.projects}>
          {carouselItems.map((item, i) => (
            <button
              key={i}
              type="button"
              aria-label={t.home.slide(itemTitle(item), i + 1, carouselItems.length)}
              aria-current={i === idx ? "true" : undefined}
              className="dot"
              style={
                {
                  "--dot-ms": `${SWAP_LOCK_MS}ms`,
                  cursor: hasHover ? "none" : "pointer",
                } as CSSProperties
              }
              onClick={() => goToIndex(i)}
            />
          ))}
        </div>
      </div>

      {/* ── Mobile / tablet (<lg): every project image, stacked in document
          order, natural scroll — no carousel, no snap, no auto-play. The
          hero above acts as the fixed header via `sticky top-0`. ─────────── */}
      {/* Phones: one column. iPhone Duo / tablets (640–1023px): two columns,
          so a whole row of work fits on the folded and unfolded screens. */}
      <div className="panel-media home-gallery safe-x flex flex-col gap-4 px-4 pt-10 pb-2 sm:grid sm:grid-cols-2 [@media(max-height:560px)]:pt-4 lg:hidden">
        {carouselItems.map((item, i) => {
          const cls =
            "relative block aspect-[4/3] w-full overflow-hidden rounded-[12px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--link-hover)]"
          const style: CSSProperties = {
            backgroundColor: item.bg,
            cursor: hasHover ? "none" : "pointer",
          }
          const media = (
            <>
              <img
                // srcset before src, or some browsers start fetching the original
                {...responsive(item.img)}
                src={item.img}
                alt={itemAlt(item)}
                loading={i < 2 ? "eager" : "lazy"}
                decoding="async"
                className={`absolute inset-0 h-full w-full pointer-events-none select-none ${
                  item.bg ? "object-contain" : "object-cover"
                }`}
              />
              {item.video && !isDesktop && (
                <MockupVideo
                  video={item.video}
                  fit={item.bg ? "contain" : "cover"}
                  playing={isActive}
                />
              )}
            </>
          )
          // a site card is a link to that site (new tab); the rest open here
          return item.site ? (
            <a
              key={i}
              href={sites[item.site].href}
              target="_blank"
              rel="noopener"
              aria-label={t.home.visit(itemTitle(item))}
              data-pointer="invert"
              className={cls}
              style={style}
            >
              {media}
            </a>
          ) : (
            <button
              key={i}
              type="button"
              aria-label={t.home.open(itemTitle(item))}
              data-pointer="invert"
              className={cls}
              style={style}
              onClick={() => onOpenProject(item.project)}
            >
              {media}
            </button>
          )
        })}
      </div>

      <nav
        aria-label={t.home.profiles}
        className="footer home-chrome type-footer safe-mx mx-4 mt-12 border-t border-separator pt-[13px] pb-[calc(32px+env(safe-area-inset-bottom))] text-label [--u-bottom:12px] lg:absolute lg:bottom-[32px] lg:left-[32px] lg:m-0 lg:border-0 lg:p-0 lg:[--u-bottom:2px]"
      >
        {/* Mobile: 4 links in one row; 24px line + 10px padding top/bottom = 44px touch target (the underline offset above compensates). */}
        <div className="flex flex-nowrap justify-between lg:justify-start lg:gap-x-[40px]">
          <a
            href="/about"
            className="footer-link link-underline py-[10px] lg:py-0"
            style={{ cursor: hasHover ? "none" : "auto", "--i": 0 } as CSSProperties}
            onClick={(e) => {
              e.preventDefault()
              onOpenAbout()
            }}
          >
            {t.home.about}
          </a>
          {footerLinks.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="footer-link link-underline py-[10px] lg:py-0"
              style={
                { cursor: hasHover ? "none" : "auto", "--i": i + 1 } as CSSProperties
              }
            >
              {l.label}
            </a>
          ))}
        </div>
      </nav>

      {/* the gallery opens projects with buttons; these are the same five as real links */}
      <nav className="sr-only" aria-label={t.home.caseStudies}>
        {(Object.keys(projects) as ProjectId[]).map((id) => (
          <a
            key={id}
            href={seo.routes[id].path}
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault()
              onOpenProject(id)
            }}
          >
            {projects[id].title} — {projects[id].subtitle}
          </a>
        ))}
        {(Object.keys(sites) as SiteId[]).map((id) => (
          <a key={id} href={sites[id].href} target="_blank" rel="noopener" tabIndex={-1}>
            {t.home.sites[id].title} — {t.home.sites[id].subtitle}
          </a>
        ))}
      </nav>

    </div>
  )
}

// ── Project page ──────────────────────────────────────────────────────────────
// The desktop text block is sticky. Once it is taller than the viewport a plain
// `top: 32px` would cut off its end, so the stick point moves up: the block
// scrolls until its bottom is 32px above the viewport bottom, then holds there
// while the images keep scrolling. Short blocks behave exactly as before.
function useStickyTop(ref: RefObject<HTMLElement | null>, margin = 32) {
  const [top, setTop] = useState(margin)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () =>
      setTop(Math.min(margin, window.innerHeight - el.offsetHeight - margin))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    window.addEventListener("resize", update)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [ref, margin])

  return top
}

// The project image the visitor is mostly looking at — where the closing
// flight takes off from.
function mostVisibleProjectImage(root: HTMLElement, id: ProjectId): FlightOrigin | null {
  let best: HTMLImageElement | null = null
  let bestVisible = 0
  for (const img of root.querySelectorAll<HTMLImageElement>(
    "img[data-project-media]",
  )) {
    const rect = img.parentElement!.getBoundingClientRect()
    const visible =
      Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
    if (visible > bestVisible) {
      bestVisible = visible
      best = img
    }
  }
  if (!best) return null
  const box = best.parentElement!
  return {
    rect: box.getBoundingClientRect(),
    layer: stillCopy([...box.children]),
    picture: { src: projects[id].images[Number(best.dataset.projectMedia)], zoom: 1 },
  }
}

function ProjectPage({
  id,
  onClose,
  backdropVisible = true,
  mediaVisible = true,
  textVisible = true,
}: {
  id: ProjectId
  onClose: (origin?: FlightOrigin) => void
  // During the desktop flight the page shows only its text: the white
  // backdrop and images stay off so the flying card and the Home beneath
  // read as one surface.
  backdropVisible?: boolean
  mediaVisible?: boolean
  textVisible?: boolean
}) {
  const project = projects[id]
  const textBlockRef = useRef<HTMLDivElement>(null)
  const desktopMediaRef = useRef<HTMLDivElement>(null)
  const stickyTop = useStickyTop(textBlockRef)
  const hasHover = useHasHover()
  // only the visible layout plays its recordings
  const wideLayout = useMediaQuery("(min-width: 900px)")

  const textStyle: CSSProperties = {
    opacity: textVisible ? 1 : 0,
    transition: `opacity ${textVisible ? 260 : 140}ms var(--ease-standard)`,
  }

  return (
    // fixed inset-0 so the overlay always covers the full viewport, regardless
    // of whatever scroll position the Home page (behind it) is at.
    <div
      className="fixed inset-0 overflow-y-auto"
      style={{
        cursor: hasHover ? "none" : "auto",
        backgroundColor: backdropVisible ? "var(--c-bg)" : "transparent",
      }}
      data-pointer="close"
      onClick={() => {
        const media = desktopMediaRef.current
        // offsetParent is null while the desktop layout is display:none
        onClose(
          media?.offsetParent ? mostVisibleProjectImage(media, id) ?? undefined : undefined,
        )
      }}
    >
      {/* ── Mobile / tablet layout (< lg) — simple stacked flow ──────────── */}
      {/* Two columns from 900px (iPhone Duo open, 951×669) and whenever the
          screen is split by a hinge; stacked below that. */}
      <div className="proj-mobile flex flex-col gap-10 p-6 md:p-10 min-[900px]:hidden">
        <div>
          <p className="type-title m-0 text-label">{project.title}</p>
          <p className="type-title m-0 text-secondary">{project.subtitle}</p>
        </div>
        <div className="flex flex-col gap-[28px]">
          {project.paragraphs.map((p, i) => (
            <p
              key={i}
              className="type-body m-0 text-body [word-break:break-word]"
            >
              {p}
            </p>
          ))}
          {project.note}
        </div>
        <div className="flex flex-col gap-[20px]">
          {project.images.map((img, i) => (
            <div
              key={i}
              className="relative w-full aspect-[4/3] rounded-[12px] overflow-hidden"
            >
              <img
                // srcset before src, or some browsers start fetching the original
                {...responsive(img)}
                src={img}
                alt={t.alt(project.title, project.subtitle) + t.altOf(i + 1, project.images.length)}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                style={{ objectPosition: project.positions?.[i] }}
              />
              {project.videos?.[i] && !wideLayout && (
                <MockupVideo video={project.videos[i]} fit="cover" playing={mediaVisible} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Desktop layout (>= lg) — two-column sticky design ────────────── */}
      {/* No `items-start` here: the row keeps the default `stretch`, so the
          Left column's box grows to match the Right column's full height.
          That gives the sticky text room to stick — and, combined with the
          32px bottom padding on Left, it stops with a clean 32px gap above
          the bottom instead of leaving blank space once the text runs out. */}
      <div
        className="proj-desktop hidden min-[900px]:flex"
        style={{ paddingTop: 32, paddingBottom: 32 }}
      >
        {/* Left: text column — 390px at 1920 (--proj-col), 32px from the
            screen edge and 32px from the images. */}
        <div
          style={{
            flexShrink: 0,
            width: "calc(64px + var(--proj-col))",
            paddingLeft: 32,
            paddingRight: 32,
            paddingBottom: 32,
          }}
        >
          <div
            ref={textBlockRef}
            style={{
              position: "sticky",
              top: stickyTop,
              ...textStyle,
              // A short text rests on the bottom margin, title kept at the top
              ...(project.shortText
                ? {
                    height: "calc(100vh - 64px)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }
                : null),
            }}
          >
            {/* Body starts at y=251 in the 1080px frame: 32 + 64 + 155. */}
            <div style={{ marginBottom: project.shortText ? 32 : "min(155px, 14.35vh)" }}>
              <p className="type-title m-0 text-label">{project.title}</p>
              <p className="type-title m-0 text-secondary">
                {project.subtitle}
              </p>
            </div>
            <div className="flex flex-col gap-[28px]">
              {project.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="type-body m-0 text-body [word-break:break-word]"
                >
                  {p}
                </p>
              ))}
              {project.note}
            </div>
          </div>
        </div>

        {/* Right: image catalog — natural flow, scrolls with the single scroll.
            Each image fills the viewport minus the 32px top/bottom margins. */}
        <div style={{ flex: 1, paddingRight: 32 }}>
          <div
            ref={desktopMediaRef}
            className="flex flex-col gap-[32px]"
            style={{ visibility: mediaVisible ? "visible" : "hidden" }}
          >
            {project.images.map((img, i) => (
              <div
                key={i}
                className="relative w-full rounded-[12px] overflow-hidden"
                style={{ height: "calc(100vh - 64px)" }}
              >
                <img
                  // srcset before src, or some browsers start fetching the original
                  {...responsive(img)}
                  src={img}
                  alt={t.alt(project.title, project.subtitle) + t.altOf(i + 1, project.images.length)}
                  data-project-media={i}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                  style={{ objectPosition: project.positions?.[i] }}
                />
                {project.videos?.[i] && wideLayout && (
                  <MockupVideo video={project.videos[i]} fit="cover" playing={mediaVisible} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  )
}

// ── Root ──────────────────────────────────────────────────────────────────────
const pathToProject: Record<string, ProjectId> = {
  "/decolar": "decolar",
  "/sao-paulo-metro": "metro",
  "/mindflow": "mindflow",
  "/sound-room": "soundroom",
  "/playstation-connect": "playstation",
}
const aboutViews: Record<string, AboutView> = {
  "/about": "about",
  "/about/albums": "albums",
  "/about/screen": "about", // Screen was removed (dec/2026): old links land on About
  "/about/films": "about",
  "/about/books": "books",
  "/about/games": "games",
}
const aboutToPath: Record<AboutView, string> = {
  about: "/about",
  albums: "/about/albums",
  books: "/about/books",
  games: "/about/games",
}
const projectToPath: Record<ProjectId, string> = {
  decolar: "/decolar",
  metro: "/sao-paulo-metro",
  mindflow: "/mindflow",
  soundroom: "/sound-room",
  playstation: "/playstation-connect",
}

// ── Home ↔ project flight (desktop) ──────────────────────────────────────────
// A fixed frame travels from where the image is to where it lands: the home
// frame grows into the project's first image (only its left edge moves,
// right → left) and shrinks back on close. What happens inside depends on the
// pictures. The same one on both sides is a shared element: it grows with the
// frame, its crop included, and lands on its own copy. Two different ones are
// never blended: the first fades into the background of the second, which
// then fades in already at its final size and place, along with the text.
type FlightKind = "open" | "close"

function Flight({
  kind,
  project,
  origin,
  onDone,
}: {
  kind: FlightKind
  project: ProjectId
  origin: FlightOrigin
  onDone: () => void
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  const outRef = useRef<HTMLDivElement>(null)
  const inRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = boxRef.current
    const outgoing = outRef.current
    const incoming = inRef.current
    const panel = document.querySelector<HTMLElement>("[data-home-panel]")
    const landingImg =
      kind === "open"
        ? document.querySelector<HTMLImageElement>('img[data-project-media="0"]')
        : panel?.querySelector<HTMLImageElement>('img[data-active="true"]')
    const landingBox = kind === "open" ? landingImg?.parentElement : panel
    if (!box || !outgoing || !incoming || !landingImg || !landingBox) {
      onDone()
      return
    }

    const card = carouselItems[Number(landingImg.dataset.index ?? 0)]
    const picture: Picture =
      kind === "open" ? { src: projects[project].images[0], zoom: 1 } : cardPicture(card)
    const same = picture.src === origin.picture.src
    box.style.backgroundColor =
      kind === "open" ? projects[project].tone : (card.bg ?? card.tone ?? "var(--c-media)")

    const from = origin.rect
    const to = landingBox.getBoundingClientRect()
    outgoing.replaceChildren(origin.layer)
    incoming.replaceChildren(stillCopy(kind === "open" ? [...landingBox.children] : homeCardParts()))

    const rect = (r: DOMRect) => ({
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    })
    const flying: KeyframeAnimationOptions = { duration: FLIGHT_MS, easing: FLIGHT_EASE, fill: "both" }
    const move = box.animate([rect(from), rect(to)], flying)
    const anims = [move]
    if (same) {
      const zoom = picture.zoom / origin.picture.zoom
      if (zoom !== 1) {
        anims.push(
          outgoing.animate([{ transform: "scale(1)" }, { transform: `scale(${zoom})` }], flying),
          incoming.animate([{ transform: `scale(${1 / zoom})` }, { transform: "scale(1)" }], flying),
        )
      }
    } else {
      // at its final size from the start: the frame opens onto it
      incoming.style.minWidth = `${to.width}px`
      anims.push(
        outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: FLIGHT_OUT_MS,
          easing: "ease-out",
          fill: "both",
        }),
      )
    }

    // the landing image fades in only once it can be painted
    let cancelled = false
    const start = performance.now()
    const ready = Promise.race([
      Promise.all(
        [landingImg, ...incoming.querySelectorAll("img")].map((img) => img.decode().catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, FLIGHT_IMAGE_WAIT_MS)),
    ])
    ready.then(() => {
      if (cancelled) return
      const at = same ? FLIGHT_MS - FLIGHT_SETTLE_MS : FLIGHT_IN_DELAY_MS
      const show = incoming.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: same ? FLIGHT_SETTLE_MS : FLIGHT_IN_MS,
        delay: Math.max(0, at - (performance.now() - start)),
        easing: same ? "linear" : "ease-out",
        fill: "both",
      })
      anims.push(show)
      Promise.all([move.finished, show.finished]).then(
        () => !cancelled && onDone(),
        () => undefined,
      )
    })
    return () => {
      cancelled = true
      anims.forEach((a) => a.cancel())
    }
    // runs once per flight; the parent remounts it (key) for a new one
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={boxRef}
      data-flight={kind}
      aria-hidden="true"
      className="pointer-events-none fixed z-40 overflow-hidden rounded-[12px] bg-clip-content p-px"
      style={{
        left: origin.rect.left,
        top: origin.rect.top,
        width: origin.rect.width,
        height: origin.rect.height,
      }}
    >
      <div ref={outRef} className="absolute inset-0" />
      <div ref={inRef} className="absolute inset-y-0 right-0 w-full" style={{ opacity: 0 }} />
    </div>
  )
}

type Stage = "idle" | "opening" | "open" | "closing"


export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const cleanPath = location.pathname.replace(/\/$/, "") || "/"
  const overlay = pathToProject[cleanPath] ?? null
  const aboutView = aboutViews[cleanPath] ?? null
  const reducedMotion = usePrefersReducedMotion()
  const isDesktop = useIsDesktop()

  // About overlay: mounted while visible + during its fade out.
  const [aboutRendered, setAboutRendered] = useState<AboutView | null>(aboutView)
  const [aboutVisible, setAboutVisible] = useState(false)
  useEffect(() => {
    if (aboutView) {
      setAboutRendered(aboutView)
      requestAnimationFrame(() => requestAnimationFrame(() => setAboutVisible(true)))
      return
    }
    setAboutVisible(false)
    const t = setTimeout(() => setAboutRendered(null), reducedMotion ? 150 : 380)
    return () => clearTimeout(t)
  }, [aboutView, reducedMotion])

  const [overlayVisible, setOverlayVisible] = useState(false)
  const [renderedOverlay, setRenderedOverlay] = useState<ProjectId | null>(null)

  // Desktop flight between home and project. `stage` is "idle" whenever no
  // flight-opened project is on screen (including the plain-fade fallback).
  const [stage, setStage] = useState<Stage>("idle")
  const [flight, setFlight] = useState<{
    kind: FlightKind
    project: ProjectId
    origin: FlightOrigin
    key: number
  } | null>(null)
  const [projectTextIn, setProjectTextIn] = useState(false)
  const [homeChromeIn, setHomeChromeIn] = useState(false)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  useEffect(() => {
    if (overlay) {
      // the flight already mounted the page itself
      if (stage === "opening") return
      setRenderedOverlay(overlay)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setOverlayVisible(true)),
      )
    } else if (renderedOverlay) {
      // e.g. browser back while a project is open: plain fade out
      setStage("idle")
      setFlight(null)
      setOverlayVisible(false)
      const t = setTimeout(
        () => setRenderedOverlay(null),
        reducedMotion ? REDUCED_MOTION_MS : TRANSITION_MS,
      )
      return () => clearTimeout(t)
    }
  }, [overlay])

  useEffect(() => {
    const text = t.seo
    const page = overlay
      ? (text?.routes[overlay] ?? seo.routes[overlay])
      : aboutView
        ? (text?.pages[aboutView] ?? seo.pages[aboutView])
        : (text?.home ?? seo.home)
    const url =
      seo.siteUrl +
      (overlay ? seo.routes[overlay].path : aboutView ? seo.pages[aboutView].path : "/")
    document.title = page.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", page.description)
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", page.title)
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", page.description)
    document
      .querySelector('meta[name="twitter:title"]')
      ?.setAttribute("content", page.title)
    document
      .querySelector('meta[name="twitter:description"]')
      ?.setAttribute("content", page.description)
    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute("content", url)
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", url)
  }, [overlay, aboutView])

  const canFly = isDesktop && !reducedMotion

  function openProject(id: ProjectId, origin?: FlightOrigin) {
    if (stage !== "idle") return
    if (origin && canFly) {
      setRenderedOverlay(id)
      setOverlayVisible(true)
      setProjectTextIn(false)
      setStage("opening")
      setFlight({ kind: "open", project: id, origin, key: Date.now() })
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(
        () => setProjectTextIn(true),
        FLIGHT_TEXT_IN_MS,
      )
    }
    navigate(projectToPath[id])
  }

  function closeProject(origin?: FlightOrigin) {
    if (stage === "opening" || stage === "closing") return
    if (origin && canFly && renderedOverlay) {
      setHomeChromeIn(false)
      setStage("closing")
      setFlight({ kind: "close", project: renderedOverlay, origin, key: Date.now() })
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(
        () => setHomeChromeIn(true),
        FLIGHT_MS * 0.55,
      )
      return // the route changes once the card has landed
    }
    navigate("/")
  }

  function handleFlightDone(kind: FlightKind) {
    setFlight(null)
    if (kind === "open") {
      setProjectTextIn(true)
      setStage("open")
    } else {
      setRenderedOverlay(null)
      setOverlayVisible(false)
      setHomeChromeIn(false)
      setStage("idle")
      navigate("/")
    }
  }

  // Smart-animate style: fast, direct, subtle — a quick scale + fade, the
  // same 200ms both ways in and out, no slide. `prefers-reduced-motion`
  // drops the scale and keeps a short plain fade.
  const overlayStyle: CSSProperties = reducedMotion
    ? {
        opacity: overlayVisible ? 1 : 0,
        transition: `opacity ${REDUCED_MOTION_MS}ms linear`,
      }
    : {
        opacity: overlayVisible ? 1 : 0,
        transform: `scale(${overlayVisible ? 1 : 0.97})`,
        transition: `opacity ${TRANSITION_MS}ms var(--ease-standard), transform ${TRANSITION_MS}ms var(--ease-standard)`,
      }

  return (
    // No `overflow-y-auto` here below `lg`: this div's height is unconstrained
    // (min-h only), so it never scrolls internally anyway — but `overflow`
    // being anything but `visible` makes it register as the nearest
    // scrolling ancestor for `position: sticky` below, which stops the
    // mobile header from sticking to the real viewport. `lg:overflow-hidden`
    // is still correct at `lg`, where nothing should scroll at all.
    <div className="relative min-h-[100svh] lg:fixed lg:inset-0 lg:overflow-hidden lg:min-h-0 bg-white">
      <div className="relative lg:absolute lg:inset-0">
        <HomePage
          onOpenProject={openProject}
          onOpenAbout={() => navigate("/about")}
          isActive={!overlay && !aboutView && stage === "idle"}
          chromeVisible={
            stage === "idle" || (stage === "closing" && homeChromeIn)
          }
          panelHidden={stage !== "idle"}
        />
      </div>

      {/* z-30: must beat the mobile sticky header's z-20, or that header's
          explicit z-index would stack it above this overlay (which has no
          z-index of its own) regardless of DOM order, leaking through on
          mobile. */}
      {renderedOverlay && (
        <div
          className="fixed inset-0 z-30"
          style={
            stage === "idle" ? overlayStyle : { pointerEvents: "auto" }
          }
        >
          <ProjectPage
            key={renderedOverlay}
            id={renderedOverlay}
            onClose={closeProject}
            backdropVisible={stage === "idle" || stage === "open"}
            mediaVisible={stage === "idle" || stage === "open"}
            textVisible={
              stage === "idle" ||
              stage === "open" ||
              (stage === "opening" && projectTextIn)
            }
          />
        </div>
      )}

      {aboutRendered && (
        <div
          className="fixed inset-0 z-30"
          style={{
            opacity: aboutVisible ? 1 : 0,
            transition: `opacity ${reducedMotion ? 150 : aboutVisible ? 420 : 300}ms var(--ease-standard)`,
          }}
        >
          <AboutPage
            view={aboutView ?? aboutRendered}
            onNavigate={(v) => navigate(aboutToPath[v])}
            onClose={() => navigate("/")}
          />
        </div>
      )}

      {flight && (
        <Flight
          key={flight.key}
          kind={flight.kind}
          project={flight.project}
          origin={flight.origin}
          onDone={() => handleFlightDone(flight.kind)}
        />
      )}
    </div>
  )
}
