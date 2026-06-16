/**
 * Sound system: Web Audio API synthesis as primary engine.
 * Drop MP3 files into /public/sounds/ and they will be preferred automatically.
 * Required filenames: select.mp3 correct.mp3 wrong.mp3 milestone.mp3
 *                     tick.mp3 lifeline.mp3 reveal.mp3 bg-music.mp3
 */
import { useRef, useCallback, useEffect } from 'react'
import { Howl } from 'howler'
import { useSettingsStore } from '../game/settingsStore'

export type SoundId = 'select' | 'correct' | 'wrong' | 'milestone' | 'tick' | 'lifeline' | 'reveal'

// ─── AudioContext (shared, lazy) ───────────────────────────────────────────

let _ctx: AudioContext | null = null

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!_ctx) _ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (_ctx.state === 'suspended') void _ctx.resume()
    return _ctx
  } catch { return null }
}

// ─── Primitive helpers ────────────────────────────────────────────────────

function g(ctx: AudioContext, vol: number): GainNode {
  const n = ctx.createGain()
  n.gain.value = vol
  n.connect(ctx.destination)
  return n
}

function o(ctx: AudioContext, type: OscillatorType, hz: number, dest: AudioNode): OscillatorNode {
  const n = ctx.createOscillator()
  n.type = type
  n.frequency.value = hz
  n.connect(dest)
  return n
}

// ─── Synth sound effects ─────────────────────────────────────────────────

function sfxSelect(ctx: AudioContext, vol: number) {
  const t = ctx.currentTime
  const gn = g(ctx, 0)
  gn.gain.setValueAtTime(vol * 0.38, t)
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
  const os = o(ctx, 'sine', 820, gn)
  os.start(t); os.stop(t + 0.09)
}

function sfxCorrect(ctx: AudioContext, vol: number) {
  // Ascending C5 → E5 → G5 → C6 arpeggio
  ;[523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
    const t = ctx.currentTime + i * 0.1
    const gn = g(ctx, 0)
    gn.gain.setValueAtTime(vol * 0.3, t)
    gn.gain.exponentialRampToValueAtTime(0.001, t + 0.38)
    const os = o(ctx, 'sine', hz, gn)
    os.start(t); os.stop(t + 0.4)
  })
}

function sfxWrong(ctx: AudioContext, vol: number) {
  const t = ctx.currentTime
  const gn = g(ctx, 0)
  const os = o(ctx, 'sawtooth', 280, gn)
  os.frequency.setValueAtTime(280, t)
  os.frequency.linearRampToValueAtTime(95, t + 0.5)
  gn.gain.setValueAtTime(vol * 0.45, t)
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.5)
  os.start(t); os.stop(t + 0.52)
}

function sfxMilestone(ctx: AudioContext, vol: number) {
  // Triumphant C4 → G5 fanfare
  ;[261.63, 329.63, 392, 523.25, 659.25, 783.99].forEach((hz, i) => {
    const t = ctx.currentTime + i * 0.07
    const gn = g(ctx, 0)
    gn.gain.setValueAtTime(vol * 0.28, t)
    gn.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
    const os = o(ctx, 'sine', hz, gn)
    os.start(t); os.stop(t + 0.62)
    // Shimmer overtone
    const gn2 = g(ctx, 0)
    gn2.gain.setValueAtTime(vol * 0.1, t + 0.03)
    gn2.gain.exponentialRampToValueAtTime(0.001, t + 0.38)
    const os2 = o(ctx, 'triangle', hz * 2, gn2)
    os2.start(t + 0.03); os2.stop(t + 0.4)
  })
}

function sfxTick(ctx: AudioContext, vol: number) {
  const t = ctx.currentTime
  const gn = g(ctx, 0)
  gn.gain.setValueAtTime(vol * 0.28, t)
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.045)
  const os = o(ctx, 'square', 1400, gn)
  os.start(t); os.stop(t + 0.05)
}

