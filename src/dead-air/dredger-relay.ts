import * as T from 'three'
import { release } from './quay-types'
import {
  type Forge,
  chrome,
  color,
  iron,
  lacquer,
  lamp,
  light,
  plate,
  rivet,
  sides,
  stripes,
  TAU,
  vent,
} from './dredger-forge'
import type { hullArt } from './dredger-hull'

const { tar, ink, ash } = color
const warning = light(0xff0752, 11)
const scarlet = 0x931335
const gravity = 13.7

// The parasite clips onto the front of the pump. The twin aerials and
// toothed rim share its red light. The inner sluice wheel stays on the axle.
function collars(f: Forge, hull: T.Object3D) {
  return sides.flatMap((d) => {
    const aerial = f.joint(hull, d * 2.39, 1.71, 2.1)
    f.at(0, 0, 0, 0, 0, -d * 0.34, () => {
      f.box(0, -0.55, 0, 0.81, 2.03, 0.83, tar, 0.13)
      f.box(0, -0.18, 0.34, 1.02, 1.26, 0.66, scarlet, 0.16)
      f.front(0, 0.01, 0.68, 0.77, 0.71, vent)
      f.front(0, 0.79, 0.69, 0.74, 0.15, warning)
      f.drum(0, 1.16, 0, 0.38, 1.48, iron, 8, 0.27)
      f.drum(0, 2.64, 0, 0.24, 0.89, lacquer, 6, 0.12)
      f.drum(0, 3.54, 0, 0.076, 1.32, chrome, 6, 0.03)
      f.drum(0, 4.76, 0, 0.109, 0.33, warning, 6, 0.04)
      for (let i = 0; i < 5; i++) {
        const w = 0.99 - 0.094 * i
        f.box(0, 1.33 + i * 0.32, 0, w, 0.115, 0.85, ink)
        f.front(0, 1.354 + i * 0.32, 0.434, w - 0.06, 0.055, warning)
      }
      f.wire(
        [
          [0, 1.13, 0.37],
          [0.54 * d, 0.21, 0.79],
          [0.35 * d, -0.73, 0.54],
          [0.02 * d, -1.23, 0.38],
        ],
        0.082,
        tar,
        5
      )
    })
    const lock = f.joint(hull, d * 0.92, -0.59, 3.04)
    f.box(0, -1.01, 0, 1.22, 2.17, 0.54, iron, 0.132)
    f.front(0, -0.8, 0.279, 0.99, 1.63, rivet)
    f.box(0.21 * d, -0.32, 0.08, 1.21, 0.69, 0.62, scarlet, 0.18)
    f.front(0.28 * d, -0.15, 0.402, 0.81, 0.31, stripes)
    const start = d < 0 ? Math.PI / 2 : -Math.PI / 2
    for (const z of [0.32, 0.414]) {
      f.ring(-d * 0.92, 0, z, 1.51, 0.131, z < 0.4 ? plate : warning, 18, start, Math.PI)
      f.ring(-d * 0.92, 0, z, 1.227, 0.113, z < 0.4 ? iron : ash, 18, start, Math.PI)
    }
    for (let i = 0; i < 8; i++) {
      const a = start + (Math.PI * (i + 0.5)) / 8
      f.dial(Math.cos(a) * 1.287 - d * 0.92, Math.sin(a) * 1.287, 0.297, 0.071, 0.172, lamp, 6)
    }
    f.wire(
      [
        [d * 0.59, 0.1, 0.15],
        [d * 1.03, 0.38, 0.07],
        [d * 1.07, 1.16, -0.19],
        [d * 1.44, 1.76, -0.77],
      ],
      0.107,
      tar,
      7
    )
    if (d === -1) {
      f.dial(-d * 0.92, 0, 0.43, 0.98, 0.12, ink, 8, 0.91)
      f.dial(-d * 0.92, 0, 0.56, 0.804, 0.19, scarlet, 8, 0.78)
      f.front(-d * 0.92, -0.35, 0.8, 0.146, 0.71, warning)
    }
    f.ring(-d * 0.92, 0, 0.774, 0.72, 0.126, warning, 8, start, Math.PI)
    f.front(-d * 0.704, -0.072, 0.79, 0.36, 0.15, lamp)
    return [aerial, lock]
  })
}
export type Fragment = {
  id: number
  at: number
  start: T.Vector3
  pos: T.Vector3
  end: T.Vector3
  velocity: T.Vector3
  land: number
}

