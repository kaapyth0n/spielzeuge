import * as T from 'three'
import { glints, trackX } from './sleeve-details'
import { label, print } from './night-forge'

// A raking light runs across the same physical objects as in the close-up.
// The tiny traces on the paper are bound to their local coordinates.
export function lamplight(table: T.Group, surface: T.ShaderMaterial, id: number) {
  const fall = surface.uniforms.raking.value as T.Vector3
  const soft = print(512, 512, (c) => {
    const tint = c.createRadialGradient(256, 256, 1, 256, 256, 256)
    tint.addColorStop(0, '#ffecb688')
    tint.addColorStop(0.31, '#ffcd8236')
    tint.addColorStop(0.85, '#ffa35c0e')
    tint.addColorStop(1, '#ffce6800')
    c.fillStyle = tint
    c.fillRect(0, 0, 512, 512)
  })
  const flat: [number, number, number] = [-Math.PI / 2, 0, 0]
  const flare = label(table, soft, [0, 3.54, 0], 14, 18, flat)
  flare.material.blending = T.AdditiveBlending
  flare.renderOrder = 1
  const details = glints[id].map(([x, y, z], i) => {
    const trace = print(320, 320, (c) => {
      c.translate(160, 160)
      c.lineCap = c.lineJoin = 'round'
      c.lineWidth = 7
      c.strokeStyle = '#ffe593'
      c.fillStyle = '#ffdb75'
      c.shadowColor = '#ef772aff'
      c.shadowBlur = 17
      const draw = (s: string) => c.stroke(new Path2D(s))
      switch (2 * id + i) {
        case 0:
          c.rotate(-0.43)
          draw('M-80 109 Q-58 24 48 -100 M-44 133 Q-19 27 82 -88')
          break
        case 1:
          c.rotate(-0.31)
          draw('M-62 -11 L63 -11 M-46 6 L3 6 M29 10 L48 10')
          break
        case 2:
          c.strokeStyle = '#8c3424'
          c.lineWidth = 12
          c.globalAlpha = 0.72
          draw('M-85 67 A109 109 0 1 1 58 86')
          break
        case 3:
          draw('M-43 92 L-24 47 L-35 22 L12 1 L22 -26 L10 -55 L39 -96')
          break
        case 4:
          c.rotate(-0.39)
          c.fillStyle = '#c92665'
          c.fill(
            new Path2D('M-91 1 Q-30 -57 0 -33 Q27 -63 91 0 Q38 -9 0 0 Q-38 -9 -91 1 M-74 7 Q0 93 76 9 Q0 21 -74 7')
          )
          break
        case 5:
          for (const x of [-39, 39]) {
            c.beginPath()
            c.arc(x, 0, 17, 0, Math.PI * 2)
            c.fill()
          }
          break
        case 6:
          c.fill(new Path2D('M0 -108 Q5 -3 81 0 Q5 4 0 106 Q-4 3 -84 0 Q-6 -4 0 -108'))
          break
        case 7:
          c.rotate(-0.33)
          draw('M0 0 C155 -135 155 135 0 0 C-155 -135 -155 135 0 0')
          break
        case 8:
          c.lineWidth = 3.5
          draw('M-64 118 L-90 46 L-45 16 L-48 -35 L-19 -58 M-47 16 L8 -8')
          break
        case 9:
          c.strokeStyle = '#66dcff'
          c.lineWidth = 11
          c.rotate(0.23)
          c.setLineDash([25, 19])
          draw('M-92 35 L95 -17')
          break
        case 10:
          draw('M-81 -79 L-95 -24 L-49 -48')
          break
        case 11:
          c.lineWidth = 4
          for (let j = 0; j < 2; j++)
            for (let n = 0; n < 28; n++) {
              const amp = Math.sin(n * 0.46 + j * 3.1) * 12 + 15
              c.fillRect(-134 + n * 10, j * 65 - 37 - amp, 5, 2 * amp)
            }
          break
      }
    })
    const width = id === 5 ? 4.7 : 5.8
    const detail = label(table, trace, [x, y + 0.055, z], width, width, flat)
    detail.renderOrder = 2
    const glint = label(table, soft, [x, y + 0.071, z], 3.7, 3.7, flat)
    glint.renderOrder = 1
    glint.material.blending = T.AdditiveBlending
    return { detail, glint, x, z }
  })
  let offset = 0
  return (value: number | undefined, dt: number, snap: boolean) => {
    const active = value !== undefined
    const desired = trackX(value ?? 50)
    offset += (desired - offset) * (snap ? 1 : 1 - Math.exp(-dt * 17))
    const turn = offset * 0.008
    table.rotation.y = -0.086 + turn
    table.position.x = 1 - offset * 0.055
    let shift = 0
    for (const { detail, glint, x, z } of details) {
      const dx = x - offset
      const amount = Math.exp(-0.145 * dx * dx)
      shift += amount * z
      detail.visible = glint.visible = active
      detail.material.opacity = 0.078 + 0.921 * amount
      glint.material.opacity = 0.36 + 0.51 * amount
    }
    const shade = flare.position.set(offset, 3.5, shift)
    flare.visible = active
    table.updateMatrix()
    if (active) {
      fall.copy(shade).applyMatrix4(table.matrix)
      fall.set(fall.x, fall.z, 1)
    } else fall.set(0, 0, 0)
    return offset
  }
}
