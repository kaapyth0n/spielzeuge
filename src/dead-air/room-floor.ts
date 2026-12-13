import * as T from 'three'
import { rng } from './engine'
import { roomBoxes, type RoomId } from './room-plan'
import { illumination } from './room-light'
import type { Clocks } from './room-kit'

function floorTile(id: RoomId) {
  const radio = id === 7
  const rand = rng(1134 + id)
  const canvas = document.createElement('canvas'),
    s = 96
  const w = (canvas.width = 14 * s),
    h = (canvas.height = 12 * s)
  const c = canvas.getContext('2d')!
  function fill(x: number, y: number, w: number, h: number, tint: string | CanvasGradient) {
    c.fillStyle = tint
    c.fillRect(x, y, w, h)
  }
  fill(0, 0, w, h, '#120f22')
  const count = id === 1 ? 10 : radio || id === 8 ? 14 : 22,
    rows = id === 1 ? 10 : radio || id === 8 ? 12 : 19
  const a = w / count,
    b = h / rows
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const x = i * a,
        y = j * b
      const tile =
        id === 1
          ? ['#612142', '#76324a', '#582246'][Math.floor(rand() * 3)]
          : id === 8
            ? ['#383c51', '#3a475f', '#41455c'][Math.floor(rand() * 3)]
            : radio
              ? ['#39405a', '#343755', '#3e3a56'][Math.floor(rand() * 3)]
              : (i + j) % 2
                ? '#ab8068'
                : '#3a343d'
      fill(x + 1, y + 1, a - 2, b - 2, tile)
      fill(x + 1, y + 1, a - 2, 1.26, '#fff6d342')
      fill(x + 1, y + 1, 1.2, b - 2, '#efe5c72b')
      if (radio) {
        for (const u of [x + 6, x + a - 8])
          for (const v of [y + 6, y + b - 8]) {
            fill(u, v, 3, 3, '#151326')
            fill(u, v, 3, 0.67, '#8e8391')
          }
        if (i === 4 || i === 9) {
          const left = i === 4 ? x : x + a - 16
          fill(left, y, 16, b, '#20182c')
          for (let n = 0; n < 6; n++) fill(left + 2, y + (n * b) / 6 + 1, 12, 10, n % 2 ? '#6c5964' : '#3b394b')
        }
      } else if (rand() < 0.18) {
        c.strokeStyle = '#210f2455'
        c.lineWidth = 1.2
        c.beginPath()
        c.moveTo(x, y + b * rand())
        c.lineTo(x + a * 0.35, y + b * 0.31)
        c.lineTo(x + a * 0.65, y + b * 0.43)
        c.lineTo(x + a * 0.83, y)
        c.stroke()
      }
    }
  if (id === 1) {
    const runner = c.createLinearGradient(w / 2 - 126, 0, w / 2 + 126, 0)
    runner.addColorStop(0, '#481224')
    runner.addColorStop(0.51, '#aa2c34')
    runner.addColorStop(1, '#481224')
    fill(w / 2 - 126, 0, 252, h, runner)
    for (const d of [-1, 1]) {
      for (const inset of [118, 110, 89]) fill(w / 2 + inset * d, 0, 2, h, '#eca854')
      for (let j = 0; j < 21; j++) {
        c.save()
        c.translate(w / 2 + d * 100, j * 58)
        c.rotate(Math.PI / 4)
        fill(-5, -5, 10, 10, '#ed9339')
        c.restore()
      }
    }
    for (let i = 0; i < 10000; i++)
      fill(w / 2 - 109 + rand() * 218, rand() * h, 2, 4, rand() < 0.5 ? '#0000001c' : '#ffc79030')
  }
  if (id === 8) {
    c.save()
    c.translate(w / 2, 3.84 * s)
    c.rotate(-0.506)
    for (const d of [-1, 1]) {
      const x = d * 287
      fill(x - 2, -177, 5, 353, '#ffb045')
      fill(-285, d * 171, 571, 4, '#ffb045')
      fill(-278, d * 169, 555, 2, '#12182c')
      for (let k = 0; k < 8; k++) {
        c.save()
        c.translate(x + d * 21, k * 44 - 136)
        c.rotate(0.61)
        fill(-15, -11, 28, 12, '#ffc056')
        c.restore()
      }
      for (let i = 0; i < 49; i++) fill(-492 + i * 15, d * 101, 12, 22, '#1b102756')
    }
    c.restore()
    for (let j = 0; j < 83; j++) {
      const x = rand() * w,
        y = rand() * h
      c.fillStyle = '#14153360'
      c.beginPath()
      c.ellipse(x, y, rand() ** 3 * 37, rand() * 19, rand() * 3, 0, 6.284)
      c.fill()
    }
    for (const x of [156, w - 190]) {
      fill(x, 135, 34, h - 270, '#1c1c2a')
      for (let j = 0; j < 96; j++) fill(x + 3, 136 + j * 9, 28, 5, j % 7 ? '#554957' : '#ba8958')
    }
  }
  // Repeated handling wears off the paint around the tools and the entrance.
  for (let i = 0; i < 13500; i++)
    fill(rand() * w, rand() * h, rand() ** 4 * 9 + 0.5, rand() * 2.2, i % 2 ? '#ffdee333' : '#0b041f36')
  for (let i = 0; i < 290; i++) {
    const x = rand() * w,
      y = rand() * h
    c.strokeStyle = i % 3 ? '#1f183728' : '#eec0a127'
    c.lineWidth = 0.6 + rand() * 1.3
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + rand() * 28, y + rand() * 57)
    c.stroke()
  }
  if (radio) {
    for (const direction of [-1, 1]) {
      const x = w * 0.5 + direction * 2.7 * s
      fill(x, 3.54 * s, 3, 3.36 * s, '#ed9f55')
      for (let j = 0; j < 13; j++) fill(x + direction * 8, (3.63 + j * 0.25) * s, 4, 14, '#daa156')
    }
    for (let i = 0; i < 3; i++) fill(1.46 * s, 1.3 * s + i * 11, 431, 4, '#844259')
  }
  for (const o of roomBoxes[id]) {
    if (o.h > 1.3 && o.z < -2.4 && o.z > -3.3) continue
    c.save()
    c.translate((o.x + 7) * s, (o.z + 6) * s)
    c.scale((o.a + 0.53) * s, (o.b + 0.53) * s)
    const shade = c.createRadialGradient(0, 0, 0.32, 0, 0, 1.14)
    shade.addColorStop(0, '#080519ea')
    shade.addColorStop(0.55, '#0e071ea1')
    shade.addColorStop(1, '#0e071e00')
    fill(-1.3, -1.3, 2.6, 2.6, shade)
    c.restore()
  }
  for (let i = 0; i < 28; i++) {
    const inset = 2 * i
    c.strokeStyle = '#11071e0c'
    c.lineWidth = 6
    c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset)
  }
  const floor = new T.CanvasTexture(canvas)
  floor.colorSpace = T.SRGBColorSpace
  floor.anisotropy = 4
  return floor
}

