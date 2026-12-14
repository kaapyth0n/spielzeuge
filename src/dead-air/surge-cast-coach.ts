import * as T from 'three'
import {
  type Paint,
  type V,
  Panels,
  beacon,
  carbon,
  chrome,
  collar,
  daylight,
  drum,
  enamel as finish,
  glass,
  ink,
  metal,
  part,
  sides,
  steel,
  tau,
  water,
  white,
} from './surge-cast-enamel'
import { copper, cyan, enamel, gold, hull, indigo, signal, teal, ends } from './surge-cast-hull'
import type { Surge } from './surge-model'

function plate(g: Panels, center: V, normal: V, size: number, led: Paint = gold) {
  const at = (u: number, v: number, h = 0.018): V => [
    center[0] + size * (u * normal[2] + h * normal[0]),
    center[1] + size * v,
    center[2] + size * (-u * normal[0] + h * normal[2]),
  ]
  const bar = (c: Paint, u: number, v: number, w: number, h: number, depth = 0.033) => {
    const [x, y, z] = at(u, v, depth)
    g.box(c, x, y, z, (normal[0] ? 0.012 : w) * size, h * size, (normal[2] ? 0.012 : w) * size)
  }
  bar(ink, 0, 0, 1.52, 0.514, 0.006)
  bar(steel, 0, 0.261, 1.553, 0.021)
  bar(steel, 0, -0.261, 1.553, 0.021)
  for (const s of sides) {
    bar(steel, 0.76 * s, 0, 0.024, 0.529)
    bar(led, -0.147 + s * 0.096, 0, 0.054, 0.394)
    bar(led, -0.147, s * 0.169, 0.196, 0.054)
    for (let i = 0; i < 3; i++) bar(led, (0.524 + 0.014 * i) * s, 0.079 - i * 0.075, 0.204 - i * 0.052, 0.032)
  }
  bar(led, 0.15, 0.169, 0.241, 0.054)
  bar(led, 0.247, 0.098, 0.054, 0.104)
  bar(led, 0.201, 0.017, 0.066, 0.074)
  bar(led, 0.147, -0.046, 0.058, 0.079)
  bar(led, 0.099, -0.139, 0.058, 0.116)
}

