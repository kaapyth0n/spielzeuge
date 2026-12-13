import * as T from 'three'
import { clamp } from './port'

// The penumbra fades before the edge of the quad. This also keeps light from
// the reflected sky out of the gap between a boot and its contact patch.
export function contact(width: number, depth: number, opacity = 0.8) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(width, depth).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      vertexShader: `varying vec2 v;
        void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float density;
        void main(){
          float t=dot(v,v);
          gl_FragColor=vec4(.003,.001,.012,density*(1.-smoothstep(.0,.94,t))*(.48+.52*exp(-5.*t)));
        }`,
      uniforms: { density: { value: opacity } },
      transparent: true,
      depthWrite: false,
    })
  )
  mesh.position.y = 0.048
  mesh.renderOrder = -20
  return mesh
}

// Reuse the live skeleton for the silhouette cast by the sun. A strictly
// closer depth test keeps overlapping faces from darkening each other.
export function castLight(root: T.Group) {
  const source = root.children.find((n): n is T.SkinnedMesh => n instanceof T.SkinnedMesh)!
  const dir = { value: new T.Vector2() }
  const strength = { value: 0 }
  const ink = new T.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    depthFunc: T.LessDepth,
    side: T.DoubleSide,
    uniforms: { dir, strength },
    vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      uniform vec2 dir;
      void main(){
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 v = modelMatrix * vec4(transformed,1.);
        v.xz+=dir*max(v.y-.045,0.);
        v.y=.035;
        gl_Position=projectionMatrix*viewMatrix*v;
      }`,
    fragmentShader: `uniform float strength; void main(){ gl_FragColor=vec4(.005,.002,.021,strength); }`,
  })
  ink.forceSinglePass = true
  const mesh = new T.SkinnedMesh(source.geometry, ink)
  mesh.scale.copy(source.scale)
  mesh.bind(source.skeleton, source.bindMatrix)
  mesh.frustumCulled = false
  mesh.renderOrder = -19
  mesh.layers.set(2)
  root.add(mesh)
  return (time: number, dark: number, below: boolean) => {
    mesh.visible = !below
    const sun = Math.sin((time * Math.PI) / 230)
    const daylight = clamp(-sun, 0, 1)
    dir.value.set(-0.27 * Math.cos((time * Math.PI) / 230), 1.46 - 0.91 * daylight - 0.75 * dark)
    strength.value = 0.38 - dark * 0.24
  }
}
