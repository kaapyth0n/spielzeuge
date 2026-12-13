import {
  ShaderMaterial,
  PlaneGeometry,
  AdditiveBlending,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  type Scene,
} from 'three'
import { bell, clamp, mix, pose, ramp, towards, type Frame } from './actors-pose'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'

const prop = pose(
  [0, 17, -3, -56, 6, 9],
  [-52, -11, 21],
  [-19, 7, 5],
  [-25, 8, -17, -0.41, -1, -1, 42, 0.8],
  [18, 33, 12, 0.98, -1, -0.38, 34, 0.16],
  [-24, 1, 71, -59, -24, -17, -31],
  [29, 2, 61, -42, 17, 8, 36]
)
const seated = pose(
  [1, 17, 0, -39, -9, 4],
  [-6, -43, 26],
  [-7, -1, 3],
  [-30, 8, -6, -0.13, -1, -1, 47, 0.9],
  [6, 42, 37, 0.9, -1, -0.75, 18, 0.92],
  [-21, 0, 66, -61, -19, -6, -29],
  [29, 1, 49, -13, 36, 19, 44]
)
const kneeling = pose(
  [0, 46, -7, 11, 7, 0],
  [23, 18, 1],
  [28, 4, 0],
  [-21, 52, 34, -1, -1, -0.74, 16, 0.91],
  [26, 81, 18, 0.94, -1, -0.25, 4, 0.34],
  [-17, 0, 31, 0, -16, 0, -28],
  [18, 0, -45, 54, 24, 0, 26]
)
const offer = pose(
  [0, 45, -4, 12, -16, 1],
  [32, -36, -8],
  [12, 1, 0],
  [-21, 52, 34, -1, -1, -0.76, 16, 0.84],
  [4, 68, 59, 0.96, -1, -0.28, 12, 0.96],
  [-17, 0, 31, 0, -16, 0, -28],
  [18, 0, -45, 54, 24, 0, 26]
)

// The Warden's hand is palm up. All three heroes receive the tape with
// their near hand. Work in the same lane as the gameplay collision hulls.
export function risingAway(f: Fighter) {
  return f.id === 5 && !!f.graceSide && f.fall?.direction === f.graceSide
}
export function mercy(a: Frame, f: Fighter, t: number) {
  const boss = f.id === 5
  const lift = ramp(0, 19, t)
  const reach = ramp(14, 40, t)
  towards(a, boss ? prop : kneeling, lift)
  towards(a, boss ? seated : offer, reach)
  const d = Math.abs((f.graceX ?? f.x) - f.x) / 54
  const z = ((f.graceY ?? f.y) - f.y) / 17.28
  const distance = clamp(d * 0.5, 0.34, boss ? 0.647 : 0.79)
  const arm = a[4]
  const scale = boss ? 1.23 : 1
  const contact = ramp(19, 40, t)
  arm[0] = mix(arm[0], (14 + clamp(z * 50, -17, 17)) / scale, contact)
  arm[1] = mix(arm[1], (boss ? 72 : 79) / scale, contact)
  arm[2] = mix(arm[2], (distance * 100 - 6) / scale, contact)
  a[2][0] -= 13 * bell(1, 13, 28, t)
  a[2][0] += 10 * bell(29, 40, 52, t)
  a[2][1] += clamp(z * 38, -19, 19) * reach
  arm[7] = mix(arm[7], boss ? 0.79 : 0.28, ramp(42, 49, t))
  const thanks = ramp(54, 77, t)
  const bow = bell(57, 78, 101, t)
  const breath = Math.sin(t * 0.106) * thanks
  if (boss) {
    if (risingAway(f)) {
      // The throw left the Warden on the opposite side. Tuck both legs
      // in and turn on a braced elbow instead of mirroring a supine pose.
      const swivel = bell(0, 13, 27, t)
      a[0][1] += 6 * swivel
      a[1][0] += 19 * swivel
      a[2][0] += 21 * swivel
      a[5][2] -= 36 * swivel
      a[6][2] -= 26 * swivel
      a[5][1] += 18 * swivel
      a[6][1] += 7 * swivel
      a[5][3] += 47 * swivel
      a[6][3] += 37 * swivel
    }
    arm[2] -= 21 * thanks
    arm[1] -= 22 * thanks
    arm[0] += 7 * thanks
    arm[7] -= 0.52 * thanks
    a[1][0] += 9 * thanks + breath
    a[2][0] += 14 * thanks + 14 * bow + 2 * breath
    a[2][1] += 11 * thanks
    a[2][2] -= 6 * bow
  } else {
    const take = ramp(49, 56, t)
    arm[2] -= take * 17
    arm[1] += take * 14
    a[1][0] -= take * 16
    a[2][0] += take * 6
    a[0][1] += take * 7 + breath
    a[1][1] += 51 * thanks
    a[2][0] += 24 * bow + breath
    a[2][1] += 8 * thanks
    a[2][2] -= 6 * bow
    a[3][0] += 17 * thanks
    a[3][1] += 31 * thanks
    a[3][2] -= 4 * thanks
    a[3][6] += 23 * thanks
    arm[2] -= 17 * thanks
    arm[1] += 5 * thanks + 2 * breath
    arm[0] -= 3 * thanks
    arm[7] -= 0.08 * thanks
  }
}