function glasshouse(g: Panels, low: boolean) {
  const windowTint: Paint = [0x243351, 4]
  const trim: Paint = [0xf1dfb1, 2]
  // Wrap the upper coach in a continuous beveled frame. The forward
  // windshield is swept back; the tail has a narrower rear light.
  const profile = (z: number, w: number, h: number, slope: number, t: number): V[] => [
    [-w, 1.328, z],
    [w, 1.328, z],
    [w, 1.541, z + t * 0.073],
    [w - 0.053, 2.733, z - slope],
    [w - 0.116, 2.883, z - slope],
    [w - 0.277, h, z - slope - 0.054 * t],
    [-w + 0.277, h, z - slope - 0.054 * t],
    [-w + 0.116, 2.883, z - slope],
    [-w + 0.053, 2.733, z - slope],
    [-w, 1.541, z + t * 0.073],
  ]
  const sections = [
    profile(-3.594, 1.046, 3.072, -0.146, -1),
    profile(-3.364, 1.218, 3.1, -0.068, -1),
    profile(3.263, 1.218, 3.1, 0.37, 1),
    profile(3.621, 1.048, 3.062, 0.422, 1),
  ]
  for (let k = 1; k < sections.length; k++) {
    const a = sections[k - 1],
      b = sections[k]
    const layers = [metal, signal, glass, ink, trim, trim, trim, ink, glass, signal]
    for (let i = 0; i < a.length; i++) {
      const n = (i + 1) % a.length
      if (k === 2 && (i === 1 || i === 2 || i === 8 || i === 9)) continue
      g.face(layers[i], a[i], a[n], b[n], b[i])
    }
  }
  // Deck and back wall of the bright vestibule are visible as doors slide.
  g.box(carbon, 0, 0.447, 0, 2.121, 0.121, 1.73)
  g.box(0x563443, 0, 1.484, 0, 0.29, 2.154, 1.971)
  g.box(0x552c3e, 0, 1.893, -2.116, 1.53, 1.126, 2.47)
  g.box(0x343243, 0, 1.893, 2.158, 1.53, 1.126, 2.38)
  g.box(ink, 0, 2.584, 0, 2.011, 0.324, 6.42)
  for (const s of sides) {
    for (const k of sides) {
      const x = s * 1.204
      g.box(copper, x, 1.398, k * 2.081, 0.068, 0.14, 2.434)
      g.box(trim, x + s * 0.016, 1.48, k * 2.081, 0.067, 0.053, 2.434)
      g.box(ink, x - s * 0.081, 1.812, k * 2.081, 0.041, 0.656, 2.434)
      g.box(0x97464a, x - s * 0.094, 1.882, k * 2.081, 0.041, 1.179, 2.434)
      g.box(ink, x - s * 0.056, 2.608, k * 2.025, 0.112, 0.214, 2.39)
      g.box(enamel, x - s * 0.036, 2.686, k * 2.025, 0.143, 0.163, 2.39)
      for (let j = 0; j < 2; j++) {
        const z = k * (1.448 + j * 1.192)
        const point = (u: number, y: number, d = 0): V => [s * (1.213 - 0.046 * (y - 1.42) + d), y, z + u]
        g.face(windowTint, point(-0.586, 1.52), point(0.586, 1.52), point(0.586, 2.498), point(-0.586, 2.498))
        for (const v of [-1, 1]) {
          g.rod(ink, point(v * 0.577, 1.511, 0.015), point(v * 0.577, 2.557, 0.015), 0.044)
          g.rod(chrome, point(v * 0.557, 1.571, 0.05), point(v * 0.557, 2.479, 0.05), 0.013)
        }
        g.rod(ink, point(-0.588, 2.311, 0.018), point(0.588, 2.311, 0.018), 0.027)
        g.rod(gold, point(-0.528, 2.447, 0.014), point(0.531, 2.447, 0.014), 0.018)
        // Successive rescues populate the individual windows.
        const index = (s === 1 ? 4 : 0) + (k === 1 ? 2 : 0) + j
        for (let l = 0; l < 2; l++) {
          const passenger: Paint = [l ? 0x472537 : 0x301e3d, 33 + index + l * 8]
          const u = l === 0 ? 0.266 : -0.233
          const ht = 1.99 - ((index + 5 * l) % 4) * 0.029
          g.face(
            passenger,
            point(u - 0.222, 1.53, 0.022),
            point(u + 0.222, 1.53, 0.022),
            point(u + 0.171, ht - 0.183, 0.022),
            point(u + 0.028, ht - 0.098, 0.022),
            point(u - 0.166, ht - 0.148, 0.022)
          )
          g.grid(passenger, 10, 1, (t, f) =>
            point(u + f * Math.cos(t * tau) * 0.136, ht + f * Math.sin(t * tau) * 0.172, 0.028)
          )
        }
        if (!low) {
          const streak: Paint = [0x364763, 4]
          g.face(
            streak,
            point(-0.097, 1.58, 0.031),
            point(0.053, 1.58, 0.031),
            point(0.457, 2.269, 0.031),
            point(0.316, 2.269, 0.031)
          )
          g.rod(chrome, point(-0.49, 1.604, 0.044), point(0.49, 1.604, 0.044), 0.015)
        }
      }
      g.rod(trim, [s * 1.211, 1.467, k * 3.211], [s * 1.161, 2.641, k * (k > 0 ? 2.984 : 3.26)], 0.076)
    }
    // Ivory brow, perimeter marker lamps and wing mirrors.
    for (const z of [-3.34, 3.06]) {
      g.box(ink, s * 1.134, 2.396, z, 0.156, 0.451, 0.323)
      g.box(teal, s * 1.197, 2.396, z, 0.084, 0.331, 0.17)
      g.box(beacon, s * 1.251, 2.464, z, 0.043, 0.152, 0.19)
    }
    g.rod(chrome, [s * 1.128, 2.382, 3.197], [s * 1.45, 2.432, 3.264], 0.038)
    g.rod(steel, [s * 1.45, 2.432, 3.264], [s * 1.48, 2.235, 3.314], 0.03)
    g.lens(ink, s * 1.461, 2.126, 3.226, 0.202, 0.391, 0.12, 0.064)
    g.lens(signal, s * 1.461, 2.129, 3.344, 0.188, 0.37, 0.056, 0.064)
    g.box(cyan, s * 1.459, 2.201, 3.412, 0.183, 0.043, 0.03)
  }
  for (const s of sides) {
    const face = (x: number, y: number, d = 0): V => [
      x,
      y,
      s * (s > 0 ? 3.7 - (y - 1.541) * 0.422 : 3.677 - (y - 1.541) * 0.194) + s * d,
    ]
    g.face(ink, face(-1.051, 1.262), face(1.051, 1.262), face(1.031, 2.778), face(-1.031, 2.778))
    for (const h of [-1, 1]) {
      g.face(
        windowTint,
        face(0.035 * h, 1.561, 0.02),
        face(0.968 * h, 1.561, 0.02),
        face(0.957 * h, 2.548, 0.02),
        face(0.042 * h, 2.548, 0.02)
      )
      g.rod(trim, face(0.997 * h, 1.52, 0.043), face(0.983 * h, 2.578, 0.043), 0.047)
      g.rod(steel, face(0.269 * h, 1.568, 0.092), face(0.456 * h, 2, 0.094), 0.016)
      g.rod(ink, face(0.238 * h, 1.785, 0.112), face(0.862 * h, 2.326, 0.115), 0.025)
    }
    g.rod(chrome, face(0, 1.512, 0.021), face(0, 2.568, 0.024), 0.033)
    g.rod(trim, face(-1.06, 1.45, 0.013), face(1.06, 1.45, 0.013), 0.061)
    const z = s > 0 ? 3.343 : -3.562
    g.lens(signal, 0, 2.754, z - 0.132 * s, 2.22, 0.49, 0.208 * s, 0.158)
    plate(g, [0, 2.756, z + 0.092 * s], [0, 0, s], 1.11)
    for (const h of sides) g.box(water, h * 0.967, 2.739, z + 0.091 * s, 0.156, 0.194, 0.074)
    g.box(copper, 0, 1.361, face(0, 1.36, -0.081)[2], 2.116, 0.132, 0.179)
  }
}

