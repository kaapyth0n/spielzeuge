// The browser and the room relay share the same small, serializable pet shape.
// Never move a species or rename a wish without migrating saved collections.
export const helpers = [11, 12, 15] as const
export const wishes = [
  'hospital',
  'wantMix',
  'wantLights',
  'wantPark',
  'wantBath',
  'wantShells',
  'fish',
  'wantPairs',
  'tree',
  'wantScoop',
  'home',
] as const
export type Wish = (typeof wishes)[number]
export type PetData = {
  kind: number
  stage: number
  wear: number
  progress?: number
  plan?: Wish[]
  lit?: 1
  mix?: number
}
export function wingHelper(n?: number): n is (typeof helpers)[number] {
  return helpers.some((k) => k === n)
}
export function hasWings(kind: number, mix?: number) {
  return [5, 7, 11, 12, 14, 15].includes(kind) || wingHelper(mix)
}
export function validPlan(plan: unknown, p: PetData): plan is Wish[] {
  if (!Array.isArray(plan) || plan.length !== 4 || !plan.every((w) => wishes.includes(w))) return false
  const step = p.progress || 0
  if ((p.stage === 0 && step >= 2) || (p.stage === 1 && step < 2)) return false
  const cross = plan.indexOf('wantMix')
  if (cross < 0) return true
  if (cross > 1 || cross !== plan.lastIndexOf('wantMix')) return false
  // Only an egg can still have this wish. A completed cross has a real donor.
  return cross < step ? !!p.mix : p.stage === 0 && !p.mix
}
export function identical(a: PetData, b: PetData) {
  return (
    a.kind === b.kind &&
    a.wear === b.wear &&
    a.stage === b.stage &&
    (a.progress || 0) === (b.progress || 0) &&
    a.lit === b.lit &&
    a.mix === b.mix &&
    a.plan?.join() === b.plan?.join()
  )
}
