import { rng } from './engine'
import { art, glow, rgb, sides, type Kit } from './room-kit'
import { bronze, chrome, clockFace, cup, frame, grain, pad, plant, switchBox, tamarisk } from './room-fixtures'
import { consoleDesk, transfer, transmitters } from './room-audio'
import { print, relays } from './room-prints'

const { black, ink, lead, metal, steel, white, milk, red, pink, cold, gold, rust, green } = rgb

function marquee(s: Kit) {
  const z = -3.965
  for (const d of sides) {
    const x = d * 1.697
    for (const offset of [-0.061, 0.061]) s.tube([x + offset, 3.8, z], [x + offset, 4.68, z], 0.017, ink, 5)
    s.box(x, 3.763, z, 0.32, 0.351, 0.23, lead, 0.036)
  }
  s.box(0, 2.833, z, 4.36, 1.203, 0.258, black, 0.064)
  s.front(0, 2.905, z + 0.137, 4.28, 1.071, art(print.sign, white, 1.16))
  for (const y of [2.858, 4.0]) s.front(0, y, z + 0.145, 4.24, 0.024, chrome)
  for (const d of sides) {
    s.box(d * 2.206, 2.877, z, 0.068, 1.093, 0.218, glow(pink, 0.97))
    s.halo(d * 2.177, 3.431, z + 0.156, 0.741, 1.712, pink, 0.37)
  }
  s.halo(0, 3.396, z + 0.178, 6.248, 1.967, pink, 0.127)
  // Three cables from the improvised copper bus to the old transmitter.
  for (let j = 0; j < 3; j++) {
    const h = 3.12 + j * 0.132
    s.wire(
      [
        [-2.2, h, z],
        [-2.54, h - 0.155, z - 0.07],
        [-2.96, h - 0.216, z - 0.17],
        [-3.219, h - 0.171, z - 0.211],
        [-3.65, h + 0.03, z - 0.25],
        [-3.89, h + 0.48, z - 0.3],
        [-4.311, 4.32, z - 0.51],
      ],
      0.017,
      j === 1 ? rust : ink
    )
  }
}

function patchMap(s: Kit) {
  s.at(-6.54, 0, 0.19, Math.PI * 0.5, () => {
    s.box(0, 0.026, -0.074, 3.05, 1.019, 0.72, ink, 0.074)
    s.box(0, 1.029, 0, 3.16, 0.124, 0.861, grain, 0.041)
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.988
      s.front(x, 0.135, 0.298, 0.944, 0.768, art(print.grate))
      s.front(x, 0.937, 0.303, 0.658, 0.028, glow(j === 1 ? gold : cold, 0.85))
      s.top(x, 1.159, 0.088, 0.831, 0.423, art(print.rack))
      for (let k = 0; k < 4; k++) s.drum(x - 0.248 + k * 0.146, 1.167, 0.197, 0.032, 0.039, k === 0 ? red : metal, 8)
    }
    const w = 3.186,
      h = 1.722,
      bottom = 1.408,
      z = -0.29
    s.box(0, bottom - 0.084, z - 0.047, w + 0.157, h + 0.197, 0.201, lead, 0.033)
    frame(s, 0, bottom, z + 0.053, w, h, print.chart, 0.84)
    s.front(0, bottom - 0.091, z + 0.102, w, 0.024, glow(cold, 1.04))
    for (const [bit, x, y] of relays) {
      const u = (x - 0.5) * w,
        v = bottom + (1 - y) * h
      s.dial(u, v, z + 0.101, 0.063, 0.021, chrome, 12)
      s.dial(u, v, z + 0.124, 0.044, 0.023, glow(cold, 1.5, 10 + bit), 12)
    }
    // Lit repeater lamps below the diagram use exactly the same relay bits.
    for (let j = 0; j < relays.length; j++) {
      const x = (j - 2.5) * 0.352
      s.box(x, 1.196, -0.101, 0.273, 0.113, 0.11, lead)
      s.front(x, 1.236, -0.038, 0.187, 0.041, glow(green, 0.91, 10 + relays[j][0]))
    }
    s.box(0, 3.325, -0.173, 3.54, 0.136, 0.51, black, 0.043)
    s.box(0, 3.297, -0.016, 3.197, 0.038, 0.06, glow(cold, 1.52))
    s.halo(0, 3.271, 0.037, 3.619, 0.652, cold, 0.277)
  })
}

