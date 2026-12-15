import { rng } from './engine'
import { Kit, art, glow, rgb, shine, sides, type Vec } from './room-kit'
import { bronze, chrome, frame, grain, panel } from './room-fixtures'
import { print } from './room-prints'

const { black, ink, lead, metal, steel, white, milk, red, pink, cold, gold, orange, rust, green } = rgb
const TAU = Math.PI * 2
const bakelite = shine(0x302a3d, 0.39)
const blackSteel = shine(0x4b4457, 0.41)

// Spokes and their specular facets rotate, the centres and a continuous
// tape loop stay fixed. One material is shared with the rest of the studio.
function spinner(s: Kit, x: number, y: number, z: number, r: number, side: number, silver: boolean) {
  const disk = silver ? 0xb8a5a4 : 0x565467
  s.dial(x, y, z, r, 0.034, ink, 24)
  s.dial(x, y, z + 0.035, r * 0.93, 0.009, side === 1 ? 0x9b6450 : 0x653c38, 24)
  s.spin(
    x,
    y,
    z + 0.046,
    'z',
    (t) => -t * (side === 1 ? 2.36 : 3.58) + side,
    (q) => {
      q.disc(0, 0, 0.001, r, shine(disk, 0.64), 24, true)
      q.disc(0, 0, 0.002, r * 0.96, 0x423547, 24, true, r * 0.92)
      q.disc(0, 0, 0.003, r * 0.86, chrome, 24, true, r * 0.82)
      for (let j = 0; j < 3; j++) {
        q.at(
          0,
          0,
          0,
          0,
          () => {
            const rr = side === 1 ? 0.71 : 0.43
            const f = (t: number, a: number): Vec => [Math.sin(t) * a * r, Math.cos(t) * a * r, 0.008]
            for (let turn = 0; turn < 4; turn++) {
              const a = (turn - 2) * 0.28
              q.quad(f(a, 0.34), f(a + 0.28, 0.34), f(a + 0.28, rr), f(a, rr), 0x422132)
              q.quad(f(a, rr), f(a + 0.28, rr), f(a + 0.28, 0.758), f(a, 0.758), black)
            }
            q.dial(0, r * 0.26, 0.011, r * 0.038, 0.006, ink, 7)
            q.front(0, r * 0.78, 0.014, 0.025, r * 0.155, j === 0 ? red : ivory)
          },
          0,
          (j * TAU) / 3
        )
      }
    }
  )
  s.dial(x, y, z + 0.054, r * 0.181, 0.042, blackSteel, 12)
  s.dial(x, y, z + 0.096, r * 0.068, 0.013, chrome, 10)
}
const ivory = glow(milk, 0.82)
export function tapeDeck(s: Kit, x: number, y: number, z: number, w: number, h: number, bronzed = false) {
  s.at(x, y, z, 0, () => {
    const r = w * 0.197,
      cy = h * 0.66
    s.box(0, 0, -0.157, w, h, 0.31, lead, 0.047)
    s.front(0, 0.018, 0.006, w - 0.044, h - 0.045, bronzed ? grain : panel)
    s.front(0, 0.034, 0.013, w * 0.87, h * 0.32, bakelite)
    for (const d of sides) {
      const x = d * w * 0.224
      s.box(d * w * 0.477, 0.02, 0.025, 0.048, h * 0.95, 0.054, blackSteel)
      spinner(s, x, cy, 0.012, r, d, !bronzed)
      const px = w * 0.325 * d
      s.dial(px, h * 0.358, 0.02, w * 0.038, 0.061, rust, 10)
      s.dial(px, h * 0.358, 0.086, w * 0.021, 0.014, chrome, 10)
      s.wire(
        [
          [x + d * r * 0.73, cy - 0.025, 0.044],
          [px + d * 0.029, h * 0.36, 0.044],
          [px, h * 0.32, 0.044],
          [0, h * 0.32, 0.044],
        ],
        0.007,
        black,
        4
      )
      s.dial(px, h * 0.192, 0.027, 0.059, 0.046, chrome, 14)
      s.dial(px, h * 0.192, 0.073, 0.042, 0.016, ink, 12)
      s.front(px - 0.011, h * 0.201, 0.092, 0.008, 0.021, milk)
    }
    s.front(0, h * 0.132, 0.024, w * 0.39, h * 0.165, art(print.meter, white, 0.66))
    for (let i = 0; i < 8; i++) {
      const px = (i - 3.5) * w * 0.066
      s.box(px, 0.053, 0.041, w * 0.054, 0.037, 0.046, i === 0 ? red : i === 1 ? glow(green) : metal)
    }
  })
}

