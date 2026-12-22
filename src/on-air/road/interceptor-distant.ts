import { Panels, type V, sides, carbon, metal, rubber, glass, ink, white, steel, mix } from './interceptor-mesh'
import { aero } from './interceptor-kit'
import { beamHeight, tail } from './interceptor-lamps'
import { axle, front, rear, type Plan } from './interceptor-shell'

// The far camera still sees the car's individual brake pattern and wing.
// The suspension, hub bolts, cockpit trim and livery fall below pixel size.
// This version uses the original body stations, reducing them to a few
// silhouette edges and integrating all four wheels in the same draw.
export function distant(plan: Plan) {
  const g = new Panels()
  const p = { ...plan, low: true }
  const { paint, wheel, belt, track, deck, shoulder, wind, hatch, rake, back, top, height } = p
  const fender = [front, -3.183, wheel, wheel + 0.53, -1.3, -0.56, 0, 0.49, rear]
  for (const s of sides) {
    for (let i = 1; i < fender.length; i++) {
      const a = fender[i - 1],
        b = fender[i]
      const section = (z: number): V[] => [
        deck(z, 0),
        deck(z, s * 0.884),
        [track(z) * s, shoulder(z) - 0.049, z],
        [track(z) * s, 0.341, z],
        [track(z) * s - 0.048 * s, 0.145, z],
        [0, 0.145, z],
      ]
      g.join(paint, section(a), section(b), false)
    }
    for (const z of [0, wheel]) {
      const centre: V = [s * 1.022, axle, z]
      g.ring(
        rubber,
        centre,
        [
          [0.012, -s * 0.12],
          [0.36, -s * 0.12],
          [0.365, s * 0.162],
          [0.21, s * 0.17],
        ],
        10,
        true
      )
      g.ring(
        steel,
        centre,
        [
          [0.253, s * 0.171],
          [0.175, s * 0.171],
        ],
        10,
        true
      )
      g.ring(
        metal,
        centre,
        [
          [0.178, s * 0.17],
          [0, s * 0.175],
        ],
        10,
        true
      )
    }
    // The A-pillar and rear quarter share the sloped glass section.
    const sw: V = [s * 0.841, p.topY(wind) - 0.041, wind + 0.069]
    const se: V = [s * 0.847, p.topY(hatch) - 0.038, hatch - 0.069]
    const nw: V = [s * top, height - 0.021, rake]
    const ne: V = [s * top, height - 0.021, back]
    g.face(glass, sw, nw, ne, se)
    g.face(paint, [s * 0.851, belt - 0.048, hatch - 0.359], ne, se)
    g.face(glass, sw, nw, [0, height, rake - 0.04], [0, p.topY(wind) - 0.018, wind])
    g.face(
      p.id === 0 || p.id === 3 || p.id === 4 ? carbon : glass,
      se,
      ne,
      [0, height, back + 0.049],
      [0, p.topY(hatch) - 0.019, hatch]
    )
    g.face(paint, nw, ne, [0, height, back + 0.049], [0, height, rake - 0.04])
    g.rod(paint, sw, nw, 0.029, 4)
    g.rod(paint, se, ne, 0.066, 4)
    g.box(paint, s * 1.154, belt + 0.19, wind + 0.442, 0.302, 0.109, 0.116)
    g.grid(carbon, 5, 1, (u, v) => {
      const z = mix(wheel + 0.5, -0.498, u)
      return [(track(z) + 0.014) * s, 0.283 + 0.18 * v, z]
    })
    g.box(ink, (track(wheel + 0.776) + 0.011) * s, 0.516, wheel + 0.776, 0.051, 0.337, 0.42)
    const light = beamHeight(p)
    g.box(carbon, s * 0.68, light, front - 0.019, 0.585, 0.187, 0.055)
    g.box(white, s * 0.682, light, front - 0.048, 0.498, 0.102, 0.017)
  }
  g.box(ink, 0, 0.283, front, 1.976, 0.293, 0.051)
  g.box(paint, 0, p.nose * 0.754, front + 0.059, 1.956, p.nose * 0.479, 0.13)
  tail(g, p)
  aero(g, p, true)
  return g.finish()
}
