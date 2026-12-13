export type RoomId = 1 | 7 | 8 | 9
export const isRoomId = (id: number): id is RoomId => id === 1 || id === 7 || id === 8 || id === 9
export type RoomBox = { x: number; z: number; a: number; b: number; h: number }
export type RoomSpot = {
  x: number
  y: number
  z: number
  id:
    | 'nika'
    | 'mixer'
    | 'tape'
    | 'kira'
    | 'jukebox'
    | 'ticket'
    | 'grom'
    | 'projector'
    | 'canister'
    | 'vega'
    | 'starter'
    | 'helmet'
}
export const roomSpots = {
  1: {
    host: { id: 'grom', x: -2.42, z: -3.24, y: 1.88 },
    main: { id: 'projector', x: 2.17, z: 1.74, y: 1.57 },
    clue: { id: 'canister', x: -3.78, z: 2.38, y: 1.05 },
  },
  8: {
    host: { id: 'vega', x: 3.26, z: -0.81, y: 1.88 },
    main: { id: 'starter', x: -2.59, z: 0.69, y: 1.03 },
    clue: { id: 'helmet', x: 4.29, z: 1.97, y: 1.27 },
  },
  7: {
    host: { id: 'nika', x: -3.35, z: -2.5, y: 1.88 },
    main: { id: 'mixer', x: 0, z: -2.25, y: 1.12 },
    clue: { id: 'tape', x: 4.25, z: 1.65, y: 1.06 },
  },
  9: {
    host: { id: 'kira', x: -3.65, z: -2.45, y: 1.88 },
    main: { id: 'jukebox', x: 3.8, z: -4.85, y: 1.48 },
    clue: { id: 'ticket', x: -2.65, z: 1.9, y: 1.14 },
  },
} as const satisfies Record<RoomId, { host: RoomSpot; main: RoomSpot; clue: RoomSpot }>

// Same half extents as the street collision system. The rectangle at the
// entrance stays clear, for spawning, approaching the door or meeting a guest.
function box(x: number, z: number, w: number, d: number, h: number): RoomBox {
  return { x, z, a: w * 0.5, b: d * 0.5, h }
}
export const roomBoxes: Record<RoomId, RoomBox[]> = {
  1: [
    box(0, -5.64, 13.97, 0.72, 5), // Screen and velvet curtains
    box(-5.59, -4.76, 1.53, 1.1, 2.1), // House phone
    box(5.58, -4.82, 1.81, 0.94, 2.3),
    ...[-1, 1].flatMap((d) => [-1.42, 0.09].map((z) => box(d * 3.54, z, 4.35, 0.93, 1.21))),
    box(2.17, 1.74, 1.06, 1.42, 2.33), // Mobile projector
    box(-3.78, 2.38, 2.87, 1.12, 1.26),
    box(-4.84, 5.25, 3.54, 1.3, 1.32),
    box(4.82, 4.86, 3.63, 1.56, 1.34),
    box(6.39, 2.6, 0.9, 1.94, 1.88),
    box(-6.64, 0.15, 0.68, 6.08, 3.74),
    box(6.64, 0.15, 0.68, 6.08, 3.74),
  ],
  8: [
    // Tangent slices around the angled chassis and scissor lift.
    box(-1.92, -1.23, 1.26, 2.66, 1.29),
    box(-0.91, -1.63, 0.93, 2.91, 1.76),
    box(0, -2.14, 0.91, 2.95, 1.84),
    box(0.96, -2.68, 1.08, 2.96, 1.81),
    box(2, -3.12, 1.12, 2.64, 1.47),
    box(-2.59, 0.69, 1.09, 0.86, 1.31),
    box(4.34, 1.94, 2.93, 1.14, 1.6),
    box(6.42, 2.4, 1.16, 4.96, 2.57),
    box(4.72, 5.36, 3.52, 1.19, 2.72),
    box(-4.42, 3.64, 2.74, 1.17, 1.19),
    box(-6.39, 2.25, 1.23, 6.21, 2.72),
    box(-6.23, -3.09, 1.38, 3.74, 2.63),
    box(-4.54, -5.46, 3.98, 1.1, 1.95),
    box(4.64, -5.54, 3.58, 0.91, 2.73),
    box(6.42, -3.13, 1.16, 5.12, 2.77),
  ],
  7: [
    box(0, -2.36, 4.84, 1.56, 1.26), // desk
    box(-1.37, -1.92, 0.94, 0.33, 1.81), // microphone boom
    box(-1.53, -2.84, 0.85, 0.58, 1.86), // CRT
    box(1.48, -2.82, 1.06, 0.61, 1.79), // spools
    box(-2.01, -3.54, 0.72, 0.72, 1.88),
    box(2.01, -3.54, 0.72, 0.72, 1.88),
    box(-6.34, -3.71, 1.26, 3.8, 3.34), // transmitter racks
    box(-6.54, 0.19, 0.88, 3.16, 1.19), // wall map ledge
    box(-4.84, 4.82, 3.64, 1.57, 1.04), // sofa
    box(-4.73, 2.88, 2.26, 0.94, 0.56), // coffee table
    box(6.32, -3.78, 1.28, 3.52, 2.92), // LP bins
    box(4.64, 1.56, 2.36, 1.19, 1.09), // tape transfer bench
    box(3.96, 1.29, 0.87, 0.61, 1.81), // lamp arm
    box(6.41, 1.47, 1.15, 3.6, 2.46),
    box(5.18, 5.32, 2.74, 1.24, 2.19), // lockers
    box(-4.82, -5.17, 0.97, 1.05, 2.31), // tree
  ],
  9: [
    box(-2.84, 1.1, 1.18, 4.74, 1.09), // counter
    box(-2.772, 3.126, 0.52, 0.412, 1.79), // lucky cat
    box(-3.87, 3.15, 2.14, 0.86, 1.09),
    box(-6.35, 0.61, 1.26, 7.44, 2.84), // cook line
    box(-3.9, -5.32, 5.5, 1.26, 2.86),
    box(0.11, -5.41, 1.58, 1.16, 2.34), // cooler
    box(3.8, -5.13, 1.77, 1.46, 2.28), // jukebox
    box(6.35, -5.23, 1.07, 1.1, 1.89),
    box(5.66, -1.34, 2.56, 3.19, 1.3), // booths
    box(5.66, 2.63, 2.56, 3.19, 1.3),
    box(-1.69, -0.61, 0.62, 0.62, 0.83), // stools
    box(-1.69, 0.55, 0.62, 0.62, 0.83),
    box(-1.69, 2.88, 0.62, 0.62, 0.83),
    box(-5.4, 5.56, 2.89, 0.78, 2.06), // umbrella rack / coat hooks
    box(6.33, 5.38, 1.16, 1.12, 2.36),
  ],
}
export function roomOpen(id: RoomId, x: number, z: number, r = 0.38) {
  if (Math.abs(x) > 7 - r || Math.abs(z) > 6 - r) return false
  return !roomBoxes[id].some((o) => Math.abs(x - o.x) < o.a + r && Math.abs(z - o.z) < o.b + r)
}
