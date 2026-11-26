// The set's sounds, synthesised except for the room tone: the studio's main
// switch, the projector's ka-chunk, typewriter keys, the line-feed ratchet, the
// carriage bell; and under them a bed of a café murmuring next door, the
// projector's fan, a cup now and then, someone typing across the room.
// The click that ends the black opening turns them on unless the visitor has
// turned them off before; the toggle's choice is remembered in this browser.

const KEY = 'desk.sound'

const stored = (() => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
})()
let on = stored === 'on'
let ctx: AudioContext | null = null
let master: GainNode | null = null
let hiss: AudioBuffer | null = null
const listeners = new Set<() => void>()

export function soundOn() {
  return on
}

export function onSoundChange(fn: () => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

export function setSound(next: boolean) {
  try {
    localStorage.setItem(KEY, next ? 'on' : 'off')
  } catch {
    // private mode: the choice lasts for this visit only
  }
  turn(next)
  if (next) sfx.key()
}

function turn(next: boolean) {
  on = next
  if (next) ambience.start()
  else ambience.stop()
  listeners.forEach((fn) => fn())
}

// The click that ends the black opening: the lights go on, with sound unless
// it was turned off.
export function lightsOn() {
  if (stored !== 'off') turn(true)
  sfx.lights()
}

addEventListener('visibilitychange', () => {
  if (!ctx) return
  if (document.hidden) void ctx.suspend()
  else if (on) void ctx.resume()
})

function audio() {
  if (!on) return null
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    hiss = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate)
    const d = hiss.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

// A burst of filtered noise: the body of every click and clunk.
function burst(a: AudioContext, at: number, dur: number, freq: number, gain: number, type: BiquadFilterType = 'bandpass', out: AudioNode = master!) {
  const src = a.createBufferSource()
  src.buffer = hiss
  const filter = a.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  filter.Q.value = 1.2
  const env = a.createGain()
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(filter).connect(env).connect(out)
  src.start(at, Math.random() * 0.2, dur)
}

function tone(a: AudioContext, at: number, freq: number, dur: number, gain: number, out: AudioNode = master!) {
  const osc = a.createOscillator()
  osc.frequency.value = freq
  const env = a.createGain()
  env.gain.setValueAtTime(gain, at)
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(env).connect(out)
  osc.start(at)
  osc.stop(at + dur)
}

export const sfx = {
  // The studio's main switch thrown: a sharp clack with a bit of ring, the
  // lever settling, then the tubes ticking on and a faint buzz.
  lights() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.015, 6000, 0.7, 'highpass')
    burst(a, t + 0.004, 0.05, 2400, 1.1)
    burst(a, t + 0.006, 0.06, 900, 0.35)
    tone(a, t, 3150, 0.18, 0.03)
    tone(a, t, 4730, 0.12, 0.02)
    burst(a, t + 0.17, 0.03, 3200, 0.3)
    for (const at of [0.32, 0.45, 0.52, 0.7]) {
      burst(a, t + at, 0.012, 7000, 0.12, 'highpass')
      tone(a, t + at, 5200 + Math.random() * 1500, 0.05, 0.012)
    }
    const hum = a.createGain()
    hum.gain.setValueAtTime(0, t + 0.3)
    hum.gain.linearRampToValueAtTime(0.018, t + 0.8)
    hum.gain.exponentialRampToValueAtTime(0.0001, t + 2.6)
    const band = a.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 1200
    hum.connect(master!)
    const o = a.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = 120
    o.connect(band).connect(hum)
    o.start(t + 0.3)
    o.stop(t + 2.6)
  },
  // The rocker on the desk lamp: a dry click, then the filament ticking as it
  // catches (or the faint pop as it lets go), and a whisper of hum while lit.
  lamp(on: boolean) {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.012, 5200, 0.5, 'highpass')
    burst(a, t + 0.002, 0.03, 1400, 0.35)
    tone(a, t, on ? 260 : 180, 0.05, 0.06)
    if (!on) return
    burst(a, t + 0.06, 0.02, 3200, 0.12)
    const hum = a.createGain()
    hum.gain.setValueAtTime(0.0001, t + 0.05)
    hum.gain.linearRampToValueAtTime(0.012, t + 0.2)
    hum.gain.exponentialRampToValueAtTime(0.0001, t + 1.3)
    const band = a.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = 900
    const o = a.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = 100
    o.connect(band).connect(hum).connect(master!)
    o.start(t + 0.05)
    o.stop(t + 1.3)
  },
  // A knuckle on the desk top: a short wooden thump, the body of the top
  // ringing briefly, and a touch of fingertip noise on the attack.
  knock() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    const f = 172 + Math.random() * 24
    burst(a, t, 0.026, 760 + Math.random() * 120, 0.95, 'lowpass')
    tone(a, t, f, 0.24, 0.34)
    tone(a, t + 0.002, f * 2.34, 0.12, 0.12)
    tone(a, t + 0.004, f * 4.1, 0.06, 0.05)
    burst(a, t, 0.014, 3000, 0.2, 'highpass')
  },
  // The office chair shoved round: casters skidding on the floor, then a dry
  // squeak out of the column as it turns.
  chair() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.3, 420 + Math.random() * 90, 0.24, 'lowpass')
    burst(a, t + 0.02, 0.16, 1800, 0.09)
    const f = 720 + Math.random() * 190
    tone(a, t + 0.04, f, 0.5, 0.035)
    tone(a, t + 0.06, f * 1.52, 0.34, 0.02)
    burst(a, t + 0.12, 0.09, 2600, 0.055, 'highpass')
  },
  // The plant, tapped: leaves brushing against each other, and the pot
  // settling back onto the desk.
  rustle() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    for (let i = 0; i < 5; i++) {
      const at = t + i * (0.055 + Math.random() * 0.05)
      burst(a, at, 0.11 + Math.random() * 0.09, 3000 + Math.random() * 1800, 0.15)
    }
    burst(a, t + 0.02, 0.05, 620, 0.13, 'lowpass')
    tone(a, t + 0.02, 190, 0.09, 0.035)
  },

  // The mug knocked on the desk: a bright ring of glazed stoneware, a small
  // rattle as it settles, and the duller knock of the body underneath.
  clink() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t + 0.005, 0.05, 700, 0.18, 'lowpass')
    for (let i = 0; i < 3; i++) {
      const at = t + i * (0.055 + Math.random() * 0.05)
      const f = 2500 + Math.random() * 1200
      tone(a, at, f, 0.35 - i * 0.08, 0.05)
      tone(a, at, f * 1.5, 0.22, 0.02)
      burst(a, at, 0.012, 4200, 0.12, 'highpass')
    }
  },

  // The cups tapped: the pencils and brushes knocking against each other and
  // their tins, a dry wooden tick apiece, settling to a stop.
  pens() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.03, 900, 0.16, 'lowpass')
    for (let i = 0; i < 7; i++) {
      const at = t + i * (0.028 + Math.random() * 0.034)
      burst(a, at, 0.011, 3500 + Math.random() * 2400, Math.max(0.06, 0.3 - i * 0.03), 'highpass')
      tone(a, at, 620 + Math.random() * 900, 0.06, Math.max(0.008, 0.032 - i * 0.003))
    }
  },

  // The kneehole tray, run out or pushed home: the front comes off its catch,
  // the tray runs on its runners, and it stops against the end of its travel.
  drawer(open: boolean) {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.025, 900, 0.3, 'lowpass')
    burst(a, t + 0.004, 0.012, 3400, 0.12, 'highpass')
    const run = a.createBufferSource()
    run.buffer = hiss
    run.loop = true
    const band = a.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 1.6
    band.frequency.setValueAtTime(700, t + 0.02)
    band.frequency.linearRampToValueAtTime(1400, t + 0.26)
    const level = a.createGain()
    level.gain.setValueAtTime(0.0001, t + 0.02)
    level.gain.linearRampToValueAtTime(0.06, t + 0.07)
    level.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
    run.connect(band).connect(level).connect(master!)
    run.start(t + 0.02)
    run.stop(t + 0.3)
    // it comes up against the stop, the open end travelling further
    const stop = t + (open ? 0.3 : 0.26)
    burst(a, stop, 0.035, 620, 0.26, 'lowpass')
    tone(a, stop, 120, 0.1, 0.05)
  },

  // One key of the little electric keyboard: a tine struck soft, warm
  // overtones that darken as they ring, and the plastic key bottoming out.
  note(freq: number) {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.018, 2600, 0.12)
    const env = a.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(0.2, t + 0.01)
    env.gain.exponentialRampToValueAtTime(0.0001, t + 1.1)
    const lp = a.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(4200, t)
    lp.frequency.exponentialRampToValueAtTime(1200, t + 0.9)
    env.connect(lp).connect(master!)
    const partials: [OscillatorType, number, number][] = [
      ['triangle', 1, 1],
      ['sine', 2, 0.3],
      ['sine', 3.01, 0.12],
    ]
    for (const [type, mult, gain] of partials) {
      const o = a.createOscillator()
      o.type = type
      o.frequency.value = freq * mult
      const g = a.createGain()
      g.gain.value = gain
      o.connect(g).connect(env)
      o.start(t)
      o.stop(t + 1.15)
    }
  },

  // The walnut wall clock, tapped once: a single sharp metal strike followed
  // by a slow ringing decay, a little deeper than the desk lamp so it reads as
  // wood struck rather than plastic clicked.
  clock() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    // the strike itself — quick filtered noise
    burst(a, t, 0.008, 5200, 0.18, 'highpass')
    burst(a, t + 0.002, 0.018, 1800, 0.12)
    burst(a, t + 0.005, 0.022, 700, 0.07, 'lowpass')
    // three bell-like partials that ring down
    const freqs: [number, number, OscillatorType][] = [
      [480, 0.11, 'sine'],
      [720, 0.075, 'sine'],
      [240, 0.05, 'triangle'],
    ]
    for (const [f, gain, type] of freqs) {
      const o = a.createOscillator()
      o.type = type
      o.frequency.value = f
      const g = a.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(gain, t + 0.006)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8)
      o.connect(g).connect(master!)
      o.start(t)
      o.stop(t + 1.9)
    }
  },

  // "Click anywhere to begin": the projector's fan spins up and, half a second
  // later, its lamp strikes: a tick on each flash of Projection.tsx's STRIKE,
  // and the lamp's buzz once it holds.
  projector() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.04, 2600, 0.5)
    const fan = a.createBufferSource()
    fan.buffer = hiss
    fan.loop = true
    const band = a.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 2
    band.frequency.setValueAtTime(300, t)
    band.frequency.exponentialRampToValueAtTime(1400, t + 0.8)
    band.frequency.exponentialRampToValueAtTime(900, t + 1.8)
    const spin = a.createGain()
    spin.gain.setValueAtTime(0, t)
    spin.gain.linearRampToValueAtTime(0.14, t + 0.6)
    spin.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
    fan.connect(band).connect(spin).connect(master!)
    fan.start(t)
    fan.stop(t + 2.2)
    const lamp = t + 0.5
    for (const [at, level] of [[0.04, 0.5], [0.27, 0.35], [0.53, 0.6], [0.66, 0.3]]) {
      burst(a, lamp + at, 0.025, 2200, level)
      burst(a, lamp + at, 0.01, 6500, level * 0.6, 'highpass')
    }
    const buzz = a.createOscillator()
    buzz.type = 'sawtooth'
    buzz.frequency.value = 100
    const thin = a.createBiquadFilter()
    thin.type = 'bandpass'
    thin.frequency.value = 1500
    const fade = a.createGain()
    fade.gain.setValueAtTime(0.0001, lamp + 0.53)
    fade.gain.exponentialRampToValueAtTime(0.08, lamp + 0.58)
    fade.gain.exponentialRampToValueAtTime(0.0001, lamp + 1.1)
    buzz.connect(thin).connect(fade).connect(master!)
    buzz.start(lamp + 0.53)
    buzz.stop(lamp + 1.1)
  },
  // An old slide projector changing slides: the carrier lets go with a hard,
  // hollow clack, the tray steps one notch on the motor, and the next slide
  // drops into the gate with a duller thunk and a thin ring of glass.
  slide() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.02, 5200, 0.45, 'highpass')
    burst(a, t, 0.055, 1150, 0.75)
    tone(a, t, 105, 0.08, 0.2)
    // the motor steps the tray
    const motor = a.createBufferSource()
    motor.buffer = hiss
    motor.loop = true
    const band = a.createBiquadFilter()
    band.type = 'bandpass'
    band.Q.value = 3
    band.frequency.setValueAtTime(620, t + 0.03)
    band.frequency.linearRampToValueAtTime(980, t + 0.2)
    const spin = a.createGain()
    spin.gain.setValueAtTime(0.0001, t + 0.03)
    spin.gain.linearRampToValueAtTime(0.1, t + 0.07)
    spin.gain.exponentialRampToValueAtTime(0.0001, t + 0.26)
    motor.connect(band).connect(spin).connect(master!)
    motor.start(t + 0.03)
    motor.stop(t + 0.26)
    // the slide lands in the gate
    burst(a, t + 0.17, 0.06, 820, 0.6)
    burst(a, t + 0.175, 0.025, 2600, 0.22)
    tone(a, t + 0.17, 76, 0.12, 0.26)
    tone(a, t + 0.19, 2480, 0.22, 0.02)
    burst(a, t + 0.28, 0.012, 5600, 0.18, 'highpass')
  },
  // The camera walks up to the typewriter: a line is struck, the carriage is
  // run back over its ratchet, and the bell rings for it.
  typewriter() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    let at = t
    for (let i = 0, n = 4 + Math.floor(Math.random() * 3); i < n; i++) {
      burst(a, at, 0.022, 2900 + Math.random() * 900, 0.4)
      burst(a, at + 0.004, 0.04, 560, 0.2, 'lowpass')
      at += 0.075 + Math.random() * 0.045
    }
    // the carriage runs back, tooth by tooth
    for (let i = 0; i < 4; i++) burst(a, at + 0.05 + i * 0.035, 0.01, 2300 + Math.random() * 300, 0.09)
    const bell = at + 0.24
    tone(a, bell, 2093, 0.9, 0.05)
    tone(a, bell, 4186, 0.5, 0.018)
  },
  key() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.025, 3200 + Math.random() * 800, 0.45)
    burst(a, t + 0.012, 0.04, 600, 0.25, 'lowpass')
  },
  // one tooth of the platen's line-feed ratchet
  ratchet() {
    const a = audio()
    if (!a) return
    burst(a, a.currentTime, 0.012, 2400 + Math.random() * 400, 0.12)
  },
  // The sheet fed one notch further under the platen: a low knock as the
  // ratchet loads, paper grinding past, and two teeth snapping over.
  sheetDown() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    // the platen taking up the pull
    burst(a, t, 0.035, 520, 0.3, 'lowpass')
    tone(a, t, 96, 0.1, 0.09)
    // paper dragging under the roller
    burst(a, t + 0.015, 0.14, 1700 + Math.random() * 300, 0.14)
    tone(a, t + 0.02, 150, 0.09, 0.05)
    // two teeth of the ratchet, unevenly spaced
    burst(a, t + 0.055, 0.014, 2300 + Math.random() * 300, 0.24)
    burst(a, t + 0.055, 0.03, 620, 0.14, 'lowpass')
    burst(a, t + 0.105 + Math.random() * 0.015, 0.012, 2600 + Math.random() * 300, 0.16)
  },
  // Rolled back the other way: the same sheet slipping up under the roller,
  // one tooth releasing, no forward ratchet.
  sheetUp() {
    const a = audio()
    if (!a) return
    const t = a.currentTime
    burst(a, t, 0.03, 600, 0.2, 'lowpass')
    tone(a, t, 110, 0.08, 0.06)
    burst(a, t + 0.012, 0.11, 2200 + Math.random() * 400, 0.11)
    burst(a, t + 0.07, 0.013, 2400 + Math.random() * 300, 0.14)
    burst(a, t + 0.07, 0.028, 700, 0.1, 'lowpass')
  },
  bell() {
    const a = audio()
    if (!a) return
    const t = a.currentTime + 0.05
    tone(a, t, 2093, 0.9, 0.08)
    tone(a, t, 4186, 0.5, 0.03)
  },
}

