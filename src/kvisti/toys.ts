import { Figure } from './people-mesh.ts'
import { Kit, gold, sides, snow } from './village-kit.ts'

export function vehicle(air: boolean) {
  const b = new Figure()
  const body = b.joint(null, 0, 0, 0)
  const red = '#ff3959',
    yellow = '#ffba21',
    white = '#fff6db',
    tire = '#282340',
    blue = '#4799f3'
  const main = air ? yellow : red
  const rotor = b.joint(body, 0, 0.81, 1.56)
  b.box(body, main, 0, 0.56, 0, air ? 1.18 : 1.55, 0.53, 2.52, 0.23)
  b.box(body, white, 0, 0.36, 0, air ? 1.16 : 1.59, 0.13, 2.41, 0.06)
  b.box(body, tire, 0, 0.82, -0.1, 0.98, 0.12, 1.14, 0.055)
  b.box(body, air ? red : blue, 0, 1, -0.54, 0.87, 0.46, 0.24, 0.1, 0, -0.17)
  const wheels: (typeof body)[] = []
  for (const s of [-1, 1]) {
    b.box(body, white, 0.14 * s, 0.826, 0.8, 0.125, 0.02, 0.65)
    if (air) {
      b.box(body, main, 1.25 * s, 0.65, 0.25, 1.94, 0.18, 0.81, 0.085, 0.09 * s)
      b.box(body, red, 2.19 * s, 0.74, 0.25, 0.25, 0.19, 0.82, 0.09, 0.09 * s)
      b.box(body, white, 1.97 * s, 0.73, 0.25, 0.14, 0.192, 0.815, 0.08, 0.09 * s)
      b.box(body, main, 0.52 * s, 0.87, -1.17, 0.92, 0.16, 0.41, 0.075, 0.05 * s)
      b.box(rotor, tire, 0, 0.81 + 0.49 * s, 1.56, 0.14, 0.9, 0.09, 0.04, -0.05)
      b.box(rotor, red, 0, 0.81 + 0.88 * s, 1.56, 0.147, 0.14, 0.1, 0.036, -0.05)
    } else {
      b.box(body, red, 0.67 * s, 0.78, -0.13, 0.22, 0.33, 1.84, 0.105)
      b.box(body, '#98eeff', 0.78 * s, 1, 0.43, 0.21, 0.15, 0.13, 0.06)
      b.box(body, white, 0.48 * s, 0.59, 1.245, 0.32, 0.2, 0.11, 0.05)
      b.box(body, '#ffc725', 0.48 * s, 0.56, -1.249, 0.37, 0.19, 0.1, 0.045)
      b.star(body, yellow, 0.11 * s, 0.91, -1.01, 0.22)
      for (const end of [-1, 1]) {
        const wheel = b.joint(body, s * 0.75, 0.335, end * 0.771)
        wheels.push(wheel)
        b.oval(wheel, tire, s * 0.75, 0.335, end * 0.771, 0.39, 0.69, 0.69)
        b.oval(wheel, white, s * 0.895, 0.335, end * 0.771, 0.169, 0.418, 0.418)
        b.box(wheel, blue, s * 0.975, 0.335, end * 0.771, 0.042, 0.244, 0.114, 0.021)
      }
    }
  }
  if (air) {
    b.box(body, red, 0, 1.19, -1.06, 0.17, 0.93, 0.49, 0.08, 0, -0.4)
    b.oval(body, red, 0, 0.68, 1.14, 1.08, 0.96, 0.78)
    b.oval(rotor, white, 0, 0.81, 1.56, 0.28, 0.28, 0.3)
  } else {
    b.box(body, tire, 0, 0.52, 1.27, 0.41, 0.1, 0.06, 0.03)
    b.box(body, white, 0, 0.5, -1.265, 0.41, 0.15, 0.06, 0.03)
    b.box(body, '#6adaf6', 0, 1, 0.538, 1.19, 0.36, 0.11, 0.045, 0, -0.39)
  }
  return {
    ...b.finish(),
    animate(t: number, speed: number) {
      rotor.rotation.z = t * 35
      for (const w of wheels) w.rotation.x += speed * 0.4
    },
  }
}

export function wrapped() {
  const b = new Figure(),
    base = b.joint(null, 0, 0, 0)
  b.box(base, '#ef3973', 0, 0.46, 0, 0.91, 0.87, 0.91, 0.105)
  b.box(base, '#ff6e94', 0, 0.81, 0, 0.997, 0.25, 0.997, 0.07)
  for (const s of sides) {
    b.box(base, '#ffd43c', 0, 0.5, 0, s === 1 ? 0.18 : 1, 0.944, s === 1 ? 1 : 0.18, 0.04)
    b.oval(base, '#ffba33', s * 0.176, 1.015, 0, 0.45, 0.196, 0.24, s * 0.56)
    b.oval(base, '#ff6178', s * 0.2, 1.027, 0, 0.244, 0.083, 0.262, s * 0.56)
  }
  b.oval(base, '#ffdd4a', 0, 1.021, 0, 0.244, 0.219, 0.274)
  b.star(base, '#fff8df', 0, 0.468, 0.513, 0.461)
  return b.finish()
}

export function gate() {
  const b = new Kit()
  for (const s of sides) {
    for (let i = 0; i < 8; i++) b.box(i % 2 ? 0xff4161 : snow, 2.9 * s, (i + 0.5) * 0.51, 0, 0.28, 0.52, 0.31)
    b.shape('star', gold, 2.9 * s, 4.46, 0, 1.25, 1.25, 0.42)
  }
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 2; j++)
      b.box((i + j) % 2 ? 0x362b64 : snow, (i - 7.5) * 0.36, 3.51 + 0.36 * j, 0, 0.36, 0.36, 0.14)
  return b.finish()
}
