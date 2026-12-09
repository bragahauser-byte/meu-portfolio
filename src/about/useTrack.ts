import { useCallback, useEffect, useRef, useState } from "react"

// One track at a time, crossfaded. Changing `src` waits for the carousel to
// settle (so a fast scroll through ten albums doesn't start ten songs), fades
// the old one out and the new one in. Browsers only allow sound after a real
// user gesture: if play() is refused we wait for the next click / key press.
// Songs are streamed (preload "none") and released when they fade out, so
// only the album in focus ever downloads, and only as much as it plays.

const FADE_MS = 450
const SETTLE_MS = 380
const VOLUME = 0.8

// an element can be reused for the next song while its last fade runs:
// every use bumps its generation, and stale fades / releases give up
const gens = new WeakMap<HTMLAudioElement, number>()
const genOf = (a: HTMLAudioElement) => gens.get(a) ?? 0

// iOS Safari ignores audio.volume (it always reads 1): fades are impossible
// there, so a song that would fade out is stopped at once instead of playing
// at full volume over the next one.
const volumeWorks = (() => {
  try {
    const a = new Audio()
    a.volume = 0.5
    return a.volume === 0.5
  } catch {
    return true
  }
})()

function fade(audio: HTMLAudioElement, to: number, ms: number) {
  const gen = genOf(audio)
  if (!volumeWorks) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const from = audio.volume
    const t0 = performance.now()
    const step = (now: number) => {
      if (genOf(audio) !== gen) return resolve()
      const k = Math.min(1, (now - t0) / ms)
      audio.volume = from + (to - from) * (k * k * (3 - 2 * k))
      if (k < 1) requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
  })
}

// Stops a track and frees it: removing the src aborts any download still in
// flight, so scrolling past albums never leaves full songs loading behind.
function release(audio: HTMLAudioElement) {
  audio.pause()
  audio.removeAttribute("src")
  audio.load()
}

function fadeOutAndRelease(audio: HTMLAudioElement, ms = FADE_MS) {
  if (!volumeWorks) return release(audio)
  const gen = genOf(audio)
  fade(audio, 0, ms).then(() => {
    if (genOf(audio) === gen) release(audio)
  })
}

const MUTE_KEY = "portfolio:sound"

// ── Diagnostics: add ?audio-debug to the address to see, on the phone
// itself, what the browser answers to each attempt to play ──
const debugOn = typeof location !== "undefined" && location.search.includes("audio-debug")
let debugBox: HTMLDivElement | null = null
export function alog(msg: string) {
  if (!debugOn) return
  if (!debugBox) {
    debugBox = document.createElement("div")
    debugBox.style.cssText =
      "position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;max-height:40vh;overflow:auto;" +
      "font:11px/1.35 monospace;background:rgba(0,0,0,.82);color:#fff;padding:8px;border-radius:6px;pointer-events:none"
    document.body.appendChild(debugBox)
  }
  const line = document.createElement("div")
  line.textContent = (performance.now() / 1000).toFixed(1) + "s " + msg
  debugBox.appendChild(line)
  debugBox.scrollTop = debugBox.scrollHeight
}
const short = (src: string) => src.split("/").slice(-2).join("/")
const errName = (e: unknown) => (e instanceof Error ? e.name + ": " + e.message : String(e)).slice(0, 90)

