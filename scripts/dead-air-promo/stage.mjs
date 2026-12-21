// Loaded by Vite in an isolated browser. These are the game's original
// renderers. Simulate controls forward, even when only taking a contact sheet.
import '@fontsource/russo-one/latin-400.css'
import '@fontsource/russo-one/cyrillic-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/ibm-plex-mono/cyrillic-600.css'
import '@fontsource-variable/manrope'
import { script } from '../../src/dead-air/voice-lines'
import { cast, flood, gate, line } from './edit.mjs'
import { finish } from './titles.mjs'

const tick = 1 / 60
const until = async (ready) => {
  for (let i = 0; i < 500; i++) {
    if (ready()) return
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  throw Error('Game art or WebGL surface unavailable')
}

function setup(match) {
  const { hero, chapter, power } = cast[match]
  return { hero, power, level: chapter, count: 1, seed: 42, convoy: true, tide: true, fx() {} }
}

async function event(canvas, { match, skip, angle }, keys, w, h) {
  const { make } = await import('../../src/dead-air/entrance')
  const { Feed } = await import('../../src/dead-air/race-feed')
  const motor = match === 'drive'
  const ring = match === 'duel'
  const shot = { progress: 1 }
  const game = make(match, { ...setup(match), entrance: shot })
  const feed = motor ? new Feed() : undefined
  const portrait = h > w
  const c = canvas.getContext('2d', { alpha: false })
  function draw(p) {
    c.save()
    if (motor) {
      c.scale(h / 360, h / 360)
      feed.draw(c, game, 'ru', 0, undefined, false, { slot: 0, shot: angle })
    } else {
      let x = 320,
        y = 180,
        zoom = 1
      if (ring) {
        shot.progress = portrait ? 0.79 + 0.12 * p : 0.48 + 0.28 * p
        // Keep both faces in the narrow shot through the counter. Pan
        // back towards the winner with the in-game camera after impact.
        if (portrait) {
          const ease = (u) => gate(u) ** 2 * (3 - 2 * gate(u))
          x = 263 + 60 * ease((p - 0.55) / 0.245) - 31 * ease((p - 0.795) / 0.205)
        }
      } else if (match === 'side') {
        x = portrait ? 152 : 203
        y = 202
        zoom = portrait ? 1 : 1.58 - 0.3 * p
      } else if (match === 'run') {
        x = portrait ? 142 : 246
        y = 208
        zoom = portrait ? 1 : 1.42 - 0.28 * p
      } else if (match === 'fly') {
        x = 257 - 13 * p
        zoom = portrait ? 1 : 1.04 + 0.11 * p
      }
      const factor = Math.max(w / 640, h / 360) * zoom
      const crop = (s, a, b) => Math.round(Math.max(s - b * factor, Math.min(0, s / 2 - a * factor)))
      c.setTransform(factor, 0, 0, factor, crop(w, x, 640), crop(h, y, 360))
      game.draw(c, 'ru')
    }
    c.restore()
    if (motor || ring) return canvas.dataset.layer === 'webgl'
    return !game.loadingArt?.()
  }
  await until(() => draw(0))
  let i = 0
  return {
    render(frame, p) {
      while (i < skip + frame) {
        if (game.result || i >= keys.length) throw Error('Replay ended before edit at ' + i)
        game.tick([keys[i++]])
        if (i < skip && i > skip - 12 && (motor || ring)) draw(0)
      }
      if (!draw(p)) throw Error('Game surface lost')
      return canvas
    },
    close() {
      feed?.close()
      game.dispose?.()
    },
  }
}

async function port(canvas, { id, skip = 0, rider }, path, w, h) {
  const { createView } = await import('../../src/dead-air/port-view')
  const { fresh, Tide } = await import('../../src/dead-air/tide')
  const { tape } = await import('../../src/dead-air/profile')
  const { post } = await import('../../src/dead-air/loft-mail')
  const { sites } = await import('../../src/dead-air/port')
  const p = fresh()
  const view = createView(canvas)
  const nika = id === 'nika'
  let route
  if (nika) Object.assign(p, { x: 10, z: 50, room: 7, rx: -3.3, rz: -1.25, ra: 0, clock: 116 })
  else if (rider !== undefined) {
    const { x, z } = sites[rider]
    Object.assign(p, { x: x + 2.21, z: z - 1.11, clock: 21.12 })
  } else {
    Object.assign(p, path.start)
    route = path.clips.flatMap((q) =>
      Array.from({ length: q.ticks }, (_, i) => ({
        ...q.input,
        angle: i ? undefined : q.bearing,
        beat: i ? undefined : q.label,
      }))
    )
  }
  tape.hero = 0
  const game = new Tide(p, tape, () => {})
  const take = nika
    ? {
        text: script.morning.ru,
        site: -1,
        object: 'nika',
        elapsed: 0,
        duration: 6.462,
        dt: tick,
        mood: 'sad',
        shot: 'close',
        bottom: 0.1,
      }
    : {
        text: '',
        site: rider,
        rider,
        elapsed: 0,
        duration: 3.26,
        dt: tick,
        mood: 'urgent',
        shot: 'close',
        bottom: 0.18,
      }
  if (rider !== undefined) view.draw(game, 0, w, h)
  const rest = { x: 0, z: 0, sprint: false }
  let i = 0
  return {
    render(frame, pct, time, dt) {
      while (i <= skip + frame) {
        const key = route?.[i] || rest
        i++
        if (key.pulse) game.pulse()
        if (key.angle != null) p.bearing = key.angle
        if (key.beat === 'ring') post(game, 'accept')
        if (key.beat === 'Ivo') post(game, 'beacon')
        game.tick(tick, key)
      }
      take.elapsed = nika ? time - line.morning : 0.6 + frame / 60
      take.dt = dt
      view.draw(game, route ? -0.069 : 0, w, h, route ? undefined : take)
      return canvas
    },
    close: () => view.dispose(),
  }
}

async function rescue(canvas, { id, skip = 0 }, w, h) {
  const M = await import('../../src/dead-air/surge-sim')
  const { createSurge } = await import('../../src/dead-air/surge-view')
  const { pilot } = await import('../dead-air-surge-pilot.mjs')
  const sim = M.makeSurge(3, 877)
  const drive = pilot(sim, M)
  const view = createSurge(canvas)
  // The encoder can block for longer than a frame. Keep adaptive rain
  // and reflections on the same clock as the rescue, in this page only.
  const now = performance.now
  performance.now = () => sim.clock * 1000
  let i = 0
  return {
    render(frame, p) {
      while (i <= skip + frame) {
        M.stepSurge(sim, drive())
        if (i < skip && i > skip - 12) view.draw(sim, 0, w, h)
        i++
      }
      view.draw(sim, 0, w, h, id === 'rising' ? 0.04 + p * 0.68 : undefined)
      return canvas
    },
    close() {
      performance.now = now
      view.dispose()
    },
  }
}

async function open(canvas, cut, keys, path, w, h) {
  const { id, prop, voice } = cut
  if (cut.match) return event(canvas, cut, keys, w, h)
  if (id === 'nika' || id === 'roofs' || cut.rider !== undefined) return port(canvas, cut, path, w, h)
  if (id === 'rising' || id === 'bus') return rescue(canvas, cut, w, h)
  if (id === 'glass' || id === 'bay') {
    const { firstLightView } = await import('../../src/dead-air/first-light-view')
    const view = firstLightView(canvas)
    const future = Number(id === 'bay')
    return {
      render(frame, p, time) {
        const spoken = Math.max(0, time - line.window)
        const hit = time >= 3.01 ? 3.01 : 2.69
        view.draw({
          time: future ? 28 + frame / 60 : 8.44 + time,
          flood: flood(time),
          future,
          tuning: 0,
          path: 0,
          reduced: false,
          speaker: future ? 'nika' : 'vera',
          text: script.window.ru,
          spoken,
          duration: 2.582,
          touch: time >= hit && time < hit + 0.55 ? { x: 0.357, y: 0.544, age: time - hit } : undefined,
        })
        return canvas
      },
      close: () => view.dispose(),
    }
  }
  if (id === 'vega') {
    const { frequencyStage } = await import('../../src/dead-air/frequency-stage')
    const view = frequencyStage(canvas, 0, false)
    if (!view) throw Error('No stage')
    // Let Vega turn towards the listener on the first word. The pass
    // through the passenger window continues after the camera cuts.
    for (let i = 0; i < 27; i++) view.step(0.1, 0, -1, 0.28, 0)
    const text = script['in-drive'].ru
    const { speechAt } = await import('../../src/dead-air/actors-voice')
    const pauseAt = speechAt(text, text.indexOf('Покажу')) * 2.872
    return {
      render(frame, p, t, dt) {
        const elapsed = Math.max(0, t - line['in-drive'])
        const speech = elapsed < 0.955 ? (elapsed / 0.955) * pauseAt : pauseAt + (elapsed - 0.955)
        const take = {
          role: 'speak',
          mood: 'warm',
          text,
          elapsed,
          duration: 2.872,
          speech,
          voice: elapsed < 0.737 || elapsed >= 0.955 ? 1 : 0,
        }
        if (!view.step(dt, 0, -1, 0.26 - p * 0.44, 0.03, take)) throw Error('Lost stage')
        return canvas
      },
      close: () => view.dispose(),
    }
  }
  if (id === 'grid') {
    const { entrance } = await import('../../src/dead-air/entrance')
    const view = entrance('drive', setup('drive'))
    await until(() => view.draw(0, 0, w, h) && view.canvas.dataset.layer === 'webgl')
    return {
      render(frame, p) {
        view.draw(p, frame / 60, w, h)
        return view.canvas
      },
      close: () => view.dispose(),
    }
  }
  if (!prop) throw Error('Unknown shot ' + id)
  const { shoot } = await import('../../src/dead-air/cut-frame')
  const view = await shoot({ shot: prop, phase: voice ? 'win' : 'in', voice }, () => true)
  return {
    render(frame, p) {
      view.draw(p, frame / 60, w, h)
      return view.canvas
    },
    close: () => view.dispose(),
  }
}

export async function roll({ cut, keys, path, w, h, stride, proof }) {
  await Promise.all(
    ['400 24px "Russo One"', '600 24px "IBM Plex Mono"', '800 24px "Manrope Variable"'].map(async (font) => {
      if (!(await document.fonts.load(font, 'ДП07FM')).length) throw Error('Missing ' + font)
    })
  )
  const canvas = document.createElement('canvas')
  canvas.id = 'game'
  canvas.width = w
  canvas.height = h
  document.body.append(canvas)
  const print = await finish(cut, w, h, script)
  const scene = await open(canvas, cut, keys, path, w, h)
  let last = -1
  try {
    for (let i = proof ? 0 : cut.from % stride; i < cut.frames; i += stride) {
      const p = i / (cut.frames - 1)
      const t = (cut.from + i) / 60
      const src = scene.render(i, p, t, (i - last) * tick)
      const out = print(src, i, p, t)
      await window.write(i, out.toDataURL('image/jpeg', proof ? 0.93 : 1))
      last = i
    }
  } finally {
    scene.close()
  }
}
