import { createGuest, type Wardrobe } from './actors'
import { ink, pearl, silver, steel, sides, tau, type V } from './actors-mesh'

const mint = 0x47ffe7,
  ruby = 0xf53758,
  brass = 0xfbad48

// Give the three people from the recordings their own silhouettes. The
// additional pieces are sewn into the same mesh as the moving head and coat.
const medic: Wardrobe = {
  person: {
    body: [0.988, 0.953, 0xcd815f, 0xa54a4f, 29],
    head: [0, -0.39, 8.76, 10.92, 0.19, 2.51, 9.67, 1.63, 5.78, 3.82],
    eyes: [0x459693, 0x68242d, 0.76, 0.75, 0.57, 1.12, 15.97, 0.75, 1.28],
  },
  hair: 16,
  uniform: [0x3d242d, 0xcb4f47, 0xe6eceb, 0x178184, mint],
  fit(g, head, chest) {
    g.rim = 0.26
    g.at(chest)
    for (const s of sides) {
      const arc: V[] = [
        [6 * s, 39, 2],
        [8 * s, 36, 9],
        [10 * s, 32, 13],
        [9 * s, 23, 15],
        [6 * s, 14, 16],
        [3 * s, 12, 16],
        [0, 12, 16],
      ]
      g.lock(
        ink,
        arc,
        arc.map(() => 0.88)
      )
      g.line(
        0x44849c,
        arc.map(([x, y, z]) => [x + 0.24, y, z + 0.6]),
        0.21
      )
    }
    g.gem(steel, [0, 12, 16.5], 3.7, 3.7, 1)
    g.gem(silver, [0, 12, 17.2], 3, 3, 1)
    g.gem(mint, [0, 12, 18], 2.2, 2.2, 0.6)
    g.panel(0x225566, [9, 21, 16], [17, 21, 12], [17, 15, 12], [9, 15, 16])
    g.panel(pearl, [9.4, 20.4, 16], [16.6, 20.4, 12.4], [16.6, 15.6, 12.4], [9.4, 15.6, 16])
    g.panel(ruby, [12.3, 20, 14.8], [13.7, 20, 14.1], [13.7, 16, 14.1], [12.3, 16, 14.8])
    g.panel(ruby, [11, 18.7, 15.5], [15, 18.7, 13.5], [15, 17.3, 13.5], [11, 17.3, 15.5])
    g.at(head)
    // Sensor clipped to the hair behind the ear, a short swing below.
    for (const s of sides) {
      g.gem(ink, [13.8 * s, 13.3, 0.4], 1.72, 4.36, 3.33)
      g.gem(mint, [15.2 * s, 14, 0.4], 1.02, 2.71, 2.27)
    }
  },
}
const neighbour: Wardrobe = {
  person: {
    body: [0.963, 1.025, 0x93513f, 0x54263b, 70],
    head: [0, -0.52, 9.69, 11.63, 0.4, 2.64, 9.1, 2.17, 5.54, 4.35],
    eyes: [0xa2663a, 0x644754, -0.44, 0.67, 0.61, 1.06, 16.49, 0.85, 0.93],
  },
  hair: 10,
  uniform: [0x716483, 0xe3e3ea, 0xe28439, 0xbf3b51, 0xffc65d],
  accents: [
    [0x4c6484, 0x726a81],
    [0x8ba9bd, 0xc0c2cb],
    [0xb5ddd9, 0xece3db],
  ],
  fit(g, head, chest) {
    g.rim = 0.16
    g.at(head)
    // Narrow brass frames, hinged temples and reflected light on the rim.
    for (const s of sides) {
      const circle = (a: number): V => [
        s * (5.39 + 4.65 * Math.cos(a)),
        14.2 + 3.63 * Math.sin(a),
        13.8 - 1.23 * Math.cos(a),
      ]
      const ring = Array.from({ length: 25 }, (_, i) => circle((i * tau) / 24))
      g.line(ink, ring, 0.61)
      g.line(
        brass,
        ring.map(([x, y, z]) => [x, y + 0.18, z + 0.34]),
        0.34
      )
      g.line(
        pearl,
        ring.slice(4, 9).map(([x, y, z]) => [x, y + 0.13, z + 0.67]),
        0.14
      )
      g.line(ink, [circle(0), [s * 12.1, 15, 6.8], [s * 13.6, 15.1, -2]], 0.56)
      g.gem(brass, [s * 10.22, 14.4, 12.4], 0.58, 0.63, 0.57)
    }
    g.line(
      brass,
      [
        [-1, 14.5, 15],
        [0, 15.5, 15.15],
        [1, 14.5, 15],
      ],
      0.38
    )
    g.at(chest)
    // A kite brooch that matches the one she remembers.
    for (const s of sides) {
      g.panel(brass, [10, 29, 14], [10 + 5 * s, 25, 14 - 2 * s], [10, 16, 16])
      g.panel(s < 0 ? mint : ruby, [10, 28, 14.5], [10 + 4 * s, 25, 14.5 - 1.6 * s], [10, 17, 16.5])
      g.gem(0xfdf3bd, [10 + s * 0.98, 13, 17], 1.25, 0.74, 0.46)
    }
    g.line(
      pearl,
      [
        [10, 29, 14.6],
        [10, 25, 15],
        [10, 17, 16.6],
        [10, 13, 17],
      ],
      0.23
    )
  },
}
const docker: Wardrobe = {
  person: {
    body: [0.96, 1.029, 0xfcbb95, 0xb15b3e, 67],
    head: [1, -1.34, 11.09, 12.11, 0.57, 3.09, 8.97, 2.11, 5.13, 4.1],
    eyes: [0x538ea5, 0x876a5b, -0.27, 0.65, 0.54, 0.98, 16.26, 1.16, 1.12],
  },
  hair: 12,
  uniform: [0x784434, 0xe2c291, 0xc45529, 0x3d344d, 0xfcbb5e],
  accents: [
    [0x914322, 0x21213b],
    [0xffb247, 0x53638a],
  ],
  fit(g, head, chest) {
    g.rim = 0.44
    g.at(chest)
    for (const s of sides) {
      g.lock(
        0xffc653,
        [
          [10 * s, 38, 5],
          [13 * s, 33, 10],
          [14 * s, 24, 12.4],
          [12 * s, 12, 13.4],
          [11 * s, 2, 12],
        ],
        [1.4, 2.7, 2.25, 1.84, 1.7]
      )
      g.line(
        pearl,
        [
          [14 * s, 24, 14],
          [13.3 * s, 20, 14.8],
        ],
        1
      )
    }
    g.at(head)
    // Retired shift's enamel pin.
    g.gem(ink, [0, 25, 13.85], 4, 3.12, 2)
    g.gem(brass, [0, 25, 14.45], 3.65, 2.86, 1.7)
    g.panel(ink, [-2.4, 25.3, 16.35], [2.4, 25.3, 16.35], [1.45, 23.94, 16.35], [-1.5, 23.94, 16.35])
    g.panel(ink, [0, 25.65, 16.35], [0, 27.3, 16.35], [1.66, 25.65, 16.35])
  },
}
export const caller = (n: number) => createGuest([11, 2, 12][n], [medic, neighbour, docker][n])
