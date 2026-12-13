import { A, B, U, D, L, R, type Lang } from './engine'
import type { Fighter, Skill } from './street-fight'
import { words, clamp } from './street-art'

export const moves = {
  uppercut: { wind: 10, length: 36, reach: 58, damage: 23, cost: 0 },
  sweep: { wind: 11, length: 37, reach: 78, damage: 20, cost: 0 },
  elbow: { wind: 13, length: 39, reach: 60, damage: 31, cost: 24 },
  throw: { wind: 8, length: 37, reach: 48, damage: 34, cost: 0 },
  super: { wind: 16, length: 58, reach: 77, damage: 23, cost: 100 },
  roll: { wind: 4, length: 29, reach: 0, damage: 0, cost: 14 },
  air: { wind: 7, length: 28, reach: 72, damage: 24, cost: 0 },
} as const
export const names = (lang: Lang) => ({
  uppercut: words(lang, 'АППЕРКОТ', 'AUFWÄRTS', 'LAUNCH'),
  sweep: words(lang, 'ПОДСЕЧКА', 'FEGER', 'SWEEP'),
  elbow: words(lang, 'ЛОКОТЬ', 'ELLBOGEN', 'ELBOW'),
  throw: words(lang, 'БРОСОК', 'WURF', 'THROW'),
  super: words(lang, 'ГРОМОВОЙ ФИНАЛ', 'DONNERFINALE', 'THUNDER FINISH'),
  roll: words(lang, 'ПЕРЕКАТ', 'ROLLE', 'ROLL'),
  air: words(lang, 'С ВОЗДУХА', 'FLUGTRITT', 'DIVE'),
})
export function mark(f: Fighter, amount: number) {
  f.charge = clamp(f.charge + amount, 0, 100)
}
// Release A after a confirmed ground hit, then tap B on its own.
// Keeping the command disjoint from A+B lets players save the charge.
export function signatureReady(f: Fighter) {
  const s = f.swing
  return !!(
    f.hp &&
    !f.ai &&
    !f.skill &&
    !f.z &&
    !f.stun &&
    !f.grabbed &&
    s?.landed &&
    s.move !== 'dash' &&
    !s.counter &&
    s.tick < s.length &&
    f.charge >= 36
  )
}

export function signature(f: Fighter) {
  const skill: Skill = f.id === 0 ? 'elbow' : f.id === 1 ? 'throw' : 'uppercut'
  windUp(f, skill)
  mark(f, moves[skill].cost - 36)
  const s = f.swing!
  s.signature = true
  s.wind = 11
  s.length = [35, 40, 36][f.id]
  if (f.id === 0) s.move = 'dash'
  f.signatures++
}

// Armor is committed, directional and visible. A normal CPU jab is just
// a jab. Runners can also be interrupted throughout their approach.
export function armored(f: Fighter) {
  const s = f.swing
  if (!f.ai || !f.hp || !s || s.counter || f.stun || s.tick >= s.wind + 3) return false
  if (f.id === 5) return s.tick >= s.wind - 23
  if (f.id === 4) return s.tick >= s.wind - 24
  if (f.id === 3) return false
  if (s.brace) return s.tick >= s.wind - 17
  return s.tick >= s.wind - (s.move === 'dash' ? 18 : s.move === 'kick' ? 18 : 10)
}

export function crossing(f: Fighter) {
  const s = f.swing
  return !!(s?.move === 'dash' && (s.signature || s.volley) && s.tick >= s.wind - 2 && s.tick < s.wind + 15)
}

