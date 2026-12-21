import { InstancedMesh, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { viewDistance } from './camera.ts'
import { limit, viewLimit, mountainRadius } from './village.ts'
import { island } from './islands.ts'

describe('Orbiting a mount', () => {
  it('keeps the eye between the town fence and the forest when turning at all four corners', () => {
    const eye = new Vector3()
    for (const x of [-limit, 0, limit]) {
      for (const z of [-limit, 0, limit]) {
        const target = new Vector3(x, 2, z)
        for (let i = 0; i < 72; i++) {
          const yaw = (i * Math.PI) / 36
          eye.set(Math.sin(yaw) * 21, 4, Math.cos(yaw) * 21).add(target)
          const d = viewDistance([], target, eye, viewLimit)
          expect(d).toBeGreaterThan(5.5)
          eye.sub(target).setLength(d).add(target)
          expect(Math.max(Math.abs(eye.x), Math.abs(eye.z))).toBeLessThanOrEqual(viewLimit)
        }
      }
    }
  })
  it('keeps mountain bases out of the orbit, including diagonals', () => {
    for (let i = 0; i < 39; i++) {
      const a = (i * 2 * Math.PI) / 39
      const r = mountainRadius(a, 42)
      expect(r * Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) - 21).toBeGreaterThan(viewLimit)
    }
  })
  it('pulls in before the nearest object, keeping the full view above roofs', () => {
    const wall = { x: 0, z: 7, w: 4, d: 2, h: 6, round: false }
    const fir = { x: 0, z: 4, w: 2, d: 2, h: 5, round: true }
    const to = new Vector3(0, 3, 10)
    const from = new Vector3(0, 2, 0)
    expect(viewDistance([wall, fir], from, to)).toBeCloseTo(Math.hypot(3, 0.3) - 0.23)
    expect(viewDistance([wall, fir], from.setY(9), to.setY(9))).toBe(10)
    expect(viewDistance([], from, to)).toBe(10)
  })
  it('lets a low view pass under foliage and clips an upward view', () => {
    const crown = { x: 0, z: 4, w: 6, d: 6, h: 6, base: 3, round: true }
    const from = new Vector3(0, 2, 0)
    const to = new Vector3(0, 2, 8)
    expect(viewDistance([crown], from, to)).toBe(8)
    expect(viewDistance([crown], from, to.setY(6))).toBeCloseTo(Math.hypot(2, 1) - 0.23)
  })
  it.each([
    [5, -6, -6],
    [6, 0, -11],
  ] as const)('clears the view past the landmark on island %i', (area, x, z) => {
    const map = island(area)
    const from = new Vector3(x, 5, z + 4)
    const to = new Vector3(x, 5, z - 2)
    const meshes: InstancedMesh[] = []
    map.root.traverse((node) => {
      if (node instanceof InstancedMesh) meshes.push(node)
    })
    const snapshot = () => meshes.map((m) => m.instanceMatrix.array.slice())
    const original = snapshot()
    map.clearView(from, to)
    expect(snapshot()).not.toEqual(original)
    map.clearView(from.setY(12), to.setY(13))
    expect(snapshot()).toEqual(original)
    map.dispose()
  })
  it('hides an obstructing umbrella without losing its collision or the other beach props', () => {
    const beach = island(5)
    const meshes: InstancedMesh[] = []
    beach.root.traverse((node) => {
      if (node instanceof InstancedMesh) meshes.push(node)
    })
    const snapshot = () => meshes.map((m) => m.instanceMatrix.array.slice())
    const original = snapshot()
    const target = new Vector3(5, 2, 2.4)
    const eye = new Vector3(5, 3.8, 9)
    beach.clearView(target, eye)
    expect(beach.blocked(5, 4)).toBe(true)
    const updates = meshes.map((m) => m.instanceMatrix.version)
    expect(updates.some((v) => v > 0)).toBe(true)
    expect(updates.some((v) => v === 0)).toBe(true)
    const visible = snapshot()
    expect(visible).not.toEqual(original)
    beach.clearView(target, eye)
    expect(meshes.map((m) => m.instanceMatrix.version)).toEqual(updates)
    beach.clearView(target.setY(14), eye.setY(16))
    expect(snapshot()).toEqual(original)
    beach.dispose()
  })
})
