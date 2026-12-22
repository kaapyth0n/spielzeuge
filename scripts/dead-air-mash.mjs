// Can a player win without playing? One held-down habit per run, no reactions.
// Prints wins and average round length. Set STRICT=1 to fail when a habit wins
// more than one round in four. BASE_URL uses a running Vite dev server.
import { existsSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server = process.env.BASE_URL
  ? null
  : await createServer({
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
let browser
try {
  await server?.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  browser = await chromium.launch(
    process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : existsSync(chromium.executablePath())
        ? {}
        : { channel: 'chrome' }
  )
  const page = await browser.newPage()
  await page.route('**/__mash', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8">' })
  )
  await page.goto(new URL('/__mash', base).href)
  const rows = await page.evaluate(
    async ({ seeds, levels }) => {
      const { A, R } = await import('/src/dead-air/engine.ts')
      const { streets } = await import('/src/dead-air/streets.ts')
      const { races } = await import('/src/dead-air/races.ts')
      const { shoot } = await import('/src/dead-air/shoot.ts')
      const games = {
        brawl: streets,
        duel: streets,
        jump: streets,
        side: races,
        top: races,
        drive: races,
        run: shoot,
        fly: shoot,
      }
      const tap = (t) => (t % 12 < 6 ? A : 0)
      const habits = { idle: () => 0, attack: tap, forward: (t) => R | tap(t) }
      const rows = []
      for (const [mode, make] of Object.entries(games))
        for (const level of levels)
          for (const [habit, keys] of Object.entries(habits)) {
            let wins = 0,
              ticks = 0
            for (let i = 1; i <= seeds; i++) {
              const game = make(mode, { count: 1, hero: 0, power: 0, level, seed: 500 + i * 131, fx() {} })
              let t = 0
              while (!game.result && t < 16_000) game.tick([keys(t++)])
              wins += +!!game.result?.won
              ticks += t
              game.dispose?.()
            }
            rows.push({ mode, level, habit, wins, seeds, seconds: Math.round(ticks / seeds / 60) })
          }
      return rows
    },
    { seeds: Number(process.env.SEEDS || 8), levels: (process.env.LEVELS || '0,4').split(',').map(Number) }
  )
  const easy = rows.filter((r) => r.wins / r.seeds > 0.25)
  console.table(rows)
  console.log(easy.length ? 'Won without playing: ' + easy.map((r) => `${r.mode} L${r.level} ${r.habit} ${r.wins}/${r.seeds}`).join(', ') : 'No habit wins.')
  if (process.env.STRICT && easy.length) process.exitCode = 1
} finally {
  await browser?.close()
  await server?.close()
}
