import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { pi, sides } from './village-kit.ts'

export interface Solid {
  x: number
  z: number
  w: number
  d: number
  h: number
  round: boolean
}

export const bridges = [-18, 0, 18]

// One painted surface for paths, cobbles, water and contact shadows. It stays
// sharp even when looking down on the whole town from the plane.
export function makeGround(season: number, solids: Solid[], random: () => number) {
  const size = 112
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const c = canvas.getContext('2d')!
  c.translate(1024, 1024)
  c.scale(2048 / size, 2048 / size)
  function rect(color: string, x: number, z: number, w: number, d: number, corner = 0) {
    c.fillStyle = color
    if (!corner) return c.fillRect(x - w / 2, z - d / 2, w, d)
    c.beginPath()
    c.roundRect(x - w / 2, z - d / 2, w, d, corner)
    c.fill()
  }
  function disk(color: string, x: number, z: number, w: number, d = w) {
    c.beginPath()
    c.ellipse(x, z, w / 2, d / 2, 0, 0, pi * 2)
    c.fillStyle = color
    c.fill()
  }

  const winter = season === 0
  rect(['#dfedff', '#a8dd8b', '#92d084', '#ffc069'][season], 0, 0, size, size)
  for (let i = 0; i < 1500; i++) {
    const r = random() * 2 + 0.3
    disk(i % 2 ? '#ffffff28' : '#6460a309', random() * size - 56, random() * size - 56, r, r * 0.8)
  }
  // Loop road. Dashes and crossing stripes run in both directions.
  for (const [width, color] of [
    [6.5, '#fff6db'],
    [5.9, '#8194bc'],
    [5.5, '#9eb5d4'],
  ] as const) {
    for (const s of sides) {
      rect(color, 18 * s, 0, width, 36 + width, width / 2)
      rect(color, 0, 18 * s, 36 + width, width, width / 2)
    }
  }
  for (let i = 0; i < 4; i++) {
    c.rotate(pi / 2)
    for (let x = -15; x <= 15; x += 2.5) if (Math.abs(x) > 2) rect('#ffe5a0', x, 18, 1.35, 0.15)
    for (let z = 15.9; z < 20.6; z += 0.7) rect('#f1f8ff', 0, z, 3.9, 0.34)
    for (let x = -15; x <= 15; x += 1.6) {
      for (const z of [14.9, 21.1]) rect('#f46c72', x, z, 0.8, 0.26)
    }
  }
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 2; j++)
      rect((i + j) % 2 === 0 ? '#3d4370' : '#f5ffff', 15.25 + 0.5 * i, 11.75 + 0.5 * j, 0.5, 0.5)
  }

  // The paths meet at a peppermint mosaic around the tree.
  const path = winter ? '#c1d9fa' : '#f2d896'
  for (const [width, color] of [
    [5, '#fff4e6'],
    [4.6, path],
  ] as const) {
    for (const s of sides) rect(color, 0, 6 * s, 26, width, 0.75)
    rect(color, 0, 0, width, 29.5)
    rect(color, 0, 0, 29.5, width)
    rect(color, 30, 0, 18, width)
    disk(color, 0, 0, 13 + width)
  }
  for (let j = -11; j <= 11; j++) {
    for (let i = -10; i <= 10; i++) {
      const x = (i + (j % 2) * 0.5) * 1.26,
        z = j * 1.24
      if (
        Math.hypot(x, z) > 8 &&
        (Math.abs(x) > 1.47 || Math.abs(z) > 14) &&
        Math.abs(z) > 1.47 &&
        Math.abs(Math.abs(z) - 6) > 1.6
      )
        continue
      rect(random() > 0.33 ? '#ffffff33' : '#ffffff66', x, z, 1.18, 1.16, 0.08)
    }
  }
  for (const [d, color] of [
    [10, '#fff9e2'],
    [9.6, '#85c5f6'],
    [8, '#ebfaff'],
    [7.6, '#b7e5ef'],
  ] as const) {
    disk(color, 0, 0, d)
  }
  for (let i = 0; i < 32; i++) {
    c.rotate(pi / 16)
    c.save()
    c.translate(0, 4.4)
    c.rotate(pi / 4)
    rect(i % 2 ? '#ffeda9' : '#fff', 0, 0, 0.35, 0.35)
    c.restore()
  }

  const water = c.createLinearGradient(27, 0, 34, 0)
  ;['#31aece', '#54e0e2', '#309de5', '#55dfec', '#27afcc'].forEach((col, i) => water.addColorStop(i / 4, col))
  rect(winter ? '#ffffff' : '#fff0bd', 30.5, 0, 8.3, size)
  c.fillStyle = water
  c.fillRect(27, -56, 7, size)
  for (let i = 0; i < 560; i++) {
    rect('#eeffff59', 27.5 + 6 * random(), 112 * random() - 56, 0.12 + 0.85 * random(), 0.04 + random() * 0.12, 0.08)
  }
  for (const z of bridges) rect('#285b9755', 30.8, z - 0.3, 7.5, 4.5, 0.4)

  // Ground footprints and short cast shadows, aligned to the afternoon sun.
  for (const { x, z, w, d, h, round } of solids) {
    if (round) {
      c.save()
      c.translate(x, z)
      c.rotate(-0.74)
      disk('#4455a428', h * 0.33, 0, w + h * 0.7, d)
      c.restore()
      disk('#53489a24', x, z, w * 1.2, d * 1.2)
      disk('#3e4c962c', x, z, w * 0.98, d * 0.98)
    } else {
      rect('#4a53a426', x + 0.24 * h, z - 0.22 * h, w + 0.48 * h, d + 0.44 * h, 0.55)
      rect('#4a53a41a', x, z, w + 1.1, d + 1.1, 0.6)
      rect('#4a53a435', x, z, w + 0.5, d + 0.5, 0.23)
    }
  }
  for (let i = 0; i < 5300; i++) {
    const x = random() * size - 56
    if (x < 27 || x > 34) disk('#ffffff9a', x, random() * size - 56, 0.04 + random() * 0.12)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  const land = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map }))
  land.rotation.x = -pi / 2
  land.position.y = -0.015
  return land
}
