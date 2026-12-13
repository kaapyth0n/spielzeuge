import * as T from 'three'
import { clamp, obstacles, tunnel } from './port'
import { sightDistance } from './port-patrol'
import type { Body } from './actors-motion'
import type { Tide } from './tide'
import type { Exposure } from './port-photo'

// The frozen view has its own depth sample. Nothing is allocated until a
// player opens the camera, and neither the game clock nor a pose advances.
export function negative(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const sensor = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: Math.min(4, renderer.capabilities.maxSamples),
  })
  const lens = new T.ShaderMaterial({
    uniforms: {
      frame: { value: sensor.texture },
      depthMap: { value: sensor.depthTexture },
      range: { value: new T.Vector4() },
      point: { value: new T.Vector2(-1, -1) },
      pixel: { value: new T.Vector2() },
      filterMode: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
    varying vec2 uv0;
    void main(){ uv0=uv; gl_Position=vec4(position.xy,0.,1.); }
  `,
    fragmentShader: `
    varying vec2 uv0;
    uniform sampler2D frame,depthMap;
    uniform vec4 range;
    uniform vec2 pixel,point;
    uniform int filterMode;
    float metres(vec2 pt){
      float z=texture2D(depthMap,pt).r;
      return range.x*range.y/max(.0001,range.y-z*(range.y-range.x));
    }
    void main(){
      vec2 p=uv0-.5;
      float radius=dot(p,p);
      float depth=metres(uv0);
      float target=range.z;
      if(point.x>=0.)target=max(.2,metres(point));
      float plane=1.-target/depth;
      float spread=smoothstep(.04,.9,point.x>=0.?abs(plane):plane);
      float lens=range.w*spread;
      vec3 center=texture2D(frame,uv0).rgb;
      vec3 color=center;
      if(lens>.01){
        float mass=1.;
        vec2 dir=vec2(1.,0.);
        for(int i=1;i<=21;i++){
          dir=mat2(-.73737,-.67549,.67549,-.73737)*dir;
          vec2 offset=dir*sqrt(float(i)/21.)*lens*pixel;
          vec2 pt=clamp(uv0+offset,vec2(.001),vec2(.999));
          vec3 c=texture2D(frame,pt).rgb;
          float w=smoothstep(.04,.18,sign(plane)*(1.-target/metres(pt)));
          w*=.9+3.1*pow(max(c.r,max(c.b,c.g)),4.);
          color+=c*w;
          mass+=w;
        }
        color/=mass;
      }
      vec3 glow=texture2D(frame,uv0+pixel*vec2(3.,4.)).rgb+texture2D(frame,uv0-pixel*vec2(3.,4.)).rgb;
      color+=(1.-color)*glow*glow*.052;
      float luma=dot(color,vec3(.2126,.7152,.0722));
      if(filterMode==1) {
         vec3 tint=mix(vec3(.116,.609,1.31),vec3(1.34,.28,.71),smoothstep(.064,.4,luma));
         color=mix(color,luma*tint,.54);
         color+=vec3(.013,.001,.04);
      }else if(filterMode==2){
         float red=smoothstep(.159,.41,color.r-max(color.g,color.b));
         color=mix(vec3(.92,.94,1.03)*max(0.,luma*1.18-.043),vec3(.98,.017,.041),red);
      }else if(filterMode==3){
         color=mix(color,vec3(luma),.27);
         color=color*vec3(1.13,1.02,.72)+vec3(.03,.008,.001);
         color*=.917+.083*sin(uv0.y/pixel.y*2.365);
      }
      float grain=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      color*=1.-smoothstep(.056,.53,radius)*.53;
      color+=sqrt(clamp(color,0.,1.))*(grain-.5)*(filterMode==3?.082:.031);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }
  `,
  })
  const sheet = new T.Scene(),
    flat = new T.Camera()
  const frame = new T.Mesh(new T.PlaneGeometry(2, 2), lens)
  frame.frustumCulled = false
  sheet.add(frame)
  const origin = new T.Vector3(),
    chin = new T.Vector3(),
    direction = new T.Vector3()
  const crossing = (g: Tide, y: number, angle: number, d: number) => {
    const x = Math.sin(angle),
      z = Math.cos(angle)
    if (g.p.below) {
      for (let at = 0.42; at < d; at += 0.07) {
        if (!tunnel(origin.x + at * x, origin.z + at * z, 0.23)) return at - 0.07
      }
    } else if (y < 3.41) {
      // A drone can clear a parked car or the bus. A portrait lens cannot.
      return sightDistance(origin, x, z, d, 0.055, obstacles)
    }
    return d
  }
  function expose(g: Tide, state: Exposure, scene: T.Scene, actor: Body, w: number, h: number, before: () => void) {
    const ratio = w / h
    const scale = Math.min(2.4, Math.sqrt((state.full ? 3280000 : 1340000) / (w * h)), 3072 / Math.max(w, h))
    const width = Math.max(2, Math.round(w * scale)),
      height = Math.max(2, Math.round(h * scale))
    if (renderer.domElement.width !== width || renderer.domElement.height !== height)
      renderer.setSize(width, height, false)
    const tele = 1 - clamp((state.distance - 0.83) / 2.52, 0, 1)
    actor.root.updateMatrixWorld(true)
    chin.set(0, 14.4, 5.51).applyMatrix4(actor.head.matrixWorld)
    actor.pelvis.getWorldPosition(origin)
    origin.lerp(chin, 0.11 + 0.845 * tele)
    origin.y += state.height
    if (g.p.below) origin.y = clamp(origin.y, 0.31, 2.34)
    direction.set(0, 14.4, 7).applyMatrix4(actor.head.matrixWorld).sub(chin)
    if (state.chase) {
      // Start on the photographer's actual gameplay frame. Panning leaves the
      // camera where the game's collision solver placed it.
      camera.rotateY(-state.yaw)
      camera.rotateX(clamp(0.07 - state.slope + 0.16 * state.height, -1.23, 1.23))
      camera.zoom = 1.55 / state.distance
    } else {
      const start = Math.atan2(direction.x, direction.z)
      if (state.base === undefined) {
        let best = 0,
          choice = start
        for (const off of [0.23, -0.33, 0, 0.72, -0.72, 1.27, -1.27, 1.82, -1.82, 2.67, -2.67, Math.PI]) {
          const free = crossing(g, origin.y, start + off, state.distance) - 0.094 * Math.abs(off)
          if (free > best) {
            best = free
            choice = start + off
          }
          if (free > state.distance - 0.031) break
        }
        state.base = choice
      }
      let a = state.base + state.yaw
      const wish = state.distance
      const minimum = Math.min(wish, 0.54)
      let free = crossing(g, origin.y, a, wish)
      // Slip along a wall instead of turning the camera through it.
      if (free < minimum) {
        for (let i = 1; i <= 27 && free < minimum; i++) {
          for (const sign of [-1, 1]) {
            const next = state.base + state.yaw + sign * i * 0.12
            const room = crossing(g, origin.y, next, wish)
            if (room > free) {
              a = next
              free = room
            }
            if (free >= minimum) break
          }
        }
      }
      const dist = clamp(free - 0.044, 0.36, wish)
      camera.position.copy(origin)
      camera.position.x += Math.sin(a) * dist
      camera.position.z += Math.cos(a) * dist
      camera.position.y = clamp(origin.y + state.slope * dist, 0.135, g.p.below ? 2.54 : 100)
      const vertical = 0.68 + 0.22 * (1 - tele)
      const fov = 2 * Math.atan((Math.tan(vertical * 0.5) * Math.max(1, Math.min(1.66, 0.794 / ratio)) * wish) / dist)
      camera.fov = Math.min((fov * 180) / Math.PI, 93)
      camera.lookAt(origin)
    }
    camera.aspect = ratio
    camera.rotateZ(state.tilt)
    camera.updateProjectionMatrix()
    before()
    sensor.setSize(width, height)
    renderer.setRenderTarget(sensor)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    lens.uniforms.pixel.value.set(1 / width, 1 / height)
    lens.uniforms.filterMode.value = state.stock
    lens.uniforms.point.value.set(state.aim?.x ?? -1, 1 - (state.aim?.y ?? 0))
    lens.uniforms.range.value.set(
      camera.near,
      camera.far,
      camera.position.distanceTo(origin),
      state.focus ? Math.min(width, height) * (state.chase ? 0.007 : 0.0055 + 0.0075 * tele) : 0
    )
    renderer.render(sheet, flat)
  }
  return {
    expose,
    dispose() {
      sensor.dispose()
      frame.geometry.dispose()
      lens.dispose()
    },
  }
}
