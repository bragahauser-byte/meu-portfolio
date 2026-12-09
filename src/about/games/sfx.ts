// ── Sound effects for the game cases ─────────────────────────────────────────
// Synthesised with Web Audio (no files to download): short, quiet and dry.
//  · swoosh — a case sliding past: band-passed air that sweeps up and away,
//             panned in the direction of travel.
//  · open   — the snap-fit letting go: a muffled tick, then a sharper clack
//             with a little plastic ring, and the hollow thump of the shell.
//  · close  — one firm clack.
//  · disc   — the disc lifting off the hub: a soft click and a short whirr.
// The AudioContext only starts after a real gesture (browser rule), so the
// first sound of a visit is never forced.

import { alog } from "../useTrack"

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noise: AudioBuffer | null = null
let muted = false

function audio() {
  if (ctx) return ctx
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.9
  master.connect(ctx.destination)
  const len = ctx.sampleRate
  noise = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  return ctx
}

// Phones only wake the AudioContext inside a gesture they count as one: on
// touch screens that is the lift of the finger (pointerup / touchend), not
// pointerdown, and iOS also wants a sound actually started in it. So this is
// called on every kind of gesture, and plays one silent sample until the
// context runs.
let audioSessionSet = false
let woken = false // resume() asked inside a gesture: sounds may be queued
export function unlockSfx() {
  const c = audio()
  if (!c) return
  if (!audioSessionSet) {
    audioSessionSet = true
    // iPhone: without this, Web Audio follows the ring/silent switch and the
    // site stays mute while the switch is on silent
    const nav = navigator as Navigator & { audioSession?: { type: string } }
    try {
      if (nav.audioSession) nav.audioSession.type = "playback"
    } catch {
      /* not supported */
    }
  }
  if (c.state === "running") return
  if (!woken) alog("sfx context " + c.state + " — waking")
  woken = true
  void c.resume().catch(() => undefined)
  try {
    const src = c.createBufferSource()
    src.buffer = c.createBuffer(1, 1, c.sampleRate)
    src.connect(c.destination)
    src.start(0)
  } catch {
    /* closed */
  }
}

export function setSfxMuted(m: boolean) {
  muted = m
  if (m) stopNeedle(0.2)
}

function ready() {
  if (muted) return null
  const c = audio()
  // Right after the first tap the context is still waking up: sounds queued
  // now play the moment it runs, so the sound of that same tap (a swipe, a
  // page) is not lost on phones.
  if (!c || c.state === "closed" || (c.state !== "running" && !woken) || !master || !noise) return null
  return c
}

// a burst of filtered noise with a fast attack and exponential decay
function burst(c: AudioContext, at: number, o: { freq: number; q: number; dur: number; gain: number; type?: BiquadFilterType; pan?: number }) {
  const src = c.createBufferSource()
  src.buffer = noise
  src.playbackRate.value = 0.8 + Math.random() * 0.4
  const f = c.createBiquadFilter()
  f.type = o.type ?? "bandpass"
  f.frequency.value = o.freq
  f.Q.value = o.q
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(o.gain, at + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, at + o.dur)
  const p = c.createStereoPanner()
  p.pan.value = o.pan ?? 0
  src.connect(f).connect(g).connect(p).connect(master!)
  src.start(at, Math.random() * 0.5)
  src.stop(at + o.dur + 0.02)
}

// a short damped ping: the ring of hard plastic
function ping(c: AudioContext, at: number, freq: number, gain: number, dur: number) {
  const o = c.createOscillator()
  o.type = "triangle"
  o.frequency.setValueAtTime(freq, at)
  o.frequency.exponentialRampToValueAtTime(freq * 0.92, at + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  o.connect(g).connect(master!)
  o.start(at)
  o.stop(at + dur + 0.02)
}

export function swoosh(dir = 1) {
  const c = ready()
  if (!c) return
  const at = c.currentTime + 0.01
  const dur = 0.5
  const src = c.createBufferSource()
  src.buffer = noise
  const f = c.createBiquadFilter()
  f.type = "bandpass"
  f.Q.value = 0.9
  f.frequency.setValueAtTime(320, at)
  f.frequency.exponentialRampToValueAtTime(1500, at + dur * 0.45)
  f.frequency.exponentialRampToValueAtTime(700, at + dur)
  const lp = c.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.value = 3200
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(0.11, at + dur * 0.4)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  const p = c.createStereoPanner()
  p.pan.setValueAtTime(-0.35 * dir, at)
  p.pan.linearRampToValueAtTime(0.35 * dir, at + dur)
  src.connect(f).connect(lp).connect(g).connect(p).connect(master!)
  src.start(at, Math.random() * 0.4)
  src.stop(at + dur + 0.05)
}

export function snapOpen() {
  const c = ready()
  if (!c) return
  const at = c.currentTime + 0.005
  burst(c, at, { freq: 1800, q: 1.4, dur: 0.03, gain: 0.08 })
  burst(c, at + 0.055, { freq: 3200, q: 2.2, dur: 0.045, gain: 0.32 })
  ping(c, at + 0.055, 2350, 0.035, 0.09)
  burst(c, at + 0.06, { freq: 240, q: 0.8, dur: 0.12, gain: 0.22, type: "lowpass" })
}

export function snapClose() {
  const c = ready()
  if (!c) return
  const at = c.currentTime + 0.005
  burst(c, at, { freq: 2600, q: 1.8, dur: 0.05, gain: 0.3 })
  ping(c, at, 1900, 0.03, 0.08)
  burst(c, at + 0.004, { freq: 200, q: 0.7, dur: 0.16, gain: 0.3, type: "lowpass" })
}

export function discLift() {
  const c = ready()
  if (!c) return
  const at = c.currentTime + 0.005
  burst(c, at, { freq: 4200, q: 3, dur: 0.025, gain: 0.12 })
  // the whirr: a low tone gliding up as the disc starts turning
  const o = c.createOscillator()
  o.type = "sine"
  o.frequency.setValueAtTime(70, at + 0.05)
  o.frequency.exponentialRampToValueAtTime(160, at + 0.7)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at + 0.05)
  g.gain.exponentialRampToValueAtTime(0.03, at + 0.25)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.8)
  o.connect(g).connect(master!)
  o.start(at + 0.05)
  o.stop(at + 0.85)
}

