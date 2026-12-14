import * as T from 'three'
import { rng } from './engine'
import type { Sky } from './surge-scene-sky'
import type { Runner } from './surge-model'
import { roadsX, roadsZ } from './port'

// Preserve the city's existing UV animation and textures. The same moving
// blackout and lightning are applied to all tiles, whichever view draws them.
export function lightBlocks(group: T.Object3D, sky: Sky) {
  const found = new Set<T.MeshBasicMaterial>()
  const primary = { value: new T.Vector3() }
  group.traverse((object) => {
    if (!(object instanceof T.Mesh) || !(object.material instanceof T.MeshBasicMaterial)) return
    const mat = object.material
    if (found.has(mat)) return
    found.add(mat)
    const previous = mat.onBeforeCompile
    const key = 'aurora-blackout-' + found.size
    mat.customProgramCacheKey = () => key
    mat.onBeforeCompile = (shader, renderer) => {
      previous.call(mat, shader, renderer)
      shader.uniforms.fronts = sky.at.fronts
      shader.uniforms.grid = sky.at.grid
      shader.uniforms.radiance = sky.at.radiance
      shader.uniforms.primary = primary
      shader.vertexShader =
        'varying vec3 district;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        district=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>
      `
        )
      shader.fragmentShader =
        'varying vec3 district;uniform vec4 fronts;uniform vec3 grid;uniform vec3 primary;uniform vec3 radiance[3];\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        float flash=fronts.z;
        float blackout=fronts.x*smoothstep(-.4,.4,sin(district.z*.24+district.x*.083-fronts.w*4.4));
        float low=1.-smoothstep(.0,3.8,district.y);
        float sky=1.-low;
        float facing=.5+.5*cos(district.x*.64+district.z*.41);
        outgoingLight*=vec3(1.,.992,1.02)+flash*vec3(.3,.49,.79)*(.61+sky)-blackout*.26;
        outgoingLight+=flash*vec3(.041,.062,.157)*sky;
        outgoingLight+=fronts.y*vec3(.16,.019,.008)*low*facing;
        outgoingLight+=grid.y*vec3(.005,.072,.041)*(.51+facing*.5)*low;
        outgoingLight*=vec3(1.,1.,1.)+grid.y*vec3(.13,.41,.26);
        // Warm windows and reflected light return by street, including
        // in a blackout. Luminance favours the existing painted panes.
        for(int i=0;i<3;i++){
          if(radiance[i].z>0.){
            float distanceToLamp=distance(district.xz,radiance[i].xy);
            float wave=smoothstep(0.,3.2,radiance[i].z-distanceToLamp);
            float window=smoothstep(.13,.41,dot(outgoingLight,vec3(.34,.55,.11)));
            float rise=1.-smoothstep(8.,20.,district.y);
            outgoingLight+=wave*rise*(.035+.45*window)*vec3(.94,.38,.081);
          }
        }
        // Road signs, cables and palms behind the boom become a fine screen
        // only where they would obscure the local runner. Mirrored views keep
        // their complete silhouettes.
        vec2 boom=cameraPosition.xz-primary.xz;
        float reach=length(boom);
        if(reach<2.63){
          float rear=dot(district.xz-primary.xz,boom)/max(.01,reach);
          if(rear>.39+smoothstep(2.07,2.63,reach)*2.34)discard;
        }
        if(cameraPosition.y>0.){
          vec3 rel=district-cameraPosition;
          vec3 end=primary-cameraPosition;
          float u=clamp(dot(rel,end)/max(.001,dot(end,end)),.0,1.);
          vec3 q=rel-end*u;
          float dist=length(q*vec3(1.,.63,1.));
          float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
          float hole=(1.-smoothstep(.34,.85,dist))*(1.-smoothstep(.68,.962,u));
          if(hole>dither)discard;
        }
        #include <opaque_fragment>
      `
        )
    }
  })
  return (p: Runner) => primary.value.set(p.x, 1.05, p.z)
}

