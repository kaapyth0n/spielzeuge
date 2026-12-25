import { describe, expect, it, vi } from 'vitest'
import { guardTaps } from './no-zoom'

const pages = import.meta.glob<string>('/*/index.html', { query: '?raw', import: 'default', eager: true })
const scripts = import.meta.glob<string>(['./*.ts', './*/main.ts'], { query: '?raw', import: 'default', eager: true })
// Pages for parents to read and print: zoom is useful there. And the built site.
const papers = ['/dist/', '/prints/', '/puzzles/', '/slime-check/']

describe('no zoom', () => {
  function taps() {
    let listener = (_: TouchEvent) => {}
    guardTaps({ addEventListener: ((_: string, f: typeof listener) => (listener = f)) as unknown as Document['addEventListener'] })
    return (timeStamp: number, resting: number, cancelable = true) => {
      const preventDefault = vi.fn()
      listener({ timeStamp, touches: { length: resting }, cancelable, preventDefault } as unknown as TouchEvent)
      return preventDefault.mock.calls.length > 0
    }
  }
  it('takes only a second quick tap, and only while another finger rests', () => {
    const tap = taps()
    expect([tap(100, 1), tap(250, 1), tap(400, 1), tap(1000, 1)]).toEqual([false, true, true, false])
    const alone = taps()
    expect([alone(100, 0), alone(250, 0), alone(400, 0)]).toEqual([false, false, false])
    const scrolling = taps()
    expect([scrolling(100, 1, false), scrolling(250, 1, false)]).toEqual([false, false])
  })
  it('is switched on in every game', () => {
    const games = Object.entries(pages).filter(([path]) => !papers.some((p) => path.startsWith(p)))
    expect(games.length).toBeGreaterThan(12)
    for (const [path, html] of games) {
      const viewport = html.match(/name="viewport"[^>]*/)?.[0] ?? ''
      expect(viewport, path).toContain('user-scalable=no')
      const script = html.match(/src="\/src\/([^"]+)"/)![1]
      expect(scripts['./' + script], path).toMatch(/import '\.\.?\/no-zoom'/)
    }
  })
})
