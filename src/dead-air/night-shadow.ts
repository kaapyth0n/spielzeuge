import * as T from 'three'

// One soft key for the seated guest. Filtering takes place in world units
// so the narrow facial shadows do not thicken in the establishing shot.
export function shadowRig(small: boolean) {
  const size = small ? 768 : 1280
  const depth = new T.DepthTexture(size, size)
  depth.minFilter = depth.magFilter = T.LinearFilter
  depth.compareFunction = T.LessEqualCompare
  const target = new T.WebGLRenderTarget(size, size, { depthTexture: depth })
  const view = new T.OrthographicCamera(-62, 62, 62, -62, 21, 290)
  view.layers.set(4)
  view.position.set(-99, 93, 123)
  view.lookAt(0, 29, 17)
  view.updateMatrixWorld()
  const transform = new T.Matrix4().multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse)
  const uniforms = { keyDepth: { value: depth }, keyMatrix: { value: transform } }
  const shade = new T.MeshDepthMaterial({ side: T.DoubleSide, colorWrite: false })
  function project(renderer: T.WebGLRenderer, scene: T.Scene) {
    renderer.setRenderTarget(target)
    scene.overrideMaterial = shade
    renderer.render(scene, view)
    scene.overrideMaterial = null
  }
  return {
    uniforms,
    project,
    dispose() {
      shade.dispose()
      target.dispose()
    },
  }
}

export const penumbra = `
  uniform highp sampler2DShadow keyDepth;
  uniform mat4 keyMatrix;
  float shadow(vec3 p,float bias,float radius) {
    vec3 uv=(keyMatrix*vec4(p,1.)).xyz*.5+.5;
    if(max(abs(uv.x-.5),abs(uv.y-.5))>.485)return 0.;
    uv.z-=bias/269.;
    vec2 d=vec2(radius/124.,0.);
    const mat2 rotor=mat2(-.73737,.67549,-.67549,-.73737);
    float taps=0.;
    for(int i=0;i<9;i++){
      taps+=texture(keyDepth,uv+vec3(d*sqrt((float(i)+1.)*.105),0.));
      d=rotor*d;
    }
    return 1.-taps/9.;
  }
`
export type KeyShadow = ReturnType<typeof shadowRig>['uniforms']