export function recordPlayer(s: Kit, x: number, y: number, z: number, r: number) {
  s.at(x, y, z, 0, () => {
    s.box(0, 0, 0, r * 2.9, 0.091, r * 2.36, blackSteel, 0.034)
    s.box(0, 0.083, 0, r * 2.86, 0.03, r * 2.32, lead, 0.021)
    s.drum(-r * 0.21, 0.119, 0, r * 1.04, 0.024, chrome, 36)
    s.drum(-r * 0.21, 0.143, 0, r, 0.024, ink, 36)
    s.spin(
      -r * 0.21,
      0.174,
      0,
      'y',
      (t) => t * 3.49,
      (q) => {
        const tone = (angle: number, ratio: number): Vec => [
          Math.cos(angle) * r * ratio,
          0,
          Math.sin(angle) * r * ratio,
        ]
        // A clipped square tile keeps the animated label and groove highlights.
        q.top(0, 0, 0, 1.435 * r, 1.435 * r, art([1610, 74, 364, 364], white, 0.29))
        for (let i = 0; i < 32; i++) {
          const a = (TAU * i) / 32,
            b = (TAU * (i + 1)) / 32
          const edge = (t: number) => tone(t, 0.7176 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))))
          q.quad(edge(a), edge(b), tone(b, 0.991), tone(a, 0.991), i % 16 === 2 ? 0x665473 : 0x2d233a)
        }
        q.disc(0, 0.002, 0, r * 0.93, 0x64526b, 32, false, r * 0.895)
        q.disc(0, 0.002, 0, r * 0.86, 0x64516c, 32, false, r * 0.85)
        q.disc(0, 0.002, 0, r * 0.77, 0x271e36, 32, false, r * 0.751)
      }
    )
    s.drum(-r * 0.21, 0.175, 0, 0.016, 0.034, chrome, 8)
    s.drum(r, 0.121, -r * 0.704, r * 0.197, 0.09, blackSteel, 13)
    s.drum(r, 0.212, -r * 0.704, r * 0.119, 0.043, chrome, 11)
    s.wire(
      [
        [r, 0.251, -r * 0.88],
        [r, 0.251, -r * 0.65],
        [r * 0.89, 0.252, r * 0.02],
        [r * 0.52, 0.231, r * 0.37],
      ],
      0.012,
      chrome
    )
    s.box(r * 0.501, 0.185, r * 0.37, r * 0.17, 0.049, r * 0.113, red)
    s.top(r * 1.18, 0.124, r * 0.28, r * 0.074, r * 0.94, ink)
    s.box(r * 1.18, 0.129, r * 0.405, r * 0.188, 0.022, r * 0.098, metal)
    s.drum(-r * 1.2, 0.119, r * 0.88, 0.041, 0.016, glow(green), 10)
    s.drum(-r * 1.2, 0.119, r * 0.58, 0.033, 0.016, red, 9)
  })
}

export function speaker(s: Kit, x: number, y: number, z: number, w: number, h: number) {
  s.at(x, y, z, Math.sign(x) * -0.116, () => {
    s.box(0, 0, 0, w, h, w * 0.66, black, 0.038)
    const front = w * 0.33
    s.front(0, 0.03, front + 0.003, w - 0.064, h - 0.06, lead)
    for (const j of [0, 1]) {
      const r = j === 0 ? w * 0.343 : w * 0.149,
        yy = j === 0 ? h * 0.347 : h * 0.762
      s.dial(0, yy, front + 0.006, r, 0.031, black, 20)
      s.disc(0, yy, front + 0.04, r * 0.89, j === 0 ? bronze : chrome, 20, true, r * 0.827)
      s.tube([0, yy, front + 0.043], [0, yy, front + 0.032], r * 0.806, 0x484255, 20, r * 0.37)
      s.dial(0, yy, front + 0.046, r * 0.342, 0.021, blackSteel, 12)
    }
    s.front(0, h * 0.903, front + 0.015, w * 0.38, h * 0.043, ink)
    s.front(-w * 0.31, h * 0.884, front + 0.015, 0.03, 0.021, glow(green))
  })
}

