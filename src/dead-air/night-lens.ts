import * as T from 'three'
import { penumbra, type KeyShadow } from './night-shadow'
import { lampX, lampZ, print, seed } from './night-forge'

// A mirror view of the compartment lies under a layer of varnish. It is
// rendered at deliberately lower resolution than the actors, then stretched
// into the grain by the varnish shader. Local shadows hold the props down.
type Table = 'carriage' | 'cafe' | 'counter'
function varnish(mirror: T.Texture, time: { value: number }, key: KeyShadow, setting: Table) {
  const random = seed(97)
  const grain = print(1024, 512, (g) => {
    g.fillStyle = '#451a20'
    g.fillRect(0, 0, 1024, 512)
    for (let i = 0; i < 3200; i++) {
      const x = random() * 1231 - 357,
        y = random() * 512
      g.strokeStyle = i % 2 ? '#bb4b2d32' : '#1c102432'
      g.lineWidth = 0.2 + random() * 1.23
      g.beginPath()
      g.moveTo(x, y)
      g.bezierCurveTo(x + 146, y + (y % 5) * 2, x + 270, y - 1.6, x + 764, y + Math.sin(y * 0.15) * 4.8)
      g.stroke()
    }
    for (let i = 0; i < 10600; i++) {
      g.fillStyle = random() < 0.5 ? '#ad562326' : '#210b224a'
      g.fillRect(random() * 1024, random() * 512, random() * 13, 1)
    }
  })
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  const wrists = [new T.Vector3(), new T.Vector3()]
  const tips = Array.from({ length: 8 }, () => new T.Vector3())
  const mat = new T.ShaderMaterial({
    uniforms: {
      time,
      ...key,
      grain: { value: grain },
      counter: { value: setting === 'carriage' ? 0 : setting === 'cafe' ? 1 : 2 },
      mirror: { value: mirror },
      wrists: { value: wrists },
      tips: { value: tips },
    },
    vertexShader: `
    varying vec2 p;
    varying vec4 clip;
    void main(){
      p=(modelMatrix*vec4(position,1.)).xz;
      clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position=clip;
    }`,
    fragmentShader: `
    ${penumbra}
    uniform sampler2D grain, mirror;
    uniform vec3 wrists[2],tips[8];
    uniform float time,counter;
    varying vec2 p;
    varying vec4 clip;
    float ellipse(vec2 center,vec2 size){vec2 q=(p-center)/size;return exp(-dot(q,q));}
    float rect(vec2 center,vec2 size,float r){
      vec2 q=abs(p-center)-size;
      return 1.-smoothstep(-r,r,max(q.x,q.y));
    }
    void main(){
      vec2 st=vec2(1.,-1.)*clip.xy/clip.w*.5+.5;
      vec3 surface=texture2D(grain,p/vec2(116.,58.)).rgb;
      float gloss=surface.r-.08;
      vec2 a=p-vec2(${lampX}.,${lampZ}.);
      float warmth=1800./(1500.+dot(a,a));
      vec3 lit=surface*(vec3(.27,.18,.41)+vec3(3.21,1.56,1.19)*warmth+.23);
      float line=min(abs(p.y-30.),abs(p.y-35.));
      float side=abs(abs(p.x)-84.);
      float stripe=1.-smoothstep(.028,.16,min(min(line,side),abs(p.y-28.68)));
      lit=mix(lit,vec3(.511,.206,.067)*(.34+warmth),stripe);
      vec3 eye=normalize(cameraPosition-vec3(p.x,0.,p.y));
      float weight=pow(1.-eye.y,3.);
      st.y+=(gloss*2.7+.05*sin(p.y*8.))*.019;
      vec3 bounce=vec3(0.);
      for(int i=-2;i<=2;i++){
        vec2 delta=vec2(0.,float(i)*.0029);
        bounce+=texture2D(mirror,st+delta).rgb;
      }
      vec3 c=lit+(.088+.43*weight+gloss*.49)*bounce*.2;
      float pool=ellipse(vec2(-53.,69.),vec2(16.,31.));
      c+=pool*vec3(.13,.027,.007);
      float shade=ellipse(vec2(-30.,56.),vec2(7.7))*1.13+ellipse(vec2(29.,100.),vec2(8.))+
        ellipse(vec2(-53.,44.),vec2(10.))+ellipse(vec2(57.,46.),vec2(25.,11.))*.91+
        ellipse(vec2(1.,66.),vec2(14.,8.))*.78;
      if(counter>.5){
        shade=ellipse(vec2(.2,57.),vec2(12.,7.))*.89;
        if(counter<1.5)shade+=ellipse(vec2(-26.8,55.),vec2(9.5,8.3))*1.03;
      }
      for(int i=0;i<2;i++){
        vec3 h=wrists[i];
        shade+=ellipse(h.xz+vec2(-sign(h.x)*2.1,2.1),vec2(6.6,7.9))*.93/(1.+abs(h.y)*.081);
      }
      for(int k=0;k<8;k++){
        vec3 a=tips[k];
        vec2 d=a.xz-wrists[k/4].xz;
        vec2 v=p-a.xz;
        vec2 toPad=v+d*clamp(-dot(v,d)/max(dot(d,d),.1),0.,.76);
        float contact=exp(-dot(toPad,toPad)*.67);
        shade+=contact*.94/(1.+a.y*a.y*.12);
      }
      c*=1.-min(shade,.94);
      float hand=shadow(vec3(p.x,0.,p.y),.16,1.58);
      c*=1.-hand*.59;
      c*=.81;
      if(counter<.5)c*=1.-.52*rect(vec2(59.,44.),vec2(18.,7.),1.);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
  const table = new T.Mesh(new T.PlaneGeometry(310, 152), mat)
  table.rotation.x = -Math.PI * 0.5
  table.position.z = 104
  return { table, grain, wrists, tips }
}

function glare(source: T.Texture) {
  const first = new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace })
  const second = first.clone()
  const blur = new T.ShaderMaterial({
    uniforms: { image: { value: source }, delta: { value: new T.Vector2() } },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
    varying vec2 p;
    void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    varying vec2 p;
    uniform sampler2D image;
    uniform vec2 delta;
    vec3 contribution(vec2 uv) {
      vec3 c=texture2D(image,uv).rgb;
      float hot=smoothstep(.57,1.15,max(c.r,max(c.g,c.b)));
      return delta.x>0.?c*hot:c;
    }
    void main(){
      vec3 light=vec3(0.);
      for(int k=-6;k<=6;k++){
        float i=float(k);
        light+=contribution(p+i*delta)*exp(-i*i*.068);
      }
      gl_FragColor=vec4(light*.152,1.);
      #include <colorspace_fragment>
    }`,
  })
  function render(renderer: T.WebGLRenderer, post: T.Scene, screen: T.Mesh, gate: T.Camera) {
    const prior = screen.material
    screen.material = blur
    blur.uniforms.image.value = source
    blur.uniforms.delta.value.set(1 / first.width, 0)
    renderer.setRenderTarget(first)
    renderer.render(post, gate)
    blur.uniforms.image.value = first.texture
    blur.uniforms.delta.value.set(0, 1 / first.height)
    renderer.setRenderTarget(second)
    renderer.render(post, gate)
    screen.material = prior
  }
  function resize(w: number, h: number) {
    first.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
    second.setSize(first.width, first.height)
  }
  return {
    render,
    resize,
    map: second.texture,
    blur,
    dispose() {
      first.dispose()
      second.dispose()
      blur.dispose()
    },
  }
}