function boarding(g: Panels) {
  for (const s of sides) {
    const at = (x: number, y: number, z: number): V => [s * x, y, z]
    // Deep ribbed vestibule, luminous stairs and inner grab bars.
    for (let j = 0; j < 3; j++) {
      g.box(metal, s * (1.084 - j * 0.261), 0.476 + j * 0.161, 0, 0.274, 0.158, 1.503)
      g.box(cyan, s * (1.223 - j * 0.261), 0.534 + j * 0.161, 0, 0.013, 0.028, 1.472)
    }
    g.box(ink, s * 0.324, 1.606, 0, 0.28, 1.874, 1.704)
    g.box(0x632638, s * 0.477, 1.511, 0, 0.035, 1.33, 1.302)
    g.box(gold, s * 0.507, 2.113, 0, 0.021, 0.113, 1.15)
    for (const k of sides) {
      g.box(copper, s * 0.789, 1.528, 0.833 * k, 0.84, 2.008, 0.134)
      g.box(trimColor, s * 1.214, 1.538, k * 0.799, 0.082, 2.11, 0.106)
      g.rod(gold, at(0.911, 0.83, 0.643 * k), at(0.911, 2.434, 0.643 * k), 0.023)
      g.rod(chrome, at(1.24, 0.864, 0.87 * k), at(1.264, 1.968, 0.87 * k), 0.022)
      g.box(water, s * 1.271, 1.52, k * 0.809, 0.031, 1.934, 0.044)
      // Door leaves translate out from the body before sliding apart.
      const move = (c: Paint) => part(c, k > 0 ? 2 : 4)
      g.box(move(signal), s * 1.196, 1.544, k * 0.378, 0.087, 2.038, 0.744)
      g.box(move(ink), s * 1.25, 1.837, k * 0.381, 0.047, 1.136, 0.622)
      g.box(move(glass), s * 1.269, 1.85, k * 0.381, 0.027, 1.048, 0.534)
      g.box(move(chrome), s * 1.271, 1.567, k * 0.062, 0.048, 1.94, 0.041)
      g.box(move(ink), s * 1.271, 0.606, k * 0.39, 0.042, 0.118, 0.673)
      g.box(move(teal), s * 1.266, 0.91, k * 0.394, 0.041, 0.374, 0.606)
      for (let i = 0; i < 2; i++) {
        const z = k * (0.303 + 0.172 * i)
        g.rod(move(white), at(1.31, 1.047, z), at(1.31, 0.915, z - k * 0.129), 0.021)
        g.rod(move(white), at(1.31, 0.783, z), at(1.31, 0.915, z - k * 0.129), 0.021)
      }
    }
    g.box(ink, s * 1.096, 2.703, 0, 0.303, 0.471, 1.824)
    plate(g, [s * 1.26, 2.756, 0], [s, 0, 0], 1.086)
    g.box(water, s * 1.261, 2.461, 0, 0.067, 0.045, 1.69)
  }
}
const trimColor: Paint = [0xffd385, 2]

