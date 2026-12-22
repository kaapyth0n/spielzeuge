import { Panels, type Paint, type V, chrome, ink, sides, tau } from './interceptor-mesh'

// The three mementos are embossed in local coordinates. Each one can
// follow a curved helmet, a glove or a pendant without another texture.
type Point = [x: number, y: number]
export function emblem(g: Panels, pilot: number, at: (x: number, y: number, d: number) => V) {
  const ice: Paint = [0xfff0ce, 1],
    ruby: Paint = [0xf3224e, 1],
    ochre: Paint = [0xff971e, 1]
  function fill(c: Paint, d: number, ...points: Point[]) {
    g.face(c, ...points.map(([x, y]) => at(x, y, d)))
  }
  function round(c: Paint, d: number, x: number, y: number, w: number, h: number, n = 12) {
    g.grid(c, n, 1, (u, v) =>
      at(x + Math.cos(u * tau) * w * (0.002 + 0.998 * v), y + Math.sin(u * tau) * h * (0.002 + 0.998 * v), d)
    )
  }
  if (pilot === 1) {
    // Ginger's ear notch and high-visibility collar.
    for (const s of sides) {
      fill(ochre, 0.02, [s * 0.21, 0.48], [s * 0.69, 0.92], [s * 0.71, 0.051])
      fill(ruby, 0.04, [s * 0.36, 0.49], [s * 0.636, 0.78], [s * 0.633, 0.228])
    }
    round(ochre, 0.068, 0, 0, 0.758, 0.665, 18)
    round(ice, 0.105, 0, -0.281, 0.624, 0.35)
    for (const s of sides) {
      fill(ink, 0.133, [s * 0.227, 0.112], [s * 0.414, 0.161], [s * 0.437, 0.019], [s * 0.24, -0.11])
      round(ice, 0.162, s * 0.319, 0.081, 0.052, 0.045, 5)
      fill(ink, 0.16, [s * 0.508, -0.213], [s * 0.977, -0.099], [s * 0.648, -0.276])
      fill(ink, 0.16, [s * 0.524, -0.328], [s * 0.941, -0.413], [s * 0.557, -0.404])
      fill([0xa93010, 1], 0.17, [s * 0.154, 0.601], [s * 0.297, 0.586], [s * 0.167, 0.267])
    }
    fill(ruby, 0.151, [-0.139, -0.161], [0.139, -0.161], [0, -0.323])
    fill([0x26fbec, 5], 0.18, [-0.456, -0.592], [0.456, -0.592], [0.389, -0.725], [-0.389, -0.725])
    round(ochre, 0.205, 0, -0.723, 0.12, 0.12, 7)
    return
  }
  if (pilot === 2) {
    // A letter in the courier's wings.
    for (const s of sides) {
      for (let i = 0; i < 3; i++) {
        const w = s * (0.982 - 0.068 * i),
          y = 0.504 - 0.226 * i
        fill(
          i === 0 ? ruby : ice,
          0.021,
          [0.424 * s, y - 0.14],
          [w, y],
          [w - 0.081 * s, y - 0.155],
          [0.46 * s, y - 0.311]
        )
      }
    }
    fill(ink, 0.044, [-0.635, -0.452], [0.635, -0.452], [0.635, 0.382], [-0.635, 0.382])
    fill(ice, 0.063, [-0.583, -0.383], [0.583, -0.383], [0.583, 0.364], [-0.583, 0.364])
    fill(ruby, 0.091, [-0.576, 0.274], [0, -0.207], [0.576, 0.274], [0.576, 0.349], [-0.576, 0.349])
    fill([0xff72ce, 1], 0.12, [-0.555, 0.334], [0, -0.089], [0.555, 0.334])
    round(ochre, 0.139, 0, -0.104, 0.137, 0.137, 8)
    return
  }
  // The sun over the salt flats and a split-winged gull.
  round(ochre, 0.016, 0, 0.156, 0.613, 0.609, 18)
  for (const s of sides) {
    fill(ruby, 0.047, [0, -0.08], [0.983 * s, 0.271], [0.503 * s, -0.351], [0, -0.805])
    fill(chrome, 0.074, [0, -0.033], [0.931 * s, 0.296], [0.631 * s, -0.056], [0, -0.392])
    fill(ink, 0.103, [0, -0.151], [0.349 * s, 0.016], [0.275 * s, -0.106], [0, -0.346])
    fill(ice, 0.137, [0, -0.486], [0.393 * s, -0.295], [0, -0.684])
  }
}
