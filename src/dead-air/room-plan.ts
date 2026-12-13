export type RoomId = 7 | 9
export type RoomBox = { x: number; z: number; a: number; b: number; h: number }
export type RoomSpot = {
  x: number
  y: number
  z: number
  id: 'nika' | 'mixer' | 'tape' | 'kira' | 'jukebox' | 'ticket'
}
export const roomSpots = {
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