function rooftop(g: Panels, low: boolean) {
  g.box(indigo, 0, 3.072, -0.191, 1.856, 0.13, 6.642)
  for (const s of sides) {
    g.box(signal, s * 1.069, 2.93, -0.161, 0.126, 0.112, 6.533)
    g.rod(steel, [s * 1.071, 3.131, -3.216], [s * 1.071, 3.131, 2.955], 0.036)
    for (let j = 0; j < 7; j++) {
      const z = 2.7 - j * 0.929
      g.rod(metal, [s * 1.07, 2.96, z], [s * 1.07, 3.148, z], 0.041)
      g.box(j % 2 ? beacon : gold, s * 1.135, 2.937, z, 0.038, 0.073, 0.161)
    }
    // Weatherproof side lockers, mooring lines and folded ladders.
    for (const z of [-2.919, -1.571, -0.218]) {
      g.box(metal, s * 0.774, 3.162, z, 0.381, 0.237, 1.08)
      g.box(copper, s * 0.774, 3.29, z, 0.42, 0.046, 1.097)
      for (const k of sides) g.box(ink, s * 0.774, 3.319, z + k * 0.314, 0.42, 0.038, 0.069)
    }
    for (const z of [1.035, 2.008]) {
      drum(g, ink, [s * 0.423, 3.159, z], 0.44, 0.107, 16)
      collar(g, steel, [s * 0.423, 3.234, z], 0.441, 0.061, 0.084)
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6
        g.rod(chrome, [s * 0.423, 3.26, z], [s * 0.423 + 0.42 * Math.cos(a), 3.26, z + 0.42 * Math.sin(a)], 0.017)
      }
      drum(g, signal, [s * 0.423, 3.278, z], 0.109, 0.061)
    }
    g.box(ink, s * 0.813, 3.141, 2.673, 0.164, 0.241, 0.172)
    g.box(s === 1 ? beacon : water, s * 0.561, 3.298, 2.665, 0.73, 0.147, 0.297)
    for (let j = 0; j < 5; j++) g.box(white, s * (0.291 + 0.136 * j), 3.282, 2.818, 0.017, 0.128, 0.018)
    g.box(ink, s * 0.541, 3.177, -3.246, 0.689, 0.188, 0.253)
    g.box(s === 1 ? water : beacon, s * 0.542, 3.239, -3.367, 0.604, 0.133, 0.161)
    if (!low) {
      g.rod(chrome, [s * 0.964, 1.336, -3.687], [s * 0.964, 3.048, -3.552], 0.025)
      g.rod(steel, [s * 0.964, 3.048, -3.552], [s * 0.964, 3.169, -3.181], 0.034)
      for (let j = 0; j < 5; j++)
        g.rod(
          metal,
          [s * 0.941, 1.489 + j * 0.324, -3.675 + j * 0.021],
          [s * 0.776, 1.502 + j * 0.324, -3.704 + j * 0.021],
          0.019
        )
    }
  }
  g.box(metal, 0, 3.201, 2.668, 1.937, 0.083, 0.32)
  g.box(metal, 0, 3.39, 2.671, 1.967, 0.046, 0.33)
  g.box(steel, 0, 3.269, 2.679, 0.372, 0.191, 0.321)
  for (let j = -1; j < 2; j++) g.box(ink, 0, 3.219 + (j + 1) * 0.059, 2.851, 0.271, 0.029, 0.041)
  // Life raft and deck antenna.
  g.box(carbon, 0, 3.17, -1.561, 1.099, 0.244, 3.57)
  for (let j = 0; j < 2; j++) {
    const z = -0.591 - j * 1.478
    drum(g, indigo, [0, 3.297, z], 0.489, 0.054)
    collar(g, signal, [0, 3.372, z], 0.453, 0.146, 0.089)
    for (const s of sides) {
      g.box(daylight, 0.372 * s, 3.421, z, 0.174, 0.031, 0.135)
      g.box(daylight, 0, 3.421, z + 0.372 * s, 0.135, 0.031, 0.165)
    }
  }
  g.rod(part(steel, 5), [-0.883, 3.299, -2.341], [-0.883, 3.937, -2.443], 0.012)
  g.rod(part(water, 5), [-0.883, 3.913, -2.439], [-0.883, 3.963, -2.446], 0.022)
}