export function relay(f: Forge, main: ReturnType<typeof hullArt>) {
  const fittings = collars(f, main.hull)
  const zero = new T.Vector3(),
    aim = new T.Vector3(),
    spin = new T.Quaternion(),
    q = new T.Quaternion()
  const transform = new T.Matrix4(),
    local = new T.Matrix4()
  const pieces = [...fittings, ...main.shell].map((node, id) => {
    const rim = id >= 4
    const a = (TAU * (id - 4 + 0.25)) / 10
    const pivot = rim
      ? new T.Vector3(-4.42 * Math.sin(a), 4.42 * Math.cos(a), 0)
      : new T.Vector3(0, id % 2 ? 0 : 1.55, 0)
    const pivotInverse = new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z)
    const start = new T.Vector3(),
      pos = new T.Vector3(),
      end = new T.Vector3(),
      velocity = new T.Vector3()
    const base = new T.Quaternion(),
      scale = new T.Vector3()
    const axis = new T.Vector3(Math.cos(id * 3.23), Math.sin(id * 8.78), Math.cos(id * 5.31)).normalize()
    const at = rim ? release.blast + ((id * 7) % 10) * 0.029 : id % 2 ? release.blast : release.breaker + id * 0.058
    const piece: Fragment = { id, at, start, pos, end, velocity, land: 0 }
    let fired = false
    function step(time: number, spent: boolean, reduced: boolean) {
      if (!spent && time < at) {
        if (!node.matrixAutoUpdate) {
          node.matrixAutoUpdate = true
          node.updateMatrix()
          node.updateMatrixWorld(true)
        }
        fired = false
        piece.land = 0
        return
      }
      node.matrixAutoUpdate = false
      if (spent) {
        if (!fired || node.matrix.elements[13] !== -100) {
          node.matrix.makeTranslation(0, -100, 0)
          node.matrixWorldNeedsUpdate = true
        }
        fired = true
        return
      }
      if (!fired) {
        fired = true
        node.matrixWorld.decompose(zero, base, scale)
        start.copy(pivot).applyMatrix4(node.matrixWorld)
        const d = start.x < 0 ? -1 : 1
        const reach = reduced ? 0.42 : 1
        end.set(d * (6.55 + ((id * 3) % 7) * 1.08), -0.24, 2.57 + ((id * 5) % 7) * 0.586)
        end.x = T.MathUtils.lerp(start.x, end.x, reach)
        const duration = rim
          ? Math.min(2.18, Math.sqrt(((start.y + 0.24) * 2) / gravity) + 0.147 + ((id * 3) % 4) * 0.078)
          : id % 2
            ? release.water - at
            : 1.71
        piece.land = duration + at
        velocity.subVectors(end, start).multiplyScalar(1 / duration)
        velocity.y += gravity * 0.5 * duration
      }
      const dt = time - at
      pos.copy(start).addScaledVector(velocity, dt)
      pos.y -= gravity * 0.5 * dt * dt
      const angle = (id % 2 ? 1 : -1) * dt * (reduced ? 0.87 : 3.37 + (id % 5) * 1.36)
      q.copy(base).premultiply(spin.setFromAxisAngle(axis, angle))
      transform.compose(pos, q, scale).multiply(pivotInverse)
      local.copy(node.parent!.matrixWorld).invert()
      node.matrix.multiplyMatrices(local, transform)
      node.matrixWorldNeedsUpdate = true
    }
    return { piece, step }
  })
  const fragments = pieces.map((p) => p.piece)
  let resting = false
  return {
    fragments,
    aim,
    update(time: number, spent: boolean, reduced: boolean) {
      if (spent && resting) return
      resting = spent
      aim.set(0, -0.585, 3.81).applyMatrix4(main.hull.matrixWorld)
      for (const row of pieces) row.step(time, spent, reduced)
    },
  }
}
