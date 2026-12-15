import { hairLighting } from './hair-lustre'
import {
  BackSide,
  Color,
  EqualStencilFunc,
  GreaterDepth,
  InvertStencilOp,
  ReplaceStencilOp,
  DoubleSide,
  LessDepth,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  SkinnedMesh,
  Vector3,
  Vector4,
} from 'three'
import { illustration, gazeFragment } from './actors-gaze'
import { trim } from './street-sprites'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'
import { ramp } from './actors-pose'

// Hair and the hanging belt strap trail the rigid skeleton. Spread these
// last few centimetres of fabric against the deck instead of letting the
// floor plane cut the silhouette. Use exactly the same bend in all passes.
const drape = `
  #include <skinning_vertex>
  float hemY=(modelMatrix*vec4(transformed,1.)).y;
  if(hemY<.041){
    float low=.041-hemY;
    float bend=low*low/(low+.021)/length(modelMatrix[1].xyz);
    transformed.y+=bend;
    transformed.z-=bend*.38*smoothstep(80.,128.,position.y);
  }
`

// The ring uses the same skinned colour attributes as the city, with a much
// stronger reflected key and coloured kickers so that opposing silhouettes
// separate cleanly against the dark stands. All colour operations are linear.
export function lightRig(mesh: SkinnedMesh, body: Body, id: number, duel: boolean, low: boolean, stencil = false) {
  const original = mesh.material as ShaderMaterial
  const shade = new Color(trim[id])
  const reaction = new Vector4(),
    energy = new Vector4()
  const bit = !stencil ? 0 : id < 3 ? 1 << id : id === 5 ? 8 : 0
  const main = new ShaderMaterial({
    stencilWrite: stencil,
    stencilRef: 0x10 | bit,
    stencilZPass: ReplaceStencilOp,
    uniforms: {
      inkTransfer: original.uniforms.inkTransfer,
      tone: { value: shade },
      reaction: { value: reaction },
      energy: { value: energy },
    },
    side: DoubleSide,
    forceSinglePass: true,
    toneMapped: false,
    vertexShader: original.vertexShader.replace('#include <skinning_vertex>', drape),
    fragmentShader: `
    ${gazeFragment}
      ${illustration}
      ${hairLighting}
    uniform sampler2D inkTransfer;
    uniform vec3 tone;
    uniform vec4 reaction,energy;
    varying vec4 vPaint;
    varying vec3 vN;
    varying vec2 vPatch;
    varying vec3 vBind;
    void main() {
      vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);
      vec3 c=vPaint.rgb;
      if(vPatch.x<0.) c=iris(vPatch,c);
      if(vPatch.x>0.&&vPatch.x<1.5){
        vec4 transfer=texture2D(inkTransfer,vPatch);
        if(transfer.a<.43)discard;
        c=transfer.rgb;
      }
      // A grounded silhouette keeps its contours, losing only the hot
      // emissive accents as the equipment goes offline.
      float face=1.-step(0.,vPaint.a);
      if(vPaint.a< -2.5) {
        c*=mix(vec3(1.),vec3(.46,.29,.51),smoothstep(142.,148.,vBind.y-.21*abs(vBind.x)));
      }else if(vPaint.a<0.) {
        vec2 p=vec2(abs(vBind.x),vBind.y-148.);
        float cheek=length((p-vec2(7.5,11.3))*vec2(.23,.44));
        float shade=smoothstep(13.,22.7,p.y+.26*p.x);
        c*=mix(vec3(1.),vec3(.56,.4,.64),shade);
        float blush=1.-smoothstep(.0,1.19,cheek);
        c+=vec3(.12,.059,.037)*blush*blush;
        float gleam=length((p-vec2(2.2,9.3))*vec2(.66,.93));
        c+=vec3(.21,.17,.1)*(1.-smoothstep(.02,1.12,gleam))*smoothstep(10.,12.4,vBind.z);
        if(vPaint.a< -1.5)c*=mix(vec3(.48,.44,.67),vec3(1.),smoothstep(3.,6.96,p.y-.036*p.x*p.x));
        c*=mix(vec3(1.),vec3(1.05,.72,.84),1.-smoothstep(.0,1.3,cheek));
      }
      float facing=abs(n.z);
      float dark=max(0.,.052-max(c.r,max(c.b,c.g)))*19.;
      float key=dot(n,vec3(-.468,.622,.628));
      float keyBand=smoothstep(-.072,.106,key);
      float kicker=dot(n,vec3(.67,.61,-.412));
      float line=dot(n,vec3(-.82,.33,-.461));
      float rim=clamp(vPaint.a,.24,1.68);
      float grazing=1.-smoothstep(.134,.341,facing);
      vec3 pigment=mix(c,c*vec3(1.13,.91,1.03),.36);
      vec3 shadow=vec3(.31,.22,.46)+vec3(.104,.153,.168)*max(n.x,0.);
      shadow+=face*vec3(.18,.17,.16);
      vec3 paint=pigment*mix(shadow,vec3(1.06,.99,1.)+.17*key,keyBand);
      paint+=smoothstep(.755,.856,key)*(.89-.64*face)*(vec3(.036,.024,.044)+pigment*.31);
      vec3 cool=vec3(.082,.91,1.26),warm=vec3(1.,.049,.298);
      paint+=rim*(1.-.45*dark)*(cool*smoothstep(.561,.77,kicker)*.5+warm*smoothstep(.54,.79,line)*.61);
      paint+=rim*grazing*mix(warm,cool,smoothstep(-.23,.22,n.x))*(.36+.19*n.y);
      paint+=vec3(.08,.011,.069)*(1.-smoothstep(-.82,-.37,n.y));
      paint*=mix(.65,1.,smoothstep(.05,.13,facing));
      // The moving highlight crosses individual locks in a stepped band.
      float lockMask=step(163.,vBind.y)*max(step(c.r+.034,c.g)*step(c.r+.014,c.b),step(c.g+.083,c.b)*step(c.b,c.r));
      float ribbon=abs(vBind.y-174.+.012*vBind.x*vBind.x+.48*sin(vBind.x*1.72)-n.x*1.31);
      float band=1.-smoothstep(.43,1.59,ribbon);
      paint+=lockMask*band*(.061+.172*max(.0,n.y))*(.21+tone);
      paint+=lockMask*band*band*vec3(.071,.064,.139);
      paint=unvarnish(paint,c,vBind,n,facing,key,vPaint.a,vPatch);
      if(vPatch.x>1.5)paint=hairSurface(c,vPatch,n,vec3(-.468,.622,.628),vec3(0.,0.,1.),
        mix(warm,cool,smoothstep(-.23,.22,n.x)),vec3(1.16,.99,1.1),0.);
      float glow=energy.x;
      float spark=energy.y;
      float frenzy=energy.z;
      float glint=pow(1.-clamp(facing,0.,1.),2.);
      float stripe=sin(vBind.y*.33+reaction.x*.46);
      paint+=tone*(.012+.52*glint)*glow*(.87+.13*stripe);
      paint+=tone*max(0.,vPaint.a-1.)*(.54+.81*glow);
      paint+=frenzy*vec3(1.,.12,.025)*(.067+.63*glint+.047*stripe);
      paint+=reaction.w*vec3(.27,.65,.97)*(.037+.46*glint);
      float gauntlet=smoothstep(29.,41.,abs(vBind.x))+(1.-smoothstep(24.,41.,vBind.y));
      paint+=tone*spark*(.26*glint+.052*gauntlet);
      paint+=vec3(.39,.21,.08)*spark*gauntlet*glint;
      vec3 flash=mix(vec3(1.3,.32,.14),vec3(.42,1.13,1.55),reaction.z);
      paint=mix(paint,flash,clamp(reaction.y*(.31+glint*.44),0.,1.));
      paint*=mix(vec3(1.),vec3(.62,.67,.91),energy.w);
      gl_FragColor=vec4(paint,1.);
      #include <colorspace_fragment>
    }`,
  })
  mesh.material = main
  const { root, limbs } = body
  // A second view of the very same skeleton, foreshortened onto the wet
  // ground. LessDepth prevents stacked surfaces from accumulating opacity.
  const wash = low
    ? undefined
    : new ShaderMaterial({
        transparent: true,
        depthWrite: true,
        depthFunc: LessDepth,
        side: DoubleSide,
        forceSinglePass: true,
        toneMapped: false,
        uniforms: { tone: { value: shade }, reaction: { value: reaction }, energy: { value: energy } },
        vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec4 pigment;
      varying vec3 reflectInk;
      varying float height;
      void main(){
        #include <skinbase_vertex>
        #include <begin_vertex>
        ${drape}
        vec4 v=modelMatrix*vec4(transformed,1.);
        height=max(v.y,0.);
        reflectInk=pigment.rgb;
        v.z+=height*${duel ? '2.83' : '1.97'};
        v.y=.021;
        gl_Position=projectionMatrix*viewMatrix*v;
      }`,
        fragmentShader: `
      uniform vec3 tone;
      uniform vec4 reaction,energy;
      varying vec3 reflectInk;
      varying float height;
      void main(){
        float row=floor(gl_FragCoord.y*.76);
        float h=fract(sin(row*13.171)*4347.743);
        float pulse=.41+.59*h;
        float a=(1.-smoothstep(.1,1.5,height))*.29*pulse*(1.-.6*energy.w);
        if(a<.018)discard;
        gl_FragColor=vec4(reflectInk*.48+tone*(.1+.2*energy.x+reaction.y*.44),a);
        #include <colorspace_fragment>
      }`,
      })
  const reflected = wash ? new SkinnedMesh(mesh.geometry, wash) : undefined
  if (reflected) {
    reflected.bind(mesh.skeleton, mesh.bindMatrix)
    reflected.scale.copy(mesh.scale)
    reflected.frustumCulled = false
    reflected.renderOrder = -5
    root.add(reflected)
  }
  // A shallow ink hull separates moving limbs from the crowd. Push its
  // depth behind creases and jewellery, keeping only the outer contour.
  const contour = low
    ? undefined
    : new ShaderMaterial({
        side: BackSide,
        uniforms: { tone: { value: shade }, energy: { value: energy }, reaction: { value: reaction } },
        vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      void main(){
       #include <skinbase_vertex>
       #include <beginnormal_vertex>
       #include <skinnormal_vertex>
       #include <begin_vertex>
       ${drape}
       vec4 v=modelViewMatrix*vec4(transformed,1.);
       vec3 n=normalize(normalMatrix*objectNormal);
       v.xy+=n.xy*${duel ? '.0096' : '.0132'};
       v.z-=.105;
       gl_Position=projectionMatrix*v;
      }`,
        fragmentShader: `
      uniform vec3 tone;
      uniform vec4 energy,reaction;
      void main(){
        gl_FragColor=vec4(vec3(.002,.0008,.006)+tone*(.019*energy.x+.61*energy.y+.34*reaction.y),1.);
        #include <colorspace_fragment>
      }`,
      })
  const line = contour ? new SkinnedMesh(mesh.geometry, contour) : undefined
  if (line) {
    line.bind(mesh.skeleton, mesh.bindMatrix)
    line.scale.copy(mesh.scale)
    line.frustumCulled = false
    root.add(line)
  }

  // Opaque fighters mark 0x10 plus their own bit. Draw the hidden part of
  // each hero and the Warden only on another fighter's pixels. Inverting
  // the bit once excludes all the actor's other layers (skin, coat, hair)
  // there. A second, slightly larger pass is left with just the contour.
  const hidden = { value: 0 }
  function trace(edge: boolean) {
    const material = new ShaderMaterial({
      uniforms: { tone: { value: shade }, edge: { value: edge ? 1 : 0 }, hidden },
      transparent: true,
      depthWrite: false,
      depthFunc: GreaterDepth,
      stencilWrite: true,
      stencilFunc: EqualStencilFunc,
      stencilRef: 0x10,
      stencilFuncMask: bit | 0x10,
      stencilWriteMask: bit,
      stencilZPass: InvertStencilOp,
      side: DoubleSide,
      forceSinglePass: true,
      toneMapped: false,
      vertexShader: `
        #include <common>
        #include <skinning_pars_vertex>
        uniform float edge;
        void main(){
          #include <skinbase_vertex>
          #include <beginnormal_vertex>
          #include <skinnormal_vertex>
          #include <begin_vertex>
          ${drape}
          vec4 v=modelViewMatrix*vec4(transformed,1.);
          v.xy+=normalize(normalMatrix*objectNormal).xy*edge*.023;
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader: `
        uniform vec3 tone;
        uniform float edge,hidden;
        void main(){
          float scan=.5+.5*cos(gl_FragCoord.y*.87+gl_FragCoord.x*.34);
          vec3 ink=mix(tone*(.08+scan*.61),tone*1.29,edge);
          gl_FragColor=vec4(ink,hidden*mix(.24+scan*.24,.92,edge));
          #include <colorspace_fragment>
        }`,
    })
    const layer = new SkinnedMesh(mesh.geometry, material)
    layer.bind(mesh.skeleton, mesh.bindMatrix)
    layer.scale.copy(mesh.scale)
    layer.frustumCulled = false
    layer.renderOrder = edge ? 4 : 3
    layer.visible = false
    root.add(layer)
    return layer
  }
  const traces = bit ? [trace(false), trace(true)] : []
  const soles = [new Vector3(), new Vector3()]
  const contact = new Mesh(
    new PlaneGeometry(3.55, 2.1).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms: {
        tone: { value: shade },
        soleA: { value: soles[0] },
        soleB: { value: soles[1] },
        energy: { value: energy },
        height: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader: `
      varying vec2 p;
      void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
      uniform vec3 tone,soleA,soleB;
      uniform float height;
      uniform vec4 energy;
      varying vec2 p;
      float footprint(vec3 boot){
        vec2 d=(p-boot.xz)*vec2(3.15,3.8);
        return (1.-smoothstep(.11,.49,boot.y))*(1.-smoothstep(.04,1.06,dot(d,d)));
      }
      void main(){
        vec2 q=p*mix(vec2(1.18,1.91),vec2(.79,2.1),energy.w);
        float t=dot(q,q);
        float pad=(1.-smoothstep(.0,1.58,t))*.74/(1.+height*.91);
        float ao=max(footprint(soleA),footprint(soleB));
        float light=(.024+energy.x*.18+energy.z*.17)*(1.-smoothstep(.8,2.91,t));
        float a=min(.959,ao*.926+pad+light*.64);
        gl_FragColor=vec4(vec3(.001,.0002,.006)+tone*light*(1.-ao)*smoothstep(.18,.67,t),a);
        #include <colorspace_fragment>
      }`,
    })
  )
  contact.renderOrder = -4
  contact.position.y = 0.029
  return {
    contact,
    update(
      f: Fighter,
      elapsed: number,
      damage: number,
      charge: number,
      flare: number,
      shield: number,
      field: Fighter[],
      transition: number
    ) {
      const dead = f.hp <= 0
      if (traces.length) {
        let weight = 0
        // The depth test does the exact clipping. Suppress the effect for
        // passing fingertips, the handover and the post-match photo.
        if (!dead && !f.graceBeat && !transition) {
          for (const g of field) {
            if (g === f || !g.hp || g.y < f.y) continue
            const x = Math.abs(g.x - f.x)
            const y = Math.abs(g.y - g.z - (f.y - f.z))
            weight = Math.max(weight, (1 - ramp(24, 57, x)) * (1 - ramp(41, 87, y)))
          }
        }
        hidden.value = weight
        for (const layer of traces) layer.visible = weight > 0.05
      }
      reaction.set(elapsed, damage, shield, f.safe ? Math.sin(elapsed * 0.59) ** 2 : 0)
      energy.set(
        charge,
        flare,
        f.fury && !dead ? 0.75 + 0.25 * Math.sin(elapsed * 0.25) : 0,
        dead ? ramp(9, 26, f.death) * (1 - ramp(1, 34, f.stand)) : 0
      )
      const scale = root.scale.x
      contact.visible = root.visible
      contact.scale.setScalar(scale)
      contact.position.x = root.position.x
      contact.position.z = root.position.z
      contact.material.uniforms.height.value = root.position.y
      for (let j = 0; j < 2; j++) {
        soles[j].set(0, -7, 4).applyMatrix4(limbs[j].ankle.matrixWorld)
        soles[j].x -= root.position.x
        soles[j].z -= root.position.z
        soles[j].divideScalar(scale)
      }
    },
    dispose() {
      for (const layer of traces) {
        layer.removeFromParent()
        layer.material.dispose()
      }
      main.dispose()
      wash?.dispose()
      contour?.dispose()
      contact.geometry.dispose()
      contact.material.dispose()
      contact.removeFromParent()
    },
  }
}
