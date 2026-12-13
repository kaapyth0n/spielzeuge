// Confirm that garment seams which coincide in the bind pose stay closed
// when the actual character rig bends. Also check the separate table rig.
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const server = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/cache-seams',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
})
let browser
try {
  await server.listen()
  browser = process.env.WK ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  await page.route('**/__seams', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(server.resolvedUrls.local[0] + '__seams')
  const table = await page.evaluate(async () => {
    const { createActor, actionPose } = await import('/src/dead-air/actors.ts')
    const { tailored } = await import('/src/dead-air/night-dress.ts')
    function check(id, evening) {
      const actor = createActor(id)
      const { body } = actor
      const mesh = body.pelvis.parent
      if (evening) mesh.geometry = tailored(body, mesh, id)
      const { position, skinWeight } = mesh.geometry.attributes
      const pairs = [],
        seen = new Map()
      for (let i = 0; i < position.count; i++) {
        const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)]
        if (y > 145 || y < 7) continue
        const key = [x, y, z].map((v) => Math.round(v * 10000)).join()
        if (!seen.has(key)) seen.set(key, i)
        else {
          const j = seen.get(key)
          if (skinWeight.getY(i) || skinWeight.getY(j)) pairs.push([i, j])
        }
      }
      // A detached palm will have no coincident cuff vertices to compare.
      // Ensure both wrists are joined all the way around in the first place.
      const cuffs = body.limbs.map(({ wrist }) => {
        const center = wrist.position
          .clone()
          .setFromMatrixPosition(mesh.skeleton.boneInverses[mesh.skeleton.bones.indexOf(wrist)].clone().invert())
        const angles = new Set()
        for (const [i] of pairs) {
          const x = position.getX(i) - center.x,
            z = position.getZ(i) - center.z
          const r = Math.hypot(x, z)
          if (Math.abs(position.getY(i) - center.y) < 2 && r < 5 && r > 1.3)
            angles.add(Math.round(100 * Math.atan2(x, z)))
        }
        return angles.size
      })
      const a = body.pelvis.position.clone(),
        b = a.clone()
      let frames = 0,
        worst = 0,
        fault = ''
      function sample(pose) {
        frames++
        actor.root.updateMatrixWorld(true)
        mesh.skeleton.update()
        for (const [i, j] of pairs) {
          const d = mesh.getVertexPosition(i, a).distanceTo(mesh.getVertexPosition(j, b))
          if (!Number.isFinite(d)) throw new Error('Invalid bone transform ' + pose)
          if (d > worst) {
            worst = d
            if (d > 0.001) fault = [pose, i, j, position.getX(i), position.getY(i), position.getZ(i)].join('/')
          }
        }
      }
      if (evening) {
        for (let i = 0; i <= 24; i++) {
          const t = i / 24
          for (const l of body.limbs) {
            l.elbow.rotation.x = -1.87 * t
            l.wrist.rotation.set(0.74 * t, l.s * (0.34 - t * 0.91), 0.22 * t)
            for (const d of l.hand.digits) {
              d.base.rotation.z = -l.s * 0.84 * t
              d.tip.rotation.z = -l.s * 1.17 * t
            }
            l.hand.thumb.rotation.set(0.16 * t, -l.s * 0.52 * t, -l.s * 0.36 * t)
          }
          sample('table-' + i)
        }
        mesh.geometry.dispose()
      } else {
        for (const pose of ['idle', 'walk', 'run', 'talk', 'listen', 'hail'])
          for (let i = 0; i <= 24; i++) {
            actor.animate(pose, i, { speed: pose === 'run' ? 7.2 : pose === 'walk' ? 2.1 : 0, dt: 1 / 60 })
            sample(pose + '-' + i)
          }
        for (const move of ['guard', 'cross', 'sweep', 'kick', 'heavy', 'jump', 'dodge', 'hurt', 'down'])
          for (let i = 0; i <= 18; i++) {
            actionPose(actor, 60 + i, { speed: 0, move, progress: i / 18, impact: 0.47, side: 1, dt: 1 / 60 })
            sample(move + '-' + i)
          }
      }
      actor.dispose()
      return { id, evening, cuffs: Math.min(...cuffs), pairs: pairs.length, frames, maxGapCm: worst, fault }
    }
    return [0, 1, 2, 6, 7, 8].flatMap((id) => [check(id, false), check(id, true)])
  })
  console.table(table)
  for (const row of table) {
    assert.ok(row.pairs > 70, 'Not enough shared vertices')
    assert.ok(row.cuffs >= 12, 'Wrist opening ' + JSON.stringify(row))
    assert.ok(row.maxGapCm < 0.001, 'Open seam ' + JSON.stringify(row))
  }
} finally {
  await browser?.close()
  await server.close()
}