function sfxLifeline(ctx: AudioContext, vol: number) {
  const t = ctx.currentTime
  // Rising whoosh
  const gn = g(ctx, 0)
  const os = o(ctx, 'sine', 300, gn)
  os.frequency.setValueAtTime(300, t)
  os.frequency.exponentialRampToValueAtTime(1400, t + 0.25)
  gn.gain.setValueAtTime(0.001, t)
  gn.gain.linearRampToValueAtTime(vol * 0.38, t + 0.08)
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
  os.start(t); os.stop(t + 0.3)
  // Sparkle top
  const gn2 = g(ctx, 0)
  gn2.gain.setValueAtTime(0.001, t + 0.13)
  gn2.gain.linearRampToValueAtTime(vol * 0.14, t + 0.2)
  gn2.gain.exponentialRampToValueAtTime(0.001, t + 0.36)
  const os2 = o(ctx, 'sine', 2800, gn2)
  os2.start(t + 0.13); os2.stop(t + 0.37)
}

function sfxReveal(ctx: AudioContext, vol: number) {
  const t = ctx.currentTime
  // Rising dramatic sting
  const gn = g(ctx, 0)
  const os = o(ctx, 'sine', 200, gn)
  os.frequency.setValueAtTime(200, t)
  os.frequency.exponentialRampToValueAtTime(800, t + 0.45)
  gn.gain.setValueAtTime(0.001, t)
  gn.gain.linearRampToValueAtTime(vol * 0.4, t + 0.1)
  gn.gain.exponentialRampToValueAtTime(0.001, t + 0.52)
  os.start(t); os.stop(t + 0.54)
  // Bass punch
  const gnb = g(ctx, 0)
  gnb.gain.setValueAtTime(vol * 0.22, t)
  gnb.gain.exponentialRampToValueAtTime(0.001, t + 0.3)
  const osb = o(ctx, 'triangle', 100, gnb)
  osb.start(t); osb.stop(t + 0.32)
}

const SYNTH: Record<SoundId, (ctx: AudioContext, vol: number) => void> = {
  select: sfxSelect, correct: sfxCorrect, wrong: sfxWrong,
  milestone: sfxMilestone, tick: sfxTick, lifeline: sfxLifeline, reveal: sfxReveal,
}

// ─── MP3 file detection & Howl cache ─────────────────────────────────────
// Files are checked once at startup; results cached per SoundId.

const fileAvailable: Partial<Record<SoundId | 'bg-music', boolean>> = {}
const howlCache: Partial<Record<SoundId | 'bg-music', Howl>> = {}

async function probeFile(path: string): Promise<boolean> {
  try {
    const r = await fetch(path, { method: 'HEAD' })
    return r.ok
  } catch { return false }
}

async function isFileAvailable(id: SoundId | 'bg-music'): Promise<boolean> {
  if (fileAvailable[id] !== undefined) return fileAvailable[id]!
  const ok = await probeFile(`/sounds/${id}.mp3`)
  fileAvailable[id] = ok
  return ok
}

function getHowl(id: SoundId | 'bg-music', opts?: Partial<{ loop: boolean; volume: number }>): Howl {
  if (!howlCache[id]) {
    howlCache[id] = new Howl({
      src: [`/sounds/${id}.mp3`],
      volume: opts?.volume ?? 0.6,
      loop: opts?.loop ?? false,
      preload: true,
    })
  }
  return howlCache[id]!
}

// ─── useSound ─────────────────────────────────────────────────────────────

export function useSound() {
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)
  const sfxVolume = useSettingsStore((s) => s.sfxVolume)

  const play = useCallback(
    (id: SoundId) => {
      if (!soundEnabled || sfxVolume <= 0) return
      const vol = sfxVolume / 100
      // Try file-based playback first; fall back to synth
      isFileAvailable(id).then((hasFile) => {
        if (hasFile) {
          try { const h = getHowl(id); h.volume(vol * 0.6); h.play() } catch { /* ignore */ }
        } else {
          const ctx = ac()
          if (!ctx) return
          try { SYNTH[id](ctx, vol) } catch { /* ignore */ }
        }
      })
    },
    [soundEnabled, sfxVolume]
  )

  return { play }
}

// ─── Background music ─────────────────────────────────────────────────────
// Ambient Am-pentatonic loop synthesized via Web Audio.
// Drops to Howl automatically if /sounds/bg-music.mp3 is present.

const MUSIC_FREQS = [110, 138.59, 164.81, 196, 220, 261.63] // A2 pentatonic
const BEATS = [[0], [2, 4], [1], [3, 5], [0, 4], [2], [3], [1, 5]]
const BEAT_DUR = 0.85