function crt(s: Kit, x: number, y: number, z: number, w: number, h: number, type: number) {
  s.at(x, y, z, 0, () => {
    s.box(0, 0, 0, w, h, 0.52, blackSteel, 0.058)
    s.box(0, 0.036, 0.272, w - 0.052, h - 0.072, 0.091, ink, 0.028)
    const span = w * 0.703
    s.front(-w * 0.069, 0.104, 0.321, span, h - 0.196, glow(white, 0.87, type))
    s.front(-w * 0.069, h - 0.112, 0.324, span, 0.012, chrome)
    for (let j = 0; j < 3; j++) {
      s.dial(w * 0.367, h * (0.35 + j * 0.184), 0.324, 0.044, 0.031, j ? metal : rust, 10)
      s.dial(w * 0.367, h * (0.35 + j * 0.184), 0.355, 0.032, 0.006, black, 10)
    }
    for (let j = 0; j < 6; j++) s.front(w * 0.363, 0.08 + j * 0.011, 0.336, 0.1, 0.005, metal)
    s.front(w * 0.367, h * 0.843, 0.335, 0.072, 0.013, glow(red, 0.93, 3))
    s.halo(-0.05, h * 0.5, 0.34, w * 1.34, h * 1.39, cold, 0.094)
  })
}
function deskMixer(s: Kit) {
  const rand = rng(75489)
  s.at(
    0,
    0.956,
    -2.25,
    0,
    () => {
      s.box(0, -0.066, 0, 2.14, 0.116, 1.19, blackSteel, 0.029)
      s.top(0, 0.055, 0, 2.054, 1.151, art(print.desk))
      for (let i = 0; i < 16; i++) {
        const x = ((i - 7.5) * 2.054) / 16
        const fader = rand() * 0.36 - 0.063
        s.box(x, 0.058, fader, 0.087, 0.039, 0.066, i < 3 ? red : i > 13 ? orange : steel)
        s.top(x, 0.098, fader, 0.083, 0.012, black)
        for (let k = 0; k < 4; k++) {
          const z = -0.471 + k * 0.075
          s.drum(x, 0.059, z, 0.029, 0.035, [ink, cold, black, orange][k], 7)
          s.top(x, 0.096, z, 0.01, 0.03, ivory)
        }
        s.box(x, 0.059, 0.422, 0.075, 0.011, 0.029, glow(i % 4 === 0 ? green : orange, 0.68, 3))
        if (i % 2 === 0) s.top(x, 0.066, 0.52, 0.094, 0.028, glow(i < 6 ? pink : gold, 0.77, 4))
      }
      for (const d of sides) s.box(d * 1.091, -0.073, 0, 0.064, 0.186, 1.224, grain)
    },
    0.156
  )
  for (const d of sides) {
    s.box(d * 0.55, 1.11, -2.884, 0.96, 0.313, 0.316, ink, 0.022)
    s.front(d * 0.55, 1.147, -2.722, 0.888, 0.231, d === 1 ? glow(white, 1.03, 2) : art(print.meter, white, 0.72))
  }
  // Independent cue pad at the host's end.
  s.box(-1.699, 0.86, -2.017, 0.94, 0.096, 0.61, lead, 0.027)
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 6; col++) {
      const x = -2.012 + col * 0.127,
        z = -2.208 + row * 0.126
      const color = [gold, red, pink, cold][row]
      s.box(x, 0.954, z, 0.104, 0.022, 0.103, col % 3 === 0 ? glow(color, 0.77, 3) : glow(color, 0.74))
    }
}

function boom(s: Kit) {
  const v: Vec[] = [
    [-2.25, 0.875, -1.91],
    [-2.25, 1.31, -1.91],
    [-2.01, 1.751, -2.09],
    [-1.31, 1.673, -1.916],
  ]
  s.wire(v, 0.029, ink, 6)
  for (let i = 1; i < 3; i++) {
    const [x, y, z] = v[i]
    s.dial(x, y, z - 0.032, 0.059, 0.092, metal, 10)
    s.dial(x, y, z + 0.062, 0.024, 0.016, black, 8)
    const a: Vec = [x, y + 0.068, z],
      b: Vec = [v[i + 1][0], v[i + 1][1] + 0.068, v[i + 1][2]]
    s.tube(a, b, 0.012, steel)
  }
  s.wire(
    [v[0], [-2.32, 1.38, -1.92], [-2.18, 1.75, -1.96], [-1.73, 1.786, -2.03], [-1.45, 1.75, -1.94], v[3]],
    0.009,
    red
  )
  s.tube(v[3], [-1.23, 1.493, -1.78], 0.072, bakelite, 12)
  s.tube([-1.23, 1.493, -1.78], [-1.179, 1.382, -1.692], 0.081, metal, 12)
  s.tube([-1.243, 1.51, -1.789], [-1.229, 1.491, -1.78], 0.079, glow(red, 0.91), 12)
  for (let i = 0; i < 4; i++) {
    const y = 1.48 - i * 0.025,
      x = -1.227 + i * 0.012,
      z = -1.773 + i * 0.02
    s.tube([x, y, z], [x + 0.004, y - 0.006, z + 0.004], 0.084, black, 12)
  }
}

