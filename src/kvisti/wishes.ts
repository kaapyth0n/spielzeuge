import { wishes, validPlan, wingHelper, type PetData, type Wish } from '../../server/kvisti/companion.ts'
export { wishes, helpers, type Wish } from '../../server/kvisti/companion.ts'

// Keep the introduction, and the next step of any game that was already in progress.
const introduction: Wish[] = ['hospital', 'fish', 'home', 'tree']

export const targets = {
  hospital: ['visit:hospital', 'hospital'],
  fish: ['visit:fish', 'fish'],
  home: ['visit:home', 'home'],
  tree: ['visit:tree', 'tree'],
  wantMix: ['wingLab', 'fly'],
  wantLights: ['visit:tree', 'tree'],
  wantPark: ['visit:park', 'park'],
  wantBath: ['bubbleBath', 'bath'],
  wantShells: ['travel:bay', 'bay'],
  wantPairs: ['pairs', 'pairs'],
  wantScoop: ['scoop', 'scoop'],
} as const satisfies Record<Wish, [string, string]>
export function wishSpot(want?: Wish) {
  if (!want) return
  switch (want) {
    case 'wantMix':
      return 'house:0'
    case 'wantBath':
      return 'home'
    case 'wantScoop':
    case 'wantPairs':
      return 'games'
    default:
      return targets[want][1]
  }
}

const longer = new Set<Wish>(['wantPark', 'wantShells', 'wantPairs', 'wantScoop'])
const place = (w: Wish) => targets[w][1]
// Deal without replacement. A batch of five eggs always has five different
// openings. The remaining three wishes vary even when a species comes around again.
function deal(first: Wish, variant: number, egg: boolean): Wish[] {
  const plan = [first]
  for (let i = 1; i < 4; i++) {
    const pool = wishes.filter(
      (w) =>
        !plan.some((other) => place(other) === place(w)) &&
        (w !== 'wantMix' || (egg && i === 1)) &&
        !(longer.has(w) && longer.has(plan[i - 1])),
    )
    plan.push(pool[variant % pool.length])
    variant = Math.floor(variant / pool.length)
  }
  return plan
}
export function eggPlan(n: number, variant = Math.floor(Math.random() * 10000)) {
  return n === 0 ? [...introduction] : deal(wishes[n % wishes.length], variant, true)
}
export function nextPlan(previous?: Wish, serial = Math.floor(Math.random() * 100000)) {
  const pool = wishes.filter((w) => w !== 'wantMix' && (!previous || place(w) !== place(previous)))
  return deal(pool[serial % pool.length], Math.floor(serial / pool.length), false)
}
export function planFor(p: PetData) {
  return p.plan || introduction
}
export function wish(p: PetData) {
  return planFor(p)[p.progress || 0]
}
export function request(p: PetData) {
  return p.lit ? 'againLights' : wish(p)
}
export function restorePet(raw: PetData, slot: number): PetData {
  const { kind, wear, stage } = raw
  let progress = raw.progress ?? 0
  if (!Number.isInteger(progress) || progress < 0 || progress >= 4) progress = 0
  if (stage === 1 && progress < 2) progress += 2
  if (stage === 0 && progress >= 2) progress = 0
  const p: PetData = { kind, wear, stage, progress }
  if (wingHelper(raw.mix) && raw.mix !== kind) p.mix = raw.mix
  if (validPlan(raw.plan, p)) p.plan = raw.plan
  else if (!stage && !progress && !p.mix) p.plan = eggPlan(slot, slot * 37 + kind)
  else if (stage === 2 && !progress) p.plan = nextPlan(undefined, 37 * slot + 100 * kind)
  if (raw.lit === 1 && wish(p) === 'wantLights') p.lit = 1
  return p
}
export function canChoose(p: PetData, w: Wish) {
  return wishes.includes(w) && (w !== 'wantMix' || (p.stage === 0 && !p.mix))
}
export function chooseWish(p: PetData, w: Wish) {
  if (!canChoose(p, w) || w === wish(p)) return false
  const step = p.progress || 0
  const plan = [...planFor(p)]
  const later = plan.findIndex((other, i) => i > step && place(other) === place(w))
  if (later >= 0) {
    // An egg-only wish may never be moved past hatching.
    plan[later] =
      plan[step] === 'wantMix' && later > 1
        ? wishes.find((k) => k !== 'wantMix' && !plan.some((t) => place(k) === place(t)))!
        : plan[step]
  }
  plan[step] = w
  p.plan = plan
  delete p.lit
  return true
}
