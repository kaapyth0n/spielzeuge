// The same standalone TypeScript data supplies captions, the local renderer
// and the release check. Reading scripts never loads model weights.
import { existsSync } from 'node:fs'
import { readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const slug = /^[a-z0-9][a-z0-9_-]*$/
const locales = ['ru', 'de', 'en']
const voices = new Set(['serena', 'vivian', 'uncle_fu', 'ryan', 'aiden', 'ono_anna', 'sohee', 'eric', 'dylan'])
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0
const scriptPath = (game) => join(root, 'src', game, 'voice-lines.ts')

function validate(game, { takes, cast }) {
  const fail = (message) => {
    throw Error('src/' + game + '/voice-lines.ts — ' + message)
  }
  if (!Array.isArray(takes) || !takes.length) fail('export a non-empty takes array')
  if (!cast || typeof cast !== 'object' || Array.isArray(cast)) fail('export a cast object')
  for (const [role, actor] of Object.entries(cast)) {
    if (!slug.test(role) || !voices.has(actor?.voice) || !nonempty(actor?.description))
      fail('invalid cast entry ' + role)
  }
  const ids = new Set()
  for (const line of takes) {
    if (!nonempty(line?.id) || !slug.test(line.id) || ids.has(line.id)) fail('invalid or duplicate ID ' + line?.id)
    ids.add(line.id)
    if (!nonempty(line.speaker) || !Object.hasOwn(cast, line.speaker)) fail('unknown speaker for ' + line.id)
    if (line.direction !== undefined && !nonempty(line.direction)) fail('invalid direction for ' + line.id)
    if (line.spoken !== undefined) {
      const hints = line.spoken
      if (
        !hints ||
        typeof hints !== 'object' ||
        Array.isArray(hints) ||
        !Object.keys(hints).length ||
        Object.entries(hints).some(([lang, text]) => !locales.includes(lang) || !nonempty(text))
      )
        fail('invalid pronunciation text for ' + line.id)
    }
    for (const lang of locales) if (!nonempty(line[lang])) fail('missing ' + lang + ' text for ' + line.id)
  }
  return { takes, cast }
}

async function checkFiles(game, takes) {
  const missing = []
  for (const lang of locales)
    for (const { id } of takes) {
      const path = join('public', game, 'voices', lang, id + '.mp3')
      const file = await stat(join(root, path)).catch(() => undefined)
      if (!file?.isFile() || file.size === 0) missing.push(path)
    }
  if (missing.length) throw Error('Missing or empty recordings\n' + missing.join('\n'))
  console.log(`${game} · ${takes.length} lines × ${locales.join('/')} · ${takes.length * locales.length} recordings`)
}

const args = process.argv.slice(2)
const json = args.includes('--json')
const playback = args.includes('--play')
const names = args.filter((s) => !['--json', '--play'].includes(s))
if (names.length > 1 || (json && (!names.length || playback)) || names.some((n) => !slug.test(n)))
  throw Error('Usage: node scripts/voice-lines.mjs [game] [--json|--play]')
const games = names.length
  ? names
  : new Set([
      ...(await readdir(join(root, 'src'))).filter((game) => existsSync(scriptPath(game))),
      ...(await readdir(join(root, 'public'))).filter((game) => existsSync(join(root, 'public', game, 'voices'))),
    ])
const vite = await createServer({
  root,
  configFile: false,
  logLevel: 'silent',
  server: { middlewareMode: !playback, host: '127.0.0.1', port: 0, open: false, watch: null, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
})
try {
  const packs = []
  for (const game of games) {
    if (!slug.test(game) || !existsSync(scriptPath(game)))
      throw Error('Missing script for ' + game + ' in src/<game>/voice-lines.ts')
    const bundle = validate(game, await vite.ssrLoadModule('/src/' + game + '/voice-lines.ts'))
    if (json) console.log(JSON.stringify(bundle))
    else await checkFiles(game, bundle.takes)
    if (playback) packs.push({ game, takes: bundle.takes })
  }
  if (playback) {
    await vite.listen()
    const { checkPlayback } = await import('./voices-playback.mjs')
    await checkPlayback(vite.resolvedUrls.local[0], packs, locales)
  }
} finally {
  await vite.close()
}