// iOS Safari lets an <audio> element play without a gesture only once that
// element has played inside one. The song starts ~2 s after the tap (when the
// record has landed), outside the gesture — so two elements are unlocked on
// the first touch / click / key and then reused (two, for the crossfade).
// Playback never overlaps beyond the crossfade: a third song steals the
// element that is fading out.
const SILENCE = (() => {
  // 0.05 s of 8 kHz mono silence as a WAV data URI
  const n = 400
  const b = new Uint8Array(44 + n)
  const v = new DataView(b.buffer)
  const str = (o: number, t: string) => [...t].forEach((ch, i) => (b[o + i] = ch.charCodeAt(0)))
  str(0, "RIFF")
  v.setUint32(4, 36 + n, true)
  str(8, "WAVEfmt ")
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, 8000, true)
  v.setUint32(28, 8000, true)
  v.setUint16(32, 1, true)
  v.setUint16(34, 8, true)
  str(36, "data")
  v.setUint32(40, n, true)
  b.fill(128, 44)
  let bin = ""
  b.forEach((x) => (bin += String.fromCharCode(x)))
  return "data:audio/wav;base64," + btoa(bin)
})()
const pool: HTMLAudioElement[] = []
let unlocked = false
// The silent clip must play UNMUTED: iOS does not count a muted play() as the
// gesture that frees the element (muted media may always autoplay), so the
// song that starts ~2 s later used to be refused and nothing was heard.
function unlockPool() {
  if (unlocked) return
  const tries = [0, 1].map((i) => {
    const a = pool[i] ?? new Audio()
    pool[i] = a
    if (a.getAttribute("src") && a.src !== SILENCE) return Promise.resolve() // playing a song: already free
    a.muted = false
    a.src = SILENCE
    return a.play().then(() => {
      if (a.src === SILENCE) {
        a.pause()
        a.removeAttribute("src")
        a.load()
      }
    })
  })
  Promise.all(tries)
    .then(() => {
      unlocked = true
    })
    .catch(() => undefined) // refused: the next gesture tries again
}
function takeAudio(busy: HTMLAudioElement | null) {
  const a = pickAudio(busy)
  gens.set(a, genOf(a) + 1)
  return a
}
function pickAudio(busy: HTMLAudioElement | null) {
  const free = pool.find((a) => a !== busy && (!a.getAttribute("src") || a.src === SILENCE))
  if (free) return free
  const other = pool.find((a) => a !== busy)
  if (other) {
    release(other)
    return other
  }
  const a = new Audio()
  pool.push(a)
  return a
}

// ── Freeing the song inside the tap ──
// The song comes in after the record has landed (~2 s) or the disc is out,
// i.e. outside the gesture. iOS only lets an element sound later if play()
// was called on it, unmuted, inside a gesture: the stage calls primeTrack()
// from the tap, and the real song element is played and paused again in the
// same moment (no frame of it is heard). That frees the element; useTrack
// plays it, from the top, when its moment comes.
// It used to start muted and be unmuted later: WebKit pauses media that is
// unmuted outside a gesture, so on iPhone the record turned in silence.
let primed: { src: string; el: HTMLAudioElement; t: number } | null = null
let liveEl: HTMLAudioElement | null = null // what the page is playing now
const soundOff = () => {
  try {
    return localStorage.getItem(MUTE_KEY) === "off"
  } catch {
    return false
  }
}
export function primeTrack(src: string | null | undefined) {
  if (!src || soundOff()) return
  if (primed?.src === src) return
  // already sounding (the other disc of the same game): nothing to start
  if (liveEl && !liveEl.paused && liveEl.src === new URL(src, location.href).href) return
  dropPrimed()
  const a = takeAudio(liveEl)
  a.muted = false
  a.loop = true
  a.preload = "auto"
  a.src = src
  const free = (how: string) => {
    // only while it is still waiting for its moment
    if (primed?.el !== a || !a.paused) return
    const p = a.play()
    a.pause()
    p.then(
      () => alog("freed on " + how + " " + short(src)),
      (e) => alog((e instanceof DOMException && e.name === "AbortError" ? "freed on " : "refused on ") + how + " — " + errName(e)),
    )
  }
  // iOS Safari does not count pointerup (where the stage handles a tap) as a
  // gesture that may start sound — only touchend and click are. Both come
  // right after it: free the element there too.
  const again = (e: Event) => free(e.type)
  for (const ev of ["touchend", "click"]) window.addEventListener(ev, again, { capture: true, once: true })
  window.setTimeout(() => {
    for (const ev of ["touchend", "click"]) window.removeEventListener(ev, again, { capture: true })
  }, 1500)
  unlocked = true
  primed = { src, el: a, t: performance.now() }
  free("tap")
  // not claimed (the visitor closed the record first): let it go
  const p = primed
  window.setTimeout(() => {
    if (primed === p) dropPrimed()
  }, 8000)
}
function dropPrimed() {
  if (!primed) return
  const el = primed.el
  primed = null
  if (el !== liveEl) release(el)
}
function claimPrimed(src: string) {
  if (!primed || primed.src !== src) return null
  const el = primed.el
  primed = null
  return el
}

