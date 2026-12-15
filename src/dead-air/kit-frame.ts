import { Batch, aqua, dark, edge, gold, ink, iron, sides, white, type Vec } from './architecture-mesh'

// The vented brake discs share the rotating mesh of their own wheel.
// Keep the fixed calipers with the chassis.
export function brakeDisc(b: Batch, width: number) {
  const x = width + 0.024
  for (const s of sides) {
    const point = (i: number, r: number, offset = 0): Vec => [
      (x + offset) * s,
      r * Math.sin((i * Math.PI) / 10),
      r * Math.cos((i * Math.PI) / 10),
    ]
    for (let i = 0; i < 20; i++) {
      const next = i + 1
      b.quad(point(i, 0.181), point(next, 0.181), point(next, 0.129), point(i, 0.129), i % 5 ? iron : edge)
      b.quad(point(i, 0.19), point(next, 0.19), point(next, 0.182), point(i, 0.182), edge)
      if (i % 4 === 0) {
        b.quad(point(i, 0.14), point(next, 0.14), point(next - 0.88, 0.048), point(i - 0.88, 0.048), dark)
        b.beam(point(i, 0.159), point(i, 0.159, 0.008), 0.012, ink, 5)
      }
    }
  }
}

// Details which travel with the runner from the bench to the street.
// Sections use the same X half-widths and Z wheelbase as the fairing.
export function runnerTrim(b: Batch) {
  const ivory = 0xffe3ab,
    red = 0xba164d,
    blue = 0x28739d
  for (const s of sides) {
    // Opposing pads, fasteners and the rear swingarm.
    for (const [z, y, x] of [
      [0.92, 0.34, 0.151],
      [-0.84, 0.36, 0.214],
    ]) {
      b.beam([s * (x + 0.024), y + 0.101, z - 0.119], [s * (x + 0.024), y + 0.157, z - 0.032], 0.038, gold, 7)
    }
    b.beam([s * 0.234, 0.338, -0.819], [s * 0.251, 0.41, -0.115], 0.017, edge)
    // Visible hose clips and stepped hand controls.
    b.beam([s * 0.17, 1.089, 0.599], [s * 0.19, 1.156, 0.475], 0.033, dark, 7)
    b.beam([s * 0.16, 1.148, 0.601], [s * 0.291, 1.148, 0.601], 0.046, iron, 9)
    b.beam([s * 0.281, 1.148, 0.601], [s * 0.387, 1.148, 0.601], 0.048, ink, 9)
    for (let j = 0; j < 6; j++) {
      const x = 0.276 + 0.021 * j
      b.beam([s * x, 1.148, 0.601], [s * (x + 0.008), 1.148, 0.601], 0.051, j === 0 ? gold : dark, 9)
    }
    b.beam([s * 0.215, 1.13, 0.627], [s * 0.273, 1.12, 0.702], 0.014, edge)
    b.beam([s * 0.273, 1.12, 0.702], [s * 0.381, 1.127, 0.687], 0.012, edge)
    b.box(s * 0.195, 1.161, 0.553, 0.044, 0.018, 0.057, s === 1 ? 0xff4854 : aqua)
    // Shroud over the cooling fins. A transverse crest and painted
    // seams follow the cut line of the tank rather than a decal plane.
    const u = (x: number, y: number, z: number): Vec => [s * x, y, z]
    b.quad(u(0.269, 0.794, 0.231), u(0.25, 0.887, 0.55), u(0.259, 0.778, 0.584), u(0.273, 0.712, 0.199), ink)
    b.quad(u(0.272, 0.777, 0.222), u(0.255, 0.87, 0.551), u(0.258, 0.84, 0.569), u(0.274, 0.758, 0.213), ivory)
    b.quad(u(0.272, 0.751, 0.225), u(0.255, 0.82, 0.536), u(0.256, 0.812, 0.545), u(0.274, 0.74, 0.215), gold)
    b.quad(u(0.272, 0.704, 0.189), u(0.26, 0.762, 0.56), u(0.263, 0.549, 0.52), u(0.275, 0.411, 0.235), red)
    b.quad(u(0.273, 0.696, 0.229), u(0.261, 0.739, 0.51), u(0.265, 0.552, 0.479), u(0.279, 0.49, 0.202), ink)
    for (let i = 0; i < 5; i++) {
      const z = 0.232 + 0.056 * i,
        y = 0.686 + 0.009 * i,
        x = 0.278 - 0.002 * i
      b.quad(
        u(x, y, z),
        u(x, y + 0.007, z + 0.03),
        u(x + 0.006, y - 0.143, z + 0.004),
        u(x + 0.006, y - 0.15, z - 0.026),
        i ? blue : aqua
      )
    }
    for (const b1 of [
      [0.228, 0.371, 0.212],
      [0.267, 0.716, 0.204],
      [0.249, 0.767, 0.532],
    ]) {
      const [x, y, z] = b1
      b.beam(u(x, y, z), u(x + 0.012, y, z), 0.013, edge, 6)
    }
    b.beam(u(0.238, 0.325, 0.304), u(0.269, 0.367, 0.227), 0.024, gold, 6)
    b.beam(u(0.269, 0.367, 0.227), u(0.263, 0.519, 0.109), 0.021, gold, 6)
    b.beam(u(0.263, 0.519, 0.109), u(0.237, 0.575, -0.067), 0.022, iron, 6)
    // Recessed lamp lenses, orange indicators and the two edges of the windscreen.
    b.box(s * 0.156, 0.907, 0.94, 0.209, 0.1, 0.072, ink)
    b.box(s * 0.156, 0.92, 0.981, 0.182, 0.066, 0.016, aqua)
    for (let i = 0; i < 4; i++) b.box(s * (0.095 + 0.041 * i), 0.93, 0.994, 0.036, 0.047, 0.014, white)
    b.box(s * 0.212, 0.859, 0.894, 0.109, 0.043, 0.073, ink)
    b.box(s * 0.215, 0.865, 0.94, 0.091, 0.028, 0.018, gold)
    b.beam(u(0.239, 0.966, 0.828), u(0.165, 1.305, 0.574), 0.017, ink, 7)
    b.beam(u(0.237, 0.97, 0.836), u(0.163, 1.301, 0.584), 0.009, edge, 6)
    b.quad(u(0.26, 1.001, 0.969), u(0.241, 1.029, 0.875), u(0.216, 0.921, 0.716), u(0.253, 0.894, 0.942), red)
    b.quad(u(0.26, 0.972, 0.962), u(0.253, 0.986, 0.931), u(0.229, 0.943, 0.764), u(0.245, 0.943, 0.855), ivory)
    // Painted leading edge and dark underside of the front mudguard.
    const arch = (j: number, r: number) => u(0.135, 0.34 + r * Math.cos(j * 0.23), 0.92 + r * Math.sin(j * 0.23))
    for (let j = -3; j < 4; j++)
      b.quad(arch(j, 0.404), arch(j + 1, 0.404), arch(j + 1, 0.375), arch(j, 0.375), j === 2 ? ivory : red)
    // Rear fuel rail, machined ankle guards and grip tape.
    b.beam(u(0.296, 0.319, -0.046), u(0.296, 0.326, -0.168), 0.036, ink, 6)
    for (let i = 0; i < 4; i++)
      b.beam(u(0.297, 0.323, -0.066 - i * 0.028), u(0.297, 0.323, -0.076 - i * 0.028), 0.039, edge, 6)
    b.beam(u(0.249, 0.637, -0.517), u(0.229, 0.729, -0.18), 0.024, red, 6)
    b.beam(u(0.246, 0.631, -0.516), u(0.226, 0.72, -0.182), 0.009, ivory, 6)
    for (const z of [-0.58, -0.41, -0.232]) {
      b.beam(u(0.232, 0.69, z), u(0.253, 0.69, z), 0.022, edge, 8)
    }
  }
  // The glass reflects a broken line of cyan signage on the dockside.
  const glass = (x: number, y: number): Vec => [x, y, 0.814 - ((y - 0.97) * 0.24) / 0.33]
  b.quad(glass(-0.173, 1.08), glass(-0.102, 1.08), glass(0.048, 1.27), glass(-0.045, 1.27), blue, undefined, 1.75)
  b.quad(glass(-0.068, 1.08), glass(-0.051, 1.08), glass(0.099, 1.27), glass(0.071, 1.27), aqua, undefined, 0.62)
  b.box(0, 0.929, 0.975, 0.089, 0.042, 0.012, red)
  for (let j = 0; j < 7; j++) {
    const z = -0.073 - j * 0.065,
      y = 0.795 + Math.max(0, j - 2) * 0.023 + j * 0.004
    b.beam([-0.166, y, z], [0.166, y, z], 0.038, ink, 10)
    b.beam([-0.162, y + 0.034, z], [0.162, y + 0.034, z], 0.011, dark, 7)
  }
  b.drum(0, 0.973, 0.406, 0.083, 0.024, iron, 14)
  b.drum(0, 0.997, 0.406, 0.057, 0.008, edge, 12)
  b.box(0, 1.005, 0.406, 0.064, 0.009, 0.02, dark)
  b.box(0, 1.002, 0.399, 0.025, 0.013, 0.029, white)
}
