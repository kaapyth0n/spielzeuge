// Service bays beyond the zebra crossings. Models face along their local Z.
export const parking = [
  [-76, 50.35, 2],
  [-58, 50.35, 1],
  [-20, 50.35, 3],
  [25, 50.35, 4],
  [55, 50.35, 0],
  [71, 50.35, 3],
  [-62, -50.35, 4],
  [-18, -50.35, 0],
  [11, -50.35, 3],
  [26, -50.35, 1],
  [54, -50.35, 2],
  [67, -50.35, 4],
  [-17, 37.72, 0],
  [12, -37.72, 1],
  [53, -37.72, 3],
  [65, 80.7, 4],
  [-29, 80.7, 2],
  [59, -80.7, 2],
  [-25, -80.7, 1],
].map(([x, z, kind]) => ({ x, z, kind, yaw: (Math.sign(z) * (Math.abs(z) < 40 ? -1 : 1) * Math.PI) / 2 }))

export const parkedObstacles = parking.map(({ x, z, kind }) =>
  kind === 3 ? { x, z, a: 1.29, b: 0.49 } : { x, z, a: 2.21, b: 1.075 }
)
