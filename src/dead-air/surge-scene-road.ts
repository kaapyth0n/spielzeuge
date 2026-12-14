import * as T from 'three'
import { rng } from './engine'
import { roadsX, roadsZ } from './port'
import type { Sky } from './surge-scene-sky'
import type { Surge } from './surge-model'

function streetPlan(low: boolean) {
  const r = rng(8436)
  const canvas = document.createElement('canvas'),
    scale = low ? 9 : 14
  canvas.width = canvas.height = 192 * scale
  const c = canvas.getContext('2d')!
  c.scale(scale, scale)
  c.translate(96, 96)
  const rect = (x: number, z: number, w: number, d: number, t: string) => {
    c.fillStyle = t
    c.fillRect(x, z, w, d)
  }
  const clay = '#45425d',
    curb = '#635878',
    coal = '#1b1b32',
    basalt = '#302e46',
    white = '#ada7c8',
    amber = '#d89d63'
  const rule = (x: number, z: number, t: string) => {
    rect(x - 0.059, z - 0.454, 0.118, 0.91, t)
    c.beginPath()
    c.moveTo(x, z - 0.973)
    c.lineTo(x + 0.449, z - 0.229)
    c.lineTo(x, z - 0.43)
    c.lineTo(x - 0.449, z - 0.229)
    c.fill()
  }
  rect(-96, -96, 192, 192, '#242039')
  for (let i = -96; i < 96; i += 2)
    for (let k = -96; k < 96; k += 2) {
      rect(i + 0.022, k + 0.022, 1.959, 1.959, r() > 0.46 ? clay : '#3d3856')
      rect(i + 0.036, k + 0.046, 1.927, 0.036, curb)
      if (r() < 0.24) rect(i + 0.7, k + 0.584, 0.471, 0.796, '#2d2942')
    }
  function street(x: number, z: number, vertical: boolean) {
    c.save()
    c.translate(x, z)
    if (!vertical) c.rotate(Math.PI * 0.5)
    rect(-4.846, -96, 9.692, 192, coal)
    rect(-4.398, -96, 8.796, 192, basalt)
    rect(-0.21, -96, 0.42, 192, '#37324a')
    for (const d of [-1, 1]) {
      rect(d * 0.11, -96, d * 0.086, 192, amber)
      rect(d * 3.746, -96, d * 0.093, 192, white)
      for (let j = -96; j < 96; j += 2) {
        rect(d * 4.518, j, d * 0.271, 1.903, j % 4 ? curb : '#9e4e63')
        rect(d * 4.411, j, d * 0.063, 1.904, '#866688')
        if (j % 4 === 0) rect(d * 1.954, j, d * 0.075, 1.55, '#8e86a1')
        if (r() < 0.17) {
          rect(d * 3.92, j, d * 0.409, 0.917, coal)
          for (let k = 0; k < 8; k++) rect(d * 3.953, j + 0.031 + k * 0.111, d * 0.34, 0.054, curb)
        }
        if (j % 16 === 0) {
          c.save()
          c.translate(d * 1.058, j + 0.88)
          if (d < 0) c.rotate(Math.PI)
          rule(0, 0, '#817998')
          c.restore()
        }
        if (j % 10 === 0) {
          rect(d * 3.471, j, d * 0.079, 0.241, '#e5af7a')
          rect(d * 3.471, j + 0.272, d * 0.079, 0.241, '#e5af7a')
        }
        for (const y of [0.647, 1.41, 2.4, 3.126]) rect(d * y, j, d * (0.153 + r() * 0.053), 2, '#170e231a')
      }
    }
    c.restore()
  }
  for (const x of roadsX) street(x, 0, true)
  for (const z of roadsZ) street(0, z, false)
  for (const x of roadsX)
    for (const z of roadsZ) {
      rect(x - 4.85, z - 4.85, 9.7, 9.7, basalt)
      c.save()
      c.translate(x, z)
      for (let d = 0; d < 4; d++) {
        c.rotate(Math.PI * 0.5)
        rect(-3.85, 4.9, 7.7, 1.78, basalt)
        rect(-3.91, 4.808, 7.82, 0.072, white)
        for (let j = 0; j < 13; j++) rect(-3.717 + j * 0.599, 5.019, 0.284, 1.403, j % 3 ? white : '#938baf')
        rect(-3.745, 6.607, 3.527, 0.155, '#8b83a3')
        rect(-3.963, 4.178, 0.113, 0.436, amber)
        for (let k = 0; k < 7; k++) rect(-3.811 + k * 1.085, 3.609, 0.58, 0.082, curb)
      }
      c.restore()
      if (Math.abs(x) < 60 && Math.abs(z) === 44) {
        c.save()
        c.translate(x, z)
        c.rotate(Math.PI / 4)
        c.lineWidth = 0.117
        c.strokeStyle = '#e3ae6666'
        c.strokeRect(-2.358, -2.358, 4.716, 4.716)
        for (let i = -2; i < 3; i++) rect(i - 0.035, -2.308, 0.071, 4.616, '#e3ae6666')
        c.restore()
      }
    }
  for (const d of [-1, 1])
    for (const x of [-44, 0, 44]) {
      rect(x - 4, 7.871 * d, 8, d * 0.237, coal)
      for (let k = 0; k < 10; k++) {
        const xx = x - 3.893 + k * 0.787
        rect(xx, d * 7.904, 0.373, d * 0.206, amber)
      }
      for (let j = 0; j < 27; j++) rect(x + d * 3.647, -7.41 + j * 0.553, d * 0.197, 0.289, '#49afbd')
    }
  for (let j = 0; j < 834; j++) {
    const x = r() * 183 - 91,
      z = r() * 165 - 82
    if (r() < 0.22) {
      c.beginPath()
      c.arc(x, z, 0.319, 0, Math.PI * 2)
      c.fillStyle = coal
      c.fill()
      c.strokeStyle = curb
      c.lineWidth = 0.046
      c.stroke()
      for (let i = -2; i <= 2; i++) rect(x - 0.176, z + i * 0.077, 0.352, 0.039, curb)
    } else {
      c.beginPath()
      c.moveTo(x, z)
      let a = x,
        b = z
      for (let i = 0; i < 8; i++) {
        a += r() * 0.41
        b += r() * 0.68 - 0.39
        c.lineTo(a, b)
      }
      c.strokeStyle = '#17132992'
      c.lineWidth = 0.014 + r() * 0.044
      c.stroke()
    }
  }
  for (let i = 0; i < 22600; i++)
    rect(
      r() * 187 - 93.5,
      r() * 167 - 83.5,
      0.04 + r() ** 3 * 0.49,
      0.04 + r() * 0.113,
      i % 3 ? '#13143135' : '#ffb98934'
    )
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}