export function useTrack(src: string | null) {
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === "off"
    } catch {
      return false
    }
  })
  const [playing, setPlaying] = useState(false)
  const current = useRef<HTMLAudioElement | null>(null)
  const pendingGesture = useRef(false)

  const start = useCallback((audio: HTMLAudioElement) => {
    // the interface shows what the element really does: if the system stops
    // it (a call, another app, the screen locking) "playing" goes too
    audio.onplaying = () => {
      if (current.current === audio) setPlaying(true)
    }
    audio.onpause = () => {
      if (current.current === audio) setPlaying(false)
    }
    audio.volume = 0
    return audio
      .play()
      .then(() => {
        alog("PLAYING " + short(audio.src) + (audio.muted ? " (muted!)" : "") + " vol=" + audio.volume.toFixed(2))
        pendingGesture.current = false
        setPlaying(true)
        return fade(audio, VOLUME, FADE_MS)
      })
      .catch((e) => {
        alog("play refused " + short(audio.src) + " — " + errName(e) + " (waiting for a tap)")
        pendingGesture.current = true
        setPlaying(false)
      })
  }, [])

  // swap tracks when src changes (after the carousel settles)
  useEffect(() => {
    const old = current.current
    if (!src || muted) {
      if (old) {
        fadeOutAndRelease(old)
        current.current = liveEl = null
      }
      if (!src) dropPrimed()
      setPlaying(false)
      return
    }
    const t = window.setTimeout(() => {
      if (old) fadeOutAndRelease(old)
      // started muted inside the tap (see primeTrack): from the top, with sound
      const own = claimPrimed(src)
      alog("song due: " + short(src) + (own ? " (primed in the tap)" : " (not primed)"))
      if (own) {
        current.current = liveEl = own
        try {
          own.currentTime = 0
        } catch {
          /* not seekable yet */
        }
        own.muted = false
        own.loop = true
        start(own)
        return
      }
      // streamed, not downloaded up front: play() fetches only what is needed
      const audio = takeAudio(old)
      audio.muted = false
      audio.preload = "none"
      audio.loop = true
      audio.src = src
      current.current = liveEl = audio
      start(audio)
    }, old ? SETTLE_MS : 120)
    return () => window.clearTimeout(t)
  }, [src, muted, start])

  // retry after a gesture if autoplay was blocked
  useEffect(() => {
    const retry = (e: Event) => {
      // a finger going down is not yet a gesture that may start sound
      if (e.type === "pointerdown" && (e as PointerEvent).pointerType !== "mouse") return
      unlockPool()
      if (pendingGesture.current && current.current) start(current.current)
    }
    // touch screens count the lift of the finger as the gesture, not the press
    const evs = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const
    for (const ev of evs) window.addEventListener(ev, retry)
    return () => {
      for (const ev of evs) window.removeEventListener(ev, retry)
    }
  }, [start])

  // stop everything on unmount
  useEffect(
    () => () => {
      const a = current.current
      if (a) fadeOutAndRelease(a, 300)
      current.current = liveEl = null
      dropPrimed()
    },
    [],
  )

  const toggle = useCallback(() => {
    // turning the sound on: start the song inside this tap (iOS)
    if (muted && src) {
      try {
        localStorage.setItem(MUTE_KEY, "on")
      } catch {
        /* ignore */
      }
      primeTrack(src)
    }
    setMuted((m) => {
      try {
        localStorage.setItem(MUTE_KEY, m ? "on" : "off")
      } catch {
        /* ignore */
      }
      return !m
    })
  }, [muted, src])

  return { playing: playing && !muted, muted, toggle }
}
