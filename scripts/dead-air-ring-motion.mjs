// Deterministic motion plates for the real Three.js fighter renderer. No game state is exported by the client.
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const tmp = process.env.OUT || 'tmp/dead-air/ring-motion'
await mkdir(tmp, { recursive: true })
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: tmp + '/vite',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'studio',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/ring-cast.ts'))
          return code
            .replace('const play = performance(body, f, duel)', 'f.rig = body; const play = performance(body, f, duel)')
            .replace(
              /marks\.draw\(elapsed, beat,\s*offset\)/,
              'f.cue = beat.cue; if(window.showFx) marks.draw(elapsed,beat,offset)'
            )
        if (id.endsWith('/street-fight.ts')) return code + '\nexport {fighter}\n'
      },
      resolveId(id) {
        if (id === '/ring-three.js') return '\0ring-three'
      },
      load(id) {
        if (id === '\0ring-three') return "export * from 'three'"
      },
    },
  ],
})
let browser
try {
  await server.listen()
  const launch = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
  browser = await chromium.launch(launch)
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route('**/__bake', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">' })
  )
  await page.goto(new URL('/__bake', server.resolvedUrls.local[0]).href)
  await page.exposeFunction(
    'save',
    async (file, data) => await writeFile(tmp + '/' + file + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
  )
  const metrics = await page.evaluate(async () => {
    const { company } = await import('/src/dead-air/ring-cast.ts')
    const { fighter } = await import('/src/dead-air/street-fight.ts')
    const { windUp, stepSkill, arc, moves, signature } = await import('/src/dead-air/street-skill.ts')
    const T = await import('/ring-three.js')
    const scene = new T.Scene(),
      render = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    render.setSize(416, 304, false)
    render.setClearColor(0x282036)
    const grid = new T.GridHelper(12, 48, 0xb5dde2, 0x414368)
    scene.add(grid)
    const camera = new T.OrthographicCamera(-1.65, 1.65, 1.21, -1.21, 0.1, 80)
    const pos = (node, x = 0, y = 0, z = 0) => new T.Vector3(x, y, z).applyMatrix4(node.matrixWorld)
    const dist = (a, b) => a.distanceTo(b)
    const toes = (f) => f.rig.limbs.map((l) => pos(l.ankle, 0, -8, f.id === 1 ? 20 : 18.3))
    const palms = (f) => f.rig.limbs.map((l) => pos(l.wrist, -l.s * 2.7, -6.67, 0))
    let maxSlide = 0,
      maxWalk = 0,
      groundError = 0
    const contacts = [],
      holds = [],
      slips = [],
      exchange = [],
      range = []
    const shoot = async (name, ids, move, frames, options = {}) => {
      const sheet = document.createElement('canvas'),
        out = sheet.getContext('2d')
      sheet.width = frames.length * 312
      sheet.height = ids.length * 228
      const { grip = false, fx = false, duel = true, reverse = false } = options
      window.showFx = fx
      const cast = company(scene, duel, true)
      const u = duel ? 1.65 : 1,
        U = duel ? 90 : 54
      const sign = reverse ? -1 : 1
      for (const [row, id] of ids.entries()) {
        const center = duel ? 319 : 269
        const f = fighter(id, 0, 500, 320, center, id >= 3),
          g = fighter((id + 1) % 3, 1, 500, 320 + sign * (grip ? 0.81 : 1.04) * U, center, true)
        f.dir = sign
        g.dir = -sign
        const grace = move === 'grace'
        if (grace) {
          g.id = 5
          g.x = f.x + 70 * sign
          g.death = 61
          g.hp = 0
          g.fall = { kind: 'stagger', duration: 17 }
        }
        if (options.target) g.x = 320 + options.target * sign * U
        const field = grip || grace || options.target ? [f, g] : [f]
        const skill = move in moves
        const wind = options.signature
          ? 11
          : skill
          ? moves[move].wind + (f.ai ? 11 : 0)
          : f.ai
          ? 28
          : move === 'kick'
          ? 10
          : move === 'dash'
          ? 19
          : 6
        const lead = reverse ? 0 : 1
        let last
        for (let t = -22; t <= frames.at(-1) + wind; t++) {
          const at = t - wind
          if (t === 0) {
            if (options.signature) signature(f)
            else if (skill) windUp(f, move)
            else if (['jab', 'cross', 'kick', 'dash'].includes(move))
              f.swing = {
                move,
                tick: 0,
                wind,
                length: wind + (move === 'kick' ? 25 : move === 'dash' ? 27 : 16),
                hit: new Set(),
                linked: false,
                counter: false,
                landed: false,
              }
            else if (move === 'hurt') {
              f.hp -= 14
              f.stun = 17
              f.vx = -3
            }
          }
          if (f.swing && options.volley) f.swing.volley = options.volley
          if (grace)
            for (const [carrier, partner] of [
              [f, g],
              [g, f],
            ]) {
              carrier.graceBeat = Math.max(0, at)
              carrier.graceX = partner.x
              carrier.graceY = partner.y
              carrier.graceSide = carrier.dir
            }
          if (t > 0 && f.swing) {
            if (skill) stepSkill(f, u)
            else if (++f.swing.tick >= f.swing.length) f.swing = undefined
          }
          let offset = 0
          if (move === 'walk') {
            f.run = t >= 0 && t < 46
            const d = Math.min(46, Math.max(0, t)) * 3.1 * u
            f.x = 320 + sign * d * 0.55
            offset = sign * d * 0.45
          }
          if (move === 'hurt' && t > 0 && f.stun) f.stun--
          if (options.target && at === 0) {
            f.swing.hit.add(g)
            f.swing.landed = true
            g.stun = 17
            g.hp -= 14
          }
          if (options.target && at > 0) {
            g.stun = Math.max(0, g.stun - 1)
            g.x += sign * 1.35
          }
          if (grip && at === 0) {
            f.swing.hit.add(g)
            f.swing.landed = true
            g.grabbed = { by: f, age: 0 }
            g.stun = 17
            g.hp -= 34
          }
          if (grip && at > 0 && !arc(g, u)) {
            g.z = Math.max(0, g.z + g.vz)
            g.vz -= 0.72
            g.x += g.vx
            g.vx *= 0.93
            g.stun = Math.max(0, g.stun - 1)
            g.juggle = Math.max(0, g.juggle - 1)
          }
          cast.update(field, t + 51, undefined, 0, offset)
          for (const who of field)
            for (const arm of who.rig.limbs)
              if (!arm.wrist.matrixWorld.elements.every(Number.isFinite))
                throw Error('Non-finite pose ' + [move, id, t])
          const now = toes(f)
          for (const p of now) p.x += offset / U
          if (last && move === 'idle') maxSlide = Math.max(maxSlide, ...now.map((p, j) => dist(p, last[j])))
          if (last && move === 'walk' && t > 5 && t < 46) {
            const err = Math.min(...now.map((p, j) => dist(p, last[j])))
            maxWalk = Math.max(maxWalk, err)
            if (err > 0.005)
              slips.push([
                id,
                t,
                ...now.map((p, j) =>
                  [dist(p, last[j]), p.y, p.x - f.x / U + 320 / U - offset / U].map((v) => Math.round(v * 1000))
                ),
              ])
          }
          if (move === 'idle') groundError = Math.max(groundError, Math.abs(Math.min(...now.map((p) => p.y))))
          last = now
          if (grace && [41, 45, 48].includes(at)) {
            const a = palms(f)[sign === 1 ? 0 : 1],
              b = palms(g)[sign === 1 ? 1 : 0]
            exchange.push([id, at, ...a.toArray().map((v, i) => Math.round((v - b.toArray()[i]) * 100))])
          }
          if (grip && at >= 0 && at <= 16) {
            const belt = pos(g.rig.pelvis, 0, 14, 0)
            holds.push([id, at, ...palms(f).map((p) => Math.round(dist(p, belt) * 100))])
          }
          if (at === 0 && ['jab', 'cross', 'kick'].includes(move)) {
            const hand = move === 'kick' ? toes(f)[1 - lead] : palms(f)[move === 'jab' ? lead : 1 - lead]
            if (options.target) {
              const near = Math.min(
                ...[
                  pos(g.rig.pelvis, 0, 13, 0),
                  pos(g.rig.chest, 0, 17, 0),
                  pos(g.rig.chest, 0, 29, 0),
                  pos(g.rig.head, 0, 6, 2),
                ].map((p) => dist(p, hand))
              )
              range.push([move, id, options.target, Math.round(near * 100)])
            } else contacts.push([id, move, ...hand.toArray().map((n) => Math.round(n * 100))])
          }
          if (!frames.includes(at)) continue
          const a = options.angle || 0,
            x = f.rig.root.position.x + (grip ? 0 : grace ? 0.67 : options.target ? 0.52 : 0.19) * sign,
            y = grip ? 1.31 : grace ? 0.72 : 1.04
          camera.position.set(x + 16 * Math.sin(a), y + 3.38, 16 * Math.cos(a))
          camera.lookAt(x, y, 0)
          camera.zoom = grip ? 0.816 : id === 5 ? 0.868 : grace ? 1.07 : 1
          camera.updateProjectionMatrix()
          render.render(scene, camera)
          const sx = 312 * frames.indexOf(at),
            sy = 228 * row
          out.drawImage(render.domElement, sx, sy, 312, 228)
          out.fillStyle = '#efe4c8'
          out.font = 'bold 13px monospace'
          out.fillText(id + ' ' + move + ' ' + at, sx + 7, sy + 18)
        }
      }
      cast.dispose()
      await window.save(name, sheet.toDataURL('image/jpeg', 0.92))
    }
    const ids = [0, 1, 2],
      mob = [3, 4, 5]
    await shoot('idle', [...ids, ...mob], 'idle', [-4, 13, 39, 69])
    await shoot('walk', ids, 'walk', [-4, 3, 7, 18, 42, 45])
    await shoot('jab', ids, 'jab', [-3, -1, 0, 4, 11])
    await shoot('cross', ids, 'cross', [-3, -1, 0, 4, 11])
    await shoot('kick', ids, 'kick', [-5, -2, 0, 4, 10, 16])
    await shoot('uppercut', ids, 'uppercut', [-5, -1, 0, 5, 12], { angle: 0.88 })
    await shoot('hurt', ids, 'hurt', [-6, -4, -1, 4, 10])
    await shoot('hold', ids, 'throw', [-1, 1, 4, 6, 8, 10, 12, 16, 19], { grip: true })
    await shoot('hold-alt', [1], 'throw', [0, 4, 7, 9, 13, 16], {
      grip: true,
      duel: false,
      reverse: true,
      angle: -0.99,
    })
    await shoot('dash', mob, 'dash', [-16, -6, -2, 0, 7, 17], { fx: true, duel: false })
    await shoot('roll', [2], 'roll', [0, 3, 6, 9, 12, 17], { angle: -0.7 })
    await shoot('sweep', [0], 'sweep', [-4, -2, 0, 4, 9, 17])
    await shoot('contact-jab', ids, 'jab', [-3, -1, 0, 1, 4], { target: 1.04 })
    await shoot('contact-cross', ids, 'cross', [-3, -1, 0, 1, 4], { target: 0.81 })
    await shoot('contact-kick', ids, 'kick', [-3, -1, 0, 1, 4], { target: 1.12 })
    await shoot('contact-far', ids, 'jab', [-2, 0, 4], { target: 1.16 })
    await shoot('throw-return', [1], 'throw', [13, 15, 16, 17, 19, 24, 25, 26], { grip: true })
    await shoot('grace', ids, 'grace', [0, 12, 24, 36, 43, 49, 56], { duel: false, fx: true })
    await shoot('grace-alt', [1], 'grace', [18, 28, 39, 45, 55], { duel: false, fx: true, reverse: true, angle: -0.45 })
    await shoot('volley', [5], 'dash', [-14, -8, -4, 0, 9, 16], { duel: false, fx: true, volley: 2 })
    await shoot('vega', [0], 'elbow', [-6, -2, 0, 6, 9, 16], { duel: false, fx: true, signature: true })
    await shoot('ruslan', [1], 'throw', [-2, 2, 6, 9, 14, 18], { duel: false, fx: true, signature: true, grip: true })
    await shoot('kira', [2], 'uppercut', [-6, -2, 0, 4, 9, 16], { duel: false, fx: true, signature: true })
    render.dispose()
    return { maxSlide, maxWalk, groundError, contacts, holds, slips, exchange, range }
  })
  if (errors.length) throw Error(errors.join('\n'))
  await writeFile(tmp + '/metrics.json', JSON.stringify(metrics, null, 2))
  console.log(JSON.stringify(metrics))
} finally {
  await browser?.close()
  await server.close()
}
