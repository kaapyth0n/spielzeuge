import { directions } from './port-path'
import type { Tide } from './tide'

import * as T from 'three'
import { dist, sites, tone } from './port'

// The same symbols are printed on the map, the street and the HUD.
function plate(glyph: string) {
  const page = document.createElement('canvas')
  page.width = page.height = 128
  const c = page.getContext('2d')!
  c.lineWidth = 4
  c.fillStyle = '#171129'
  c.strokeStyle = c.shadowColor = '#fff'
  c.shadowBlur = 6
  c.beginPath()
  c.moveTo(36, 12)
  c.lineTo(99, 12)
  c.lineTo(110, 23)
  c.lineTo(110, 84)
  c.lineTo(98, 96)
  c.lineTo(30, 96)
  c.lineTo(18, 84)
  c.lineTo(18, 30)
  c.closePath()
  c.fill()
  c.stroke()
  c.shadowBlur = 0
  c.fillStyle = '#fff'
  c.fillRect(22, 5, 39, 2)
  c.fillRect(81, 102, 25, 2)
  c.beginPath()
  c.moveTo(52, 104)
  c.lineTo(76, 104)
  c.lineTo(64, 118)
  c.fill()
  c.font = '900 57px Arial, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(glyph, 64, 56, 70)
  const map = new T.CanvasTexture(page)
  map.colorSpace = T.SRGBColorSpace
  return map
}
const vertexShader = `varying vec2 v;
void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
export function beacon(id: number) {
  const group = new T.Group()
  const color = { value: new T.Color(tone(id)) }
  const time = { value: 0 }
  const signal = { value: 0 }
  const ground = new T.Mesh(
    new T.PlaneGeometry(2.62, 2.62).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { color, time, signal },
      vertexShader,
      fragmentShader: `
        uniform vec3 color;
        uniform float time;
        uniform float signal;
        varying vec2 v;
        void main(){
          vec2 pos=v*2.-1.;
          float r=length(pos);
          float angle=atan(pos.x,pos.y)/6.2831853+1.;
          float edge=1.-smoothstep(.006,.025,abs(r-.82));
          float ticks=step(.24,fract(angle*40.))*(1.-smoothstep(.007,.03,abs(r-.89)));
          float sweep=fract(angle*3.+time*.42);
          float ring=step(.32,sweep)*edge;
          float flash=1.-smoothstep(.0,.053,abs(r-fract(time*.72)*.89));
          float a=.17*(1.-smoothstep(.0,.9,r))+.65*ring+.41*ticks+signal*flash*.46;
          gl_FragColor=vec4(color,a);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.76, 1.1, 1.75, 28, 1, true),
    new T.ShaderMaterial({
      uniforms: { color, time, signal },
      vertexShader,
      fragmentShader: `varying vec2 v;uniform vec3 color;uniform float time;uniform float signal;
      void main(){
        float line=step(.92,fract(v.x*56.+time*.32))*.34+.32;
        float scan=step(.91,fract(v.y*14.-time*2.));
        float a=(1.-v.y)*(1.-v.y)*(.24+.27*signal)*(.22+line+scan*.41);
        gl_FragColor=vec4(color,a);
        #include <colorspace_fragment>
      }`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  beam.position.y = 0.875
  const place = sites[id]
  const map = plate(place.glyph)
  const sign = new T.Sprite(new T.SpriteMaterial({ map, color: color.value, transparent: true, depthWrite: false }))
  group.add(ground, beam, sign)
  group.position.set(place.x, 0.059, place.z)
  return {
    group,
    update(t: number, d: number, enabled: boolean, focus: boolean, reduced: boolean) {
      color.value.set(enabled ? '#72ffae' : tone(id))
      sign.material.color.copy(color.value)
      time.value = reduced ? 0 : t
      signal.value = Number(focus)
      beam.visible = focus || d < 4.2
      sign.visible = d > 2.65
      sign.material.opacity = Math.min(1, (d - 2.65) * 1.5, Math.max(0, (49 - d) * 0.09))
      sign.position.y = (place.actor !== undefined ? 2.45 : 1.75) + (reduced ? 0 : 0.062 * Math.sin(t * 2 + id))
      sign.scale.setScalar((focus ? 0.78 : 0.66) + Math.min(0.61, d * 0.017))
    },
    dispose() {
      sign.material.dispose()
      map.dispose()
    },
  }
}

export function sector() {
  const time = { value: 0 },
    lock = { value: 0 }
  const ring = new T.Mesh(
    new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { time, lock },
      vertexShader,
      fragmentShader: `varying vec2 v;uniform float time;uniform float lock;
      void main(){
        vec2 pos=v*2.-1.;
        float r=length(pos);
        float angle=atan(pos.x,-pos.y);
        float sector=1.-smoothstep(.84,.86,abs(angle));
        float edge=smoothstep(.949,.99,r)*sector;
        float sweep=1.-smoothstep(.001,.17,abs(angle-sin(time*3.)*.84));
        float grid=step(.92,fract(r*9.-time))*.07;
        float a=sector*(.12+lock*.18+grid+sweep*.21)+edge*.45;
        gl_FragColor=vec4(mix(vec3(1.,.026,.092),vec3(1.,.37,.042),sweep),a*(1.-smoothstep(.993,1.,r)));
        #include <colorspace_fragment>
      }`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  return {
    ring,
    set(t: number, alert: number) {
      time.value = t
      lock.value = alert
    },
  }
}

// Anchor the guidance chevrons to the pavement. Depth testing hides a
// route that goes behind the player, a vehicle or the corner of a building.
export function guideLights() {
  const geo = new T.BufferGeometry()
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-0.37, 0, -0.22, 0, 0, 0.065, 0.37, 0, -0.22, 0.37, 0, -0.037, 0, 0, 0.26, -0.37, 0, -0.037],
      3
    )
  )
  geo.setIndex([0, 1, 5, 5, 1, 4, 4, 1, 2, 2, 3, 4])
  const mat = new T.MeshBasicMaterial({
    color: 0xffe6ac,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    side: T.DoubleSide,
  })
  mat.forceSinglePass = true
  const mesh = new T.InstancedMesh(geo, mat, 14)
  mesh.frustumCulled = false
  mesh.layers.set(2)
  const local = new T.Matrix4(),
    tint = new T.Color()
  return (g: Tide, scene: T.Scene, reduced: boolean,hidden=false) => {
    mesh.visible=!hidden
    if(hidden)return
    if (mesh.parent !== scene) scene.add(mesh)
    mesh.count = 0
    const path = directions(g)
    for (let i = 0; i < Math.min(path.length - 1, 18); i += 2) {
      const q = path[i],
        n = path[i + 1],
        d = dist(g.p, q)
      if (d < 1.6 || d > 25) continue
      const angle = Math.atan2(n.x - q.x, n.z - q.z)
      const wave = reduced ? 1 : 0.86 + 0.14 * Math.cos(i - g.p.clock * 4)
      const f = wave * (1 - Math.max(0, d - 13) / 16)
      mesh.setColorAt(mesh.count, tint.setRGB(f, f, Math.min(f, 0.83)))
      mesh.setMatrixAt(mesh.count++, local.makeRotationY(angle).setPosition(q.x, g.p.below ? 0.126 : 0.073, q.z))
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
