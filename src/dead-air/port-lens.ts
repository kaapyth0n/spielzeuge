import * as T from 'three'

// Linear-light bloom. Extract small neon highlights before downsampling so
// the glow of a thin sign doesn't switch on and off as the camera moves.
const vertexShader = `varying vec2 v;
void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`
const down = `varying vec2 v;
uniform sampler2D frame;
uniform vec2 pixel;
uniform float cutoff;
vec3 highlight(vec2 offset) {
  vec3 c=texture2D(frame,v+offset*pixel).rgb;
  float peak=max(c.r,max(c.g,c.b));
  return c*smoothstep(cutoff*.48,cutoff+.01,peak);
}
void main() {
  vec3 c=highlight(vec2(-1.,1.))+highlight(vec2(1.,-1.))+
    highlight(vec2(1.,1.))+highlight(vec2(-1.,-1.));
  gl_FragColor=vec4(c*.25,1.);
}`
const glow = `varying vec2 v;
uniform sampler2D frame;
uniform vec2 pixel;
void main() {
  vec3 c=texture2D(frame,v).rgb*.227027;
  c+=.316216*(texture2D(frame,v+1.384615*pixel).rgb+texture2D(frame,v-1.384615*pixel).rgb);
  c+=.070270*(texture2D(frame,v+3.230769*pixel).rgb+texture2D(frame,v-3.230769*pixel).rgb);
  gl_FragColor=vec4(c,1.);
}`
const finish = `varying vec2 v;
uniform sampler2D frame;
uniform sampler2D nearGlow;
uniform sampler2D farGlow;
uniform float night;
uniform float burst;
void main() {
  vec2 uv=v-.5;
  float edge=smoothstep(.04,.57,dot(uv,uv));
  vec3 src=texture2D(frame,v).rgb;
  vec3 halo=.17*texture2D(nearGlow,v).rgb+.31*texture2D(farGlow,v).rgb;
  vec3 c=src+(1.-src)*halo*vec3(1.,.79,.93)*(.70+night*.62);
  // A cyan toe and warm highlights tie together geometry and sky.
  c *= mix(vec3(.92,.97,1.04),vec3(1.09,1.025,1.),smoothstep(.15,.83,max(c.r,c.b)));
  c *= 1.-edge*.41;
  c += vec3(.005,.22,.21)*edge*burst;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`
export function lens(renderer: T.WebGLRenderer) {
  const scene = new T.Scene(),
    flat = new T.Camera()
  const keep = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    samples: Math.min(4, renderer.capabilities.maxSamples),
  })
  const targets = Array.from({ length: 4 }, () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false }))
  const [detail, a, b, haze] = targets
  const uniforms = {
    frame: { value: keep.texture },
    nearGlow: { value: detail.texture },
    farGlow: { value: haze.texture },
    pixel: { value: new T.Vector2() },
    cutoff: { value: 0.67 },
    night: { value: 0 },
    burst: { value: 0 },
  }
  const [select, blur, grade] = [down, glow, finish].map(
    (fragmentShader) =>
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        depthTest: false,
        depthWrite: false,
      })
  )
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), grade)
  quad.frustumCulled = false
  scene.add(quad)
  function pass(mat: T.ShaderMaterial, from: T.WebGLRenderTarget, to: T.WebGLRenderTarget | null, dx = 0, dy = 0) {
    uniforms.frame.value = from.texture
    uniforms.pixel.value.set(dx / from.width, dy / from.height)
    quad.material = mat
    renderer.setRenderTarget(to)
    renderer.render(scene, flat)
  }
  function expose(objects: T.Scene, camera: T.PerspectiveCamera, dark: number, burst: number, low: boolean) {
    if (low) {
      renderer.render(objects, camera)
      return
    }
    const { width: w, height: h } = renderer.domElement
    keep.setSize(w, h)
    detail.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    for (const rt of [a, b, haze]) rt.setSize(Math.ceil(w / 8), Math.ceil(h / 8))
    renderer.setRenderTarget(keep)
    renderer.render(objects, camera)
    uniforms.night.value = dark
    uniforms.burst.value = burst
    uniforms.cutoff.value = 0.72
    pass(select, keep, detail, 1, 1)
    uniforms.cutoff.value = 0
    pass(select, detail, a, 0.7, 0.7)
    pass(blur, a, b, 1.75, 0)
    pass(blur, b, haze, 0, 1.3)
    pass(grade, keep, null)
  }
  function dispose() {
    for (const o of [keep, ...targets, select, blur, grade, quad.geometry]) o.dispose()
  }
  return { expose, dispose }
}
