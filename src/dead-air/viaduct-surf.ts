import { spindrift, swellShader } from './viaduct-spray'
import * as T from 'three'
import { swells, surfAt } from './race-breakwater'
import { half, roadFrame } from './viaduct-course'
import { art, ice, ink, lit, snow, type Kit } from './viaduct-kit'
import type { Day } from './viaduct-sky'
import type { Race } from './races'

// Store the physics cross-section on the existing banked road. The animated
// water and foam can never slip off the asphalt in a bend. In particular,
// none of the conformance of the winning line depends on simulation time.
export function section(s: number, data: number[]) {
  const row = swells.find(({ start, end }) => s >= start - 188 && s <= end + 17)
  // Extrapolate only the last half cell to match the true end tangent.
  // This avoids bending the edge inward on a coarse mobile grid.
  const at = row ? Math.max(row.start, Math.min(row.end, s)) : 0
  const v = row && surfAt(at)
  const next = v && s !== at ? surfAt(at + Math.sign(at - s)) : undefined
  const pad = next && v ? (v.line - next.line) * Math.min(4, Math.abs(s - at)) : 0
  for (let i = 0; i < 2; i++) {
    if (row && v)
      data.push(v.side, (v.edge + pad) * half, (v.line + pad) * half, (v.foam + pad) * half, s - row.start, row.end - s)
    else data.push(0, 0, 0, 0, -200, -100)
  }
}

export const surfVertex = `
  attribute vec4 wake;
  attribute vec2 span;
  varying vec4 tide;
  varying vec2 ends;
`

export const surfFragment = `
  // Survey buoys and twin luminous seams mark the usable shallows. Dark
  // indigo beyond the second seam is the deep undertow, on the same side.
  tar*=mix(vec3(.71,1.,1.053),vec3(.795,.934,.96),tube);
  if(lensLight.w>0.){
    vec2 column=world.xz-lensLight.xy;
    vec2 heading=vec2(sin(lensLight.z),cos(lensLight.z));
    float reach=dot(column,heading);
    float lit=1.-smoothstep(3.,.122*max(41.,reach),abs(dot(heading,vec2(column.y,-column.x))));
    float fringe=box(103.,188.,reach,59.);
    float prism=exp(-abs(abs(road.x)-5.49)*1.47);
    tar+=vec3(1.,.51,.19)*lensLight.w*glass*(.59*fringe*lit+prism*.397*(1.-smoothstep(28.,183.,abs(s-goal))));
  }
  if(abs(tide.x)>.95&&ends.x> -166.&&ends.y> -2.){
    float sideX=road.x*tide.x;
    float lane=sideX-tide.z;
    float film=box(0.,512.,min(ends.x,ends.y),max(.115,dz));
    float pre=smoothstep(-165.,-45.,ends.x);
    float entry=1.-smoothstep(.0,1.56,abs(ends.x));
    float beam=mask(abs(lane)-1.136,.069,dx);
    float bars=box(2.,5.,mod(s,6.),dz);
    float arrows=mask(mod(s+abs(lane)*.99,12.)-6.,.158,dz)*step(abs(lane),.79);
    vec3 cyan=vec3(.266,.982,1.);
    float aiming=(beam*bars+.92*arrows)*pre;
    tar=mix(tar,cyan,aiming*(1.-film));
    tar+=vec3(.016,.14,.149)*pre*exp(-abs(lane))*bars;
    if(film>.001){
      float froth=texture2D(gravel,vec2(sideX*.44+time*.49,s*.73-time*.37)).g;
      float swash=texture2D(gravel,vec2(sideX*.97+time*.68,s*.26+time*.224)).g;
      float breaker=sin(sideX*4.93+time*5.31+s*.75+froth*3.1+sin(s*1.9));
      float shoal=sideX-tide.y;
      float beyond=sideX-tide.w;
      float deep=smoothstep(-dx,.26+dx,beyond);
      float frosty=swash*.7+froth*.63;
      float front=smoothstep(-.032-dx,.065+dx,shoal);
      float curl=clamp(breaker*.41+frosty,.0,1.);
      vec3 sea=mix(vec3(.007,.62,.686),vec3(.048,.107,.422),deep);
      sea+=vec3(.056,.178,.227)*(curl-.39);
      sea+=vec3(.265,.325,.43)*smoothstep(.75,1.15,frosty)*curl;
      vec3 wet=mix(tar,sea,.62+.29*deep);
      // A dark edge under the foam keeps the strip readable against a
      // white sky even in the three-player portrait crop.
      float core=exp(-abs(lane)*3.81);
      wet+=vec3(.123,.66,.41)*core;
      float crest=mask(shoal-.041,.076+.074*swash,dx);
      float seams=mask(beyond+.074,.071,dx);
      float stripe=mask(lane,.092,dx)*(.48+.52*bars);
      float backlit=mask(shoal+.073,.18,dx);
      tar*=1.-.77*film*backlit;
      tar=mix(tar,wet,film*front);
      float spume=mask(shoal+.19*froth,.173,dx)*smoothstep(.29,.83,frosty);
      float glisten=smoothstep(.851,.98,breaker)*smoothstep(.68,.846,frosty);
      tar=mix(tar,vec3(.868,1.,1.),film*max(max(crest,spume),glisten*front*.83));
      tar=mix(tar,vec3(.592,1.,.992),film*stripe);
      tar=mix(tar,vec3(.43,.68,1.),film*seams);
      tar+=film*front*entry*vec3(.1,.22,.21);
    }
  }`

