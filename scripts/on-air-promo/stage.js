// The scenes of ON AIR without its menu. Every take starts one real scene of the
// game, runs it quickly to the moment before the shot and then lets the camera roll.
import '/src/on-air/style.css'
import { bindControls } from '/src/on-air/controls.ts'
import { caption, root, setLang, fade, say } from '/src/on-air/shell.ts'
import { sound } from '/src/on-air/sound.ts'
import { rideScene } from '/src/on-air/ride-scene.ts'
import { sideScene } from '/src/on-air/side-scene.ts'
import { scene } from '/src/on-air/drama.ts'
import { block, bikeAt, mountBike } from '/src/on-air/block.ts'
import { lines } from '/src/on-air/voice-lines.ts'
import { SOLO, warning } from '/src/on-air/ride.ts'
import { speed, starts } from '/src/on-air/side.ts'
import { A, B, D, L, R } from '/src/on-air/road/types.ts'
import { rider, runner } from './pilots.mjs'

const kit = { L, R, A, B, D, SOLO, warning, speed }
bindControls(root)
setLang('ru')
// The mix is made later: no music and no words on this tape, only what the game
// itself does. The voices still move the lips.
function mute() {
  sound.wake()
  sound.tone.disconnect()
  sound.speech.disconnect()
  // The runner follows its own clock here, the song is laid under it afterwards.
  Object.defineProperty(sound, 'beat', { get: () => undefined })
}
// The radio talk of the ride stays out: the film brings its own.
function hush() {
  const { ride } = window
  if (!ride || ride.hushed) return
  ride.hushed = true
  const drain = ride.drain.bind(ride)
  ride.drain = () => drain().filter((e) => e.type !== 'say')
}
const never = new Promise(() => {})

const takes = {
  ride({ leg, players = 1, level = 1, tape = 'graze', solo = true, options = {} }) {
    const hands = Array.from({ length: players }, () => rider(kit, { solo }))
    window.pilot = () => (hush(), window.ride ? window.ride.heroes.map((h, i) => window.keys?.(h, i) ?? hands[i](window.ride, h)) : [0, 0, 0])
    void sound.play(leg === 'kai' ? 'kai' : leg.startsWith('pro') ? 'anthem' : 'chase')
    void rideScene(leg, { players, level, tapes: Array(players).fill(tape), gentle: leg.startsWith('pro'), ...options, ...(options.beside && { beside: () => never }) })
    return () => window.ride?.t ?? -1
  },
  side({ from, until, level = 1, solo = false }) {
    const hand = runner(kit, { solo })
    window.pilot = () => [window.side ? hand(window.side) : 0]
    void sideScene({ level, from, until })
    // In beats of the song.
    return () => window.side?.songBeat ?? -999
  },
  drama({ steps, words = [] }) {
    const t0 = window.clock()
    void scene([...steps, { run: () => never }])
    for (const [at, id, radio] of words) setTimeout(() => void say(id, radio), at * 1000)
    return () => (window.clock() - t0) / 1000
  },
  // Counts from the moment she stands at the bike.
  mount() {
    let t0
    void block({ at: bikeAt - 12, spots: [], goal: () => '' })
    // The street is ready when its canvas has come and the picture has faded in.
    const timer = setInterval(() => {
      if (!document.querySelector('#stage canvas') || +getComputedStyle(document.querySelector('#fade')).opacity > 0.01) return
      clearInterval(timer)
      t0 = window.clock()
      void mountBike()
    }, 100)
    return () => (t0 ? (window.clock() - t0) / 1000 : -9)
  },
  black() {
    const t0 = window.clock()
    return () => (window.clock() - t0) / 1000
  },
  end() {
    const t0 = window.clock()
    void scene([{ art: 'bg-title', from: [0.5, 0.5, 1.0], to: [0.56, 0.48, 1.08], time: 16, weather: 'dust' }, { run: () => never }])
    return () => (window.clock() - t0) / 1000
  },
}
window.go = async (kind, setup) => {
  mute()
  await sound.foley?.loaded?.()
  void fade(1, 0)
  window.at = takes[kind](setup)
}
window.ready = (ids) => sound.ready('ru', ...ids)
// A line of the game with lips and caption, or only the words of a part of it.
window.speak = (line) => {
  if (line.say) return void say(line.say, line.radio)
  caption(line.who, line.text)
  setTimeout(() => caption(), line.seconds * 1000)
}
window.sound = sound

