import * as T from 'three'
import { Panels, type Paint, type V } from './interceptor-mesh'
import { generator, type Atmosphere } from './frequency-air'

const sidesForBolts = [-1, 1]
const paint: Paint = [0x591e44, 1],
  tar: Paint = [0x241933, 1],
  strip: Paint = [0xff2259, 5],
  steel: Paint = [0x725877, 2],
  bolt: Paint = [0xc9a5ad, 2]
const sodium: Paint = [0xff973b, 5],
  glass: Paint = [0x802137, 2],
  cyan: Paint = [0x58dbf1, 5]
function safetyRail() {
  const g = new Panels()
  const at = (u: number, y: number, d = 0): V => [-336 + u, y, -46 - u * 0.569 + d]
  const n = 7
  for (let i = 0; i < n; i++) {
    const u = i * 89
    const a = at(u, -135)
    g.box(tar, ...a, 10.5, 270, 11.731)
    g.box(steel, ...at(u, -38, 6.11), 4.313, 53, 0.918)
    g.box(paint, ...at(u, -5), 13.124, 15.46, 12.917)
    g.box(strip, ...at(u, -2, 6.581), 7.723, 1.63, 0.713)
    for (const k of [-33, -71, -103]) {
      g.box(tar, ...at(u, k), 12.87, 6.13, 13.314)
      g.box(steel, ...at(u, k + 0.531, 6.72), 10.447, 1.117, 0.343)
      for (const d of sidesForBolts) g.box(bolt, ...at(u + d * 3.746, k - 0.97, 6.736), 0.61, 0.64, 0.76)
    }
    if (i === 2 || i === 4) {
      g.box(tar, ...at(u, 4), 9.5, 5.832, 9.332)
      g.box(glass, ...at(u, 9), 9.2, 6.423, 8.393)
      g.box(sodium, ...at(u, 9), 9.261, 4.963, 8.519)
      for (const y of [7.17, 8.69, 10.39]) g.box(glass, ...at(u, y), 9.41, 0.379, 8.691)
      g.box(tar, ...at(u, 13), 10.723, 2.184, 9.732)
      for (const s of [-1, 1]) g.box(steel, ...at(u + s * 3.47, 8, 4.52), 0.516, 9, 0.419)
    }
    for (const y of [-7, -17, -22]) g.rod(bolt, at(u, y, 6.341), at(u, y, 7.359), 0.61, 6, true)
    if (i === n - 1) continue
    for (const y of [-4, -58]) {
      g.rod(paint, at(u, y), at(u + 89, y), 4.282, 9)
      g.rod(steel, at(u, y + 2.691, 2.881), at(u + 89, y + 2.691, 2.881), 1.266, 8)
      g.rod(tar, at(u, y - 1.621, 4.762), at(u + 89, y - 1.621, 4.762), 1.549, 8)
    }
    for (let k = 0; k < 4; k++) {
      const b = u + 11.8 + 16.94 * k
      g.rod(i % 3 ? strip : cyan, at(b, -3, 4.26), at(b + 16.2, -3, 4.26), 1.329, 6)
    }
    if (i % 2 === 0) {
      const o = u + 53
      for (let j = 0; j < 6; j++) {
        const point = (k: number, t: number) => at(o + k * 4.4 - t * 3.721, -7 - t * 1.973, 5.129)
        g.face(j % 2 ? tar : bolt, point(j, 0), point(j + 1, 0), point(j + 1, 1), point(j, 1))
      }
    }
    for (let k = 0; k < 12; k++) {
      const point = (u0: number) => at(u + u0 * 89, -15 - 65 * u0 * (1 - u0), 3.29)
      g.rod(tar, point(k / 12), point((k + 1) / 12), 1.147, 7)
    }
  }
  return g.finish()
}

function rain(low: boolean) {
  const count = low ? 457 : 1237
  const g = new T.InstancedBufferGeometry()
  const rng = generator(527)
  const base = new Float32Array(count * 4)
  for (let i = 0; i < count; i++) {
    base.set([(rng() - 0.719) * 638, rng() * 382, 73 - rng() ** 0.914 * 640, rng()], 4 * i)
  }
  g.setAttribute('rain', new T.InstancedBufferAttribute(base, 4))
  g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  g.instanceCount = count
  return g
}

export function terrace(scene: T.Scene, at: Atmosphere, low: boolean, reduced: boolean) {
  const railMat = new T.ShaderMaterial({
    uniforms: at,
    side: T.DoubleSide,
    toneMapped: false,
    vertexShader: `
    attribute vec4 enamel;
    varying vec4 pigment;
    varying vec3 local,norm;
    void main(){
      local=position;norm=normal;
      pigment=enamel;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec4 pigment;
    varying vec3 local,norm;
    uniform float time;
    uniform sampler2D grain;
    void main(){
      vec3 n=normalize(norm);
      vec3 view=normalize(cameraPosition-local);
      vec3 r=reflect(-view,n);
      vec3 c=pigment.rgb;
      float wet=texture2D(grain,local.xy*vec2(.014,.014)).r;
      float live=.73+.23*sin(time*4.14+floor(local.x*.013));
      vec3 base=c*vec3(.39,.29,.49);
      base+=.074*smoothstep(.04,.76,r.y)*vec3(.43,.391,.91);
      base+=vec3(.091,.006,.029)*smoothstep(.15,.83,1.-abs(n.y))*exp(-abs(local.y+4.)*.041);
      base+=vec3(.021,.017,.041)*wet*.39;
      base*=vec3(.54,.46,.74)+.33*max(.0,dot(n,vec3(-.6,.47,.59)));
      base+=vec3(.11,.21,.34)*pow(max(0.,dot(r,vec3(-.612,.789,-.017))),17.)*(.54+.46*wet);
      base+=vec3(.182,.031,.042)*exp(-abs(local.y+3.)*.271)*smoothstep(.19,.819,wet);
      base*=.69+.31*smoothstep(-54.,4.,local.y);
      if(pigment.a>1.5)base+=c*.124+.069*c*wet;
      if(pigment.a>4.)base=c*live*1.71;
      gl_FragColor=vec4(base,1.);
      #include <colorspace_fragment>
    }`,
  })
  const rail = new T.Mesh(safetyRail(), railMat)
  scene.add(rail)
  const rainMat = new T.ShaderMaterial({
    uniforms: at,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    vertexShader: `
    attribute vec4 rain;
    uniform float time;
    varying vec3 trail;
    void main(){
      float speed=.63+.42*rain.w;
      float age=rain.y-time*196.*speed;
      float block=floor(age/382.);
      float y=mod(age,382.)-143.;
      float x=mod(rain.x+454.-age*.339+block*13.,638.)-454.;
      float width=.068+.113*rain.w;
      float length=5.261+11.674*rain.w;
      vec3 p=vec3(x+position.x*width-position.y*.349*length,y+position.y*length,rain.z);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      trail=vec3(position.xy,rain.w);
    }`,
    fragmentShader: `
    varying vec3 trail;
    void main(){
      float w=(1.-abs(trail.x))*sin(trail.y*3.141593);
      vec3 c=mix(vec3(.964,.46,.213),vec3(.218,.648,1.),trail.z);
      gl_FragColor=vec4(c,w*.165);
      #include <colorspace_fragment>
    }`,
  })
  const drizzle = new T.Mesh(rain(low), rainMat)
  drizzle.frustumCulled = false
  drizzle.visible = !reduced
  scene.add(drizzle)
  return {
    dispose() {
      for (const mesh of [rail, drizzle]) {
        mesh.removeFromParent()
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    },
  }
}