let musicGain: GainNode | null = null
let musicScheduler: ReturnType<typeof setTimeout> | null = null
let musicBeat = 0
let musicNextTime = 0

function stopSynthMusic() {
  if (musicScheduler !== null) { clearTimeout(musicScheduler); musicScheduler = null }
  if (musicGain) {
    try {
      const ctx = ac()
      if (ctx) {
        musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4)
        setTimeout(() => { musicGain?.disconnect(); musicGain = null }, 500)
      }
    } catch { musicGain = null }
  }
}

function scheduleSynthBeat(ctx: AudioContext, vol: number) {
  const now = ctx.currentTime
  if (musicNextTime < now) musicNextTime = now

  if (!musicGain) {
    musicGain = ctx.createGain()
    musicGain.gain.value = 0
    musicGain.connect(ctx.destination)
    // Fade in
    musicGain.gain.linearRampToValueAtTime(vol, now + 1.2)
  }

  const noteIdxs = BEATS[musicBeat % BEATS.length]
  musicBeat++

  noteIdxs.forEach((ni, step) => {
    const hz = MUSIC_FREQS[ni]
    const t = musicNextTime + step * 0.006

    const gn = ctx.createGain()
    gn.gain.setValueAtTime(0.001, t)
    gn.gain.linearRampToValueAtTime(1, t + 0.15)
    gn.gain.setValueAtTime(1, t + BEAT_DUR * 0.55)
    gn.gain.exponentialRampToValueAtTime(0.001, t + BEAT_DUR * 0.92)
    gn.connect(musicGain!)

    const os = ctx.createOscillator()
    os.type = 'sine'
    os.frequency.value = hz
    os.connect(gn)
    os.start(t); os.stop(t + BEAT_DUR)
  })

  musicNextTime += BEAT_DUR
  // Lookahead: reschedule 80ms before next beat
  const lookahead = Math.max(10, (musicNextTime - ctx.currentTime - 0.1) * 1000)
  musicScheduler = setTimeout(() => scheduleSynthBeat(ctx, vol), lookahead)
}

export function useMusic() {
  const musicEnabled = useSettingsStore((s) => s.musicEnabled)
  const musicVolume = useSettingsStore((s) => s.musicVolume)
  const howlRef = useRef<Howl | null>(null)

  const stopMusic = useCallback(() => {
    stopSynthMusic()
    howlRef.current?.stop()
  }, [])

  const startMusic = useCallback(() => {
    if (!musicEnabled || musicVolume <= 0) return
    const vol = musicVolume / 100
    isFileAvailable('bg-music').then((hasFile) => {
      if (hasFile) {
        if (!howlRef.current) {
          howlRef.current = getHowl('bg-music', { loop: true, volume: vol * 0.22 })
        }
        howlRef.current.volume(vol * 0.22)
        try { if (!howlRef.current.playing()) howlRef.current.play() } catch { /* ignore */ }
      } else {
        const ctx = ac()
        if (!ctx) return
        stopSynthMusic()
        musicBeat = 0
        musicNextTime = ctx.currentTime
        scheduleSynthBeat(ctx, vol * 0.18)
      }
    })
  }, [musicEnabled, musicVolume])

  // Live-adjust gain while music is already playing (e.g. dragging the volume slider)
  useEffect(() => {
    const vol = musicVolume / 100
    if (musicGain) {
      const ctx = ac()
      if (ctx) musicGain.gain.linearRampToValueAtTime(vol * 0.18, ctx.currentTime + 0.15)
    }
    if (howlRef.current) howlRef.current.volume(vol * 0.22)
  }, [musicVolume])

  const toggleMusic = useCallback(
    (enabled: boolean) => { if (!enabled) stopMusic(); else startMusic() },
    [startMusic, stopMusic]
  )

  return { startMusic, stopMusic, toggleMusic }
}

// ─── Tension / Heartbeat (countdown) ──────────────────────────────────────
// Builds intensity as timer decreases — slow pulse at start, rapid at end.

let tensionActive = false
let tensionGain: GainNode | null = null
let tensionTimeout: ReturnType<typeof setTimeout> | null = null