export function coach(scene: T.Scene, low: boolean, time: { value: number }, alarm: T.Vector2, hero: T.Vector3) {
  const g = new Panels()
  hull(g, low)
  ends(g, low)
  glasshouse(g, low)
  boarding(g)
  rooftop(g, low)
  const state = new T.Vector4()
  const mat = finish(
    time,
    alarm,
    { coach: { value: state }, hero: { value: hero } },
    'uniform vec4 coach;',
    `
    if(id==1.){
      vec2 wheel=vec2(.507,sign(p.z)*2.235);
      mat2 rotor=spin(coach.x);
      p.yz=wheel+rotor*(p.yz-wheel);
      n.yz=rotor*n.yz;
    }else{
      if(id==2.||id==4.){
        p.x+=sign(p.x)*smoothstep(0.,.24,coach.y)*.154;
        p.z+=(id==2.?1.:-1.)*smoothstep(.14,1.,coach.y)*.743;
      }else if(id==3.){
        vec2 jet=vec2(sign(p.x)*.581,.79);
        mat2 rotor=spin((coach.x*.68+time*2.73)*sign(p.x));
        p.xy=jet+rotor*(p.xy-jet);
        n.xy=rotor*n.xy;
      }else if(id==5.) {
        p.x+=sin(time*4.)*.041*max(0.,p.y-3.3);
      }
      if(kind>32.5){visibility=step(kind-32.,coach.z);kind=2.;}
      p.y+=.016*sin(time*1.98)+.013*sin(time*4.92+p.z*.56)-.038*coach.w;
    }
  `
  )
  const mesh = new T.Mesh(g.finish(), mat)
  scene.add(mesh)
  let distance = 0,
    door = 0,
    prior = -1
  function update(sim: Surge, t: number, dt: number) {
    const b = sim.bus
    mesh.position.set(b.x, 0, b.z)
    mesh.rotation.y = b.yaw
    distance = (distance + (b.speed * dt) / 0.507) % tau
    const boarding =
      b.dwell > 0.35 || b.pickup > 0.07 || sim.runners.some((r) => !r.voted && Math.hypot(r.x - b.x, r.z - b.z) < 5.9)
    door += ((boarding ? 1 : 0) - door) * (prior < 0 ? 1 : 1 - Math.exp(-dt * 5.7))
    prior = t
    state.set(distance, door, sim.total, b.pickup)
  }
  return {
    mesh,
    update,
    dispose() {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mat.dispose()
    },
  }
}
