// Run the real joint solver without a canvas. Sample physical feet and
// wrists, not the lead/rear targets which change roles during the turn.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { createServer } from 'vite'

const server = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'turn-in-place',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/street-fight.ts')) return code + '\nexport { fighter }\n'
      },
    },
  ],
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const [{ fighter }, { createActor, createFighter }, { performance: pose }] = await Promise.all([
  load('street-fight'),
  load('actors'),
  load('ring-cast-motion'),
]).finally(() => server.close())

const peak = { degrees: 0, glove: 0, boot: 0, support: 0, gap: 0 }
let total = 0
for (let id = 0; id < 6; id++) {
  const actor = id < 3 ? createActor(id) : createFighter(id)
  const { body, root } = actor
  if (id === 5) root.scale.setScalar(1.23)
  const toe = id === 1 || id === 5 ? 20 : 18.3
  const p = body.limbs.map(() => ({ foot: new Vector3(), glove: new Vector3() }))
  for (const side of [-1, 1])
    for (const stride of [1, 2, 3, 4])
      for (let start = 0; start < 240; start += 11) {
        const f = fighter(id, 0, 500, 320, 269, id >= 3)
        const animate = pose(body, f, false)
        let yaw = 0
        for (let tick = -stride * 4; tick <= 16; tick += stride) {
          f.dir = tick > 0 ? -side : side
          animate([f], 32 + start + tick)
          const angle = (root.rotation.y * 180) / Math.PI
          if (tick > 0) peak.degrees = Math.max(peak.degrees, Math.abs(angle - yaw) / stride)
          yaw = angle
          let support = Infinity,
            gap = Infinity
          const point = new Vector3()
          for (const [i, limb] of body.limbs.entries()) {
            point.set(0, -8, toe).applyMatrix4(limb.ankle.matrixWorld)
            const travel = point.distanceTo(p[i].foot) / stride
            if (tick > 0) peak.boot = Math.max(peak.boot, travel)
            gap = Math.min(gap, Math.abs(point.y))
            support = Math.min(support, travel)
            p[i].foot.copy(point)
            point.set(-limb.s * 2.7, -6.67, 0).applyMatrix4(limb.wrist.matrixWorld)
            if (tick > 0) peak.glove = Math.max(peak.glove, point.distanceTo(p[i].glove) / stride)
            p[i].glove.copy(point)
          }
          if (tick > 0 && stride === 1) {
            peak.support = Math.max(peak.support, support)
            peak.gap = Math.max(peak.gap, gap)
          }
        }
        assert.ok(root.rotation.y * side < -0.9)
        total++
      }
  // Cancel a pivot into an attack. The lead glove must arrive at the same
  // simulated tick as it would with the opponent already in front.
  for (const side of [-1, 1])
    for (const wind of [1, 6, 20]) {
      const jab = (reverse) => {
        const f = fighter(id, 0, 500, 320, 269, id >= 3)
        const animate = pose(body, f, false)
        f.dir = reverse ? -side : side
        for (let t = 0; t < 12; t++) animate([f], t)
        f.dir = side
        f.swing = { move: 'jab', wind, length: wind + 16, tick: 0, hit: new Set(), counter: wind === 1 }
        for (let t = 0; t <= wind; t++) {
          f.swing.tick = t
          animate([f], t + 12)
        }
        return new Vector3().setFromMatrixPosition(body.limbs[side < 0 ? 0 : 1].wrist.matrixWorld)
      }
      const err = jab(false).distanceTo(jab(true))
      assert.ok(err < 0.005, 'contact moved by ' + err + ' m on hero ' + id + ' wind ' + wind)
    }
  actor.dispose()
}
console.log({ total, peak })
assert.ok(peak.degrees < 26, 'one-frame facing swap')
assert.ok(peak.glove < 0.28 && peak.boot < 0.3, 'gloves and boots must travel with their actual joints')
assert.ok(peak.gap < 0.0001 && peak.support < 0.0001, 'at least one foot must stay anchored at 60 Hz')
