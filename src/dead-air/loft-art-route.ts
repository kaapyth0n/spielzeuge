import * as T from 'three'
import { Batch, sides, white, type Vec } from './architecture-mesh'
import { locals, roofs } from './loft-plan'
import { clamp, dist } from './port'
import { rng } from './engine'
import type { Tide } from './tide'

// The destination has four ordinary-looking navigation lights at rest.
// Pinning it on the chart turns them into luminous approach gates.
function approach(scene: T.Scene) {
  const b = new Batch()
  const baffle = (x: number, z: number, dx: number, dz: number) => {
    const at = (u: number, y: number): Vec => [x + dx * u, y, z + dz * u]
    const strip = (y: number, h: number, l: number, w: number, c: number) => {
      b.quad(at(l, y), at(l + w, y), at(l + w, y + h), at(l, y + h), white, undefined, c)
    }
    strip(0, 6.32, 0, 0.013, 0.78)
    strip(0, 6.32, 0.014, 0.028, 0.28)
    strip(0, 6.32, 0.044, 0.084, 0.072)
    strip(0.15, 0.16, 0.041, 0.44, 1)
    strip(0.39, 0.052, 0.041, 0.345, 0.789)
    for (let i = 0; i < 5; i++) {
      const lo = 0.051,
        hi = 0.228,
        y = 0.844 + i * 1.092
      b.quad(at(lo, y), at(hi, y + 0.511), at(hi, y + 0.72), at(lo, y + 0.173), white)
    }
  }
  for (const s of sides)
    for (const d of sides) {
      baffle(0.928 * s, 0.928 * d, -s, 0)
      baffle(0.928 * s, 0.928 * d, 0, -d)
    }
  const time = { value: 0 }
  const signal = new T.Mesh(
    b.finish(),
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  signal.material.forceSinglePass = true
  signal.material.onBeforeCompile = (shader) => {
    shader.uniforms.guideTime = time
    shader.vertexShader =
      'varying float pilotAltitude;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      pilotAltitude=position.y;
    `
      )
    shader.fragmentShader =
      'varying float pilotAltitude;uniform float guideTime;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float cycle=.5+.5*cos(pilotAltitude*2.7+guideTime*4.8);
      diffuseColor.a*= (.56+.44*cycle)*(1.-smoothstep(3.,6.32,pilotAltitude));
      #include <opaque_fragment>
    `
      )
  }
  signal.renderOrder = 2
  signal.layers.set(2)
  scene.add(signal)
  return (g: Tide, t: number) => {
    const { loft, p } = g,
      mail = p.loft.mail
    const id = loft.selected >= 0 ? loft.selected : mail >= 0 ? locals[(mail + 1) % locals.length].roof : -1
    const r = roofs[id]
    signal.visible = !!(loft.active && r && id !== loft.roof && dist(p, r) < 110)
    if (!signal.visible) return
    time.value = t
    signal.position.set(r.x, r.y + 0.054, r.z)
    signal.scale.set(r.a, 1, r.b)
    signal.material.color.setHex(mail >= 0 && id === locals[(mail + 1) % locals.length].roof ? 0xffbe48 : 0x7affec)
    signal.material.opacity = clamp(dist(p, r) / 11, 0.13, 1)
  }
}

// Flecks of rain suspended in each brief tailwind make a successful gate
// distinguishable from a near miss, including when flying into the sun.
function slipstream(scene: T.Scene) {
  const b = new Batch(),
    r = rng(731)
  const point = (a: number, radius: number, z: number): Vec => [Math.cos(a) * radius, Math.sin(a) * radius, z]
  for (let i = 0; i < 48; i++) {
    const a = r() * Math.PI * 2,
      l = 0.24 + r() * 0.94,
      rad = 1.647 + r() * 0.96,
      z = 6 * r() - 2
    b.quad(
      point(a, rad, z),
      point(a + 0.0109, rad, z),
      point(a + 0.005, rad, z - l),
      point(a + 0.003, rad, z - l),
      white
    )
  }
  const spray = new T.Mesh(
    b.finish(),
    new T.MeshBasicMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      depthWrite: false,
    })
  )
  spray.material.forceSinglePass = true
  spray.layers.set(2)
  scene.add(spray)
  return (g: Tide) => {
    const { loft, p, leap } = g
    spray.visible = loft.active && loft.gliding && loft.flare > 0.02
    if (!spray.visible) return
    const t = 1 - clamp(loft.flare / 0.72, 0, 1)
    spray.position.set(p.x, leap.y + 1.32, p.z)
    spray.rotation.set(0, p.yaw, t * 0.25, 'YXZ')
    spray.scale.set(1 + t * 0.68, 1 + t * 0.68, 0.55 + t * 1.34)
    spray.material.color.setHex(loft.push > 0 ? 0xffc260 : 0x7ef6ff)
    spray.material.opacity = Math.min(t * 5, 1) * (1 - t) ** 1.39 * 0.66
  }
}

export function approachLights(scene: T.Scene, reduced: boolean) {
  const beacon = approach(scene)
  const droplets = reduced ? undefined : slipstream(scene)
  return (g: Tide) => {
    beacon(g, reduced ? 0 : g.p.clock)
    droplets?.(g)
  }
}