// One little translucent yellow data cassette, enamel label, two visible
// reels. Model at a slight tilt to expose the face to an orthographic camera.
function cassette() {
  const pos: number[] = [],
    cols: number[] = []
  const c = new Color()
  function quad(x: number, y: number, z: number, w: number, h: number, hex: number) {
    c.setHex(hex)
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      pos.push(x + u * w * 0.5, y + v * h * 0.5, z)
      cols.push(c.r, c.g, c.b)
    }
  }
  quad(0, -0.006, -0.005, 0.19, 0.124, 0x211428)
  quad(0, 0, 0, 0.183, 0.111, 0xffa02e)
  quad(0, 0.01, 0.002, 0.154, 0.075, 0xfffce0)
  quad(0, 0.003, 0.003, 0.135, 0.045, 0x311633)
  quad(0, -0.044, 0.003, 0.116, 0.016, 0xe6463d)
  for (const s of [-1, 1]) {
    quad(s * 0.044, 0.003, 0.004, 0.03, 0.03, 0x67fff4)
    quad(s * 0.044, 0.003, 0.005, 0.012, 0.014, 0x271531)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new Float32BufferAttribute(cols, 3))
  const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, toneMapped: false }))
  m.name = 'Transfer'
  m.renderOrder = 3
  m.visible = false
  return m
}

export function keepsake(scene: Scene) {
  const tape = cassette()
  const receive = new Vector3()
  const halo = new Mesh(
    new PlaneGeometry(0.89, 0.82),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { pulse: { value: 0 } },
      vertexShader: `varying vec2 p;
   void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;
   uniform float pulse;
   void main(){
     float d=length(p);
     float edge=pow(1.-smoothstep(.0,.99,d),3.);
     float trail=(1.-smoothstep(.0,.047,abs(p.y)))*(1.-smoothstep(.01,.94,d));
     float glint=(1.-smoothstep(.0,.037,abs(p.x)))*(1.-smoothstep(.04,.77,d));
     vec3 col=vec3(1.,.51,.1)*edge+vec3(1.,.96,.72)*(trail+glint)*pulse;
     gl_FragColor=vec4(col,.64);
   }`,
    })
  )
  halo.visible = false
  scene.add(tape, halo)
  function anchor(q: Vector3, r: Body, side: number) {
    const l = r.limbs[side === 1 ? 0 : 1]
    q.set(-l.s * 2.7, -6.66, 0).applyMatrix4(l.wrist.matrixWorld)
  }
  return {
    update(boss?: Fighter, source?: Body, recipient?: Body) {
      const t = boss?.graceBeat ?? 0
      halo.visible = tape.visible = !!(boss && source && recipient && t > 13)
      if (!boss || !source || !recipient || !tape.visible) return
      const side = boss.graceSide ?? boss.dir
      anchor(tape.position, source, side)
      anchor(receive, recipient, -side)
      tape.position.y += 0.078 + 0.065 * bell(10, 22, 36, t)
      receive.y -= 0.036
      tape.position.lerp(receive, ramp(44, 49, t))
      tape.position.z += 0.127 + 0.036 * ramp(54, 77, t)
      halo.position.copy(tape.position)
      halo.position.z -= 0.046
      halo.scale.setScalar(ramp(14, 24, t) * (0.69 + 0.51 * bell(35, 44, 52, t)))
      halo.material.uniforms.pulse.value = bell(35, 44, 52, t)
      tape.rotation.set(-0.37, 0.19 * side, side * (0.21 - 0.56 * ramp(18, 39, t) + 0.47 * ramp(44, 54, t)))
      tape.scale.setScalar(ramp(13, 20, t) * (1.03 + 0.16 * bell(39, 44, 51, t)))
    },
    dispose() {
      halo.removeFromParent()
      halo.geometry.dispose()
      halo.material.dispose()
      tape.removeFromParent()
      tape.geometry.dispose()
      tape.material.dispose()
    },
  }
}
