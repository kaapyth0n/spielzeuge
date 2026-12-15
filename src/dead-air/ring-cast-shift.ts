import { Color, type BufferGeometry } from 'three'
import { type Pattern, type V, sides } from './actors-mesh'
import { type Body } from './actors-motion'
import { forge, claret, iris, red, violet, pearl, tar, ice, voidInk } from './actors-forge'

// Keep each role's original colour at the joints. Nearby partners from
// the same shift wear different enamel and carry a different radio kit.
export function enamel(geometry: BufferGeometry, id: number, shift: number) {
  const position = geometry.getAttribute('position')
  const paint = geometry.getAttribute('pigment')
  const base = new Color(id === 3 ? red : violet)
  const next = new Color(id === 3 ? 0xfef0ea : shift === 1 ? 0xc8b3ff : 0x382469)
  for (let j = 0; j < paint.count; j++) {
    if (id === 3 && (position.getY(j) < 121 || (position.getY(j) > 138 && position.getY(j) < 149))) continue
    if (
      Math.abs(paint.getX(j) - base.r) + Math.abs(paint.getY(j) - base.g) + Math.abs(paint.getZ(j) - base.b) <
      0.00001
    )
      paint.setXYZ(j, next.r, next.g, next.b)
  }
}

export function crest(g: Pattern, r: Body, id: number, shift: number) {
  const { line, slab, box } = forge(g, false)
  g.at(r.head)
  g.rim = 0.4
  if (id === 3) {
    // A swept fin in the team colours above the runner's white shell.
    for (const s of sides) {
      const along = (x: number, y: number, z: number): V => [x * s, y, z]
      const tip = along(1, 38, -27)
      const nose = along(3, 23, 13)
      slab(red, claret, [nose, along(4, 35, -2), tip, along(2, 27, -18), along(2, 22, -6)], [-3 * s, -2, 0])
      line(pearl, [nose, along(4.2, 35, -2), tip], [0.5, 1, 0.05])
      line(claret, [along(4.9, 31, -1), along(3.8, 33, -11), along(2, 36, -21)], [1, 1.6, 0.12])
    }
    return
  }
  const warm = 0xffb851
  if (shift === 1) {
    // Side receivers, a pair of short tape aerials and turquoise LEDs.
    for (const s of sides) {
      const a: V = [s * 13, 22, -11]
      const b: V = [s * 14, 31, -23]
      const c: V = [s * 17, 34, -32]
      line(tar, [a, b, c], [3.4, 3.6, 2.4])
      line(violet, [a, b, c], [3.6, 3.8, 1.1])
      g.rim = 1.4
      line(ice, [b, c], [1.1, 2.7])
      g.rim = 0.38
      line(voidInk, [b, [s * 15, 42, -21]], [1.3, 0.68])
      box(iris, [s * 15, 42, -21], 1.04, 1.85, 1.3)
    }
  } else {
    // Heavy casing with hazard chevrons visible at a distance.
    box(tar, [0, 26, 0], 6, 7, 12)
    box(warm, [0, 32, 0], 6.5, 1.3, 8)
    for (const { s, shoulder } of r.limbs) {
      g.at(shoulder)
      for (let j = 0; j < 3; j++) {
        const y = 10 - j * 5
        const zig = (dy: number, z: number): V => [s * (Math.abs(z) > 10 ? 16.8 : 18.2), y + dy, z]
        line(warm, [zig(1, 13), zig(-4, 6), zig(1, -1), zig(-4, -8), zig(1, -13)], [0.4, 1.9, 1.8, 1.9, 0.4])
      }
    }
  }
}
