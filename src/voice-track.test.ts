import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToySpeech } from './speech.ts'
import { VoiceTrack, type VoiceLine } from './voice-track.ts'

const first = { id: 'one', speaker: 'wolf', ru: 'Привет!', de: 'Hallo!', en: 'Hi!' }
const other = { ...first, id: 'two', speaker: 'owl' }
const pack = { game: 'forest', takes: [first, other] as const satisfies readonly VoiceLine[] }

class Utterance extends EventTarget {
  text: string
  constructor(text: string) {
    super()
    this.text = text
  }
}

function browser() {
  const spoken = vi.fn<(u: Utterance) => void>()
  const synth = {
    speaking: false,
    pending: false,
    speak: spoken,
    cancel: vi.fn(),
    getVoices: () => [],
    addEventListener() {},
  }
  const start = vi.fn()
  const stop = vi.fn()
  const disconnect = vi.fn()
  const source = () => ({
    context: ctx,
    connect: vi.fn(),
    disconnect: vi.fn(),
    start,
    stop,
    onended: null as (() => void) | null,
  })
  const createBufferSource = vi.fn(source)
  const createGain = vi.fn(() => ({ gain: { value: 1 }, connect: vi.fn(), disconnect }))
  const decodeAudioData = vi.fn(async () => ({ duration: 3 }))
  const ctx = {
    currentTime: 0,
    state: 'running',
    createGain,
    createBufferSource,
    decodeAudioData,
    close: vi.fn(async () => {}),
  }
  const destination = { context: ctx } as unknown as AudioNode
  const created = vi.fn()
  class AudioContext {
    constructor() {
      created()
      return Object.assign(ctx, { destination })
    }
  }
  const fetch = vi.fn(async (_url: string, _init: RequestInit) => ({
    ok: true,
    arrayBuffer: async () => new ArrayBuffer(8),
  }))
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('window', { speechSynthesis: synth, AudioContext, setTimeout, clearTimeout })
  return { synth, spoken, created, destination, ctx, start, stop, disconnect, fetch }
}

