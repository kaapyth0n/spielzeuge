// Capture the real effect requests. Play a single-player expert recording,
// then repeat with two delayed seats under the live three-player rules.
import { createServer } from 'vite'
import { pilot } from './dead-air-pilots.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
export async function collect() {
  const server = await createServer({
    configFile: false,
    cacheDir: 'tmp/foley/events-vite',
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  })
  try {
    const load = (n) => server.ssrLoadModule('/src/dead-air/' + n + '.ts')
    const { streets } = await load('streets'),
      { races } = await load('races'),
      { shoot } = await load('shoot')
    const results = []
    for (const [mode, play] of Object.entries({
      brawl: streets,
      duel: streets,
      jump: streets,
      fly: shoot,
      run: shoot,
      drive: races,
      side: races,
      top: races,
    })) {
      const masks = await pilot(mode)
      for (const count of [1, 3]) {
        let tick = 0
        const scene = play === races ? 'cruise' : 'battle'
        const events = []
        const game = play(mode, {
          count,
          level: 0,
          seed: play === races ? 42 : 899,
          power: 0,
          hero: 0,
          fx: (key) => events.push([tick, key]),
        })
        while (!game.result && tick < masks.length) {
          game.tick(Array.from({ length: count }, (_, i) => masks[tick - [0, 8, 21][i]] || 0))
          tick++
        }
        game.dispose?.()
        const counts = {},
          peaks = {}
        let first = 0,
          max = 0,
          start = 0
        for (let i = 0; i < events.length; i++) {
          const [frame, key] = events[i]
          counts[key] = (counts[key] || 0) + 1
          while (frame - events[first][0] >= 60) first++
          peaks[key] = Math.max(peaks[key] || 0, events.slice(first, i + 1).filter(([, k]) => k === key).length)
          if (i - first + 1 > max) {
            max = i - first + 1
            start = events[first][0]
          }
        }
        results.push({ mode, scene, count, events, tick, counts, peaks, max, start })
      }
    }
    return results
  } finally {
    await server.close()
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  mkdirSync('tmp/foley', { recursive: true })
  const runs = await collect()
  writeFileSync('tmp/foley/requests.json', JSON.stringify(runs))
  for (const r of runs)
    console.log(
      r.mode,
      r.count,
      (r.tick / 60).toFixed(2) + 's',
      r.events.length,
      'requests, peak',
      r.max + '/s',
      Object.entries(r.counts)
        .map(([k, n]) => k + ' ' + n + ' (' + r.peaks[k] + '/s)')
        .join(' · ')
    )
}
