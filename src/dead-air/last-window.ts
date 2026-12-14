import * as T from 'three'
import {
  Stage,
  harbour,
  paper,
  print,
  light,
  metal,
  decal,
  ink,
  pitch,
  pearl,
  cherry,
  teal,
  gold,
  pink,
  ease,
} from './cut-places-kit'
import { rng } from './engine'

// The bus never changes position. The dolly follows a single ticket to
// the second cup. The far version leaves its handle missing on purpose.
export function lastWindow(scene: T.Scene, camera: T.PerspectiveCamera, near: boolean) {
  const s = new Stage(scene, camera)
  const { wet } = harbour(s, true)
  const frame = s.pivot(scene)
  const steel = metal(0x444058)
  const warm = light(0xffc284),
    luminous = light(teal)
  // The curved enamel window surround and the rubber gasket.
  for (const x of [-1.12, 1.12]) {
    s.box(frame, x, 1, -0.28, 0.17, 3, 0.105, steel, 0.025)
    s.box(frame, x + Math.sign(x) * 0.04, 1, -0.222, 0.12, 3, 0.055, ink, 0.022)
    s.box(frame, x - Math.sign(x) * 0.087, 1, -0.32, 0.018, 3, 0.024, 0x0d0a11)
    s.box(frame, x - Math.sign(x) * 0.083, 1, -0.219, 0.004, 3, 0.006, warm)
    for (const y of [0.5, 0.63, 1.16, 1.29]) s.drum(frame, x, y, -0.185, 0.009, 0.014, steel)
  }
  s.box(frame, 0, 1.555, -0.284, 5, 0.31, 0.117, pitch, 0.024)
  s.box(frame, 0, 1.39, -0.224, 5, 0.025, 0.085, steel, 0.009)
  s.box(frame, 0, 1.36, -0.23, 5, 0.006, 0.02, warm)
  s.box(frame, 0, 0.115, -0.32, 5, 0.66, 0.102, ink, 0.025)
  s.box(frame, 0, 0.479, -0.32, 5, 0.054, 0.1, steel, 0.009)
  s.box(frame, 0, 0.43, -0.216, 5, 0.011, 0.015, pink)
  s.box(frame, 0, 0.318, -0.016, 4, 0.055, 0.59, 0x5c3041, 0.014)
  s.box(frame, 0, 0.314, 0.267, 4, 0.029, 0.045, steel, 0.009)
  s.box(frame, 0, 0.339, 0.269, 4, 0.003, 0.022, 0xd97550)
  for (const x of [-0.79, 0.82]) {
    const dir = Math.sign(x)
    const rail = s.pivot(frame, x, 0.4, 0.32)
    rail.rotation.z = dir * 0.076
    s.drum(rail, 0, 0.31, 0, 0.019, 2.4, metal(gold), false)
    for (const y of [0.12, 0.51, 0.86]) {
      s.drum(rail, 0, y, 0, 0.023, 0.052, pitch, false)
      s.drum(rail, 0, y + 0.021, 0, 0.024, 0.004, luminous, false)
    }
    for (const [z, y] of [
      [0.06, -0.13],
      [0.35, -0.18],
    ]) {
      const seat = s.pivot(frame, x - dir * 0.08, y, z)
      seat.rotation.z = dir * 0.12
      s.box(seat, 0, 0, 0, 0.49, 0.93, 0.1, ink, 0.049)
      s.box(seat, 0, 0.025, 0.03, 0.454, 0.84, 0.105, 0x872145, 0.052)
      s.box(seat, 0, 0.33, 0.06, 0.43, 0.22, 0.11, 0xac3050, 0.045)
      for (const d of [-1, 1]) s.box(seat, d * 0.166, 0.325, 0.116, 0.002, 0.138, 0.002, 0xec985a)
    }
  }
  const tag = paper(512, 198, (c) => {
    c.fillStyle = '#ffbb6d'
    c.fillRect(0, 0, 512, 198)
    c.fillStyle = '#1b1330'
    c.fillRect(6, 6, 500, 186)
    print(c, '07', 109, 104, 144, '#ffb474')
    print(c, '18 : 00', 347, 80, 54, '#ffc794')
    print(c, '2089', 347, 137, 29, '#57fbf9')
    c.fillStyle = '#10062180'
    for (let x = 0; x < 512; x += 5) c.fillRect(x, 0, 1.8, 198)
    for (let y = 0; y < 198; y += 5) c.fillRect(0, y, 512, 1.6)
  })
  s.box(frame, -0.66, 1.2, -0.192, 0.43, 0.183, 0.076, pitch, 0.016)
  s.face(frame, -0.66, 1.2, -0.153, 0.4, 0.154, decal(tag))
  s.spark(frame, -0.7, 1.2, -0.136, 0.57, 0.45, gold, 0.34)
  // Vessel and signal lamp beyond the pane.
  const sea = paper(1536, 512, (c) => {
    const r = rng(89)
    const sky = c.createLinearGradient(0, 0, 0, 512)
    sky.addColorStop(0, '#562d64')
    sky.addColorStop(0.55, '#1b2457')
    sky.addColorStop(1, '#0e2240')
    c.fillStyle = sky
    c.fillRect(0, 0, 1536, 512)
    for (let i = 0; i < 3200; i++) {
      const x = r() * 1536,
        y = r() * 512
      c.fillStyle =
        Math.abs(x - 847) < r() * (57 + y * 0.24)
          ? i % 2
            ? '#ff8b67'
            : '#ffce87'
          : ['#724075', '#418ab4', '#e66b9961', '#1c324f'][i % 4]
      c.fillRect(x, y, 1 + r() * 23 + y * 0.029, 1 + r() * 4)
    }
  })
  const surface = s.face(scene, 0, 0.353, -3.82, 11, 5.6, decal(sea))
  surface.rotation.x = -Math.PI * 0.5
  const boat = s.pivot(scene, 0.56, 0.47, -2.16)
  s.box(boat, 0, 0, 0, 0.98, 0.12, 0.19, ink, 0.043)
  s.box(boat, 0, 0.036, 0.106, 0.98, 0.019, 0.01, cherry)
  s.box(boat, 0.18, 0.099, 0, 0.38, 0.144, 0.179, 0x563054, 0.015)
  for (let j = 0; j < 4; j++) s.box(boat, 0.048 + j * 0.082, 0.118, 0.092, 0.057, 0.044, 0.008, warm)
  s.drum(boat, 0.25, 0.236, -0.03, 0.009, 0.31, ink, false)
  s.box(boat, 0.25, 0.35, 0, 0.148, 0.01, 0.018, ink)
  const beacon = light(0x8bf7ff)
  s.bead(boat, 0.25, 0.394, 0, 0.017, 0.017, 0.017, beacon)
  const flash = s.spark(boat, 0.25, 0.394, 0.021, 0.68, 0.68, teal, 0.6)
  // Two glazed mugs. A jagged gold seam goes around the repaired handle.
  const steam: T.Sprite[] = []
  for (const right of [false, true]) {
    const cup = s.pivot(frame, right ? 0.16 : -0.171, 0.347, right ? -0.025 : 0.014)
    const ceramic = metal(right ? 0xf9dfbb : 0x146ba2)
    s.shadow(cup, 0, 0.001, 0, 0.352, 0.328)
    s.drum(cup, 0, 0.089, 0, 0.087, 0.174, ceramic, false)
    s.drum(cup, 0, 0.178, 0, 0.082, 0.003, right && !near ? 0x91777a : 0x50201d, false)
    for (const y of [0.006, 0.17, 0.18])
      s.ring(cup, 0, y, 0, 0.085, y === 0.18 ? 0.006 : 0.002, y === 0.17 ? cherry : ceramic).rotation.x = Math.PI / 2
    if (!right || near) {
      s.ring(cup, right ? 0.092 : -0.092, 0.094, 0, 0.048, 0.012, ceramic).scale.y = 1.24
      for (let i = 0; i < 5; i++) steam.push(s.spark(cup, 0, 0.2, 0, 0.038, 0.12, pearl, 0.16))
    }
    for (const y of [0.036, 0.151]) {
      if (right) s.bead(cup, 0.087, y, 0, 0.006, 0.013, 0.013, near ? metal(gold) : 0x57364c)
    }
    if (!right) {
      const spoon = s.pivot(cup, 0.026, 0.174, 0)
      spoon.rotation.z = -0.29
      s.drum(spoon, 0, 0.054, 0, 0.0036, 0.11, steel, false)
      s.bead(spoon, 0, 0.106, 0, 0.006, 0.025, 0.003, steel)
    }
    // Five petals echo the pressed flower in Nika's studio.
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4
      s.bead(
        cup,
        0.018 * Math.sin(a),
        0.093 + 0.018 * Math.cos(a),
        0.086,
        0.007,
        0.013,
        0.001,
        right ? cherry : pearl
      ).rotation.z = -a
    }
    s.drum(cup, 0, 0.093, 0.088, 0.008, 0.003, 0xe4ac48)
  }
  const card = paper(640, 284, (c) => {
    const r = rng(2086)
    c.fillStyle = '#ffda91'
    c.fillRect(0, 0, 640, 284)
    c.fillStyle = '#bf3351'
    c.fillRect(7, 7, 626, 270)
    c.fillStyle = '#ffdea2'
    c.fillRect(12, 12, 616, 260)
    c.fillStyle = '#c73c53'
    c.fillRect(0, 214, 640, 32)
    print(c, '07', 139, 117, 185, '#392241')
    print(c, '2086', 346, 85, 58, '#be3452')
    print(c, '89.9', 346, 150, 33, '#402040')
    for (let i = 0; i < 54; i++) {
      c.fillStyle = '#462140'
      c.fillRect(478 + i * 2.35, 40, 0.5 + r() * 2, 146)
    }
    for (let y = 0; y < 284; y += 17) c.fillRect(445, y, 4, 8)
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = i % 2 ? '#752f3919' : '#fffde832'
      c.fillRect(r() * 640, r() * 284, 1 + r() * 3, 1 + r() * 2)
    }
  })
  const ticket = s.pivot(frame, -0.045, 0.763, -0.232)
  ticket.rotation.z = -0.11
  const back = s.box(ticket, 0, 0, 0, 0.329, 0.146, 0.002, 0xf6c289)
  back.castShadow = true
  s.face(ticket, 0, 0, 0.0013, 0.329, 0.146, decal(card))
  for (const x of [-0.111, 0.113]) {
    const tape = s.face(
      ticket,
      x,
      0.066,
      0.002,
      0.069,
      0.038,
      new T.MeshBasicMaterial({ color: 0xffe6c6, transparent: true, opacity: 0.66 })
    )
    tape.rotation.z = x > 0 ? -0.63 : 0.44
  }
  const lightIn = s.lamp(-0.4, 0.74, 0.34, 0xffbb78, 0.37)
  const lightOut = s.lamp(0.49, 0.88, -0.04, teal, 0.18)
  const glow = s.spark(frame, 0.22, 0.672, -0.155, 1.42, 0.97, 0xffad6b, 0.12)
  s.pack(frame)
  return (p: number, t: number) => {
    const u = ease(p, 0, 1)
    surface.position.x = 0.036 * Math.sin(t * 0.83)
    boat.position.y = 0.406 + 0.009 * Math.sin(t * 1.35)
    boat.rotation.z = Math.sin(t * 0.97) * 0.01
    flash.material.opacity = 0.3 + 0.23 * Math.cos(t * 2.1) + u * 0.54
    lightIn.intensity = 0.149 + u * 0.36
    lightOut.intensity = 0.14 + u * 0.13
    glow.material.opacity = 0.04 + u * 0.128
    wet.position.y = 2 - 0.031 * Math.sin(t * 0.24)
    for (const [i, sprite] of steam.entries()) {
      const f = (t * 0.321 + i * 0.2) % 1
      sprite.position.set(0.03 * Math.sin(f * 7 + i * 0.18), 0.18 + 0.26 * f, 0)
      sprite.material.opacity = 0.094 * Math.sin(f * 3.14)
    }
    const narrow = s.portrait
    const breathing = Math.sin(t * 0.53) * 0.008
    s.lens(
      [-0.041 + 0.094 * u + breathing, 0.706 - 0.08 * u, 1.28 + 0.28 * narrow - 0.21 * u],
      [0.003, 0.707 - 0.118 * u, -0.141],
      40,
      -0.008 + 0.01 * u
    )
  }
}