const flush = () => vi.advanceTimersByTimeAsync(0)
beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('ToySpeech', () => {
  it('keeps the plain browser voice, gesture prime and 60 ms gap without fetching audio', async () => {
    const { synth, spoken, created, fetch } = browser()
    const toy = new ToySpeech()
    const timing = vi.fn()
    toy.prime()
    expect(spoken.mock.calls[0][0]).toMatchObject({ text: ' ', volume: 0 })
    toy.speak('A', 'en', 1, undefined, timing)
    const old = spoken.mock.calls[1][0]
    old.dispatchEvent(new Event('start'))
    synth.speaking = true
    toy.speak('B', 'de')
    old.dispatchEvent(new Event('end'))
    expect(timing.mock.calls).toEqual([['start', 0]])
    await vi.advanceTimersByTimeAsync(59)
    expect(spoken).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1)
    expect(spoken.mock.calls[2][0]).toMatchObject({ text: 'B', lang: 'de-DE', rate: 0.86 })
    toy.speak('C', 'ru')
    toy.silence()
    expect(vi.getTimerCount()).toBe(0)
    expect(fetch).not.toHaveBeenCalled()
    expect(created).not.toHaveBeenCalled()
    toy.destroy()
  })

  it('plays without native speech and distinguishes equal captions by ID and language', async () => {
    const { ctx, start, stop, fetch } = browser()
    Object.defineProperty(window, 'speechSynthesis', {
      get() {
        throw Error('disabled')
      },
    })
    const toy = new ToySpeech(pack)
    const speaking = vi.fn(),
      timing = vi.fn()
    toy.prime()
    toy.speak('Привет!', 'ru', 0.4, speaking, timing)
    await flush()
    const lateEnd = ctx.createBufferSource.mock.results[0].value.onended
    expect(ctx.createGain.mock.results[0].value.gain.value).toBe(0.4)
    toy.speak(other, 'ru', 1, speaking, timing)
    await flush()
    lateEnd()
    expect(stop).toHaveBeenCalledOnce()
    expect(speaking.mock.calls).toEqual([[true], [true]])
    ctx.createBufferSource.mock.results[1].value.onended()
    expect(timing.mock.calls.at(-1)).toEqual(['end', other.ru.length])
    toy.speak(other, 'en')
    await flush()
    toy.speak(other, 'ru')
    await flush()
    expect(start).toHaveBeenCalledTimes(4)
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      '/forest/voices/ru/one.mp3',
      '/forest/voices/ru/two.mp3',
      '/forest/voices/en/two.mp3',
    ])
    toy.destroy()
    toy.speak(other, 'ru')
    expect(ctx.close).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('uses the selected language once on a missing file and retries it on the next tap', async () => {
    const { spoken, fetch, start } = browser()
    fetch.mockRejectedValueOnce(Error('offline'))
    const toy = new ToySpeech(pack)
    toy.speak(first, 'de')
    await flush()
    expect(spoken.mock.calls[0][0]).toMatchObject({ text: first.de, lang: 'de-DE' })
    toy.speak(first, 'de')
    await flush()
    expect(start).toHaveBeenCalledOnce()
    expect(spoken).toHaveBeenCalledOnce()
    toy.speak('Unknown', 'en')
    expect(spoken.mock.calls[1][0].text).toBe('Unknown')
    expect(fetch).toHaveBeenCalledTimes(2)
    toy.destroy()
  })

  it('stops stalled downloads, including when a language change replaces a line', async () => {
    const { fetch, start, spoken } = browser()
    fetch.mockImplementation(() => new Promise(() => {}))
    const toy = new ToySpeech(pack)
    toy.speak(first, 'de')
    toy.speak(first, 'ru')
    expect(fetch.mock.calls[0][1].signal?.aborted).toBe(true)
    toy.silence()
    expect(fetch.mock.calls[1][1].signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
    await vi.advanceTimersByTimeAsync(9000)
    expect(start).not.toHaveBeenCalled()
    expect(spoken).not.toHaveBeenCalled()
    toy.destroy()
  })

  it('does not play a late decode over the browser fallback, even without AbortController', async () => {
    const { ctx, spoken, start } = browser()
    vi.stubGlobal('AbortController', undefined)
    let finish!: (buffer: { duration: number }) => void
    ctx.decodeAudioData.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve
        })
    )
    const toy = new ToySpeech(pack)
    toy.speak(other, 'en')
    await vi.advanceTimersByTimeAsync(1399)
    expect(spoken).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(spoken).toHaveBeenCalledOnce()
    finish({ duration: 4 })
    await flush()
    expect(start).not.toHaveBeenCalled()
    expect(spoken).toHaveBeenCalledOnce()
    toy.destroy()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('falls back once on failed decoding or a refused source start', async () => {
    const { ctx, start, spoken } = browser()
    ctx.decodeAudioData.mockRejectedValueOnce(Error('corrupt'))
    start.mockImplementationOnce(() => {
      throw Error('audio closed')
    })
    const toy = new ToySpeech(pack)
    toy.speak(first, 'de')
    await flush()
    toy.speak(other, 'ru')
    await flush()
    expect(spoken.mock.calls.map(([u]) => u.text)).toEqual([first.de, other.ru])
    toy.destroy()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('remains usable without either API and when the browser refuses speech', () => {
    const { spoken, fetch } = browser()
    Object.defineProperty(window, 'AudioContext', { value: undefined })
    spoken.mockImplementation(() => {
      throw Error('disabled')
    })
    const toy = new ToySpeech(pack)
    toy.prime()
    toy.speak(other, 'en')
    toy.destroy()
    expect(vi.getTimerCount()).toBe(0)
    Object.defineProperty(window, 'speechSynthesis', { value: undefined })
    const silent = new ToySpeech(pack)
    silent.prime()
    silent.speak(first, 'ru')
    silent.destroy()
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('VoiceTrack', () => {
  it('separates background warmup and a pending line, with a cancellable cold-start deadline', async () => {
    const { destination, fetch, start } = browser()
    const track = new VoiceTrack('forest')
    const fallback = vi.fn()
    fetch.mockImplementation(() => new Promise(() => {}))
    track.prepare(destination.context, 'ru', 'one')
    expect(track.pendingLine()).toBe(false)
    const loading = track.play('one', 'ru', destination, { fallback, loadTimeoutMs: 2800 })
    await vi.advanceTimersByTimeAsync(2000)
    expect(track.pendingLine('one')).toBe(true)
    expect(track.pendingLine('two')).toBe(false)
    expect(fallback).not.toHaveBeenCalled()
    track.stop()
    await loading
    expect(track.pendingLine()).toBe(false)
    const next = track.play('two', 'ru', destination, { fallback, loadTimeoutMs: 2800 })
    await vi.advanceTimersByTimeAsync(2800)
    await next
    expect(track.pendingLine()).toBe(false)
    expect(fallback).toHaveBeenCalledOnce()
    expect(start).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('shares in-flight preloads and keeps the effects tail reachable until stopped', async () => {
    const { ctx, destination, disconnect, fetch } = browser()
    const track = new VoiceTrack('forest')
    const onStart = vi.fn(),
      onEnd = vi.fn(),
      fallback = vi.fn()
    track.prepare(destination.context, 'de', 'one', 'one')
    await track.play('one', 'de', destination, { onStart, onEnd, fallback })
    expect(fetch).toHaveBeenCalledOnce()
    ctx.currentTime = 1.5
    expect(track.timeLeft('one')).toBe(1.5)
    expect(onStart.mock.calls[0][1]()).toBe(0.5)
    ctx.createBufferSource.mock.results[0].value.onended()
    expect(onEnd).toHaveBeenCalledOnce()
    expect(track.timeLeft('one')).toBe(0)
    expect(disconnect).not.toHaveBeenCalled()
    track.stop()
    expect(disconnect).toHaveBeenCalledOnce()
    expect(fallback).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it.each(['resume', 'leave', 'blocked'])('waits for the mixer on a cache hit · %s', async (outcome) => {
    const { ctx, destination, start, fetch } = browser()
    const events = new EventTarget()
    Object.assign(ctx, {
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
    })
    const track = new VoiceTrack('forest')
    const fallback = vi.fn()
    track.prepare(destination.context, 'de', 'one')
    await flush()
    ctx.state = 'suspended'
    const ready = track.play('one', 'de', destination, { fallback })
    await vi.advanceTimersByTimeAsync(10)
    expect(start).not.toHaveBeenCalled()
    expect(fallback).not.toHaveBeenCalled()
    if (outcome === 'leave') track.stop()
    if (outcome === 'blocked') await vi.advanceTimersByTimeAsync(400)
    ctx.state = 'running'
    events.dispatchEvent(new Event('statechange'))
    await ready
    expect(fetch).toHaveBeenCalledOnce()
    expect(start).toHaveBeenCalledTimes(outcome === 'resume' ? 1 : 0)
    expect(fallback).toHaveBeenCalledTimes(outcome === 'blocked' ? 1 : 0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('suppresses playback and fallback when a scene changed during load', async () => {
    const { destination, start } = browser()
    const track = new VoiceTrack('forest')
    let open = true
    const fallback = vi.fn()
    const loading = track.play('one', 'de', destination, { current: () => open, fallback })
    open = false
    await loading
    expect(start).not.toHaveBeenCalled()
    expect(fallback).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('bounds cache memory and drops a stalled preload', async () => {
    const { destination, fetch } = browser()
    const track = new VoiceTrack('forest')
    track.prepare(destination.context, 'ru', ...Array.from({ length: 24 }, (_, i) => String(i)))
    await flush()
    track.prepare(destination.context, 'de', 'extra')
    await flush()
    fetch.mockImplementationOnce(() => new Promise(() => {}))
    track.prepare(destination.context, 'ru', '0')
    await vi.advanceTimersByTimeAsync(5200)
    expect(fetch).toHaveBeenCalledTimes(26)
    expect(fetch.mock.calls.at(-1)![1].signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })
})
