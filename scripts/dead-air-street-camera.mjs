// Walk all four routes, including each work stop. At 32 approach angles,
// verify both eye lines, forehead, chin and the hand-over zone against the
// largest mobile caption panel, on both sides of the reply.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { PerspectiveCamera, Vector3 } from 'three'
const app = await createServer({
  configFile: false,
  server: { watch: null, hmr: false },
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/street-check',
})
try {
  const { twoShot, installationMasks } = await app.ssrLoadModule('/src/dead-air/port-street-shot.ts')
  const { rounds } = await app.ssrLoadModule('/src/dead-air/street-rounds.ts')
  const { open, lineOfSight, dist } = await app.ssrLoadModule('/src/dead-air/port.ts')
  const heights = [1.6, 1.76, 1.58, 1.7],
    all = []
  let bad = 0,
    unsafe = 0,
    shots = 0,
    chin = 0,
    top = 0
  const mins = Array(7).fill(Infinity)
  const camera = new PerspectiveCamera(55, 1, 0.05, 214),
    v = new Vector3()
  for (const aspect of [0.46, 0.562, 1.777, 2.2]) {
    camera.aspect = aspect
    const operator = twoShot(camera, false)
    const fixtures = [installationMasks(0xaa), installationMasks(0xff)]
    for (const [id, r] of rounds.entries())
      for (const q of [...r.stops, ...Array.from({ length: Math.ceil(r.length / 2) }, (_, i) => i * 2)].map((s) =>
        r.walk(s)
      )) {
        if (!open(q.x, q.z, true, 0.26)) continue
        for (let i = 0; i < 32; i++) {
          const angle = (Math.PI * i) / 16,
            d = 0.69 + (i % 6) * 0.51
          const p = { x: q.x + d * Math.sin(angle), z: q.z + d * Math.cos(angle) }
          if (!open(p.x, p.z, true, 0.33) || !lineOfSight(q, p)) continue
          const take = { street: id, elapsed: 0, dt: 0.1, human: false, duration: 1.55, bottom: 0.52 }
          const { other, eye } = operator.prepare(q, angle, p, take, () => fixtures[i % 2])
          if (!lineOfSight(q, eye) || !lineOfSight(other, eye) || !open(other.x, other.z, true, 0.2)) unsafe++
          const ay = heights[id],
            by = 1.665
          for (let n = 0; n < 42; n++) {
            take.human = n >= 23
            take.elapsed = (n % 23) / 10
            operator.aim(q, take, ay, by)
            if (![0, 12, 22, 41].includes(n)) continue
            const project = (a, y) => {
              v.set(a.x, y, a.z).project(camera)
              return [(1 + v.x) * 0.5, (1 - v.y) * 0.5]
            }
            for (const [person, h] of [
              [q, ay],
              [other, by],
            ]) {
              const [x, y] = project(person, h)
              const t = project(person, h + 0.23)[1],
                b = project(person, h - 0.165)[1]
              const edge = Math.min(x, 1 - x)
              shots++
              if (edge < 0.105 || t < 0 || b > 0.48) {
                bad++
                if (all.length < 5) all.push({ x, y, aspect, q, i, n, t, b })
              }
              if (t < 0) top++
              if (b > 0.48) chin++
              const stats = [
                edge,
                t,
                0.48 - b,
                y,
                dist(person, eye),
                dist(q, other),
                0.48 - project(person, h - 0.43)[1],
              ]
              for (let s = 0; s < stats.length; s++) mins[s] = Math.min(mins[s], stats[s])
            }
          }
          operator.reset()
        }
      }
  }
  assert.ok(shots > 50000)
  assert.equal(unsafe, 0, 'Camera or partner inside a wall')
  assert.equal(bad, 0, JSON.stringify(all))
  assert.ok(mins[6] > -0.025, 'Raised hands too low in frame')
  console.log({ shots, bad, unsafe, top, chin, minimumEdgeMargin: mins[0], minimumCrownMargin: mins[1] })
} finally {
  await app.close()
}