// ── Albums and books ─────────────────────────────────────────────────────────
//  · sleeve — the record sliding out of its card sleeve: a soft paper hiss.
//  · page   — a page turning: a dry rustle that brightens, then a light flap.
//  · needle — the turntable recording (public/about/albums/needle.mp3), played
//             quietly through a warm low-pass so it sits under the song.

export function sleeveSlide(out = true) {
  const c = ready()
  if (!c) return
  const at = c.currentTime + 0.01
  const dur = 0.75
  const src = c.createBufferSource()
  src.buffer = noise
  const f = c.createBiquadFilter()
  f.type = "bandpass"
  f.Q.value = 0.7
  f.frequency.setValueAtTime(out ? 900 : 1400, at)
  f.frequency.exponentialRampToValueAtTime(out ? 1600 : 800, at + dur)
  const lp = c.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.value = 2600
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(0.05, at + 0.12)
  g.gain.setValueAtTime(0.05, at + dur * 0.6)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(f).connect(lp).connect(g).connect(master!)
  src.start(at, Math.random() * 0.3)
  src.stop(at + dur + 0.05)
}

export function pageTurn(dir = 1) {
  const c = ready()
  if (!c) return
  const at = c.currentTime + 0.01
  const dur = 0.42
  const src = c.createBufferSource()
  src.buffer = noise
  const f = c.createBiquadFilter()
  f.type = "bandpass"
  f.Q.value = 0.6
  f.frequency.setValueAtTime(1800, at)
  f.frequency.exponentialRampToValueAtTime(4200, at + dur * 0.5)
  f.frequency.exponentialRampToValueAtTime(2200, at + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(0.045, at + dur * 0.35)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  const p = c.createStereoPanner()
  p.pan.setValueAtTime(0.25 * dir, at)
  p.pan.linearRampToValueAtTime(-0.25 * dir, at + dur)
  src.connect(f).connect(g).connect(p).connect(master!)
  src.start(at, Math.random() * 0.5)
  src.stop(at + dur + 0.05)
  burst(c, at + dur * 0.82, { freq: 380, q: 0.7, dur: 0.09, gain: 0.05, type: "lowpass" })
}

let needleBuf: Promise<AudioBuffer | null> | null = null
let needleNode: { src: AudioBufferSourceNode; g: GainNode } | null = null

function needleBuffer(url: string) {
  const c = audio()
  if (!c) return Promise.resolve(null)
  needleBuf ??= fetch(url)
    .then((r) => r.arrayBuffer())
    .then((b) => c.decodeAudioData(b))
    .catch(() => null)
  return needleBuf
}

export function preloadNeedle(url: string) {
  void needleBuffer(url)
}

export function needleDrop(url: string, volume = 0.2) {
  stopNeedle(0.15)
  void needleBuffer(url).then((buf) => {
    const c = ready()
    if (!c || !buf) return
    const at = c.currentTime + 0.01
    const src = c.createBufferSource()
    src.buffer = buf
    const lp = c.createBiquadFilter()
    lp.type = "lowpass"
    lp.frequency.value = 3400
    lp.Q.value = 0.5
    const hs = c.createBiquadFilter()
    hs.type = "lowshelf"
    hs.frequency.value = 220
    hs.gain.value = 3
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(volume, at + 0.08)
    src.connect(lp).connect(hs).connect(g).connect(master!)
    src.start(at)
    needleNode = { src, g }
    src.onended = () => {
      if (needleNode?.src === src) needleNode = null
    }
  })
}

export function stopNeedle(fade = 0.4) {
  const n = needleNode
  if (!n || !ctx) return
  needleNode = null
  const at = ctx.currentTime
  n.g.gain.cancelScheduledValues(at)
  n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value), at)
  n.g.gain.exponentialRampToValueAtTime(0.0001, at + fade)
  n.src.stop(at + fade + 0.02)
}