export function buoyLights(k: Kit) {
  for (const [j, { start, end, side: d }] of swells.entries()) {
    for (const s of [start - 152, start - 88, start - 32, start, end - 6]) {
      k.place(s)
      const below = s < start
      k.at(d * (below ? 8.23 : 8.51), 0, 0, -d * 0.174, () => {
        const cold = lit(below ? 0x89faff : 0x00ffff)
        k.box(0, -2.61, -0.16, 0.26, 5.21, 0.25, ink)
        k.box(0, 2.079, 0, 1.962, 1.842, 0.171, ink)
        k.front(0, 2.12, 0.13, 1.868, 1.754, art(1, 0xffffff, 4))
        k.front(0, 1.968, 0.12, 1.82, 0.076, cold)
        k.front(0, 0.27, 0.15, 0.117, 1.6, cold)
        for (let q = 0; q < 3; q++) k.front((q - 1) * 0.52, 4.031, 0.15, 0.441, 0.124, q <= j ? ice : 0x184665)
      })
    }
    for (let s = start - 147; s <= end; s += 9) {
      k.place(s)
      const pre = s < start
      const x = 7.21 * d
      k.box(x, -0.71, 0, 0.292, 1.47, 0.34, ink)
      k.front(x, 0.39, 0.183, 0.291, 0.312, pre ? snow : ice)
      k.front(x, 0.726, 0.151, 0.28, 0.072, pre ? ice : snow)
    }
  }
}