export function approach(
  f: Fighter,
  aim: Fighter | undefined,
  duel: boolean,
  keys: number,
  edge: number
): Skill | undefined {
  if (f.ai || f.grabbed || f.stun || f.punish) return
  const forward = f.dir > 0 ? R : L
  const back = f.dir > 0 ? L : R
  if (f.z) return edge & A ? 'air' : undefined
  // Chords may be entered within the existing input buffer, in either
  // order. Holding a chord does not continuously spend earned charge.
  if ((keys & (A | B)) === (A | B))
    return edge & (A | B) && f.charge >= 24 ? (f.charge >= 100 ? 'super' : 'elbow') : undefined
  if (edge & B && keys & back && !f.dash && f.charge >= 14) return 'roll'
  if (
    edge & B &&
    keys & forward &&
    aim &&
    !f.dash &&
    Math.abs(f.y - aim.y) < 22 &&
    Math.abs(f.x - aim.x) < (duel ? 88 : 53)
  )
    return 'throw'
  if (edge & A) {
    if (keys & U) return 'uppercut'
    if (keys & D) return 'sweep'
  }
}
// A committed special has its own recovery window. Only landed basics can
// cancel into a launcher. Reading the opponent matters more than key repeat.
export function windUp(f: Fighter, skill: Skill, ordered = false) {
  const d = moves[skill]
  f.skill = skill
  f.guard = false
  f.tapA = f.tapB = 0
  mark(f, -d.cost)
  const wind = d.wind + (f.ai ? 11 : 0)
  f.swing = {
    move: skill === 'uppercut' || skill === 'elbow' ? 'cross' : skill === 'roll' ? 'dash' : 'kick',
    tick: 0,
    wind,
    length: d.length + (f.ai ? 13 : 0),
    hit: new Set(),
    counter: false,
    linked: ordered,
    landed: false,
  }
  f.attacks++
  f.technique++
  if (skill === 'throw' || skill === 'roll') f.dash = skill === 'throw' ? 78 : 44
  if (skill === 'super') f.safe = 12
  if (f.ai) f.wait = d.length + 30
}
export function stepSkill(f: Fighter, u: number) {
  const s = f.swing!,
    skill = f.skill!
  s.tick++
  const at = s.tick - s.wind
  if (skill === 'roll' && at >= 0 && at < 14) {
    f.safe = 2
    f.x -= f.dir * 6.45 * u
  }
  if (skill === 'super') {
    if (at === 10 || at === 20) s.hit.clear()
    if (at >= -3 && at <= 21) f.x += f.dir * 1.28 * u
  }
  if (s.signature && skill === 'elbow') {
    if (at >= -2 && at < 12) f.x += f.dir * 8.15 * u
    if (at === 14 && s.landed) f.dir *= -1
  } else if (skill === 'elbow' && at >= -4 && at < 3) f.x += f.dir * 2.7 * u
  if (skill === 'sweep' && at < 0) f.x += f.dir * 0.7 * u
  if (skill === 'throw' && at === 25 && s.landed) f.dir *= -1
  if (skill === 'air' && at < 7 && !(s.bounce && s.landed)) {
    f.x += f.dir * 1.75 * u
    if (f.z > 0) f.vz = Math.min(f.vz, -5.7)
  }
  if (s.tick >= s.length) f.swing = f.skill = undefined
}
export function arc(f: Fighter, u: number) {
  const grab = f.grabbed
  if (!grab) return false
  const lead = grab.by
  grab.age++
  if (lead.hp && lead.swing && lead.skill === 'throw' && grab.age <= 16) {
    const phi = (grab.age * Math.PI) / 16
    f.x = clamp(lead.x + lead.dir * Math.cos(phi) * 46 * u, 31 * u, 640 - 31 * u)
    f.z = (12 + 60 * Math.sin(phi)) * u
    f.y = lead.y
    f.dir = -lead.dir
    f.vz = f.vx = 0
    f.stun = Math.max(8, f.stun)
    return true
  }
  f.grabbed = undefined
  // A third fighter or a lane pulse can cut a throw short. Drop the
  // victim at the interrupted position instead of launching them from
  // the floor as though the thrower had completed the move.
  if (!lead.hp || lead.skill !== 'throw' || !lead.swing) {
    f.vx = 0
    f.vz = -1
    f.catapult = -1
    f.knocked = f.juggle = 0
    f.stun = 8
    f.safe = 18
    return false
  }
  const catapult = lead.swing.signature
  f.catapult = catapult ? lead.index : -1
  f.vx = -lead.dir * (catapult ? 14.4 : 8.15) * u
  f.vz = 4.2
  f.z = Math.max(1, f.z)
  f.stun = 17
  f.juggle = 17
  f.knocked = catapult ? 27 : 19
  f.safe = 6
  return false
}
export function rush(f: Fighter) {
  const s = f.swing
  if (!s || !f.skill) return false
  const age = s.tick - s.wind
  return (
    age >= 0 &&
    (s.signature && f.skill === 'elbow'
      ? age < 12
      : f.skill === 'super'
      ? age < 25 && age % 10 < 5
      : f.skill !== 'roll' && age < (f.skill === 'throw' ? 3 : 6))
  )
}
export function danger(f: Fighter) {
  return f.swing?.move === 'dash' || f.skill === 'throw' || f.skill === 'sweep' || f.skill === 'elbow'
}
export function rising(f: Fighter, u: number) {
  f.vz = 7.55 * Math.sqrt(u)
  f.z = 1
  f.juggle = Math.round(f.vz * 3.1)
  f.stun = f.juggle
  f.safe = 6
}
export function collision(f: Fighter, field: Fighter[], duel: boolean, u: number) {
  if (!f.knocked || f.grabbed) return
  f.knocked--
  if (duel) return
  const victim = field.find(
    (g) =>
      g !== f &&
      g.ai === f.ai &&
      g.hp &&
      !g.safe &&
      !g.grabbed &&
      Math.abs(g.x - f.x) < 36 * u &&
      Math.abs(g.y - f.y) < 23
  )
  if (!victim) return
  victim.stun = 18
  victim.safe = 20
  victim.vx = f.vx * 0.71
  victim.swing = victim.skill = undefined
  victim.hp = Math.max(1, victim.hp - (f.catapult >= 0 ? 32 : 18))
  f.knocked = 0
  return victim
}
