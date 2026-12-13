import { createServer } from 'vite'
import assert from 'node:assert/strict'
const app = await createServer({ logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } })
try {
  const file = (name) => app.ssrLoadModule('/src/dead-air/' + name + '.ts')
  const {
    emptySleeve,
    choose,
    reconcile,
    recordField,
    readSleeve,
    initialPattern,
    playable,
    canCall,
    answerTo,
    fitsPhrase,
  } = await file('sleeve')
  const { open, sites, dist, route, pt } = await file('port')
  const { listens, approachSound } = await file('sleeve-locations')
  const { fieldObjects } = await file('port-probe-state')
  const { packs } = await file('quay-types')
  const { call, fits, waitTime } = await file('sleeve-call')
  const { nights } = await file('sleeve-stories')
  const { Tide, fresh } = await file('tide')
  const game = () =>
    new Tide(fresh(), { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
  const original = emptySleeve()
  assert.deepEqual(readSleeve(undefined), original)
  const damaged = emptySleeve()
  damaged.scenes[0].pattern[0] = -1
  damaged.selected = 0
  assert.deepEqual(readSleeve(damaged), original)
  assert.equal(playable([0, 5, 0, 0, 0]), false)
  const s = emptySleeve()
  const g = game()
  for (const [i, p] of listens.entries()) {
    assert(open(p.x, p.z, false, 1.4))
    assert(Math.min(...[...sites, ...fieldObjects, ...packs].map((q) => dist(q, p))) > 6.2)
    assert(route(pt(0, 58), p, false).length > 0)
    g.p.x = p.x
    g.p.z = p.z
    assert.equal(approachSound(g, s), i)
    assert(recordField(s, i))
    assert.equal(approachSound(g, s), -1)
    assert(!recordField(s, i))
  }
  assert.equal(s.found, 4095)
  for (const [id, n] of nights.entries()) {
    for (const word of Object.values(n).flat()) {
      for (const lang of ['ru', 'de', 'en']) assert(word[lang]?.trim().length > 0)
    }
    let count = 0
    for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) count += Number(fitsPhrase([0, 0, 0, a, b], id))
    assert(count > 190 && count < 256)
    for (const pledge of [1, 2])
      for (const k of [1, 2, 3]) {
        const s = emptySleeve(),
          q = s.scenes[id]
        q.pledge = pledge
        assert(!choose(s, id, k))
        recordField(s, 2 * id + Number(k === 2))
        if (k === 3) {
          recordField(s, 2 * id + 1)
          assert(!choose(s, id, k))
          q.mix = 1
          q.pattern = initialPattern[id].slice()
          assert(!choose(s, id, k))
          q.pattern[4] = answerTo(q.pattern[3], id)
        }
        assert(choose(s, id, k))
        assert(!choose(s, id, k))
        if (k !== 3 && k !== pledge) {
          assert(!canCall(q))
          assert(!reconcile(s, id))
          recordField(s, 2 * id + Number(k === 1))
          q.mix = 1
          q.pattern = initialPattern[id].slice()
          assert(reconcile(s, id))
          assert(!reconcile(s, id))
        }
        assert(canCall(q))
        s.selected = id
        q.heart = pledge
        assert.deepEqual(readSleeve(s), s)
        const g = game(),
          p = g.p
        assert(!call(g, s))
        switch (id) {
          case 0:
            p.ride = true
            g.stamina = 4
            break
          case 1:
            p.escort = 0
            p.waiting = true
            p.van = [pt(-19, 58), pt(-15, 58), pt(-4, 58), pt(-1, 58), pt(0, 58)]
            break
          case 2:
            p.job = 0
            p.moves = 1
            break
          case 3:
            p.below = true
            break
          case 4:
            p.integrity = 13
            break
          case 5:
            g.guards[0].pursuit = 3
            break
        }
        assert(fits(g, id))
        assert(call(g, s))
        assert(!call(g, s))
        assert.equal(waitTime(g, s), [73, 104, 54][k - 1])
        assert(
          [
            g.stamina === 100 && g.overdrive > 3,
            p.van.length === 2 && !p.waiting,
            p.moves === 2,
            g.companionTide === 13,
            p.integrity === 53,
            g.guards.every((q) => q.pursuit === 0 && q.stun > 0),
          ][id]
        )
        p.clock += 105
        assert(!waitTime(g, s))
      }
  }
  console.log(
    '12 outdoor sources reachable and unique; six stories × 2 promises × 3 cuts, reconciliation, powers, cooldown, serialization passed.'
  )
} finally {
  await app.close()
}