export function parquet(scene: T.Scene, root: T.Group, id: RoomId, clocks: Clocks) {
  const camera = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(1, 1, { colorSpace: T.SRGBColorSpace })
  const matrix = new T.Matrix4(),
    dir = new T.Vector3(),
    size = new T.Vector2()
  const floor = floorTile(id)
  const texel = new T.Vector2()
  const ground = new T.Mesh(
    new T.PlaneGeometry(14.03, 12.03).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: {
        ...clocks,
        mirror: { value: target.texture },
        atlas: { value: floor },
        project: { value: matrix },
        texel: { value: texel },
      },
      vertexShader: `
    varying vec3 world;
    varying vec2 tiles;
    varying vec4 reflection;
    uniform mat4 project;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      reflection=project*p;
      world=p.xyz;
      tiles=uv;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
      fragmentShader: `
    ${illumination(id)}
    varying vec3 world;
    varying vec2 tiles;
    varying vec4 reflection;
    uniform vec2 texel;
    uniform sampler2D atlas;
    uniform sampler2D mirror;
    void main(){
      vec3 eye=normalize(cameraPosition-world);
      vec3 pigment=texture2D(atlas,tiles).rgb;
      vec3 direct=illumination(world,vec3(0.,1.,0.),eye,.4)*pigment;
      vec2 uv=reflection.xy/reflection.w*.5+.5;
      vec2 edge=abs(fract(tiles*vec2(${id === 1 ? '10.,10.' : id === 7 || id === 8 ? '14.,12.' : '22.,19.'}))-.5);
      float seams=1.-smoothstep(.42,.497,max(edge.x,edge.y));
      float ripple=sin(world.x*3.3+world.z*6.)*cos(world.z*27.+world.x*4.);
      uv+=(1.-seams)*texel*.85;
      uv.y+=texel.y*ripple*.65;
      vec2 blur=texel*vec2(1.6,3.)*(.46+.33*abs(ripple));
      vec3 reflectionColor=texture2D(mirror,uv).rgb*.26;
      reflectionColor+=(texture2D(mirror,uv+blur).rgb+texture2D(mirror,uv-blur).rgb)*.185;
      blur.x*=-1.;
      reflectionColor+=(texture2D(mirror,uv+blur).rgb+texture2D(mirror,uv-blur).rgb)*.185;
      float shade=smoothstep(.001,.043,pigment.r+pigment.g+pigment.b);
      float fresnel=1.-clamp(eye.y,.0,1.);
      float wet=(.12+fresnel*fresnel*.31)*shade*(.48+.52*seams);
      direct+=reflectionColor*wet*${id === 1 ? 'vec3(.52,.46,.57)' : id === 7 || id === 8 ? 'vec3(.87,.86,1.)' : 'vec3(1.,.75,.65)'};
      gl_FragColor=vec4(direct,1.);
      #include <colorspace_fragment>
    }`,
    })
  )
  root.add(ground)
  const prior = scene.onBeforeRender
  // Use the active camera even for the low-resolution path. Restore the exact
  // target owned by the parent's bloom pipeline before returning.
  const reflect: typeof scene.onBeforeRender = function (...args) {
    const [renderer, objects, view] = args
    if (view === camera) return
    prior.apply(scene, args)
    if (!(view instanceof T.PerspectiveCamera)) return
    const old = renderer.getRenderTarget()
    renderer.getDrawingBufferSize(size)
    const width = Math.min(
      size.x,
      Math.floor((size.x * size.y <= 450000 ? 320 : 552) * Math.min(1, Math.sqrt(view.aspect)))
    )
    const height = Math.max(2, Math.round(width / view.aspect))
    target.setSize(Math.max(2, width), height)
    texel.set(1 / target.width, 1 / target.height)
    camera.copy(view, false)
    camera.layers.disable(2)
    camera.position.setFromMatrixPosition(view.matrixWorld)
    camera.position.y *= -1
    view.getWorldDirection(dir)
    dir.y *= -1
    camera.lookAt(dir.add(camera.position))
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    ground.visible = false
    try {
      renderer.setRenderTarget(target)
      renderer.render(objects, camera)
    } finally {
      renderer.setRenderTarget(old)
      ground.visible = true
    }
  }
  scene.onBeforeRender = reflect
  return () => {
    if (scene.onBeforeRender === reflect) scene.onBeforeRender = prior
    target.dispose()
    floor.dispose()
  }
}
