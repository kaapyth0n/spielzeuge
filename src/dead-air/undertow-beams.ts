import * as T from 'three'
import { grates } from './undertow'
import { track, terminus, type Waves } from './undertow-motion'

// Hook only existing, opaque city surfaces. No new lights or shader
// permutations for vehicles, the cast or other scenes. When dormant the
// pulse takes a single uniform branch, including in the reflection pass.
export function bounceLight(city: T.Group, uniforms: Waves) {
  const beam = { value: new T.Vector4() }
  const materials = new Set<T.Material>()
  for (const mesh of city.children) {
    if (!(mesh instanceof T.Mesh) || !(mesh.material instanceof T.MeshBasicMaterial)) continue
    const m = mesh.material
    if (m.transparent || m.alphaTest || materials.has(m)) continue
    materials.add(m)
    const previous = m.onBeforeCompile
    const key = 'street-charge-' + m.customProgramCacheKey()
    m.customProgramCacheKey = () => key
    m.onBeforeCompile = (shader, renderer) => {
      previous.call(m, shader, renderer)
      shader.uniforms.streetCharge = beam
      shader.vertexShader =
        'varying vec3 streetPanel;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nstreetPanel = position;')
      shader.fragmentShader =
        'varying vec3 streetPanel;uniform vec4 streetCharge;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    #include <opaque_fragment>
    if(streetCharge.w>.002){
      vec3 source = streetPanel-vec3(streetCharge.x,.37,streetCharge.y);
      float vol=1.-smoothstep(.0,24.,length(source));
      float streak=abs(fract(streetPanel.x*.52+streetPanel.z*.52+streetCharge.z*.63)-.5);
      float gate=smoothstep(.03,.41,streak)*smoothstep(.74,2.1,source.y);
      float specular=dot(gl_FragColor.rgb,vec3(.39,.45,.16));
      float metal=.24+min(1.7,specular*5.2);
      gl_FragColor.rgb+=vec3(1.,.342,.057)*vol*vol*streetCharge.w*metal*(.33+.52*gate);
    }
    `
        )
    }
  }
  return (wet: boolean) => {
    const { x: s, z: run } = uniforms.pass.value
    let heat = 0,
      x = 0,
      z = 0
    for (let i = 0; i < 3; i++) {
      const { x: lift, y: lamp, w: lit } = uniforms.lids.value[i]
      const hit = lamp - 0.54 * lit + lift
      if (heat < hit) {
        x = grates[i].x
        z = grates[i].z
        heat = hit
      }
    }
    if (run > 0) {
      const at = track(s)
      const k = run / (run + heat * 2.35)
      x += (at.x - x) * k
      z += (at.z - z) * k
    }
    beam.value.set(x, z, s, wet ? 0.52 * run + 0.54 * heat : 0)
  }
}

// Each slit projects a slightly different fan, attenuated before it reaches
// the eye. Separate ribbons keep the cast's depth intact in walking shots.
export function shafts(scene: T.Scene, uniforms: Waves) {
  const p: number[] = [],
    u: number[] = [],
    side: number[] = [],
    indices: number[] = []
  for (let i = 0; i < 4; i++) {
    const { x, z } = i === 3 ? terminus : grates[i]
    for (let n = -1; n < 16; n++) {
      const k = n - 7.5,
        h = 0.55 + 0.28 * Math.sin(n * 3) + 0.19 * Math.sin(n * 1.52)
      const start = p.length / 3
      for (let j = 0; j < 4; j++) {
        const w = (j % 2) - 0.5
        p.push(x, 0, z)
        u.push(w, j > 1 ? 1 : 0)
        side.push(i, k, n < 0 ? -1 : h)
      }
      indices.push(start, start + 2, start + 1, start + 1, start + 2, start + 3)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
  geo.setAttribute('beam', new T.Float32BufferAttribute(side, 3))
  geo.setIndex(indices)
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
    uniform vec4 lids[3];
    uniform float calm,replyLight;
    attribute vec3 beam;
    varying vec3 field;
    void main(){
      vec4 lid=lids[int(min(beam.x,2.))];
      if(beam.x>2.5){
        if(replyLight<.001){gl_Position=vec4(0.,2.,0.,1.);field=vec3(0.);return;}
        lid=vec4(0.,replyLight,0.,0.);
      }
      float light=max(0.,lid.y-.54*lid.w)+.034*lid.w;
      vec3 at=position;
      if(beam.z<0.){
        vec2 st=vec2(uv.x,uv.y-.5);
        vec2 plane=st*vec2(3.1,4.7);
        field=vec3(st,-.162-.62*light-.33*lid.w);
        at+=vec3(beam.x<.5?plane.x:-plane.y,.012,beam.x<.5?plane.y:plane.x);
        gl_Position=cameraPosition.y<0.?vec4(0.,2.,0.,1.):projectionMatrix*modelViewMatrix*vec4(at,1.);
        return;
      }
      float h=uv.y*beam.z*(.25+1.93*light+lid.x*2.5);
      h*=1.-.7*calm;
      float shift=beam.y*.124;
      float fan=uv.x*(.72+h*.35);
      float line=shift*(.96+h*.43);
      vec2 deck=beam.x<.5?vec2(fan,line):vec2(-line,fan);
      vec2 look=normalize(cameraPosition.xz-position.xz+vec2(.0001));
      deck+=vec2(look.y,-look.x)*uv.x*h*.35;
      at+=vec3(deck.x,.085+h+lid.x*(1.-abs(shift)),deck.y);
      float nearEye=smoothstep(.47,3.,distance(position,cameraPosition));
      field=vec3(uv,nearEye*light*(.99+.25*beam.z));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.);
    }`,
      fragmentShader: `
    varying vec3 field;
    void main(){
      if(field.z<0.){
        float falloff=1.-smoothstep(.0,.51,length(field.xy));
        gl_FragColor=vec4(1.,.35,.037,-field.z*falloff*falloff);
        return;
      }
      float fade=pow(clamp(1.-field.y,.0,1.),2.6);
      float mask=1.-smoothstep(.1,.5,abs(field.x));
      vec3 hue=mix(vec3(1.,.51,.07),vec3(1.,.24,.014),field.y);
      gl_FragColor=vec4(hue,fade*mask*field.z*.26);
    }`,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    })
  )
  mesh.renderOrder = 1
  scene.add(mesh)
  return mesh
}
