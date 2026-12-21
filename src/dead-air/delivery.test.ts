import { describe, expect, it, vi } from 'vitest'
import { Delivery } from './delivery'
import { Synth } from './synth'

describe('making space for recorded dialogue', () => {
  it('reserves the channel through the last sample, including an audio interruption', () => {
    const line = new Delivery()
    let position = 0.3
    line.recorded('A call', () => position)
    expect(line.busy(performance.now() / 1000 + 60)).toBe(true)
    position = 1
    expect(line.busy()).toBe(false)
    position = 0.1
    line.cancel()
    expect(line.busy()).toBe(false)
  })

  it('bounds the wait for missing start and end events on a failed device fallback', () => {
    const line = new Delivery()
    const cue = line.begin('A call', 5)
    expect(line.busy(5.1)).toBe(true)
    expect(line.busy(8)).toBe(false)
    cue('start', 0, 9)
    expect(line.busy(10)).toBe(true)
    expect(line.busy(90)).toBe(false)
  })

  it('keeps music and convoy effects low for a whole briefing and releases on completion', () => {
    const bus = () => ({
      context: { currentTime: 9 },
      gain: { value: 1, setValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), cancelScheduledValues: vi.fn() },
    })
    const voice = bus()
    const underRadio = bus()
    const sound = new Synth()
    Object.assign(sound, { voice, underRadio })
    sound.narration(true, true, 21)
    for (const { gain } of [voice, underRadio]) {
      expect(gain.setTargetAtTime.mock.calls[0][0]).toBeLessThan(1)
      expect(gain.setTargetAtTime.mock.calls[1][1]).toBeGreaterThan(30)
    }
    voice.context.currentTime = underRadio.context.currentTime = 30
    sound.narration(false)
    for (const { gain } of [voice, underRadio]) {
      expect(gain.cancelScheduledValues).toHaveBeenLastCalledWith(30)
      expect(gain.setTargetAtTime).toHaveBeenLastCalledWith(1, 30, expect.any(Number))
    }
  })
})
