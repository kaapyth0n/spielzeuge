import * as T from 'three'
import { rng } from './engine'
import { clamp } from './port'
import type { Shift } from './surge-sim'
import type { Surge } from './surge-model'

function canvas(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const surface = document.createElement('canvas')
  surface.width = w
  surface.height = h
  paint(surface.getContext('2d')!)
  const tex = new T.CanvasTexture(surface)
  tex.wrapS = T.RepeatWrapping
  return tex
}

function skyline() {
  const w = 3072,
    h = 768,
    r = rng(2258)
  return canvas(w, h, (c) => {
    const rect = (x: number, y: number, a: number, b: number, color: string) => {
      c.fillStyle = color
      c.fillRect(x, y, a, b)
    }
    const wire = (size: number, col: string, ...pts: number[]) => {
      c.lineWidth = size
      c.strokeStyle = col
      c.beginPath()
      for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], h - pts[j + 1])
      c.stroke()
    }
    for (let i = 0; i < 1300; i++) {
      const n = i % 10 === 0 ? 2 : 1.04
      rect(w * r(), h - r() ** 1.41 * h, n, n, i % 3 ? '#ffcddd88' : '#8ceff6bb')
    }
    for (let k = 0; k < 3; k++) {
      const wall = ['#873275', '#4e285c', '#271e42'][k]
      const tint = ['#ff9166', '#bc68a9', '#3bedfa'][k]
      for (let i = 0; i < w; ) {
        const x = i,
          wid = 11 + r() ** 1.6 * 38
        const safe = Math.min(1, 0.17 + Math.abs(x - w * 0.5) / 156)
        const y = (33 + r() ** 4 * 154) * safe * (1 - k * 0.19)
        const edge = h - y
        rect(x, edge, wid, y, wall)
        rect(x, edge, wid * 0.12, y, '#040f2c51')
        rect(x + wid * 0.2, edge - 4, wid * 0.46, 5, wall)
        if (r() < 0.7) {
          rect(x + wid * 0.48, edge - 15, 1.4, 17, wall)
          rect(x + wid * 0.48, edge - 15, 1.5, 2, '#ff315b')
        }
        for (let j = 2; j < wid - 3; j += 4) {
          if (r() < 0.12) rect(x + j, edge + 3, 1.16, y * 0.66, tint)
          for (let t = 7; t < y; t += 4) if (r() < 0.28) rect(x + j, edge + t, 2, 1.74, r() < 0.25 ? '#ffc886' : tint)
        }
        if (y > 111 && wid > 19) {
          rect(x + 1.5, edge + 6, wid - 3, 3.8, '#ec456d')
          for (let j = 0; j < 4; j++) rect(x + 3.1, edge + 13 + j * 3.4, wid - 6, 1.6, wall)
        }
        i += wid + r() * 5
      }
      if (k === 1)
        for (let j = 0; j < 12; j++) {
          const x = ((j + 0.263) * w) / 12,
            y = 64 + 48 * r()
          wire(3, wall, x, 13, x, y + 26, x + 5, y + 26, x + 5, 23)
          wire(2, wall, x - 26, y, x + 56, y, x + 51, y + 4, x - 26, y + 4, x - 26, y)
          wire(1.2, wall, x - 16, y + 3, x + 2, y + 22, x + 47, y + 4)
          wire(1, wall, x + 45, y, x + 45, y - 26)
          rect(x + 41, h - y + 26, 8, 7, wall)
          rect(x + 1, h - y - 29, 3, 2, '#ff5667')
        }
    }
    // A chain of low amber lamps on the far seawall.
    for (let j = 0; j < w; j += 6) rect(j, h - 8, 3, 1.5, r() > 0.24 ? '#e98e7a' : '#54d4da')
  })
}
function lightning() {
  const r = rng(741)
  return canvas(2048, 512, (c) => {
    function bolt(x: number, y: number, length: number, dx: number, strength: number, depth: number) {
      const path = new Path2D()
      path.moveTo(x, y)
      while (length > 0 && y < 512 && x > 0 && x < 2048) {
        const z = 4 + r() * 12
        x += z * dx + 15 * (r() - 0.5)
        y += z
        length -= z
        path.lineTo(x, y)
        if (depth > 0 && r() < 0.081)
          bolt(x, y, (0.29 + r() * 0.32) * length, dx + (r() - 0.5) * 2.2, strength * 0.67, depth - 1)
      }
      c.lineCap = c.lineJoin = 'round'
      c.globalCompositeOperation = 'lighter'
      for (const [w, gain] of [
        [31, 0.022],
        [9, 0.056],
        [3.17, 0.17],
        [1.21, 0.93],
      ]) {
        c.strokeStyle = 'rgba(185,221,255,' + strength * gain + ')'
        c.lineWidth = w * strength
        c.stroke(path)
      }
    }
    for (let i = 0; i < 6; i++) bolt(142 + i * 336, 0, 555, (r() - 0.5) * 0.49, i % 2 ? 0.91 : 0.71, 3)
    // Fork striking the sea east of the darkened ring. The first strike
    // lines up with the long avenue from the initial bus stop.
    bolt(1301, 0, 524, 0.073, 1.08, 3)
  })
}
function vapor() {
  // Periodic value noise is packed into one sampler. RGB stores different
  // spatial scales. Alpha is left opaque to preserve low-contrast detail.
  const r = rng(9302),
    n = 256
  const map = canvas(n, n, (c) => {
    const image = c.createImageData(n, n)
    for (const [ch, size] of [8, 25, 256].entries()) {
      const values = Float32Array.from({ length: size * size }, () => r() * 255)
      const sample = (x: number, y: number) => values[(x % size) + (y % size) * size]
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const a = (i * size) / n,
            b = (j * size) / n,
            x = Math.floor(a),
            y = Math.floor(b)
          const k = (a - x) ** 2 * (3 - 2 * (a - x)),
            l = (b - y) ** 2 * (3 - 2 * (b - y))
          const ra = sample(x, y) * (1 - k) + sample(x + 1, y) * k
          const rb = sample(x, y + 1) * (1 - k) + sample(x + 1, y + 1) * k
          const z = (j * n + i) * 4
          image.data[z + ch] = ra * (1 - l) + rb * l
          image.data[z + 3] = 255
        }
    }
    c.putImageData(image, 0, 0)
  })
  map.wrapT = T.RepeatWrapping
  return map
}
export function climate(scene: T.Scene, reduced: boolean) {
  const fog = (scene.fog = new T.FogExp2(0x56326f, 0.0144))
  const dusk = new T.Color(0x924479),
    chill = new T.Color(0x383975),
    squall = new T.Color(0x3e5580),
    glint = new T.Color(0x999edf)
  const vaporMap = vapor(),
    far = skyline(),
    arcs = lightning()
  const at = {
    moment: { value: 0 },
    fronts: { value: new T.Vector4() },
    pulse: { value: new T.Vector2() },
    grid: { value: new T.Vector3() },
    radiance: { value: [new T.Vector3(), new T.Vector3(), new T.Vector3()] },
    air: { value: new T.Vector3() },
    noiseMap: { value: vaporMap },
    distant: { value: far },
    lightning: { value: arcs },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(154, 44, 26),
    new T.ShaderMaterial({
      uniforms: at,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
    varying vec3 ray;
    void main(){
      ray=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    varying vec3 ray;
    uniform sampler2D noiseMap;
    uniform sampler2D distant;
    uniform sampler2D lightning;
    uniform float moment;
    uniform vec4 fronts;
    uniform vec2 pulse;
    uniform vec3 grid;
    uniform vec3 air;
    void main(){
      vec3 d=normalize(ray);
      float azimuth=atan(d.x,-d.z)*.15915494+.5;
      float elevation=max(d.y,0.);
      float storm=fronts.x, warning=fronts.y, flash=fronts.z;
      float late=pulse.x;
      // Sky in perceptual space: the band of sodium light survives the
      // blackout. Only its reflection reaches the cloud ceiling.
      vec3 line=mix(vec3(1.,.345,.24),vec3(.62,.178,.49),late);
      line=mix(line,vec3(.306,.449,.752),storm);
      line+=warning*vec3(.43,.076,.02);
      vec3 blue=mix(vec3(.39,.075,.53),vec3(.127,.095,.35),late);
      vec3 sky=mix(line,blue,smoothstep(.04,.374,elevation));
      sky=mix(sky,vec3(.031,.043,.173),smoothstep(.24,.91,elevation));
      sky+=grid.y*vec3(.018,.19,.148)*exp(-elevation*2.9);
      sky+=grid.z*vec3(.082,.01,.093)*smoothstep(.11,.34,elevation);
      // The failing sun surrounds the dark core of Aurora's power ring.
      vec2 p=vec2(d.x-.037,d.y-.159);
      float dist=length(p)+step(0.,d.z)*2.;
      float r=.122;
      float disk=1.-smoothstep(r-.0011,r+.0007,dist);
      float cuts=fract((p.y+.196)*46.);
      float slat=smoothstep(.018,.056,cuts-max(.0,-p.y*4.2));
      float holes=max(slat,smoothstep(-.012,.003,p.y));
      vec3 orb=mix(vec3(1.,.054,.358),vec3(1.,.753,.22),smoothstep(-.116,.053,p.y));
      orb=mix(orb,vec3(1.,1.,.812),smoothstep(.007,.113,p.y));
      float eclipse=(.043+late*.051+storm*.023);
      float moon=length(p-vec2(.042*(1.-late),.038))+step(0.,d.z)*2.;
      float edge=1.-smoothstep(eclipse-.001,eclipse+.001,moon);
      sky+=vec3(.89,.22,.022)*exp(-12.*dist)*(1.-storm*.51);
      sky=mix(sky,orb,disk*holes);
      sky=mix(sky,vec3(.143,.052,.247)+vec3(.08,.02,.13)*smoothstep(.01,.115,p.y),edge);
      sky+=vec3(.94,.63,.36)*exp(-max(.0,abs(moon-eclipse))*461.)*.82;
      sky+=vec3(.76,.14,.091)*exp(-abs(dist-r)*190.)*holes;
      // A low pair of orbital tracks, clipped behind the body.
      vec2 track=mat2(.969,.247,-.247,.969)*p;
      float oval=length(vec2(track.x,track.y*5.12))+step(0.,d.z)*2.;
      float rings=exp(-abs(oval-.22)*527.)+.56*exp(-abs(oval-.231)*391.);
      float link=step(.02,fract(track.x*9.58-.04*moment));
      sky+=rings*vec3(.84,.59,.485)*mix(1.-disk,1.,step(track.y,0.))*link*.74;
      // Two cloud banks at different heights, with a bright torn edge.
      vec2 wind=vec2(moment*.0091,moment*.00103);
      vec2 q=d.xz/max(.067,elevation)*vec2(.144,.372);
      vec3 coarse=texture2D(noiseMap,q+wind).rgb;
      vec3 detail=texture2D(noiseMap,q*2.7-wind*1.9).rgb;
      float bank=dot(coarse,vec3(.58,.226,.025))+dot(detail,vec3(.113,.056,.0));
      bank+=.254*storm;
      float mass=smoothstep(.466,.676,bank);
      float voids=1.-smoothstep(.644,.713,bank);
      vec3 cloud=mix(vec3(.062,.061,.215),vec3(.361,.192,.455),voids);
      cloud+=line*(.481+.21*warning)*voids*exp(-abs(bank-.573)*9.4);
      float coverage=mass*smoothstep(.024,.286,elevation)*(.86+.14*storm);
      sky=mix(sky,cloud,coverage);
      float streak=abs(d.y-.147+.022*sin(azimuth*63.));
      sky+=vec3(.258,.071,.043)*exp(-streak*213.)*max(0.,1.-dist*3.4);
      // Lightning illuminates the cloud base but the far city remains in silhouette.
      if(flash>.001){
        vec2 uv=vec2(azimuth+pulse.y,elevation*1.42);
        vec4 bolt=texture2D(lightning,uv);
        sky+=bolt.rgb*bolt.a*flash*1.62+vec3(.214,.304,.472)*flash*mix(.34,.95,mass);
      }
      vec4 coast=texture2D(distant,vec2(azimuth,asin(clamp(elevation,0.,1.))*.637));
      vec3 towers=coast.rgb*mix(vec3(1.11,1.,1.),vec3(.6,.81,1.08),late);
      towers+=air*.19*storm;
      sky=mix(sky,towers,coast.a);
      sky=mix(air*.85,sky,smoothstep(-.013,.051,d.y));
      gl_FragColor=sRGBTransferEOTF(vec4(sky,1.));
      #include <colorspace_fragment>
    }`,
    })
  )
  sky.renderOrder = 900
  sky.frustumCulled = false
  scene.add(sky)
  const lens = new T.Color()
  function update(s: Surge) {
    const t = s.clock,
      actual = reduced ? 0 : t
    const late = 0.23 + 0.71 * clamp(t / 33, 0, 1)
    const phase = s.storm > 0 ? clamp(9 - s.storm, 0, 9) : 0
    const swell = s.storm > 0 ? Math.min(1, s.storm * 0.68, 0.43 + phase * 1.25) : 0
    const siren = s.siren > 0 ? (reduced ? 0.59 : 0.56 + 0.36 * Math.sin(5.77 * t)) : 0
    const lightningAt = phase < 2.1 ? 0.39 : phase < 5.4 ? 3.29 : 7.3
    const burst = phase - lightningAt
    const flash =
      !reduced && swell > 0 && burst > 0 ? Math.exp(-burst * 4.91) * (0.84 + 0.16 * Math.cos(burst * 26)) : 0
    const power = (i: number) => Math.min(1, s.stations[i]?.active || 0)
    const units = (s as Partial<Shift>).net?.lamps
    for (let i = 0; i < 3; i++) {
      const lamp = units?.[i]
      const radius = lamp?.on ? (reduced ? 18 : Math.min(18, (t - lamp.on / 60) * 14)) : 0
      at.radiance.value[i].set(lamp?.x ?? 0, lamp?.z ?? 0, radius)
    }
    at.moment.value = actual
    at.fronts.value.set(swell, siren, flash, reduced ? 0 : phase)
    at.pulse.value.set(late, (Math.floor(t / 44) + lightningAt) * 0.377)
    at.grid.value.set(power(0), power(1), power(2))
    fog.color
      .copy(dusk)
      .lerp(chill, late * 0.71)
      .lerp(squall, swell)
      .lerp(glint, flash * 0.57)
    fog.density = (0.0134 + 0.0043 * swell + 0.00076 * late) * (1 - 0.23 * at.grid.value.y)
    lens.copy(fog.color).convertLinearToSRGB()
    at.air.value.set(lens.r, lens.g, lens.b)
  }
  function follow(eye: T.Vector3) {
    sky.position.copy(eye)
  }
  return {
    at,
    update,
    follow,
    dispose() {
      vaporMap.dispose()
      far.dispose()
      arcs.dispose()
    },
  }
}
export type Sky = ReturnType<typeof climate>