// The wash is banked with the deck, including the raised outside wall of
// the turn. Vertices along the lip remain fixed while the swell runs inward.
export function seaWalls(scene: T.Scene, race: Race, day: Day, low: boolean, texture: T.Texture) {
  const plumes = day.reduced ? null : spindrift(scene, race, day, low, texture)
  const position: number[] = [],
    profile: number[] = [],
    axes: number[] = [],
    faces: number[] = []
  const ranges: { a: number; b: number; first: number; count: number }[] = []
  const layers = [
    [6.41, 0.039, 0],
    [6.76, 0.39, 0.055],
    [7.49, 0.674, 0.239],
    [8.22, 1.11, 0.451],
    [9.24, 1.75, 0.841],
    [10.61, 1.11, 0.58],
    [13.7, 0.64, 0.46],
    [17.93, -2.36, 0.32],
    [24, -12.1, 0.13],
  ]
  const point = new T.Vector3()
  const step = low ? 2 : 1.25
  for (const { start, end, side } of swells) {
    const first = faces.length
    const shore = step * (low ? 7 : 11)
    for (let s = start - shore; s <= end + shore + 0.001; s += step) {
      const frame = roadFrame(race, s)
      const along = Math.min(1, (s - start) / 7, (end - s) / 9)
      const fall = Math.max(start - s, s - end, 0) / shore
      for (const [i, [x, h, energy]] of layers.entries()) {
        const n = position.length / 3,
          m = frame.elements
        point.set(side * x, h - 1.42 * (1 - along) - 13.83 * fall * fall, 0).applyMatrix4(frame)
        position.push(point.x, point.y, point.z)
        profile.push(x, s, energy)
        axes.push(side * m[0], side * m[1], side * m[2])
        if (i && s > start - shore)
          faces.push(n - 1 - layers.length, n - 1, n, n - 1 - layers.length, n, n - layers.length)
      }
    }
    ranges.push({ a: start, b: end, first, count: faces.length - first })
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geo.setAttribute('shore', new T.Float32BufferAttribute(profile, 3))
  geo.setAttribute('outer', new T.Float32BufferAttribute(axes, 3))
  geo.setIndex(faces)
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { ...day.uniforms, grain: { value: texture } },
      vertexShader: `
    attribute vec3 shore,outer;
    ${swellShader}
    uniform float time;
    varying vec3 crest;
    varying vec3 world;
    void main(){
      float t=time*1.46+shore.y*.381+sin(shore.y*.49+time*.2)*1.551;
      float surge=energy(shore.y,time);
      vec3 at=position+outer*shore.z*(.68*sin(t+.87)-.56);
      at.y+=shore.z*surge*1.2;
      crest=vec3(shore.xy,shore.z*(1.+surge*.28));
      world=at;
      gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
    }`,
      fragmentShader: `
    uniform sampler2D grain;
    uniform vec3 fog;
    uniform vec4 light;
    uniform float time;
    varying vec3 crest;
    varying vec3 world;
    void main(){
      float x=crest.x,z=crest.y;
      vec2 uv=vec2(x,z);
      vec3 clouds=texture2D(grain,uv*vec2(.34,.18)+time*vec2(.23,-.063)).rgb;
      vec3 ripples=texture2D(grain,uv*vec2(.85,.34)+vec2(clouds.g*.26+time*.43,time*.093)).rgb;
      float crestNoise=(clouds.g-.48)*.84+(ripples.g-.5)*.51;
      float foam=clamp(.24+clouds.b*.37+crestNoise+sin(x*3.1+z*.44+time*2.)*.19,0.,1.);
      float snaking=x*14.31+sin(z*1.11-x*3.7+time*3.)+crestNoise*16.;
      float wave=sin(snaking+time*6.7+foam*3.);
      vec3 sea=mix(vec3(.008,.028,.147),vec3(.012,.361,.467),.18+.61*foam+crest.z*.27);
      sea+=vec3(.008,.089,.147)*smoothstep(.4,.99,crest.z);
      float top=smoothstep(.67,.931,crest.z+crestNoise*.81);
      float lip=1.-smoothstep(6.7,7.36+foam,x);
      float spray=smoothstep(.476,.784,ripples.b+foam*.47)*smoothstep(.13,.852,foam);
      float sparkle=smoothstep(.724,.98,wave)*(.071+spray*.74);
      vec3 icy=vec3(.73,.975,1.);
      sea=mix(sea,icy,clamp((top+lip*.54)*(.862+clouds.r*.21)+sparkle+.34*spray,.0,1.));
      float haze=smoothstep(56.,247.,distance(world,cameraPosition));
      gl_FragColor=vec4(mix(sea*(1.-.16*light.x),fog,.72*haze),1.);
      #include <colorspace_fragment>
    }`,
      side: T.DoubleSide,
    })
  )
  mesh.name = 'Aurora • spillway'
  mesh.frustumCulled = false
  scene.add(mesh)
  return {
    update(s: number, reverse: boolean) {
      plumes?.update(s, reverse)
      mesh.visible = false
      for (const { a, b, first, count } of ranges)
        if (s >= a - (reverse ? 62 : 328) && s <= b + (reverse ? 328 : 62)) {
          mesh.visible = true
          geo.setDrawRange(first, count)
          break
        }
    },
    dispose() {
      plumes?.dispose()
      scene.remove(mesh)
      geo.dispose()
      mesh.material.dispose()
    },
  }
}