function droplets(root: T.Scene, sky: Sky, compact: boolean) {
  const count = compact ? 895 : 1880
  const r = rng(712)
  const geometry = new T.BufferGeometry()
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    strength: number[] = []
  for (let i = 0; i < count; i++) {
    const x = r() * 29,
      y = r() * 13,
      z = r() * 29,
      u = r()
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      pos.push(x, y, z)
      uv.push(a, b)
      strength.push(u)
    }
    const a = 4 * i
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setAttribute('weight', new T.Float32BufferAttribute(strength, 1))
  geometry.setIndex(indices)
  const shader = new T.ShaderMaterial({
    uniforms: { ...sky.at },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute float weight;
      uniform float moment;
      uniform vec4 fronts;
      varying vec2 cell;
      varying float glow;
      void main(){
        float velocity=11.4+weight*7.9;
        vec3 p=position;
        p.y=mod(p.y-moment*velocity,13.);
        p.xz=mod(p.xz+moment*vec2(2.53,-1.147)-cameraPosition.xz+14.5,29.)-14.5+cameraPosition.xz;
        p.x+=.45*fronts.x*sin(moment*2.39+position.z);
        vec3 span=vec3(-.2-fronts.x*.38,1.,.091)*(.17+.37*weight+.24*fronts.x);
        vec4 pt=viewMatrix*vec4(p+uv.y*span,1.);
        float d=-pt.z;
        pt.x+=uv.x*(.0048+max(.0,d)*.00069);
        cell=uv;
        float screen=smoothstep(.71,2.1,d)*(1.-smoothstep(8.7,14.4,d));
        glow=screen*(.144+.168*fronts.x+.094*fronts.z)*(.71+.31*weight);
        gl_Position=projectionMatrix*pt;
      }`,
    fragmentShader: `
      varying vec2 cell;
      varying float glow;
      void main(){
        float line=(1.-abs(cell.x))*(1.-cell.y);
        gl_FragColor=vec4(vec3(.39,.73,1.)*line*glow,1.);
        #include <colorspace_fragment>
      }`,
  })
  shader.forceSinglePass = true
  const rain = new T.Mesh(geometry, shader)
  rain.renderOrder = 5
  rain.frustumCulled = false
  rain.layers.set(2)
  root.add(rain)
  return (low: boolean) => {
    const wet = sky.at.fronts.value.x
    geometry.setDrawRange(0, 6 * Math.floor(count * (0.42 + 0.58 * wet) * (low ? 0.7 : 1)))
  }
}

function vapor(root: T.Scene, sky: Sky) {
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    scale: number[] = []
  const r = rng(214)
  let index = 0
  function tuft(x: number, z: number, y: number, width: number, height: number, kind: number) {
    const shift = r() * 6.27
    for (const [a, b] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 1],
    ]) {
      pos.push(x, y, z)
      uv.push(a, b)
      scale.push(width, height, shift, kind)
    }
    indices.push(index, index + 1, index + 2, index, index + 2, index + 3)
    index += 4
  }
  for (const z of roadsZ) {
    for (const x of roadsX) {
      const d = (x + z) % 8 ? 1 : -1
      tuft(x + d * 5.36, z - 3.98, 0.026, 1.4 + r(), 1.1 + r(), 0)
      tuft(x - d * 4.13, z + 6.812, 0.029, 0.84 + r(), 1.37 + r(), 0)
    }
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 34; i++) tuft(-95 + i * 5.78, d * (6.7 + r()), -0.033, 3.576, 0.74 + r() * 0.62, 1)
  }
  for (let j = 0; j < 28; j++) tuft((j % 2 ? 1 : -1) * 98, -86 + 6.4 * j, 0.0, 7.9, 3.61 + r() * 2.5, 1)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setAttribute('billow', new T.Float32BufferAttribute(scale, 4))
  geometry.setIndex(indices)
  const mat = new T.ShaderMaterial({
    uniforms: { ...sky.at },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec4 billow;
      uniform vec4 fronts;
      uniform float moment;
      varying vec2 v;
      varying vec3 data;
      void main(){
        float phase=billow.z+moment*.9;
        vec3 p=position;
        p.x+=uv.y*(.24+.84*fronts.x+.21*sin(phase));
        p.y+=uv.y*billow.y*(.83+.33*fronts.x+.14*cos(phase));
        vec4 eye=viewMatrix*vec4(p,1.);
        eye.x+=uv.x*billow.x*(.37+.66*uv.y);
        float fade=smoothstep(1.41,3.42,-eye.z)*(1.-smoothstep(19.,48.,-eye.z));
        data=vec3(billow.z,billow.w,fade);
        v=uv;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 v;
      varying vec3 data;
      uniform sampler2D noiseMap;
      uniform vec4 fronts;
      uniform float moment;
      void main(){
        vec2 uv=vec2(v.x*.133+data.x-moment*.042,v.y*.162-moment*.095);
        vec3 n=texture2D(noiseMap,uv).rgb;
        float veil=dot(n,vec3(.64,.36,.0));
        float edge=1.-smoothstep(.01,.89,abs(v.x+sin(uv.y*12.+data.x)*.084));
        float fade=(1.-smoothstep(.0,.93,v.y))*edge;
        float shape=smoothstep(.282,.72,veil);
        vec3 tint=mix(vec3(.43,.58,.87),vec3(.117,.55,.73),data.y);
        float intensity=data.z*.229*(.524+.72*fronts.x+.25*fronts.z)*(.43+.58*data.y);
        gl_FragColor=vec4(tint*shape*fade*intensity,1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geometry, mat)
  mesh.renderOrder = 4
  mesh.layers.set(2)
  root.add(mesh)
  return mesh
}
export function rainfall(root: T.Scene, sky: Sky, compact: boolean, reduced: boolean) {
  const rain = reduced ? undefined : droplets(root, sky, compact)
  const mist = vapor(root, sky)
  const surf = reduced ? undefined : breakers(root, sky)
  return (low: boolean) => {
    rain?.(low)
    if (surf) surf.visible = sky.at.fronts.value.x > 0.01
    mist.visible = !low || sky.at.fronts.value.x > 0.09
  }
}

// A pair of flood fronts rolls out from each bank. Both the jagged leading
// edge and the smaller break behind it advance at the velocity of the
// refracted streak in the road shader. Only ankles should disappear in it.
function breakers(root: T.Scene, sky: Sky) {
  const pos: number[] = [],
    uv: number[] = [],
    index: number[] = []
  let count = 0
  for (const bank of [-1, 1])
    for (const offset of [0, 58]) {
      for (const spray of [0, 1]) {
        const n = 392
        for (let j = 0; j <= n; j++) {
          const x = 188 * (j / n - 0.5)
          for (const y of [0, 1]) {
            pos.push(x, offset, bank)
            uv.push(spray, y)
          }
          if (j > 0) index.push(count - 2, count - 1, count, count, count - 1, count + 1)
          count += 2
        }
      }
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  const mat = new T.ShaderMaterial({
    uniforms: { ...sky.at },
    side: T.DoubleSide,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader: `
    uniform vec4 fronts;
    uniform float moment;
    varying vec3 v;
    varying float fade;
    void main(){
      float t=fronts.w;
      float x=position.x;
      float bank=position.z;
      float phase=mod(22.87*t+29.,58.)-29.+position.y;
      float r=x*3.411+bank*5.7+moment*7.7;
      float chaos=.39*sin(r)+.42*sin(x*1.19-moment*4.84)+.19*sin(x*17.36-t*11.4);
      float crest=6.9+phase+chaos*.59-.9*uv.x;
      float lip=uv.y*mix(.24,.56,uv.x)*(.8+.55*cos(r*4.35));
      float back=uv.y*mix(.58,1.3,uv.x);
      vec3 p=vec3(x,.027+lip,(crest-back)*bank);
      vec4 view=viewMatrix*vec4(p,1.);
      fade=smoothstep(.0,2.1,phase)*(1.-smoothstep(74.,78.,phase));
      fade*=smoothstep(.41,2.,-view.z)*(1.-smoothstep(21.,47.,-view.z));
      v=vec3(x,uv.y,uv.x);
      gl_Position=projectionMatrix*view;
    }`,
    fragmentShader: `
    uniform vec4 fronts;
    uniform sampler2D noiseMap;
    uniform float moment;
    varying vec3 v;
    varying float fade;
    void main(){
      vec2 uv=vec2(v.x*.21,v.y*.12+moment*.56);
      vec3 tex=texture2D(noiseMap,uv).rgb;
      float cloud=.74*tex.g+.26*tex.b;
      float veil=1.-smoothstep(.0,.96,v.y);
      float foam=smoothstep(.23,.71,cloud)*(1.-smoothstep(.53,1.,v.y));
      float alpha=fade*fronts.x*mix(.346,.126,v.z)*(.39*veil+.74*foam);
      gl_FragColor=vec4(vec3(.41,.89,1.)*alpha,1.);
      #include <colorspace_fragment>
    }`,
  })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.layers.set(2)
  mesh.renderOrder = 3
  root.add(mesh)
  return mesh
}
