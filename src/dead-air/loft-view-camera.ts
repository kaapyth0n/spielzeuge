import * as T from 'three'
import { blocks, clamp, mix } from './port'
import { roofs } from './loft-plan'
import type { Tide } from './tide'

// The industrial skyline has two kinds of roof, the walkable terraces and
// the older towers with large heat exchangers on top.
const walls = blocks.map(({ x, z, h, w, d }, i) => ({
  x,
  z,
  top: roofs.find((q) => q.block === i)?.y ?? h + 2.46,
  a: w * 0.5 + 0.27,
  b: d * 0.5 + 0.27,
}))

export function clearance(g: Tide) {
  const { p, leap } = g
  let nearest = 12
  for (const a of walls) {
    if (a.top < leap.y + 0.93) continue
    nearest = Math.min(
      nearest,
      Math.hypot(Math.max(0, Math.abs(a.x - p.x) - a.a), Math.max(0, Math.abs(a.z - p.z) - a.b))
    )
  }
  return nearest
}

export function loftCamera(camera: T.PerspectiveCamera, reduced: boolean) {
  let weight = 0,
    flight = 0,
    lean = 0,
    run = 0,
    level = 0,
    zoom = 5.1,
    bank = 0
  const to = new T.Vector3(),
    eye = new T.Vector3(),
    target = new T.Vector3()
  return (g: Tide, pitch: number, dt: number, reset: boolean) => {
    const { loft, p, leap } = g
    const active = loft.active && !p.ride && !p.below && !p.room
    const blend = (a: number, b: number, k: number) => (reset ? b : mix(a, b, 1 - Math.exp(-dt * k)))
    weight = blend(weight, +active, active ? 10 : 13)
    if (!active && (weight < 0.009 || p.below || p.room || p.ride)) {
      weight = 0
      return
    }
    const s = Math.sin(p.bearing),
      c = Math.cos(p.bearing),
      portrait = clamp((1.29 - camera.aspect) * 1.32, 0, 1)
    flight = blend(flight, +(loft.gliding && active), 10.7)
    const velocity = clamp(g.speed / 14, 0, 1)
    run = blend(run, velocity, 6.6)
    const tilt = clamp(loft.bank, -0.86, 0.86)
    lean = blend(lean, reduced ? 0 : tilt, 9)
    level = blend(level, pitch, 13)
    bank = blend(bank, reduced ? 0 : clamp(loft.pitch, -0.48, 0.46), 7.52)
    const shift = (0.26 * (1 - flight) + lean * 0.36) * (1 - portrait * 0.76)
    const desired = (4.18 + flight * 0.93 + portrait * 1.58 + 0.29 * run) * g.cameraDistance
    let free = desired
    // Keep tips in frame in narrow streets. In the last few metres a soft
    // cutaway replaces the wall behind the lens, rather than looking almost
    // vertically down the player's spine.
    for (const a of walls) {
      if (a.top < leap.y + 0.77) continue
      const x = a.x - p.x,
        z = a.z - p.z
      if (Math.abs(x) > a.a + desired + 1 || Math.abs(z) > a.b + desired + 1) continue
      const u = -s + (c * shift) / desired || 0.00001,
        v = c + (s * shift) / desired || 0.00001
      const near = Math.max(x / u - Math.abs(a.a / u), z / v - Math.abs(a.b / v))
      const far = Math.min(x / u + Math.abs(a.a / u), z / v + Math.abs(a.b / v))
      if (near <= far && far >= 0) free = Math.min(free, Math.max(0, near - 0.365))
    }
    free = Math.max(free, 2.52 + flight * (1.71 + portrait * 0.84))
    zoom = reset || weight < 0.02 ? free : Math.min(free, blend(zoom, free, 4.57))
    const push = 1 - zoom / desired
    const lift = 2.57 + 1.191 * flight + 0.284 * portrait + 0.284 * run + push * 0.89
    const up = clamp(-level * 2.4, 0, 1)
    const above = clamp(lift + level * zoom * 0.87 - bank * 0.6, 2.15 - up * 1.28, 7.63)
    const ahead = 1.46 + flight * 0.58
    const fx = p.x + s * ahead + c * shift,
      fz = p.z - c * ahead + s * shift
    eye.set(p.x - s * zoom + c * shift, leap.y + above, p.z + c * zoom + s * shift)
    const fov = 56.5 + portrait * 14.64 + flight * 5.4 + push * 16 + run * 1.8
    // At arm's length the roof line would otherwise hide the landing.
    const bottom = Math.atan2(above, zoom) - Math.atan(Math.tan((fov * Math.PI) / 360) * 0.89)
    const aim = leap.y + 1.43 + up * 0.85 - 0.63 * push + 0.177 * flight + bank * 0.29
    target.set(fx, Math.min(aim, eye.y - Math.tan(bottom) * (zoom + ahead)), fz)
    if (weight < 0.996) {
      camera.getWorldDirection(to)
      to.multiplyScalar(zoom + ahead).add(camera.position)
      target.lerp(to, 1 - weight)
      camera.position.lerp(eye, weight)
    } else camera.position.copy(eye)
    camera.lookAt(target)
    camera.rotateZ(-lean * 0.076 * weight)
    camera.fov = mix(camera.fov, fov, weight)
    camera.updateProjectionMatrix()
  }
}

// Only cut the actual wall between pilot and lens. A narrow feather around
// the discontinuity avoids opaque strips across a wing when turning.
export function loftCut(group: T.Object3D) {
  const touched = new Set<T.Material>()
  const pilot = { value: new T.Vector4() }
  group.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh) || !(mesh.material instanceof T.MeshBasicMaterial)) return
    const m = mesh.material
    if (touched.has(m)) return
    touched.add(m)
    const previous = m.onBeforeCompile,
      key = 'flight-cut-' + m.customProgramCacheKey()
    m.customProgramCacheKey = () => key
    m.onBeforeCompile = (shader, r) => {
      previous.call(m, shader, r)
      shader.uniforms.pilot = pilot
      shader.vertexShader =
        'varying vec3 lot;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        lot=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>
      `
        )
      shader.fragmentShader =
        'varying vec3 lot;uniform vec4 pilot;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        if(pilot.w>.01&&cameraPosition.y>0.&&lot.y>pilot.y-.97){
          vec3 rel=lot-pilot.xyz;
          vec3 axis=cameraPosition-pilot.xyz;
          float u=dot(rel,axis)/max(.001,dot(axis,axis));
          if(pilot.w>2.&&length(rel)<2.78){
            // Aerial wires, festoon lights and other fine scenery passing
            // over a flight lane feather away from the pilot's envelope.
            float near=length(rel*vec3(1.,1.44,1.));
            if(near<1.67+.94*fract(17.31*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
          }
          if(u>.0&&u<1.09){
            float d=length(rel-axis*u);
            float width=pilot.w*(1.-.4*u)+.67;
            float cover=(1.-smoothstep(width-.49,width,d))*smoothstep(.0,.11,u);
            float rear=dot(rel.xz,normalize(axis.xz));
            cover=max(cover,smoothstep(.86,1.22,rear));
            if(cover>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
          }
        }
        #include <opaque_fragment>
      `
        )
    }
  })
  return (g: Tide) => pilot.value.set(g.p.x, g.leap.y + 1.07, g.p.z, g.loft.active ? (g.loft.gliding ? 2.36 : 0.52) : 0)
}