export function consoleDesk(s: Kit) {
  const lit = glow(cold, 1.36)
  for (const d of sides) {
    s.box(d * 1.813, 0.01, -2.36, 0.98, 0.79, 1.32, lead, 0.08)
    s.box(d * 1.813, 0.081, -2.36, 1.014, 0.72, 1.36, ink, 0.079)
    s.front(d * 1.813, 0.124, -1.67, 0.88, 0.62, art(print.grate))
    for (const k of [0.29, 0.63]) s.front(d * 1.813, k, -1.663, 0.92, 0.034, blackSteel)
    s.front(d * 1.813, 0.17, -1.656, 0.64, 0.021, glow(pink, 0.61))
    const x = d * 2.01
    s.box(x, 0.01, -3.54, 0.59, 0.071, 0.63, lead, 0.045)
    s.drum(x, 0.08, -3.54, 0.073, 0.81, ink)
    s.box(x, 0.89, -3.54, 0.66, 0.07, 0.61, lead, 0.046)
    speaker(s, x, 0.96, -3.54, 0.661, 0.94)
  }
  for (let i = 0; i < 6; i++) {
    const x = i * 0.302 - 0.75
    s.wire(
      [
        [x, 0.824, -2.73],
        [x + 0.034, 0.41, -2.84],
        [x + 0.13, 0.118, -2.73],
        [x + 0.36, 0.055, -2.81],
        [1.84, 0.072, -2.85],
      ],
      0.023,
      i % 2 ? ink : rust
    )
  }
  s.box(0, 0.734, -2.36, 4.84, 0.124, 1.56, grain, 0.104)
  s.box(0, 0.812, -2.36, 4.77, 0.074, 1.528, blackSteel, 0.099)
  s.front(0, 0.748, -1.57, 4.56, 0.027, lit)
  s.front(0, 0.794, -1.57, 4.64, 0.013, chrome)
  s.halo(0, 0.754, -1.551, 4.54, 0.31, cold, 0.23)
  deskMixer(s)
  crt(s, -1.565, 0.89, -2.829, 0.967, 0.767, 1)
  tapeDeck(s, 1.579, 0.902, -2.602, 1.15, 0.84)
  recordPlayer(s, 1.674, 0.89, -2.067, 0.33)
  s.at(0.53, 0, 0, 0, () => boom(s))
}

export function transmitters(s: Kit) {
  // Three different levels of receiver equipment in four 19-inch racks.
  s.at(-6.34, 0, -3.71, Math.PI * 0.5, () => {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.922
      s.box(x, 0.025, -0.093, 0.912, 3.18, 1.004, lead, 0.052)
      s.box(x, 3.021, -0.088, 0.924, 0.24, 1.041, bakelite, 0.035)
      s.front(x, 3.065, 0.449, 0.771, 0.133, art(print.grate))
      for (let j = 0; j < 2; j++) {
        const y = 0.16 + j * 0.342
        s.front(x, y, 0.427, 0.83, 0.32, art(print.rack))
        s.front(x - 0.29, y + 0.017, 0.435, 0.211, 0.013, glow(j ? red : cold, 0.85, 3))
      }
      if (i === 1 || i === 3) {
        tapeDeck(s, x, 0.881, 0.568, 0.845, 0.681, i === 3)
        s.front(x, 1.71, 0.419, 0.803, 0.29, art(print.meter, white, 0.67))
        s.front(x, 2.02, 0.424, 0.802, 0.261, art(print.rack))
      } else {
        crt(s, x, 0.88, 0.254, 0.847, 0.71, i === 0 ? 2 : 1)
        for (let j = 0; j < 2; j++) s.front(x, 1.662 + j * 0.332, 0.424, 0.811, 0.306, art(print.rack))
      }
      s.front(x, 2.41, 0.419, 0.77, 0.433, art(print.grate))
      for (let j = 0; j < 8; j++) {
        const xx = x - 0.315 + j * 0.09
        s.dial(xx, 2.52, 0.438, 0.03, 0.024, j % 2 ? ink : metal, 8)
        s.front(xx, 2.711, 0.445, 0.024, 0.023, glow(j % 3 ? green : red, 0.95, 3))
      }
      s.front(x, 2.917, 0.426, 0.72, 0.034, glow(i % 2 === 0 ? red : cold, 0.92))
      for (const d of sides) s.box(x + d * 0.409, 0.06, 0.465, 0.053, 2.99, 0.084, blackSteel)
    }
    for (let j = 0; j < 6; j++) {
      const x = 0.29 * j - 1.29
      s.wire(
        [
          [x, 3.15, -0.38],
          [x, 3.5, -0.35],
          [x + 0.14, 3.78, -0.24],
          [x + 0.93, 3.85 + 0.053 * j, -0.23],
          [x + 1.23, 4.35, -0.19],
        ],
        0.032,
        j === 1 ? rust : ink
      )
    }
  })
}