function library(s: Kit) {
  const rand = rng(1134)
  s.at(6.32, 0, -3.78, -Math.PI * 0.5, () => {
    s.box(0, 0.021, -0.231, 3.46, 2.703, 0.718, grain, 0.069)
    for (const d of sides) {
      const x = d * 0.851
      for (let j = 0; j < 2; j++) {
        const y = 1.079 + j * 0.746
        s.front(x, y, 0.137, 1.64, 0.7, art(print.library, white, 0.16))
        s.box(x, y - 0.05, 0.14, 1.67, 0.061, 0.17, lead)
        if (j === 1) s.front(x, y + 0.714, 0.189, 1.595, 0.028, glow(pink, 0.63))
      }
      s.box(x, 0.104, 0, 1.63, 0.88, 1.194, ink, 0.052)
      s.front(x, 0.241, 0.614, 1.54, 0.639, art(print.library))
      s.box(x, 0.946, 0.21, 1.64, 0.063, 0.814, grain)
      for (let j = 0; j < 4; j++) {
        const xx = x - 0.57 + j * 0.387
        for (let k = 0; k < 6; k++) {
          const z = 0.32 + k * 0.035
          const hh = 0.366 + rand() * 0.064 - k * 0.023
          s.box(xx, 1.01, z, 0.337, hh, 0.027, [0xa53b54, 0x985e41, steel, lead, 0x337488][k % 5])
          if (k === 5)
            s.front(xx, 1.036, z + 0.0155, 0.329, hh - 0.039, art(print.photos[(j + (d < 0 ? 1 : 0)) % 4]))
        }
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.632
      s.box(x, 2.698, -0.12, 0.586, 0.431, 0.556, 0x99624c, 0.023)
      s.front(x, 2.824, 0.166, 0.483, 0.195, art(i % 2 ? print.tape : print.meter, 0xc0ad9b))
    }
    s.box(0, 3.283, -0.23, 3.47, 0.138, 0.479, ink)
    s.front(0, 3.311, 0.018, 3.286, 0.051, glow(pink, 1.12))
    s.halo(0, 3.338, 0.042, 3.626, 0.59, pink, 0.42)
  })
}

function memories(s: Kit) {
  // Three instant photos, left out to dry under tamarisk.
  const x = -4.73,
    z = 2.88
  s.at(x, 0, z, 0, () => {
    for (const d of sides) for (const e of sides) s.box(d * 0.891, 0.016, e * 0.332, 0.074, 0.421, 0.074, ink)
    s.box(0, 0.396, 0, 2.243, 0.092, 0.929, grain, 0.063)
    s.box(0, 0.476, 0, 2.21, 0.033, 0.914, 0x492c3a, 0.058)
    s.top(0, 0.513, 0, 2.004, 0.79, grain)
    for (let i = 0; i < 3; i++) {
      s.at((i - 1) * 0.429, 0.522, i % 2 ? 0.103 : -0.086, Math.PI + [0.28, -0.189, 0.246][i], () => {
        s.box(0, 0, 0, 0.313, 0.006, 0.368, milk)
        s.top(0, 0.009, -0.017, 0.287, 0.291, art(i === 1 ? print.umbrella : print.photos[i], white, 0.43))
        s.top(0, 0.011, 0.158, 0.131, 0.011, lead)
      })
    }
    s.at(-0.126, 0.537, -0.04, 0.21, () => {
      s.when((k) => !(k & 1), tamarisk)
      s.when(
        (k) => !!(k & 1),
        (q) => {
          for (const d of sides) {
            const x = 0.037 + d * 0.047
            for (let j = 0; j < 4; j++)
              q.at(x, -0.022, -0.182, Math.PI * 0.5 * j, () => {
                q.top(0, 0, 0, 0.022, 0.022, 0xffedc4)
                q.quad([-0.01, 0, 0], [0.01, 0, 0], [0.002, 0, 0.033], [-0.002, 0, 0.033], 0xffedc4)
              })
          }
        }
      )
    })
    s.when(
      (k) => !!(k & 12),
      (q) =>
        q.at(-0.244, 0.552, 0.198, Math.PI - 0.142, () => {
          q.box(0, 0, 0, 0.296, 0.006, 0.355, milk)
          q.top(0, 0.01, -0.017, 0.273, 0.283, art(print.cups, white, 0.47))
        })
    )
    cup(s, 0.811, 0.519, 0.171, 0x92d6da, false, true)
    s.at(-0.811, 0.518, -0.078, Math.PI - 0.23, () => {
      for (let j = 0; j < 3; j++) {
        s.box(0, j * 0.06, 0, 0.257, 0.056, 0.346, j % 2 ? 0x5d3241 : 0x314462)
      }
      s.top(0, 0.182, 0, 0.241, 0.331, art(print.cover))
    })
  })
  s.at(-4.84, 0, 4.82, Math.PI, () => {
    const p = art(print.vinyl, 0x935784)
    s.box(0, 0.063, 0, 3.56, 0.369, 1.4, ink, 0.181)
    s.box(0, 0.213, -0.562, 3.53, 0.81, 0.347, 0x83394e, 0.085)
    for (let i = -1; i <= 1; i++) {
      pad(s, i * 0.992, 0.355, 0.101, 0.98, 0.194, 1.063, 0x83384d)
      s.at(i * 0.992, 0.51, -0.369, 0, () => pad(s, 0, 0, 0, 0.982, 0.547, 0.31, 0xa14858), -0.153)
    }
    for (const d of sides) {
      pad(s, d * 1.614, 0.251, 0, 0.35, 0.504, 1.44, 0x84334a)
      s.front(d * 1.615, 0.329, 0.727, 0.218, 0.019, bronze)
    }
    s.at(-1.087, 0.562, 0.057, 0.27, () => {
      s.box(0, 0, 0, 0.532, 0.114, 0.52, lead, 0.056)
      s.top(0, 0.12, 0, 0.47, 0.45, p)
    })
  })
  s.at(-4.72, 0, 5.91, Math.PI, () => {
    frame(s, -0.804, 1.368, 0.031, 1.401, 1.719, print.cover, 0.33)
    frame(s, 0.804, 1.449, 0.044, 1.391, 1.477, print.notices)
    for (const d of sides) {
      s.box(d * 0.788, 3.239, 0.072, 1.424, 0.093, 0.239, lead)
      s.front(d * 0.788, 3.242, 0.199, 1.206, 0.031, glow(gold, 0.95))
    }
  })
}

function lockers(s: Kit) {
  s.at(5.18, 0, 5.32, Math.PI, () => {
    s.box(0, 0.028, -0.096, 2.68, 2.14, 0.957, lead, 0.098)
    for (let j = 0; j < 4; j++) {
      const x = 0.644 * (j - 1.5)
      s.box(x, 0.081, 0.423, 0.617, 2.027, 0.093, j % 2 ? 0x48576c : 0x39435c, 0.018)
      s.front(x, 1.683, 0.474, 0.532, 0.324, art(print.grate))
      s.front(x, 0.201, 0.474, 0.532, 0.188, art(print.grate))
      s.front(x, 0.959, 0.475, 0.25, 0.108, ink)
      s.box(x, 0.986, 0.49, 0.153, 0.045, 0.055, chrome, 0.009)
      if (j !== 1) s.front(x, 1.196, 0.475, 0.329, 0.324, art(print.photos[(j + 2) % 4], 0xe9aa9f))
    }
    s.box(0, 2.173, -0.012, 2.692, 0.094, 1.022, black)
    frame(s, 0, 2.492, -0.399, 2.491, 0.609, print.sign, 0.8)
    s.halo(0, 2.81, -0.328, 2.172, 0.823, pink, 0.17)
  })
}

function baffles(s: Kit) {
  // Ceiling clouds are staggered in height and edged with practical light.
  for (const d of sides) {
    for (let i = 0; i < 3; i++) {
      const z = -2.73 + i * 3.114,
        x = d * 2.132,
        h = 3.99 + 0.073 * (i % 2)
      for (const v of sides) s.tube([x, h, z + v * 0.853], [x, 4.68, z + v * 0.853], 0.012, steel)
      s.box(x, h, z, 2.465, 0.139, 2.329, ink, 0.191)
      s.top(x, h - 0.011, z, 2.251, 2.13, art(print.wall))
      const color = d < 0 ? pink : cold
      s.box(x - d * 1.172, h - 0.021, z, 0.046, 0.048, 1.872, glow(color, 1.63))
      s.box(x, h - 0.029, z + 1.141, 2.128, 0.054, 0.084, glow(color, 1.44))
      s.halo(x, h - 0.103, z + 1.197, 2.071, 0.443, color, 0.347)
    }
  }
  for (const d of sides) {
    const x = 6.639 * d
    for (let j = 0; j < 3; j++) {
      const z = -4.6 + j * 4.44
      s.box(x, 3.61, z, 0.188, 0.19, 3.51, black, 0.031)
      s.box(x - 0.076 * d, 3.628, z, 0.078, 0.073, 3.336, glow(d > 0 ? pink : cold, 0.89))
    }
  }
  for (let i = 0; i < 4; i++) {
    const z = -0.61 + i * 0.12,
      h = 0.14 * i
    s.wire(
      [
        [-6.93, 3.72 + h, z],
        [-5.48, 3.46 + h, z + 0.22],
        [-4.56, 3.47 + h, z + 0.29],
        [-3.55, 3.67 + h, z + 0.25],
        [-2.49, 4.106 + h, z + 0.17],
      ],
      0.017,
      i === 1 ? rust : black
    )
  }
}

function stageHardware(s: Kit) {
  for (const d of sides) {
    const x = d * 3.706
    s.box(x, 0.114, -5.832, 2.03, 0.453, 0.22, lead)
    s.front(x, 0.192, -5.713, 1.892, 0.274, art(print.grate))
  }
  for (let i = 0; i < 4; i++) {
    const x = -1.9 + i * 0.049
    s.wire(
      [
        [x, 0.013, -2.61],
        [x - 0.73, 0.013, -2.93],
        [x - 1.241, 0.013, -3.477],
        [x - 2.567, 0.014, -3.673 + i * 0.067],
        [x - 3.739, 0.027, -3.662 + i * 0.097],
      ],
      0.017,
      i === 1 ? rust : ink
    )
  }
  // Door clock, comms log and a 45 adapter on the acoustic wall.
  s.at(0, 0, 5.841, Math.PI, () => {
    clockFace(s, 0, 3.71, 0.072, 0.46)
    frame(s, 2.36, 1.261, 0.045, 1.437, 1.447, print.notices)
    frame(s, -2.381, 1.273, 0.041, 1.423, 1.427, print.emblem, 0.51)
    switchBox(s, -1.47, 1.13, 0.061, glow(green, 0.86))
  })
  s.at(6.872, 0, -1.19, -Math.PI * 0.5, () => {
    frame(s, 0, 1.12, 0.017, 1.062, 1.68, print.cover, 0.66)
    s.halo(0, 2.09, 0.12, 1.71, 2.34, pink, 0.082)
  })
  s.at(-6.87, 0, 3.38, Math.PI * 0.5, () => {
    frame(s, 0, 1.21, 0.017, 1.92, 1.9, print.emblem, 0.52)
  })
  plant(s, -4.82, 0, -5.17, 2.31, 38)
  // Inverted studio bell on a brace over the tape transfer bench.
  s.tube([4.38, 4.66, 1.71], [4.38, 3.112, 1.71], 0.019, ink)
  s.drum(4.38, 2.926, 1.71, 0.333, 0.223, bronze, 16, 0.077)
  s.disc(4.38, 2.927, 1.71, 0.317, glow(milk, 1.387), 16)
  s.halo(4.38, 2.84, 1.71, 1.542, 1.214, gold, 0.34)
  s.box(0, 0.214, -5.902, 4.17, 0.348, 0.147, metal)
  s.front(0, 0.25, -5.818, 4, 0.273, art(print.rack))
  for (const d of sides) s.tube([d * 2.183, 0.416, -5.781], [d * 2.873, 0.416, -5.781], 0.053, chrome)
}

export function studio(s: Kit) {
  marquee(s)
  consoleDesk(s)
  transmitters(s)
  transfer(s)
  patchMap(s)
  library(s)
  memories(s)
  lockers(s)
  baffles(s)
  stageHardware(s)
}
