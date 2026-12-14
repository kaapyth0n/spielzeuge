import { crowdBeat } from './port-aftershock'
import { delivery } from './delivery'
import { type PerspectiveCamera, type Scene } from 'three'
import { createResident, type createActor, type ActorMood } from './actors'
import { type Point, clamp, dist, turn, lineOfSight, sites } from './port'
import type { Tide } from './tide'
import type { Take } from './port-stage'
import { contact } from './port-light'
import { passengers } from './port-passengers'
import { destinations, type Neighbour } from './street-life'
import { workpiece } from './port-street-object'
import { twoShot, installationMasks, type Mask } from './port-street-shot'

const eyes = [1.56, 1.72, 1.53, 1.66]
const named = ['Asya', 'Lev', 'Taya', 'Marek']
const response: Record<ActorMood, ActorMood> = {
  calm: 'calm',
  warm: 'warm',
  angry: 'guarded',
  sad: 'sad',
  guarded: 'calm',
  urgent: 'guarded',
}
type Rig = ReturnType<typeof createActor>
function performer(scene: Scene, n: Neighbour) {
  const actor = createResident(n.look, true)
  actor.root.name = named[n.id]
  actor.root.add(contact(1.34, 1))
  actor.root.rotation.y = n.yaw
  scene.add(actor.root)
  return { actor, carry: workpiece(actor, n.id) }
}
function partner(
  a: Rig,
  target: Point,
  y: number,
  time: number,
  take: Take,
  human: boolean,
  side: number,
  reduced: boolean
) {
  const { elapsed, duration, text, mood, dt } = take
  const voice = delivery.take(text, elapsed, duration)
  const speaking = !!take.human === human
  a.root.rotation.set(0, Math.atan2(target.x - a.root.position.x, target.z - a.root.position.z), 0)
  a.animate('idle', time * 60, {
    dt,
    speed: 0,
    look: { x: target.x, z: target.z, y },
    performance: {
      reduced,
      elapsed,
      duration,
      ...voice,
      role: speaking ? (voice.speech < duration ? 'speak' : 'wait') : 'listen',
      mood: speaking ? mood : response[mood],
      text,
    },
  })
  // Open the shoulders slightly towards the common side of the line, while
  // keeping the eyes on the other actor. The rig resets root yaw every frame.
  a.root.rotation.y += side * 0.21
  if (dt > 0) a.body.head.rotation.y -= side * 0.093
}

export function streetScene(scene: Scene, camera: PerspectiveCamera, reduced: boolean) {
  const cast = new Map<number, ReturnType<typeof performer>>()
  const shot = twoShot(camera, reduced)
  let age = 0
  function reset() {
    age = 0
    shot.reset()
  }
  function update(
    game: Tide,
    residents: Neighbour[],
    hero: Rig,
    dt: number,
    low: boolean,
    extras: () => Mask[],
    take?: Take
  ) {
    const { p } = game
    let plane = 0
    for (const { actor } of cast.values()) actor.root.visible = false
    for (const n of residents) {
      const talk = take?.street === n.id ? take : undefined
      const d = dist(n, p)
      if (!talk && (d > (low ? 21 : 30) || (d > 9 && !lineOfSight(n, p)))) continue
      let player = cast.get(n.id)
      if (!player) {
        player = performer(scene, n)
        cast.set(n.id, player)
      }
      const { actor, carry } = player
      const root = actor.root
      root.visible = true
      root.position.set(n.x, 0.045, n.z)
      if (talk) {
        const road = shot.prepare(n, n.yaw, p, talk, () => {
          const others = extras()
          const mask = (q: Point, r: number) => others.push({ x: q.x, z: q.z, a: r, b: r })
          for (const passenger of passengers(game).members) mask(passenger, 0.19)
          for (const site of sites)
            if (site.actor !== undefined && site.actor !== p.out && site.actor !== game.crew.hero) mask(site, 0.26)
          for (const local of residents) if (local.id !== n.id) mask(local, 0.26)
          others.push(...installationMasks(p.fitted))
          if (p.out >= 0 && game.tail) mask(game.tail, 0.28)
          return others
        })
        const { other, side } = road
        const clock = p.clock + age
        const theirEyes = 0.045 + eyes[n.id]
        const ourEyes = 1.665
        hero.root.position.set(other.x, 0.045, other.z)
        hero.root.visible = true
        partner(actor, other, ourEyes, clock, talk, false, side, reduced)
        partner(hero, n, theirEyes, clock, talk, true, -side, reduced)
        carry(n, clock, talk.dt, reduced, talk)
        plane = shot.aim(n, talk, theirEyes, ourEyes)
        age += clamp(talk.dt, 0, 0.1)
      } else {
        const beat =
          !(n.work && n.stop === n.choice && n.choice >= 2) && !take
            ? crowdBeat(game, n, n.id, reduced, true)
            : undefined
        const heading = beat ? turn(n.yaw, beat.yaw, beat.attention * (n.pace > 0.2 ? 0.16 : 0.86)) : n.yaw
        root.rotation.y = turn(root.rotation.y, heading, 1 - Math.exp(-dt * 12.7))
        const station = n.work && n.stop === n.choice && n.choice >= 2 ? destinations[n.id][n.choice - 2] : undefined
        const look = station ? { ...station, y: [1.46, 0.92, 1.08, 0.85][n.id] } : n.gaze
        actor.animate(n.pose, p.clock * 60 + 17 * n.id, { dt, speed: n.pace, look, respond: beat?.respond })
        carry(n, p.clock, dt, reduced, undefined, beat?.attention)
      }
    }
    return plane
  }
  return { reset, update }
}