export function cassette(kit: Kit) {
  // Both faces sit on the shell. A turnover keeps the reel holes and
  // the steel gate in exactly the same place relative to one another.
  const tape = kit.piece((s) => {
    s.box(0, -0.033, 0, 0.461, 0.064, 0.263, ink, 0.014)
    s.box(0, 0.011, 0, 0.453, 0.021, 0.259, rust, 0.014)
    s.top(0, 0.0355, 0, 0.449, 0.254, art(print.tape, white, 0.48))
    s.top(0, -0.0355, 0, 0.449, -0.254, art(print.tapeB, white, 0.45))
    // Metal guides, ribs and exposed oxide along the edge seen mid-turn.
    for (const d of sides) {
      s.dial(d * 0.115, -0.004, 0.132, 0.013, 0.008, black, 8)
      s.dial(d * 0.115, -0.004, 0.14, 0.006, 0.001, chrome, 8)
      for (let j = 0; j < 7; j++) s.front(d * (0.15 + j * 0.009), -0.017, 0.132, 0.004, 0.03, lead)
    }
    s.front(0, -0.019, 0.135, 0.196, 0.024, steel)
    for (const x of [-0.066, 0, 0.066]) s.front(x, -0.015, 0.136, 0.046, 0.016, 0x542631)
  })
  // Vera wound the loose tape back onto the spindle with a teaspoon.
  const spoon = kit.piece((s) => {
    s.wire(
      [
        [0, 0, 0],
        [-0.008, 0.052, 0],
        [-0.117, 0.181, 0],
        [-0.143, 0.224, 0],
      ],
      0.009,
      chrome,
      7
    )
    s.at(
      -0.158,
      0.258,
      0,
      -0.17,
      () => {
        const edge = (i: number): Vec => [Math.cos((i * Math.PI) / 8) * 0.031, Math.sin((i * Math.PI) / 8) * 0.055, 0]
        for (let i = 0; i < 16; i++) {
          const a = edge(i),
            b = edge(i + 1)
          s.quad(a, b, [b[0] * 0.78, b[1] * 0.83, -0.008], [a[0] * 0.78, a[1] * 0.83, -0.008], chrome)
          s.quad(
            [a[0] * 0.78, a[1] * 0.83, -0.008],
            [b[0] * 0.78, b[1] * 0.83, -0.008],
            [0, 0, -0.013],
            [0, 0.001, -0.013],
            shine(0x909db7, 0.74)
          )
        }
      },
      -0.2,
      0.49
    )
  })
  tape.name = 'Studio cassette'
  spoon.name = 'Winding spoon'
  function ease(t: number) {
    const u = Math.max(0, Math.min(1, t))
    return u * u * (3 - 2 * u)
  }
  let lifted = 0,
    turn = 0,
    origin = 0,
    last = 0
  let reverse = false
  const pose = (side: 'back' | 'play' | undefined, elapsed: number, reduced: boolean) => {
    const t = reduced ? 1 : elapsed
    // A replay or tuning to side B resets the shot clock. Leave the
    // spoon on the table until the player exits the close-up.
    lifted = side ? Math.max(lifted, t) : 0
    const remove = ease(lifted / 0.34)
    const tilt = ease((lifted - 0.09) / 0.25)
    // Leave the spindle first, then lay the spoon flat alongside the mat.
    spoon.position.set(
      4.128 - 0.223 * remove,
      1.053 + 0.54 * remove * (1 - remove) - 0.065 * remove,
      1.65 + 0.072 * remove
    )
    spoon.rotation.set(-1.53 * tilt, -0.82 + 0.23 * tilt, 0, 'YXZ')
    // A player can interrupt a flip, replay side A or change language
    // midway through the shot. Turn back from the angle already on screen.
    if (!side) turn = 0
    if (reverse !== (side === 'back') || last > t || !side) {
      origin = turn
      reverse = side === 'back'
    }
    last = t
    turn = origin + (Number(reverse) - origin) * ease((t - (reverse ? 0.18 : 0)) / 0.52)
    const angle = Math.PI * turn
    const lift = Math.sin(angle)
    tape.position.set(4.25, 1.0175 + 0.18 * lift, 1.65)
    tape.rotation.set(-angle, -0.19 + 0.075 * lift, 0, 'YXZ')
  }
  pose(undefined, 0, false)
  return pose
}

