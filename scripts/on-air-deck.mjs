// Runs public/on-air/deck.sh in an empty home folder with a make-believe Flatpak
// and Steam, and reads what it left behind. Usage: npm run test:on-air-deck
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

const script = resolve(import.meta.dirname, '../public/on-air/deck.sh')
// Two shortcuts as Steam writes them. The number of DEAD AIR has a line break and
// a zero in it, so nothing may read the file as text.
const id = 0x8a0a00f7
const shortcut = (n, number, name) => {
  const raw = Buffer.alloc(4)
  raw.writeUInt32LE(number)
  return Buffer.concat([Buffer.from(`\0${n}\0\x02appid\0`), raw, Buffer.from(`\x01AppName\0${name}\0\x01Exe\0"/usr/bin/flatpak"\0\x08`)])
}
const shortcuts = Buffer.concat([Buffer.from('\0shortcuts\0'), shortcut(0, 0x90000001, 'Another Game'), shortcut(1, id, 'DEAD AIR'), Buffer.from('\x08\x08')])
function run({ installed, steam = true, added = false, own = false, offline = false, cut, lang = 'ru_RU.UTF-8', flatpak = true }) {
  const home = mkdtempSync(join(tmpdir(), 'deck-')),
    bin = join(home, 'bin'),
    log = join(home, 'log')
  mkdirSync(bin)
  const fake = (name, body) => {
    writeFileSync(join(bin, name), `#!/bin/bash\necho "${name} $*" >>"${log}"\n${body}\n`)
    chmodSync(join(bin, name), 0o755)
  }
  if (flatpak) fake('flatpak', `[ "$1" = info ] || exit 0\ncase " ${installed.join(' ')} " in *" $2 "*) ;; *) exit 1 ;; esac`)
  fake('curl', offline ? 'exit 6' : 'for a in "$@"; do case $a in http*) from=$a ;; esac; done\nwhile [ $# -gt 0 ]; do [ "$1" = -o ] && echo "${from##*/}" >"$2"; shift; done')
  fake('pgrep', `exit ${steam ? 0 : 1}`)
  const config = join(home, '.local/share/Steam/userdata/1/config'),
    grid = join(config, 'grid')
  mkdirSync(config, { recursive: true })
  writeFileSync(join(home, 'new.vdf'), shortcuts)
  // Steam takes a moment to write the shortcut down.
  fake('steamos-add-to-steam', `cat >/dev/null\n(sleep 1.5; cp "${home}/new.vdf" "${config}/shortcuts.vdf") >/dev/null 2>&1 &`)
  if (added) writeFileSync(join(config, 'shortcuts.vdf'), shortcuts)
  if (own) {
    mkdirSync(grid)
    writeFileSync(join(grid, `${id}p.jpg`), 'mine')
  }
  const text = readFileSync(script, 'utf8')
  // As with `curl | bash`: the script is the input, and there is no terminal.
  const { status, stdout, stderr } = spawnSync('/bin/bash', ['-s'], {
    input: cut ? text.slice(0, cut) : text,
    env: { HOME: home, PATH: `${bin}:/usr/bin:/bin`, LANG: lang },
    encoding: 'utf8',
    detached: true,
    timeout: 20000,
  })
  const file = join(home, '.local/share/applications/dead-air.desktop')
  const result = {
    status,
    out: stdout + stderr,
    calls: existsSync(log) ? readFileSync(log, 'utf8') : '',
    entry: existsSync(file) ? readFileSync(file, 'utf8') : '',
    pictures: existsSync(grid) ? Object.fromEntries(readdirSync(grid).map((f) => [f, readFileSync(join(grid, f), 'utf8').trim()])) : {},
    home,
  }
  rmSync(home, { recursive: true })
  return result
}

const fox = run({ installed: ['org.mozilla.firefox'] })
assert.equal(fox.status, 0, fox.out)
assert.match(fox.calls, /^flatpak override --user --filesystem=\/run\/udev:ro org\.mozilla\.firefox$/m)
assert.match(fox.calls, /^steamos-add-to-steam .*\/applications\/dead-air\.desktop$/m)
assert.match(fox.entry, /^Exec=\/usr\/bin\/flatpak run org\.mozilla\.firefox --kiosk https:\/\/spielzeuge\.kapitonov\.su\/on-air\/$/m)
assert.match(fox.entry, new RegExp(`^Icon=${fox.home}/\\.local/share/icons/dead-air\\.png$`, 'm'))
assert.match(fox.out, /Готово/)
// Every picture lies under the number of the shortcut, and only there.
const place = fox.pictures[`${id}.json`]
assert.equal(JSON.parse(place).logoPosition.pinnedPosition, 'BottomLeft')
assert.deepEqual(fox.pictures, { [`${id}p.png`]: 'poster.png', [`${id}.png`]: 'wide.png', [`${id}_hero.png`]: 'hero.png', [`${id}_logo.png`]: 'logo.png', [`${id}.json`]: place })
assert.match(fox.out, /Обложка, фон и логотип на месте/)
for (const name of ['poster', 'wide', 'hero', 'logo']) assert.ok(existsSync(resolve(import.meta.dirname, `../public/on-air/steam/${name}.png`)), name)

const chrome = run({ installed: ['com.google.Chrome'], lang: 'de_DE.UTF-8' })
assert.match(chrome.calls, /override --user --filesystem=\/run\/udev:ro com\.google\.Chrome/)
assert.match(chrome.entry, /flatpak run com\.google\.Chrome --kiosk/)
assert.match(chrome.out, /Fertig/)

// With two browsers and nobody to ask, the first one is taken.
assert.match(run({ installed: ['com.google.Chrome', 'org.mozilla.firefox'] }).entry, /org\.mozilla\.firefox/)
// A second run does not put the game into Steam twice.
const again = run({ installed: ['org.mozilla.firefox'], added: true, lang: 'en_US.UTF-8' })
assert.equal(again.status, 0)
assert.doesNotMatch(again.calls, /steamos-add-to-steam/)
assert.match(again.out, /already in Steam/)
// But it brings the pictures, and leaves one alone that somebody chose.
assert.equal(again.pictures[`${id}p.png`], 'poster.png')
const own = run({ installed: ['org.mozilla.firefox'], added: true, own: true })
assert.equal(own.pictures[`${id}p.jpg`], 'mine')
assert.equal(own.pictures[`${id}p.png`], undefined)
assert.equal(own.pictures[`${id}_hero.png`], 'hero.png')
// Without the pictures the game is in Steam all the same.
const bare = run({ installed: ['org.mozilla.firefox'], added: true, offline: true })
assert.equal(bare.status, 0)
assert.deepEqual(bare.pictures, {})
assert.match(bare.out, /Обложку поставить не вышло/)
// Without Steam the shortcut is still made, and the text says what to do.
const quiet = run({ installed: ['org.mozilla.firefox'], steam: false })
assert.equal(quiet.status, 0)
assert.doesNotMatch(quiet.calls, /steamos-add-to-steam/)
assert.match(quiet.out, /Ярлык готов/)
for (const nothing of [run({ installed: [] }), run({ installed: [], flatpak: false })]) {
  assert.equal(nothing.status, 1)
  assert.equal(nothing.entry, '')
  assert.doesNotMatch(nothing.calls, /override/)
}
// Half a download must do nothing.
const half = run({ installed: ['org.mozilla.firefox'], cut: readFileSync(script, 'utf8').lastIndexOf('main "$@"') })
assert.equal(half.calls + half.entry, '')
console.log('deck.sh ok')
