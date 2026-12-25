// Films the trailer of ON AIR from the running game.
//
//   node scripts/on-air-promo.mjs --look [shot …]   six small stills per shot
//   node scripts/on-air-promo.mjs [shot …]          full HD at 60 frames per second
//   node scripts/on-air-promo.mjs --cut             only sound and assembly
//
// Everything lands in tmp/on-air-promo. The shots are listed in on-air-promo/edit.mjs.
import { execFileSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { film, studio } from './on-air-promo/film.mjs'
import { FPS, length, parts, shots } from './on-air-promo/edit.mjs'

const words = process.argv.slice(2)
const look = words.includes('--look')
const cut = words.includes('--cut')
const wanted = words.filter((w) => !w.startsWith('--'))
const root = 'tmp/on-air-promo'
const chosen = shots.filter((s) => !wanted.length || wanted.includes(s.id))
if (wanted.length && chosen.length !== new Set(wanted).size) throw new Error('No such shot. There are: ' + shots.map((s) => s.id).join(' '))
if (!cut) {
  const s = await studio()
  // Four cameras at once: more only wait for the graphics card.
  const queue = [...chosen].sort((a, b) => b.frames - a.frames)
  try {
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let shot; (shot = queue.shift()); ) {
          const t = Date.now()
          const stills = look && Array.from({ length: 6 }, (_, i) => Math.round((i * (shot.frames - 1)) / 5))
          const log = await film(s, shot, look ? { dir: join(root, 'look'), stills } : { dir: join(root, 'shots') })
          // A tick too many or too few is a stumble that everybody sees.
          const jumps = shot.kind === 'ride' ? log.slice(1).filter((v, i) => v - log[i] !== 1).length : 0
          console.log(shot.id.padEnd(8), `${shot.frames} frames`, `from ${+log[0].toFixed(2)}`, jumps ? `${jumps} uneven steps` : '', `${Math.round((Date.now() - t) / 1000)} s`)
        }
      })
    )
  } finally {
    await s.close()
  }
}
if (!look && !(wanted.length && !cut)) {
  const missing = shots.filter((s) => !existsSync(join(root, 'shots', s.id + '.mp4'))).map((s) => s.id)
  if (missing.length) throw new Error('Not filmed yet: ' + missing.join(' '))
  writeFileSync(join(root, 'edit.json'), JSON.stringify({ fps: FPS, length, parts, shots }, null, 1))
  execFileSync('uv', ['run', '-q', 'scripts/on-air-promo/mix.py'], { stdio: 'inherit' })
}