function stopTension() {
  tensionActive = false
  if (tensionTimeout) { clearTimeout(tensionTimeout); tensionTimeout = null }
  if (tensionGain) {
    try {
      const ctx = ac()
      if (ctx) {
        tensionGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3)
        setTimeout(() => { tensionGain?.disconnect(); tensionGain = null }, 400)
      }
    } catch { tensionGain = null }
  }
}

function playHeartbeat(ctx: AudioContext, vol: number, intervalMs: number) {
  if (!tensionActive || !tensionGain) return

  const gain = tensionGain
  const t = ctx.currentTime

  try {
    // Low thump
    const gn = ctx.createGain()
    gn.gain.setValueAtTime(vol * 0.5, t)
    gn.gain.exponentialRampToValueAtTime(0.001, t + intervalMs * 0.001 * 0.55)
    gn.connect(gain)

    const os = ctx.createOscillator()
    os.type = 'sine'
    os.frequency.setValueAtTime(55, t)
    os.frequency.exponentialRampToValueAtTime(28, t + intervalMs * 0.001 * 0.5)
    os.connect(gn)
    os.start(t)
    os.stop(t + intervalMs * 0.001 * 0.6)

    // High tick overlay
    const gn2 = ctx.createGain()
    gn2.gain.setValueAtTime(vol * 0.18, t)
    gn2.gain.exponentialRampToValueAtTime(0.001, t + 0.06)
    gn2.connect(gain)

    const os2 = ctx.createOscillator()
    os2.type = 'square'
    os2.frequency.value = 880
    os2.connect(gn2)
    os2.start(t)
    os2.stop(t + 0.07)
  } catch { /* audio context may be in bad state */ }

  tensionTimeout = setTimeout(() => {
    if (!tensionActive || !tensionGain) return
    playHeartbeat(ctx, vol, intervalMs)
  }, intervalMs)
}

export function useTension() {
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)
  const sfxVolume = useSettingsStore((s) => s.sfxVolume)

  const startTension = useCallback(
    (progress: number) => {
      // progress: 1.0 = full time, 0.0 = expired
      // Map to interval: 1200ms at full → 300ms near expiry
      if (!soundEnabled || sfxVolume <= 0) return
      stopTension()
      tensionActive = true
      const ctx = ac()
      if (!ctx) return

      const vol = sfxVolume / 100
      tensionGain = ctx.createGain()
      tensionGain.gain.value = vol * 0.22
      tensionGain.connect(ctx.destination)

      const intervalMs = 300 + progress * 900 // 300–1200ms
      playHeartbeat(ctx, vol, intervalMs)
    },
    [soundEnabled, sfxVolume]
  )

  const stopTensionSound = useCallback(() => {
    stopTension()
  }, [])

  return { startTension, stopTension: stopTensionSound }
}

// ─── Victory fanfare ──────────────────────────────────────────────────────

export function playVictoryFanfare(vol: number = 0.35) {
  const ctx = ac()
  if (!ctx) return
  // Grand C-major arpeggio with overtones
  const notes = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5]
  notes.forEach((hz, i) => {
    const t = ctx.currentTime + i * 0.09
    const gn = g(ctx, 0)
    gn.gain.setValueAtTime(vol * 0.32, t)
    gn.gain.exponentialRampToValueAtTime(0.001, t + 0.8)
    const os = o(ctx, 'sine', hz, gn)
    os.start(t); os.stop(t + 0.82)
    // Fifth overtone shimmer
    const gn2 = g(ctx, 0)
    gn2.gain.setValueAtTime(vol * 0.12, t + 0.04)
    gn2.gain.exponentialRampToValueAtTime(0.001, t + 0.45)
    const os2 = o(ctx, 'triangle', hz * 1.5, gn2)
    os2.start(t + 0.04); os2.stop(t + 0.47)
  })
  // Final chord swell
  setTimeout(() => {
    const t2 = ctx.currentTime
    ;[261.63, 329.63, 392, 523.25].forEach((hz, i) => {
      const gn = g(ctx, 0)
      gn.gain.setValueAtTime(0.001, t2)
      gn.gain.linearRampToValueAtTime(vol * 0.25, t2 + 0.3)
      gn.gain.exponentialRampToValueAtTime(0.001, t2 + 1.5)
      const os = o(ctx, 'sine', hz, gn)
      os.start(t2 + (i * 0.04)); os.stop(t2 + 1.55)
    })
  }, 750)
}