// The stamped concrete, wet lanes, bridges and canal all occupy a single
// surface. One projected texture remains associated with each view. When
// three cameras share a frame the expensive reflection can alternate while
// world-space reprojection keeps the neon attached to its source.
export function streets(root: T.Scene, renderer: T.WebGLRenderer, sky: Sky, compact: boolean) {
  const plan = streetPlan(compact)
  function memory() {
    const target = new T.WebGLRenderTarget(1, 1, { depthBuffer: true, colorSpace: T.SRGBColorSpace })
    const matrix = new T.Matrix4(),
      position = new T.Vector3(),
      quaternion = new T.Quaternion()
    return { target, matrix, position, quaternion, clock: -10 }
  }
  const memories = [memory(), memory(), memory()]
  const lens = new T.PerspectiveCamera(),
    direction = new T.Vector3()
  const bus = new T.Vector4()
  const headlights = new T.Vector2()
  const uniforms = {
    ...sky.at,
    exterior: { value: plan },
    silver: { value: memories[0].target.texture },
    rayMatrix: { value: memories[0].matrix },
    coach: { value: bus },
    lamp: { value: headlights },
  }
  const ground = new T.Mesh(
    new T.PlaneGeometry(330, 330).rotateX(-Math.PI * 0.5),
    new T.ShaderMaterial({
      uniforms,
      defines: compact ? { ECONOMY: 1 } : {},
      vertexShader: `
      uniform mat4 rayMatrix;
      varying vec3 world;
      varying vec4 projected;
      void main(){
        world=position;
        projected=rayMatrix*vec4(world,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      uniform sampler2D exterior;
      uniform sampler2D silver;
      uniform sampler2D noiseMap;
      uniform vec4 fronts;
      uniform vec2 pulse;
      uniform vec3 grid;
      uniform vec3 radiance[3];
      uniform vec4 coach;
      uniform vec2 lamp;
      uniform vec3 air;
      uniform float moment;
      varying vec3 world;
      varying vec4 projected;
      float hash(vec2 p){
        vec3 a=fract(vec3(p.xyx)*vec3(.103,.109,.133));
        a+=dot(a,a.yzx+31.53);
        return fract((a.x+a.y)*a.z);
      }
      float ring(vec2 p){
        vec2 cell=floor(p);
        float seed=hash(cell);
        float u=fract(moment*1.63+seed*3.678);
        vec2 offset=vec2(fract(seed*61.),fract(seed*783.))-.5;
        float d=length(fract(p)-.5-.29*offset);
        float edge=1.-smoothstep(.0,.027,abs(d-u*.339));
        return edge*(1.-u)*step(seed,.391+fronts.x*.61);
      }
      void main(){
        vec2 xz=world.xz;
        float d=distance(cameraPosition,world);
        vec2 p=abs(xz);
        float storm=fronts.x, warning=fronts.y, flash=fronts.z;
        bool bridge=p.x<4.4||abs(p.x-44.)<4.4;
        bool channel=(p.y<7.53&&!bridge)||p.x>93.2||p.y>84.2;
        vec3 paint=texture2D(exterior,vec2(.5)+vec2(xz.x,-xz.y)/192.).rgb;
        vec3 rough=texture2D(noiseMap,xz*vec2(.089,.161)).rgb;
        vec3 worn=texture2D(noiseMap,xz*vec2(.036,.024)+.617).rgb;
        float grain=hash(floor(xz*88.));
        float n=dot(rough,vec3(.54,.18,.076))+worn.r*.242;
        float wet=smoothstep(.331,.696,n+storm*.15+grain*.047);
        vec3 flow=texture2D(noiseMap,xz*vec2(.147,.955)+moment*vec2(.069,.058)).rgb;
        float wave=flow.r*.57+flow.g*.43;
        float ripple=0.;
        if(d<26.){
          ripple=ring(xz*1.33);
          #ifndef ECONOMY
          ripple+=ring(xz*2.35+15.58)*(.39+.47*storm);
          #endif
          ripple*=1.-smoothstep(10.,26.,d);
        }
        float swell=0.;
        if(storm>.01){
          float crest=p.y-7.5-fronts.w*22.87+rough.r*.615+worn.g*1.23;
          float foam=abs(mod(crest+29.,58.)-29.);
          swell=storm*(1.-smoothstep(.0,2.29,foam))*(.36+.7*wave);
        }
        vec2 uv=projected.xy/max(.001,projected.w)*.5+.5;
        float extent=max(abs(uv.x-.5),abs(uv.y-.5));
        float border=1.-smoothstep(.43,.503,extent);
        float scratch=(grain-.5)*(.87-.64*wet);
        vec2 bend=(rough.gb-.5)*vec2(.004,.012)+vec2(.004,.026)*scratch;
        uv+=channel?vec2(.017*(n-.5),.162*(wave-.495)):bend;
        uv.y+=ripple*.014+(wave-.5)*(.016*storm+.13*swell);
        vec3 shine=texture2D(silver,clamp(uv,.001,.999)).rgb;
        #ifndef ECONOMY
        vec2 blur=vec2(.001,.012)*(.84-.57*wet);
        shine=shine*.62+.19*(texture2D(silver,uv+blur).rgb+texture2D(silver,uv-blur).rgb);
        #endif
        vec3 reflected=mix(air*.58,sRGBTransferOETF(vec4(shine,1.)).rgb,border);
        float grazing=1.-clamp(cameraPosition.y/max(.1,d),0.,1.);
        vec3 rgb=paint*(.684+.216*grain-.079*pulse.x+flash*.36);
        float coat=(.14+.443*wet)*(.57+.57*grazing);
        rgb=mix(rgb,reflected,coat)+max(vec3(0.),reflected-.44)*(.23+.19*wet);
        rgb+=wet*ripple*vec3(.123,.167,.187);
        // High-water surge travels from the canal to both districts. The
        // swash stays below the ankles and never obscures a drone's marker.
        rgb+=swell*(.197+.093*sin(p.y*7.9-moment*34.))*vec3(.56,.82,1.);
        if(channel){
          rgb=mix(vec3(.026,.066,.148),reflected,.348+wave*.51);
          rgb+=vec3(.111,.32,.49)*smoothstep(.75,.894,wave);
        }else if(p.y<7.53&&bridge){
          float seam=1.-smoothstep(.019,.051,abs(mod(p.y,.604)-.301));
          rgb*=1.-seam*.453;
        }
        vec2 delta=xz-coach.xy;
        if(dot(delta,delta)<267.){
          vec2 offset=vec2(dot(delta,vec2(coach.w,-coach.z)),dot(delta,coach.zw));
          float width=abs(offset.x);
          float lampX=abs(width-.75);
          float reach=smoothstep(3.,4.18,offset.y)*(1.-smoothstep(4.,12.7,offset.y));
          float spread=1.-smoothstep(.081,.283+.159*max(0.,offset.y),lampX);
          float beam=spread*reach;
          rgb+=vec3(.791,.887,1.)*beam*(.17+.17*wet);
          float ao=length(max(abs(offset)-vec2(1.191,3.77),vec2(0.)));
          float tire=length(vec2((width-1.12)*1.5,abs(offset.y)-2.235));
          rgb*=1.-.86*(1.-smoothstep(.055,.614,ao));
          rgb*=.15+.85*smoothstep(.19,.62,tire);
          rgb+=vec3(.1,.45,.411)*exp(-ao*1.677)*(.34+.68*lamp.x)*smoothstep(.08,.47,tire);
          rgb+=vec3(.784,.134,.021)*exp(-abs(offset.y+3.99)*.75)*exp(-abs(width-1.038)*3.)*(.19+lamp.y*.47);
        }
        float shoulder=min(abs(mod(xz.x+22.,44.)-22.),min(abs(p.y-14.),min(abs(p.y-44.),abs(p.y-76.))));
        float line=1.-smoothstep(.03,.26,abs(shoulder-4.58));
        rgb+=line*vec3(.73,.184,.023)*warning;
        rgb+=line*grid.x*vec3(.527,.253,.03);
        rgb+=line*grid.z*vec3(.234,.112,.37);
        rgb+=grid.y*(.72+wet*.28)*vec3(.026,.078,.054);
        float strobes=1.-smoothstep(.0,.32,abs(sin(xz.x*.4+xz.y*.24-moment*2.36)));
        rgb+=line*storm*vec3(.86,.153,.024)*(.44+.56*strobes);
        // The wet shoulder reflects the advancing edge of each safe street.
        for(int i=0;i<3;i++){
          if(radiance[i].z>0.){
            float len=distance(xz,radiance[i].xy);
            float light=smoothstep(.0,4.,radiance[i].z-len);
            rgb+=vec3(.69,.31,.075)*light*(.084+line*.86+.031*wet);
          }
        }
        rgb=mix(rgb,air,smoothstep(11.,115.,d)*.86);
        gl_FragColor=sRGBTransferEOTF(vec4(max(rgb,vec3(0.)),1.));
        #include <colorspace_fragment>
      }`,
    })
  )
  ground.renderOrder = 3
  root.add(ground)
  function update(s: Surge) {
    const q = s.bus
    bus.set(q.x, q.z, Math.sin(q.yaw), Math.cos(q.yaw))
    headlights.set(q.pickup, q.dwell > 0 ? 1 : 0)
  }
  function reflect(camera: T.PerspectiveCamera, index: number, t: number, low: boolean, split: boolean) {
    const copy = memories[index]
    const width = Math.round((low ? 218 : split ? 364 : 469) * Math.min(1, Math.sqrt(camera.aspect)))
    const height = Math.round(width / camera.aspect)
    // At 60 Hz one of the three players normally gets a fresh mirror each
    // frame. Dashes and fast turns can request one sooner.
    const frequency = low ? 10 : split ? 20 : 30
    const phase = index / 3 + 0.0001
    const due = Math.floor(t * frequency + phase) !== Math.floor(copy.clock * frequency + phase)
    const moved = copy.position.distanceToSquared(camera.position) > (low ? 0.48 : 0.219)
    const turned = Math.abs(copy.quaternion.dot(camera.quaternion)) < 0.998
    const target = copy.target
    if (t < copy.clock || moved || turned || due || target.width !== width || target.height !== height) {
      target.setSize(width, height)
      copy.position.copy(camera.position)
      copy.quaternion.copy(camera.quaternion)
      copy.clock = t
      lens.copy(camera, false)
      lens.layers.disable(2)
      lens.position.y *= -1
      camera.getWorldDirection(direction)
      direction.y *= -1
      lens.up.set(0, 1, 0).applyQuaternion(camera.quaternion)
      lens.up.x *= -1
      lens.up.z *= -1
      lens.lookAt(direction.add(lens.position))
      lens.updateMatrixWorld()
      copy.matrix.multiplyMatrices(lens.projectionMatrix, lens.matrixWorldInverse)
      sky.follow(lens.position)
      ground.visible = false
      try {
        renderer.setRenderTarget(target)
        renderer.render(root, lens)
      } finally {
        renderer.setRenderTarget(null)
        ground.visible = true
      }
    }
    sky.follow(camera.position)
    uniforms.rayMatrix.value = copy.matrix
    uniforms.silver.value = target.texture
  }
  return {
    update,
    reflect,
    dispose() {
      plan.dispose()
      for (const cache of memories) cache.target.dispose()
    },
  }
}
