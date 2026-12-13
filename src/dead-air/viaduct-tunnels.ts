import {
  art,
  amber,
  ice,
  ink,
  iron,
  lit,
  night,
  pink,
  snow,
  sides,
  steel,
  tau,
  type Kit,
  type Vec,
} from './viaduct-kit'

// The pink by-pass is a pumping station. Fans live in deep inspection
// wells and turn about a transverse shaft, behind their fixed safety cage.
function compressor(k: Kit, m: Kit, s: number, d: number, low: boolean) {
  k.place(s)
  m.place(s)
  const surround = 0x91334e
  const centre = d * 13.47
  k.at(centre, 3.8, 0, -1.23 * d, () => {
    k.box(0, -3.45, -0.58, 5.75, 6.51, 0.91, iron)
    k.front(0, -2.62, 0.001, 5.36, 5.27, ink)
    const p = (j: number, r: number, z: number): Vec => [Math.cos((tau * j) / 16) * r, Math.sin((tau * j) / 16) * r, z]
    for (let i = 0; i < 16; i++) {
      k.quad(p(i, 2.25, 0.04), p(i, 2.58, 0.04), p(i + 1, 2.58, 0.04), p(i + 1, 2.25, 0.04), i % 4 ? surround : steel)
      k.quad(p(i, 2.242, 0.03), p(i, 2.242, 0.618), p(i + 1, 2.242, 0.618), p(i + 1, 2.242, 0.03), night)
      k.quad(p(i, 2.22, 0.645), p(i, 2.37, 0.645), p(i + 1, 2.37, 0.645), p(i + 1, 2.22, 0.645), i % 2 ? pink : amber)
      if (!low) k.beam(p(i, 0.29, 0.676), p(i, 2.212, 0.676), 0.054, ink)
    }
    for (const dir of sides) {
      k.front(dir * 2.519, -2.482, 0.143, 0.093, 5.03, pink)
      k.front(dir * 1.92, -3.133, 0.15, 1.37, 0.411, art(11))
    }
    k.front(0, -0.214, 0.75, 0.41, 0.419, snow)
    k.box(0, 2.661, 0, 4.136, 0.439, 0.82, night)
    k.front(0, 2.731, 0.457, 3.56, 0.168, ice)
  })
  const axis = m.local(centre, 3.8, 0)
  m.at(centre, 3.8, 0, -1.23 * d, () =>
    m.spin(
      d === 1 ? 15 : 16,
      () => {
        for (let j = 0; j < 7; j++) {
          m.at(
            0,
            0,
            0,
            0,
            () => {
              m.quad(
                [0.155, 0.044, 0.415],
                [0.327, -0.216, 0.415],
                [2.12, 0.286, 0.415],
                [1.781, 0.957, 0.415],
                0x815b99
              )
              m.quad([0.228, 0.114, 0.423], [1.371, 0.587, 0.423], [1.79, 0.941, 0.423], [1.57, 0.96, 0.423], 0xf485b9)
            },
            0,
            (tau * j) / 7
          )
        }
      },
      axis
    )
  )
}

// Luminous rays glide along the blue tunnel roof. The body and fins are a
// connected strip; the narrow tail follows each stroke a fraction later.
function manta(m: Kit, s: number, x: number, span: number) {
  m.place(s, true)
  m.at(x, 8.35, 0, 0, () =>
    m.spin(14, () => {
      const wing = (u: number, z: number, y: number): Vec => [u * span, y, z * span]
      const glow = lit(0x54f7d8)
      for (const d of sides) {
        const shape = [
          wing(0, -0.47, 0.018),
          wing(0.21 * d, -0.42, 0.022),
          wing(0.94 * d, 0.11, -0.292),
          wing(0.51 * d, 0.07, 0.07),
          wing(0.17 * d, 0.314, 0.161),
          wing(0, 0.35, 0.112),
        ]
        const inner = wing(0.061 * d, -0.095, -0.486)
        for (let j = 0; j < shape.length - 1; j++) {
          m.quad(inner, shape[j], shape[j + 1], inner, j === 0 ? 0x92bece : j < 3 ? 0x4c879f : 0x295a74)
        }
        m.beam(shape[1], shape[2], 0.067, glow, 0.029)
        m.beam(shape[2], shape[3], 0.057, ice, 0.106)
        m.beam(shape[1], wing(0.152 * d, -0.647, 0.11), 0.359, 0x88afbe, 0.078)
        m.beam(wing(0.213 * d, -0.411, -0.046), wing(0.313 * d, -0.336, -0.089), 0.094, snow)
        for (let i = 0; i < 6; i++)
          m.beam(
            wing(0.034 * d, -0.29 + 0.046 * i, -0.454),
            wing(0.177 * d, -0.263 + 0.038 * i, -0.411),
            0.072,
            0x1d526c
          )
      }
      m.beam(wing(0, 0.31, 0.117), wing(0, 1.442, -0.361), 0.072, ice, 0.011)
    })
  )
}

function jelly(m: Kit, s: number, d: number, n: number) {
  m.place(s)
  const color = n % 2 ? lit(0x6688ec) : lit(0x35add9)
  m.at(d * (11.7 + Math.sin(s) * 1.23), 4.09 + Math.cos(s) * 1.402, 0, 0, () =>
    m.spin(17, () => {
      const r = 1.05 + Math.sin(s) * 0.42
      const base = (i: number, u: number, h: number): Vec => [
        Math.cos((i * tau) / 10) * u * r,
        h * r,
        Math.sin((i * tau) / 10) * u * r,
      ]
      for (let i = 0; i < 10; i++) {
        m.quad(base(i, 1, 0), base(i + 1, 1, 0), base(i + 1, 0.7, 0.62), base(i, 0.7, 0.62), i % 2 ? color : 0x3064ac)
        m.quad(base(i, 0.7, 0.61), base(i + 1, 0.7, 0.61), base(0, 0, 0.892), base(0, 0, 0.892), 0x226391)
        m.beam(base(i, 1, 0), base(i + 1, 1, 0), 0.066, i % 2 ? ice : color)
        if (i % 2 === 0) {
          const h = 1.74 + 0.84 * Math.cos(i)
          m.beam(base(i, 0.54, 0.093), base(i, 0.68, -0.871), 0.036, color)
          m.beam(base(i, 0.68, -0.871), base(i, 0.33, -h), 0.036, color, 0.015)
        }
      }
    })
  )
}

export function tunnels(k: Kit, m: Kit, low: boolean) {
  for (const d of sides) {
    for (let i = 0; i < 6; i++) compressor(k, m, 889 + d * 3 + i * 56, d, low)
    for (let i = 0; i < (low ? 5 : 11); i++) jelly(m, 2411 + d * 5 + i * (low ? 52 : 24), d, i)
  }
  manta(m, 2458, -1.61, 4.236)
  manta(m, 2491, 2.313, 2.57)
  manta(m, 2582, 2.47, 3.791)
  manta(m, 2595, -2.73, 2.62)
}