// --- lettering ---------------------------------------------------------------
const style = document.createElement('style')
// Avenir has no Cyrillic, so its digits would not match the letters.
style.textContent = `
:root { --cut: 'Roboto Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif; }
#caption { font-size: 36px !important; width: max-content !important; max-width: 1240px !important; }
.promo { position: fixed; z-index: 40; pointer-events: none; font-family: var(--cut); color: #fff; text-transform: uppercase; }
.promo b { display: block; font: 900 italic 118px/0.96 var(--cut); letter-spacing: -0.01em; text-shadow: 0 0 34px rgba(255,63,168,.7), 5px 5px 0 var(--pink), 0 0 70px rgba(5,2,14,.9); }
.promo small { display: block; font: 700 30px/1.3 var(--cut); letter-spacing: .34em; color: var(--cyan); text-shadow: 0 0 14px #05020e, 0 0 4px #05020e; }
.promo.low { right: 70px; bottom: 62px; text-align: right; max-width: 1240px; }
.promo.low::before { content: ''; position: absolute; inset: -90px -80px -70px -160px; z-index: -1; background: radial-gradient(closest-side, rgba(5,2,14,.72), rgba(5,2,14,0)); }
.promo.top { left: 0; right: 0; top: 178px; text-align: center; }
.promo.card { inset: 0; display: grid; place-content: center; background: #05020d; text-align: center; }
.promo.card b { font-size: 190px; } .promo.card span { display: inline-block; margin: 0 .1em; }
.gauge { position: fixed; z-index: 39; left: 30px; bottom: 26px; width: 600px; height: 178px; border: 6px solid var(--cyan); transform: skewX(-7deg); box-shadow: 0 0 40px var(--cyan), inset 0 0 40px rgba(88,240,255,.4); }
.torn { position: fixed; z-index: 45; left: 0; right: 0; background: #eaf6ff; mix-blend-mode: screen; }
.last { position: fixed; inset: 0; z-index: 41; }
.last::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(5,2,14,.86), rgba(5,2,14,.5) 46%, rgba(5,2,14,0) 72%); }
.last > * { position: absolute; left: 118px; }
.last img { top: 190px; width: 1010px; filter: drop-shadow(0 0 44px rgba(255,50,160,.7)); transform-origin: 50% 50%; }
.last p { font: 700 40px/1.3 var(--cut); letter-spacing: .02em; }
.last .what { top: 590px; font: 900 italic 62px/1 var(--cut); text-transform: uppercase; }
.last .where { top: 684px; padding: .2em .5em .26em; font: 800 52px/1.2 var(--cut); letter-spacing: 0; background: var(--cyan); color: #13062b; transform: skewX(-7deg); }
.last .how { top: 800px; font: 700 40px/1.3 var(--cut); color: #cdeffd; }
#game { filter: none; }`
document.head.append(style)
const el = (cls, html = '') => {
  const e = document.createElement('div')
  e.className = cls
  e.innerHTML = html
  document.body.append(e)
  return e
}
const ease = (t) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3
const clip = (t) => Math.max(0, Math.min(1, t))
let draw = () => {}
// Everything that lies over the game is a function of the frame.
window.dress = (shot) => {
  const jobs = []
  const perBeat = shot.beat ? 3600 / shot.beat.bpm : 30
  // Before the first frame the lights simply go on in the same tempo.
  const start = window.clock()
  if (shot.beat) sound.phase = () => (window.frame === undefined ? (window.clock() - start) / 1000 * (shot.beat.bpm / 60) : shot.beat.at + window.frame / perBeat) % 1
  const { title } = shot
  if (title) {
    const e = el('promo ' + (title.place ?? 'low'), (title.small ? `<small>${title.small}</small>` : '') + `<b>${title.big}</b>`)
    const box = title.gauge && el('gauge')
    jobs.push((f) => {
      const u = ease((f - title.at) / 9)
      const away = shot.next ? 0 : clip((f - shot.frames + 5) / 5)
      e.style.opacity = u * (1 - away)
      const x = (1 - u) * 190 + away * -60
      e.style.transform = title.place === 'top' ? `scale(${1.5 - 0.5 * u})` : `translateX(${x}px)`
      if (box) {
        const p = (1 - ((f / perBeat) % 1)) ** 2
        box.style.opacity = u * (1 - away) * (0.35 + 0.65 * p)
        box.style.transform = `skewX(-7deg) scale(${1.16 - 0.16 * u + 0.035 * p})`
      }
    })
  }
  if (shot.card) {
    const e = el('promo card', '<b>' + shot.card.map((w) => `<span>${w}</span>`).join(' ') + '</b>')
    jobs.push((f) => {
      for (const [i, s] of [...e.querySelectorAll('span')].entries()) {
        const u = (f - i * perBeat) / 7
        s.style.opacity = u >= 0 ? 1 : 0
        s.style.transform = `scale(${1 + 0.42 * (1 - ease(u))})`
      }
    })
  }
  // A closer look at a street that the game shows from far away.
  if (shot.zoom) {
    const box = document.querySelector('#stage')
    const { x, y, from, to } = shot.zoom
    box.style.transformOrigin = `${x * 100}% ${y * 100}%`
    jobs.push((f) => (box.style.transform = `scale(${from + (to - from) * (f / shot.frames)})`))
  }
  if (shot.torn) {
    const bars = Array.from({ length: 9 }, () => el('torn'))
    jobs.push((f) => {
      const power = clip(1 - f / shot.torn)
      root.style.transform = power ? `translateX(${(Math.random() - 0.5) * 90 * power}px) scale(${1 + 0.05 * power})` : ''
      root.style.filter = power ? `brightness(${1 + 1.6 * power}) saturate(${1 - power})` : ''
      for (const b of bars) {
        b.style.top = Math.random() * 1080 + 'px'
        b.style.height = 2 + Math.random() * 34 * power + 'px'
        b.style.opacity = power ? Math.random() * 0.7 * power : 0
      }
    })
  }
  if (shot.kind === 'end') {
    const e = el('last', '<img src="/on-air/art/logo.webp"><p class="what">Эпизод 1. Играй в браузере</p><p class="where">spielzeuge.kapitonov.su/on-air</p><p class="how">Клавиатура, геймпад или телефон</p>')
    const [logo, ...rest] = e.children
    const flash = el('torn')
    flash.style.cssText = 'top:0;bottom:0;background:#fff;mix-blend-mode:normal'
    jobs.push((f) => {
      const p = (1 - ((f / perBeat) % 1)) ** 3
      const live = f < shot.quiet
      const u = ease(f / 10)
      logo.style.transform = `scale(${1 + 0.9 * (1 - u) + (live ? 0.016 * p : 0)})`
      logo.style.opacity = clip(f / 3)
      for (const [i, r] of rest.entries()) {
        const v = ease((f - (i + 1) * perBeat) / 9)
        r.style.opacity = v
        r.style.transform = `translateX(${(1 - v) * -90}px)` + (i === 1 ? ' skewX(-7deg)' : '')
      }
      flash.style.opacity = 0.85 * clip(1 - f / 9)
      // The Signal takes the colours.
      const g = clip((f - shot.quiet) / 22)
      const dark = clip((f - shot.frames + 34) / 30)
      for (const x of [root, e]) x.style.filter = `saturate(${1 - g}) brightness(${(1 - 0.18 * g) * (1 - dark)})`
    })
  }
  draw = (f) => jobs.forEach((j) => j(f))
}
window.paint = (f) => {
  window.frame = f
  draw(f)
}
