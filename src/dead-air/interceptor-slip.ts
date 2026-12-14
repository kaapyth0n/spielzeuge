import * as T from 'three'

// One sheltered service bay on the quay. Reverse views see both sides of
// the apron, so the sky and its low winter sun are in world space.
export function slipway() {
  const time = { value: 0 },
    tide = { value: 0 },
    reflection = { value: new T.WebGLRenderTarget(1, 1) }
  const pixel = { value: new T.Vector2() }
  const uniforms = {
    time,
    tide,
    boots: { value: [new T.Vector4(), new T.Vector4()] },
    map: { value: reflection.value.texture },
    pixel,
  }
  const camera = new T.PerspectiveCamera()
  const sky = new T.Mesh(
    new T.SphereGeometry(102, 34, 16),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
    varying vec3 ray;
    void main(){
      ray=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
    }`,
      fragmentShader: `
    varying vec3 ray;
    uniform float time,tide;
    float hash(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    void main(){
      vec3 d=normalize(ray);
      vec3 light=normalize(vec3(.837,.079,.55));
      float dist=length(light-d);
      float y=d.y;
      float dawn=exp(-abs(y)*8.5);
      float high=exp(-abs(y-.026)*4.);
      vec3 warm=mix(vec3(.053,.012,.139),vec3(.83,.062,.157),high);
      warm+=dawn*vec3(.49,.227,.03);
      vec3 cold=mix(vec3(.018,.014,.108),vec3(.026,.197,.482),high);
      cold+=dawn*vec3(.029,.36,.19);
      vec3 rgb=mix(warm,cold,tide);
      vec3 halo=mix(vec3(1.,.317,.036),vec3(.26,.65,.99),tide);
      rgb+=halo*.61*exp(-5.4*dist);
      float disc=1.-smoothstep(.104,.105,dist);
      float stripe=step(.024,light.y-d.y)*step(fract((d.y+.04)*73.),.56*(1.-tide));
      rgb=mix(rgb,mix(vec3(2.,.57,.14),vec3(3.,1.64,.42),smoothstep(.05,.178,y))*
        mix(vec3(1.),vec3(.352,1.45,3.8),tide),disc*(1.-stripe));
      vec2 uv=vec2(atan(d.z,d.x),d.y);
      vec2 star=uv*217.;
      vec2 r=fract(star)-.5;
      float shine=hash(floor(star));
      rgb+=vec3(.8,.96,1.)*smoothstep(.995,1.,shine)*smoothstep(.04,.18,d.y)*(1.-smoothstep(.03,.34,length(r)))*(.55+.35*sin(time*1.77+shine*4512.))*(.5+.55*tide);
      for(int k=0;k<2;k++){
        vec2 puff=uv*vec2(5.,92.)+vec2(time*.013,float(k)*32.8);
        float slab=hash(floor(puff));
        float a=smoothstep(.081,.091,fract(puff.x))*(1.-smoothstep(.39,.396,fract(puff.x)));
        float b=1.-smoothstep(.07,.103,abs(fract(puff.y)-.5));
        rgb*=1.-.264*a*b*step(.77,slab);
      }
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`,
    })
  )
  sky.renderOrder = -10
  sky.frustumCulled = false
  const slab = new T.Mesh(
    new T.PlaneGeometry(90, 90).rotateX(-Math.PI * 0.5),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
    varying vec2 world;
    void main(){
      world=position.xz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
    uniform sampler2D map;
    uniform vec2 pixel;
    uniform vec4 boots[2];
    uniform float time,tide;
    varying vec2 world;
    float hash(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float grain(vec2 p){
      vec2 r=fract(p);r=r*r*(3.-2.*r);
      vec2 q=floor(p);
      return mix(mix(hash(q),hash(q+vec2(1.,0.)),r.x),mix(hash(q+vec2(0.,1.)),hash(q+vec2(1.)),r.x),r.y);
    }
    float link(vec2 p,vec2 start,vec2 end){
      vec2 d=end-start;
      vec2 a=p-start;
      vec2 q=a-d*clamp(dot(a,d)/max(.0001,dot(d,d)),0.,1.);
      return dot(q,q);
    }
    float stripe(float shape,float width,float aa){return 1.-smoothstep(width-aa,width+aa,abs(shape));}
    void main(){
      vec2 q=world+vec2(0.,1.31);
      vec2 p=abs(q);
      vec2 uv=gl_FragCoord.xy*pixel;
      uv.y=1.-uv.y;
      float aa=max(.001, max(fwidth(q.x),fwidth(q.y))*.57);
      float x=p.x,y=p.y;
      float r=length(q);
      float dist=smoothstep(.014,.192,aa);
      float satin=grain(q*vec2(6.7,15.1));
      float stipple=grain(q*vec2(56.,210.));
      float pooled=smoothstep(.29,.64,grain(q*1.18)*.78+.22*satin);
      float rippled=.861*grain(q*vec2(2.4,71.)+vec2(0.,time*.24))+.24*stipple;
      float seam=1.-smoothstep(.003,.004+aa,min(abs(fract(q.x*.74+.251)-.5),abs(fract(q.y*.48)-.5)));
      vec2 suv=uv+(vec2(stipple,satin)-.5)*vec2(.004,.023)*(1.-.76*pooled);
      suv.y+=(rippled-.5)*.0046;
      vec2 smudge=vec2(.0013,.0051)*(1.-.82*pooled);
      vec3 wet=texture2D(map,suv).rgb*.4;
      wet+=texture2D(map,suv+smudge).rgb*.2+texture2D(map,suv-smudge).rgb*.2;
      wet+=texture2D(map,suv+smudge.yx*.37).rgb*.1+texture2D(map,suv-smudge.yx*.37).rgb*.1;
      vec3 anode=mix(vec3(.98,.079,.263),vec3(.045,.65,.89),step(0.,q.x));
      vec3 under=vec3(.014,.009,.037)+vec3(.014,.013,.024)*satin;
      under*=.72+.35*stipple;
      under+=anode*.072*exp(-abs(x-3.)*1.6);
      float light=step(y,4.52)*stripe(x-3.1,.022,aa);
      float warn=step(2.79,x)*step(x,3.04)*step(y,4.2)*step(.5,fract((q.y-x*.71)*1.87));
      float pad=stripe(max(x/2.63,y/3.3)-1.,.0056,aa*.34);
      float parking=step(x,1.67)*step(1.12,x)*stripe(y-2.45,.046,aa);
      float bar=(stripe(y-3.62,.038,aa)+stripe(y-3.91,.013,aa))*step(x,2.4);
      float worn=(.42+.45*stipple)*(1.-dist);
      under+=vec3(.79,.48,.164)*(warn*.48+parking*.6)*worn;
      under+=vec3(.18,.195,.311)*(bar+pad)*worn;
      under+=anode*(light*1.25+.125*exp(-abs(x-3.1)*12.))*step(y,4.67);
      float gloss=(.112+.178*pooled+.136*smoothstep(2.,7.,r));
      vec3 rgb=under+wet*gloss*vec3(.97,.91,1.);
      rgb*=1.-.47*seam*(1.-dist);
      // Two contact patches follow the animated soles. Stretch the cast
      // shadow toward the viewer but preserve the slit of reflected sky.
      vec2 origin=.5*(boots[0].xy+boots[1].xy);
      vec2 lightRay=vec2(-1.04,-.79);
      float dark=.32*exp(-14.*link(world,origin+.32*lightRay,origin+lightRay));
      for(int i=0;i<2;i++){
        vec4 boot=boots[i];
        float heel=link(world,boot.xy,boot.zw);
        float leg=link(world,boot.xy,origin+.53*lightRay);
        dark+=.53*exp(-54.*leg)+.81*exp(-132.*heel);
      }
      rgb*=1.-min(.873,dark);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`,
    })
  )
  slab.layers.set(2)
  function capture(
    renderer: T.WebGLRenderer,
    scene: T.Scene,
    eye: T.PerspectiveCamera,
    t: number,
    course: number,
    boots: T.Vector4[]
  ) {
    uniforms.boots.value = boots
    time.value = t
    tide.value = course
    const { width: w, height: h } = renderer.domElement
    pixel.value.set(1 / w, 1 / h)
    const f = Math.min(0.52, 720 / Math.max(w, h))
    reflection.value.setSize(Math.ceil(w * f), Math.ceil(h * f))
    camera.copy(eye)
    camera.layers.set(0)
    camera.position.y *= -1
    camera.rotation.x *= -1
    camera.projectionMatrix.elements[9] *= -1
    renderer.setRenderTarget(reflection.value)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
  }
  return {
    sky,
    slab,
    capture,
    dispose() {
      for (const o of [sky, slab]) {
        o.geometry.dispose()
        o.material.dispose()
      }
      reflection.value.dispose()
    },
  }
}