// The bed under the set, faded in once and out when sound goes off.
let room: Promise<AudioBuffer> | null = null
const ambience = {
  bed: null as null | { out: GainNode; sources: AudioScheduledSourceNode[]; timer: number },
  start() {
    const a = audio()
    if (!a || this.bed) return
    const t = a.currentTime
    const out = a.createGain()
    out.gain.setValueAtTime(0, t)
    out.gain.linearRampToValueAtTime(0.9, t + 4)
    out.connect(master!)
    const bed = { out, sources: [] as AudioScheduledSourceNode[], timer: 0 }
    this.bed = bed

    // the café next door, through the wall
    room ??= fetch('/audio/room.mp3')
      .then((r) => r.arrayBuffer())
      .then((b) => a.decodeAudioData(b))
    room.then(
      (buffer) => {
        if (this.bed !== bed) return
        const src = a.createBufferSource()
        src.buffer = buffer
        src.loop = true
        const wall = a.createBiquadFilter()
        wall.type = 'lowpass'
        wall.frequency.value = 1400
        const level = a.createGain()
        level.gain.value = 0.55
        src.connect(wall).connect(level).connect(out)
        src.start()
        bed.sources.push(src)
      },
      () => (room = null),
    )

    // the projector's fan: brown noise, low and steady
    const brown = a.createBuffer(1, a.sampleRate * 4, a.sampleRate)
    const d = brown.getChannelData(0)
    let last = 0
    for (let i = 0; i < d.length; i++) d[i] = last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
    const fan = a.createBufferSource()
    fan.buffer = brown
    fan.loop = true
    const low = a.createBiquadFilter()
    low.type = 'lowpass'
    low.frequency.value = 420
    const level = a.createGain()
    level.gain.value = 0.35
    fan.connect(low).connect(level).connect(out)
    fan.start()
    bed.sources.push(fan)

    // now and then, somewhere across the room
    const next = () => {
      bed.timer = window.setTimeout(() => {
        if (this.bed !== bed || !ctx) return
        if (Math.random() < 0.6) cup(ctx, out)
        else typing(ctx, out)
        next()
      }, 5000 + Math.random() * 9000)
    }
    next()
  },
  stop() {
    const bed = this.bed
    if (!bed || !ctx) return
    this.bed = null
    clearTimeout(bed.timer)
    const t = ctx.currentTime
    bed.out.gain.cancelScheduledValues(t)
    bed.out.gain.setValueAtTime(bed.out.gain.value, t)
    bed.out.gain.linearRampToValueAtTime(0, t + 0.6)
    bed.sources.forEach((s) => s.stop(t + 0.7))
  },
}

// a cup set down on its saucer
function cup(a: AudioContext, out: AudioNode) {
  const t = a.currentTime
  const f = 2400 + Math.random() * 900
  tone(a, t, f, 0.25, 0.012, out)
  tone(a, t, f * 1.47, 0.18, 0.008, out)
  tone(a, t + 0.07, f * 1.04, 0.15, 0.006, out)
}

// a few keys on a typewriter at the far end of the room
function typing(a: AudioContext, out: AudioNode) {
  let t = a.currentTime
  for (let i = 0, n = 3 + Math.floor(Math.random() * 6); i < n; i++) {
    burst(a, t, 0.02, 1800 + Math.random() * 500, 0.06, 'bandpass', out)
    t += 0.09 + Math.random() * 0.08
  }
}
