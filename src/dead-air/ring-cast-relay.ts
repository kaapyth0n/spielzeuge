import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Matrix4,
  Mesh,
  ShaderMaterial,
  Vector3,
  type Scene,
} from 'three'
import { clamp, ramp } from './actors-pose'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'

type Point = [number, number, number]

// Two ceramic covers with inset copper windings on a shoulder-mounted
// generator. The outer cover blows off at overload. The live coil goes dark
// and comes loose only when the Warden actually hits the quay.
function casing(core: boolean) {
  const pos: number[] = [],
    paint: number[] = []
  const dye = new Color()
  function quad(a: Point, b: Point, c: Point, d: Point, rgb: number, filament = 0) {
    dye.setHex(rgb)
    for (const p of [a, b, c, a, c, d]) {
      pos.push(...p)
      paint.push(dye.r, dye.g, dye.b, filament)
    }
  }
  function rim(r: number, z: number, R: number, Z: number, rgb: number, light = 0, count = 12, skip = 0) {
    const point = (i: number, r: number, z: number): Point => [
      r * Math.sin((Math.PI * (i + 0.5) * 2) / count),
      r * Math.cos((Math.PI * (i + 0.5) * 2) / count),
      z,
    ]
    for (let i = 0; i < count; i++) {
      if (skip && i % skip === 0) continue
      quad(point(i, r, z), point(i + 1, r, z), point(i + 1, R, Z), point(i, R, Z), rgb, light)
    }
  }
  const ink = 0x130e21,
    bronze = 0xad482e,
    brass = 0xffaa47
  if (core) {
    rim(0, -0.076, 0.164, -0.076, ink)
    rim(0.164, -0.076, 0.168, 0.002, 0x354365)
    rim(0.168, 0.002, 0.121, 0.016, bronze)
    rim(0.157, 0.012, 0.137, 0.018, brass, 0, 24, 3)
    rim(0.123, 0.023, 0, 0.023, ink)
    rim(0.11, 0.027, 0.069, 0.028, 0xef334b, 1, 18, 6)
    rim(0.061, 0.032, 0, 0.035, 0xffb565, 1.2, 8)
    quad([-0.123, 0.115, -0.04], [-0.221, 0.371, -0.04], [-0.081, 0.279, -0.032], [0.019, 0.096, -0.031], ink)
    quad([-0.121, 0.137, -0.025], [-0.193, 0.327, -0.02], [-0.092, 0.27, -0.017], [-0.041, 0.133, -0.015], brass, 0.55)
  } else {
    rim(0.072, -0.021, 0.18, -0.021, ink)
    rim(0.18, -0.021, 0.195, 0.02, ink)
    rim(0.195, 0.02, 0.168, 0.049, brass, 0.11)
    rim(0.168, 0.049, 0.05, 0.058, 0x641d2f)
    rim(0.158, 0.06, 0.099, 0.063, 0xd64623, 0, 12, 4)
    rim(0.117, 0.065, 0.092, 0.068, 0xffae3e, 0.44, 18, 3)
    rim(0.078, 0.06, 0.065, 0.08, ink)
    rim(0.065, 0.08, 0, 0.08, 0x193452)
    rim(0.046, 0.082, 0, 0.082, 0x5effee, 1)
    quad([-0.091, 0.153, 0.008], [-0.115, 0.33, 0.017], [0.038, 0.26, 0.019], [0.081, 0.14, 0.012], 0xd94725)
    quad([-0.063, 0.197, 0.025], [-0.088, 0.302, 0.027], [0.032, 0.245, 0.023], [-0.043, 0.219, 0.026], brass)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(pos, 3))
  g.setAttribute('paint', new Float32BufferAttribute(paint, 4))
  g.computeVertexNormals()
  return g
}

export function relay(scene: Scene, body: Body, f: Fighter, reduced: boolean) {
  const geometry = [casing(false), casing(true)]
  const parts = [-1, 1].flatMap((side) =>
    geometry.map((g, index) => {
      const material = new ShaderMaterial({
        side: DoubleSide,
        uniforms: { power: { value: 1 } },
        vertexShader: `
        attribute vec4 paint;
        varying vec4 pigment;
        varying vec3 n;
        void main(){
          pigment=paint;
          n=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader: `
        uniform float power;
        varying vec4 pigment;
        varying vec3 n;
        void main(){
          vec3 a=normalize(n)*(gl_FrontFacing?1.:-1.);
          float key=smoothstep(-.18,.12,dot(a,vec3(-.6,.57,.53)));
          float edge=1.-abs(a.z);
          vec3 color=pigment.rgb*(vec3(.31,.24,.46)+key*.71);
          color+=edge*edge*vec3(.43,.11,.21);
          color*=.32+.68*smoothstep(.01,.56,power);
          color+=power*pigment.a*(pigment.rgb+vec3(.42,.21,.23));
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`,
      })
      const plate = new Mesh(g, material)
      scene.add(plate)
      return { plate, side, core: !!index }
    })
  )
  const anchor = new Vector3(),
    rotation = new Matrix4()
  return {
    draw(t: number, offset: number) {
      const overload = f.breach
      const death = f.fall
      const landed = death && f.death >= death.duration
      for (const { plate, side, core } of parts) {
        const blow = overload && !core
        const dropped = !!blow || !!landed
        plate.visible = !dropped || !reduced
        if (!plate.visible) continue
        const s = f.swing
        const load = s ? ramp(0, s.wind, s.tick) * (1 - ramp(s.wind, s.wind + 9, s.tick)) : 0
        const voltage = core && f.fury ? 1.17 + 0.27 * Math.sin(t * 0.23) : 0.61
        const size = body.root.scale.x
        plate.scale.setScalar(size)
        if (!dropped) {
          anchor.set(side * (core ? 32 : 34), 31, -10)
          plate.position.copy(anchor).applyMatrix4(body.chest.matrixWorld)
          plate.quaternion.setFromRotationMatrix(rotation.extractRotation(body.chest.matrixWorld))
          plate.rotateY(side * 1.52)
          plate.rotateZ(-side * 0.18)
          plate.material.uniforms.power.value = voltage + load * 0.91
          continue
        }
        const age = blow ? t - overload!.tick : f.death - death!.duration
        const origin = blow ? overload!.x - offset : f.x
        const floor = blow ? overload!.y : f.y
        const high = blow ? 1.58 : 0.24
        const span = blow ? 29 : 19
        const progress = clamp(age / span)
        const bounce = clamp((age - span) / 11)
        const rise = 4 * progress * (1 - progress) * (blow ? 0.61 : 0.32)
        const slide = progress + 0.29 * ramp(0, 1, bounce)
        const x = (origin - 320) / 54 + side * (0.21 + slide * (blow ? 1.32 : 0.81))
        plate.position.set(
          x,
          0.082 + high * (1 - progress) + rise + 0.142 * Math.sin(bounce * Math.PI),
          (floor - 269) / 17.28 + side * (0.173 + slide * 0.22)
        )
        plate.rotation.set(
          -1.57 + (1 - progress) * 5.82 * side,
          side * Math.PI * progress,
          side * (progress * 3.1 + bounce * 0.42),
          'YXZ'
        )
        plate.material.uniforms.power.value = voltage * (1 - ramp(0, 12, age))
      }
    },
    dispose() {
      for (const { plate } of parts) {
        plate.removeFromParent()
        plate.material.dispose()
      }
      for (const g of geometry) g.dispose()
    },
  }
}