function focusPass(
  texture: T.Texture,
  pool: T.Texture,
  depth: T.DepthTexture,
  small: boolean,
  near: number,
  far: number
) {
  return new T.ShaderMaterial({
    uniforms: {
      frame: { value: texture },
      pool: { value: pool },
      dist: { value: depth },
      focus: { value: 114 },
      haze: { value: 1 },
      film: { value: 0 },
      pixel: { value: new T.Vector2() },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
    varying vec2 p;
    void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    varying vec2 p;
    uniform sampler2D frame,dist,pool;
    uniform float focus,haze,film;
    uniform vec2 pixel;
    float grain(vec2 a){
      vec3 q=fract(vec3(a.xyx)*.1031);
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float distanceAt(vec2 uv) {return ${near * far}./(${far}.-texture2D(dist,uv).r*${far - near}.);}
    void main(){
      vec2 uv=p-.5;
      float z=distanceAt(p);
      float depth=abs(z-focus)/max(z,6.);
      float coc=smoothstep(.12,.588,depth)*haze;
      vec3 direct=texture2D(frame,p).rgb;
      vec3 smoothColor=direct;
      float weight=1.;
      if(coc>.04){
        vec2 stepDir=vec2(0.,1.);
        const mat2 spiral=mat2(-.73737,.67549,-.67549,-.73737);
        for(int i=0;i<${small ? 8 : 16};i++){
          float r=(1.+float(i))/${small ? '8.' : '16.'};
          vec2 offset=stepDir*sqrt(r)*pixel*coc*5.2;
          vec3 light=texture2D(frame,p+offset).rgb;
          float w=1.+1.8*dot(light,vec3(.36,.44,.28));
          smoothColor+=light*w;
          weight+=w;
          stepDir=spiral*stepDir;
        }
      }
      vec3 color=smoothColor/weight;
      vec3 bloom=texture2D(pool,p).rgb;
      color+=bloom*vec3(.31,.22,.33);
      float falloff=smoothstep(.056,.548,dot(uv,uv));
      color*=vec3(1.066,.991,1.046)*(1.-.64*falloff);
      color=pow(max(color,vec3(0.)),vec3(1.033,1.058,1.047));
      color+=vec3(.0019,.0009,.0061);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=.021*(grain(gl_FragCoord.xy+film)-.5);
    }`,
  })
}

export function lens(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  time: { value: number },
  small: boolean,
  key: KeyShadow,
  setting: Table = 'carriage'
) {
  const near = 4,
    far = 472
  const camera = new T.PerspectiveCamera(36, 1, near, far)
  const inverted = new T.PerspectiveCamera(36, 1, near, far)
  const movie = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    samples: small ? 2 : 4,
    colorSpace: T.SRGBColorSpace,
  })
  const mirror = new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace })
  const { table, grain, wrists, tips } = varnish(mirror.texture, time, key, setting)
  scene.add(table)
  const post = new T.Scene()
  const gate = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const halo = glare(movie.texture)
  const mat = focusPass(movie.texture, halo.map, movie.depthTexture!, small, near, far)
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  quad.frustumCulled = false
  post.add(quad)
  const canvas = renderer.domElement
  let lastWidth = 0,
    lastHeight = 0
  function resize() {
    const w = canvas.clientWidth || canvas.width,
      h = canvas.clientHeight || canvas.height
    if (!w || !h || (w === lastWidth && h === lastHeight)) return
    lastWidth = w
    lastHeight = h
    const scale = Math.min(
      small ? 1.77 : 2,
      Math.max(1, window.devicePixelRatio),
      Math.sqrt((small ? 810000 : 1750000) / (w * h))
    )
    const width = Math.max(2, Math.floor(w * scale)),
      height = Math.max(2, Math.floor(h * scale))
    renderer.setSize(width, height, false)
    movie.setSize(width, height)
    halo.resize(width, height)
    mirror.setSize(Math.ceil(width * 0.38), Math.ceil(height * 0.38))
    camera.aspect = w / h
    mat.uniforms.pixel.value.set(1 / ((840 * w) / h), 1 / 840)
  }
  function prepare() {
    resize()
    try {
      renderer.setRenderTarget(movie)
      const main = renderer.compileAsync(scene, camera)
      quad.material = halo.blur
      const glare = renderer.compileAsync(post, gate)
      quad.material = mat
      renderer.setRenderTarget(null)
      const frame = renderer.compileAsync(post, gate)
      return Promise.all([main, glare, frame])
    } finally {
      quad.material = mat
      renderer.setRenderTarget(null)
    }
  }
  function draw(target: T.Vector3, focus: T.Vector3, blur: number) {
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    if (target.y < 38) {
      inverted.copy(camera)
      inverted.position.y *= -1
      inverted.lookAt(target.x, -target.y, target.z)
      table.visible = false
      renderer.setRenderTarget(mirror)
      renderer.render(scene, inverted)
      table.visible = true
    }
    renderer.setRenderTarget(movie)
    renderer.render(scene, camera)
    halo.render(renderer, post, quad, gate)
    renderer.setRenderTarget(null)
    mat.uniforms.focus.value = -focus.applyMatrix4(camera.matrixWorldInverse).z
    mat.uniforms.haze.value = blur
    mat.uniforms.film.value = Math.floor(time.value * 7)
    renderer.render(post, gate)
  }
  function dispose() {
    movie.dispose()
    mirror.dispose()
    halo.dispose()
    grain.dispose()
    mat.dispose()
    quad.geometry.dispose()
  }
  return { camera, wrists, tips, draw, resize, prepare, dispose }
}
