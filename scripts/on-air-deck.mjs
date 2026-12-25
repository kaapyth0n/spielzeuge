// Runs public/on-air/deck.sh in an empty home folder with a make-believe Flatpak
// and Steam, and reads what it left behind. Usage: npm run test:on-air-deck
import { spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'

const script = resolve(import.meta.dirname, '../public/on-air/deck.sh')
function run({ installed, steam = true, added = false, cut, lang = 'ru_RU.UTF-8', flatpak = true }) {
  const home = mkdtempSync(join(tmpdir(), 'deck-')),
    bin = join(home, 'bin'),
    log = join(home, 'log')
  mkdirSync(bin)
  const fake = (name, body) => {
    writeFileSync(join(bin, name), `#!/bin/bash\necho "${name} $*" >>"${log}"\n${body}\n`)
    chmodSync(join(bin, name), 0o755)
  }
  if (flatpak) fake('flatpak', `[ "$1" = info ] || exit 0\ncase " ${installed.join(' ')} " in *" $2 "*) ;; *) exit 1 ;; esac`)
  fake('curl', 'while [ $# -gt 0 ]; do [ "$1" = -o ] && echo png >"$2"; shift; done')
  fake('pgrep', `exit ${steam ? 0 : 1}`)
  fake('steamos-add-to-steam', 'cat >/dev/null')
  if (added) {
    const config = join(home, '.local/share/Steam/userdata/1/config')
    mkdirSync(config, { recursive: true })
    writeFileSync(join(config, 'shortcuts.vdf'), Buffer.from('\0shortcuts\0\x01AppName\0DEAD AIR\0'))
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