export function transfer(s: Kit) {
  const x = 4.64,
    z = 1.56
  for (const d of sides) {
    for (const f of sides) s.box(x + 0.99 * d, 0.04, z + f * 0.42, 0.094, 0.82, 0.091, blackSteel)
    s.box(x + 0.99 * d, 0.072, z, 0.142, 0.085, 1.11, lead)
  }
  s.box(x, 0.84, z, 2.36, 0.097, 1.19, grain, 0.061)
  s.box(x, 0.926, z, 2.327, 0.037, 1.16, lead, 0.049)
  s.front(x, 0.85, z + 0.604, 2.18, 0.044, glow(gold, 0.82))
  // The same cassette motif is stamped on the transport, but only the loose
  // original sits in the pool of light at the clue coordinate.
  s.top(4.21, 0.969, 1.61, 0.91, 0.617, 0x352535)
  s.at(4.25, 0.971, 1.65, -0.19, () => s.top(0, 0, 0, 0.475, 0.283, 0x1c1329))
  s.top(4.25, 0.974, 1.283, 0.424, 0.024, glow(gold, 1.43))
  s.box(5.193, 0.963, 1.432, 0.723, 0.113, 0.603, ink, 0.034)
  s.top(5.193, 1.081, 1.44, 0.691, 0.572, art(print.desk))
  for (let i = 0; i < 5; i++) s.drum(4.973 + i * 0.11, 1.085, 1.29, 0.033, 0.054, i === 1 ? red : steel, 8)
  s.box(5.161, 0.972, 1.994, 0.58, 0.09, 0.158, bakelite)
  s.top(5.151, 1.068, 1.978, 0.506, 0.122, art(print.meter, white, 0.58))
  s.wire(
    [
      [5.231, 0.958, 1.15],
      [5.171, 0.945, 0.998],
      [5.261, 0.721, 0.91],
      [5.85, 0.374, 0.806],
      [6.278, 0.293, 1.059],
    ],
    0.019,
    ink
  )
  s.drum(3.683, 0.965, 1.119, 0.129, 0.054, bronze)
  s.wire(
    [
      [3.683, 1, 1.119],
      [3.598, 1.33, 1.119],
      [3.708, 1.733, 1.144],
      [4.131, 1.779, 1.35],
    ],
    0.025,
    chrome
  )
  s.tube([4.131, 1.793, 1.35], [4.227, 1.658, 1.463], 0.057, orange, 12, 0.151)
  s.disc(4.224, 1.643, 1.46, 0.126, glow(milk, 1.44), 12)
  s.halo(4.22, 1.579, 1.486, 0.74, 0.57, gold, 0.4)
  s.at(6.41, 0, 1.47, -Math.PI * 0.5, () => {
    s.box(0, 0.02, -0.114, 3.41, 2.34, 0.81, bakelite, 0.034)
    for (const d of sides) {
      frame(s, d * 0.829, 0.114, 0.331, 1.511, 0.79, print.library)
      tapeDeck(s, d * 0.841, 1.029, 0.452, 1.23, 1.057, d > 0)
      s.front(d * 0.816, 2.166, 0.315, 1.49, 0.117, art(print.grate))
    }
    s.box(0, 2.325, 0, 3.53, 0.109, 0.998, blackSteel, 0.051)
    s.front(0, 2.403, 0.508, 3.32, 0.031, glow(pink, 0.91))
  })
}
