import type { AppSettings } from '../types/game'

let audioContext: AudioContext | null = null
let ambientOscillator: OscillatorNode | null = null
let ambientGain: GainNode | null = null

function getContext() {
  if (typeof window === 'undefined') return null
  if (!audioContext) {
    const Context = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Context) return null
    audioContext = new Context()
  }
  return audioContext
}

export function unlockAudio(settings: AppSettings) {
  const ctx = getContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    void ctx.resume()
  }
  syncAmbient(settings)
}

function playEnvelope(type: OscillatorType, frequency: number, duration: number, gainLevel: number, when = 0) {
  const ctx = getContext()
  if (!ctx) return

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + when)
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + when)
  gain.gain.exponentialRampToValueAtTime(gainLevel, ctx.currentTime + when + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(ctx.currentTime + when)
  osc.stop(ctx.currentTime + when + duration + 0.05)
}

export function playSound(
  sound:
    | 'click'
    | 'confirm'
    | 'success'
    | 'alert'
    | 'victory'
    | 'defeat',
  settings: AppSettings,
) {
  if (!settings.soundEnabled) return
  const ctx = getContext()
  if (!ctx) return
  const volume = Math.max(0.0001, settings.soundVolume / 100)

  switch (sound) {
    case 'click':
      playEnvelope('triangle', 420, 0.08, volume * 0.04)
      playEnvelope('sine', 620, 0.05, volume * 0.03, 0.01)
      break
    case 'confirm':
    case 'success':
      playEnvelope('triangle', 480, 0.12, volume * 0.05)
      playEnvelope('triangle', 660, 0.16, volume * 0.04, 0.04)
      break
    case 'alert':
      playEnvelope('sawtooth', 260, 0.09, volume * 0.045)
      playEnvelope('square', 210, 0.12, volume * 0.03, 0.03)
      break
    case 'victory':
      playEnvelope('triangle', 420, 0.16, volume * 0.05)
      playEnvelope('triangle', 580, 0.18, volume * 0.045, 0.06)
      playEnvelope('triangle', 760, 0.22, volume * 0.04, 0.12)
      break
    case 'defeat':
      playEnvelope('sine', 300, 0.18, volume * 0.045)
      playEnvelope('sine', 210, 0.26, volume * 0.035, 0.08)
      break
  }
}

export function syncAmbient(settings: AppSettings) {
  const ctx = getContext()
  if (!ctx) return

  if (!settings.soundEnabled || !settings.ambientEnabled) {
    if (ambientGain) {
      ambientGain.gain.setValueAtTime(0.0001, ctx.currentTime)
    }
    if (ambientOscillator) {
      ambientOscillator.stop(ctx.currentTime + 0.1)
      ambientOscillator = null
      ambientGain = null
    }
    return
  }

  if (!ambientOscillator) {
    ambientOscillator = ctx.createOscillator()
    ambientGain = ctx.createGain()
    ambientOscillator.type = 'triangle'
    ambientOscillator.frequency.setValueAtTime(88, ctx.currentTime)
    ambientGain.gain.setValueAtTime(0.0001, ctx.currentTime)
    ambientOscillator.connect(ambientGain)
    ambientGain.connect(ctx.destination)
    ambientOscillator.start()
  }

  ambientGain?.gain.linearRampToValueAtTime(settings.soundVolume / 100 * 0.01, ctx.currentTime + 0.4)
}
