import * as T from 'three'
import { Forge, steel, gold, brass, black, luminous, interiorLight } from './night-forge'
import { harbour } from './date-harbour'
import { keepsake } from './night-keepsakes'
import { steam } from './night-carriage'
import { gesture } from './date-gesture'
import { club } from './date-club'

const pink = 0xff3871
const ice = 0x5beaff

function terrace(g: Forge) {
  for (const y of [-4, 10]) {
    g.rod(steel, [-255, y, -67], [255, y, -67], y === 10 ? 1.55 : 0.81, brass)
    g.rod(pink, [-255, y + 0.71, -65.8], [255, y + 0.71, -65.8], 0.23, luminous)
  }
  for (let i = -5; i < 6; i++) {
    const x = i * 54 + 19
    g.box(black, [x, -14, -67], [3.5, 49, 4.7])
    g.box(gold, [x, 7, -67], [5.6, 4.1, 5.6], brass)
    g.box(0xc75a24, [x, -1, -64], [7, 11, 3])
    g.box(0xffcc7d, [x, 0, -62.35], [5.7, 7.5, 1], 2.4)
    for (const b of [-1, 1]) g.box(black, [x + b * 1.3, 0, -61.76], [0.37, 8, 0.37])
  }
}

function cafe(g: Forge, soup: boolean, scene: T.Scene, time: { value: number }) {
  for (const y of [-3, 83]) g.box(black, [0, y, -73], [475, 7, 4])
  for (let i = -6; i < 7; i++) {
    const x = 39 * i + 2
    g.box(black, [x, 40, -73], [2.5, 226, 4])
    g.box(steel, [x + 0.64, 40, -70.89], [0.43, 226, 0.3], brass)
  }
  for (const y of [14, 68, 72]) g.box(black, [0, y, -73], [475, 1.1, 4])
  // Lacquered banquette and the pendant over the next table.
  g.box(0x822538, [0, -16, -41], [389, 58, 9], 0, 3.1)
  g.rod(gold, [-194, 10, -36], [194, 10, -36], 0.83, brass)
  for (let i = -14; i <= 14; i++) {
    const x = 13 * i
    g.box(0x43152a, [x, -15, -36], [0.74, 51, 0.77])
    g.bead(gold, [x, 1, -35], 1.27, brass)
  }
  for (const s of [-1, 1]) {
    const x = s < 0 ? -54 : 71,
      y = s < 0 ? 54 : 49
    g.rod(black, [x, y, -34], [x, 166, -34], 0.67)
    g.disc(gold, [x, y + 17, -34], 2.8, 6, brass)
    if (soup) {
      g.lathe(
        0xff923a,
        [x, y, -34],
        [
          [4, -2],
          [9, 0],
          [12, 5],
          [12, 11],
          [9, 15],
          [4, 17],
        ],
        2.3
      )
      for (let j = -8; j <= 8; j++) g.ring(0x932933, [x, y + 7.5 + j, -34], 12.4 - j * j * 0.086, 0.29)
      for (const h of [-1, 17]) g.disc(black, [x, y + h, -34], 5.7, 2)
    } else {
      g.lathe(
        0x98522b,
        [x, y, -34],
        [
          [15, 1],
          [13, 6],
          [9, 10],
          [4, 12],
          [3, 16],
        ],
        brass
      )
      g.ring(gold, [x, y + 1, -34], 14.81, 0.68, brass)
      g.disc(0xffbf69, [x, y + 1, -34], 15, 0.81, 2.91)
      g.bead(0xffeebe, [x, y, -34], 3.61, 2.52)
    }
  }
  const x = -26.8,
    z = 55
  steam(scene, time, x, z)
  const porcelain = soup ? 0x39899a : 0xffdfae
  const r = soup ? 8.4 : 5.7
  g.disc(black, [x, 0.33, z], r + 2.6, 0.52)
  g.lathe(
    porcelain,
    [x, 0.55, z],
    [
      [3, 0],
      [3.7, 0.5],
      [r - 0.16, 4.9],
      [r, 8.5],
      [r - 0.52, 8.52],
      [r - 0.73, 6.9],
    ]
  )
  g.ring(gold, [x, 8.91, z], r - 0.12, 0.23, brass)
  g.disc(soup ? 0xe17414 : 0x3e141b, [x, 8.05, z], r - 0.32, 0.5)
  if (soup) {
    g.rod(gold, [x, 8, z], [x - 9, 15, z - 6], 0.49, brass)
    for (let j = 0; j < 12; j++)
      g.bead(j % 2 ? 0x85b82f : 0xffbb72, [x + Math.sin(j) * 5, 8.29, z + Math.cos(j) * 5], 0.84)
  } else {
    g.tube(
      porcelain,
      [
        [x - 5, 7.2, z],
        [x - 7.6, 7.56, z],
        [x - 8.8, 5.71, z],
        [x - 7.47, 3.73, z],
        [x - 5, 2.84, z],
      ],
      0.62
    )
    g.ring(0xd89356, [x, 8.31, z], 4.75, 0.19)
  }
}

// A local train passes behind the glass, its roof lights catching the rain.
function express(scene: T.Scene, material: T.Material) {
  const g = new Forge()
  for (const k of [0, 1, 2, 3]) {
    const x = 72 * k,
      z = -119
    g.box(0x122846, [x, 14, z], [70, 22, 13], 0, 1.7)
    g.box(ice, [x, 23.5, z + 6.7], [67, 0.7, 0.6], 2.63)
    g.box(pink, [x, 7.3, z + 6.7], [67, 1, 0.6], 2.83)
    for (let i = -3; i < 4; i++) {
      const a = x + 8 * i
      g.box(i % 2 ? 0xffb96b : 0xffefc7, [a, 15.5, z + 6.9], [6.2, 8.76, 0.59], luminous)
      if ((i + k) % 3) {
        g.bead(black, [a, 15.3, z + 7.14], 1.69)
        g.box(black, [a, 12, z + 7.17], [4.36, 3.5, 1.1])
      }
    }
  }
  return g.mount(scene, material)
}

function rain(scene: T.Scene, time: { value: number }) {
  const material = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      varying vec2 p;
      void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
      varying vec2 p;
      uniform float time;
      float noise(vec2 a){
        vec3 x=fract(a.xyx*vec3(.1513,.103,.173));
        x+=dot(x,x.xzy+19.12);
        return fract((x.x+x.y)*x.z);
      }
      void main(){
        vec2 a=vec2(p.x-.054*p.y,p.y);
        float streak=0.;
        for(int k=0;k<2;k++){
          float layer=float(k);
          vec2 q=a*vec2(194.+layer*61.,8.+layer*4.);
          float speed=noise(vec2(floor(q.x),layer));
          q.y+=time*(5.42+speed*3.)+speed*31.6;
          float drop=noise(floor(q));
          vec2 d=fract(q)-vec2(.22+drop*.57,.5);
          float rain=1.-smoothstep(.036,.148,abs(d.x));
          streak+=rain*(1.-smoothstep(.02,.28,abs(d.y)))*step(.47,drop)*drop;
        }
        gl_FragColor=vec4(.72,.91,1.,.19*streak);
        #include <colorspace_fragment>
      }`,
  })
  const pane = new T.Mesh(new T.PlaneGeometry(396, 192), material)
  pane.position.set(0, 30, -69)
  scene.add(pane)
}

export function venue(scene: T.Scene, id: number, time: { value: number }, small: boolean) {
  const place = id % 3
  const surface = interiorLight(time)
  const decor = new Forge()
  const maps: T.Texture[] = []
  let train: T.Mesh | undefined
  if (place < 2) {
    maps.push(harbour(scene, id, time))
    if (place === 0) terrace(decor)
    else {
      cafe(decor, id === 4, scene, time)
      train = express(scene, surface)
      rain(scene, time)
    }
  } else {
    club(scene, decor, time, small, id === 5)
  }
  const motion: T.Group[] = []
  const item = keepsake(scene, surface, id, motion)
  item.position.set(0, 0, 57)
  item.scale.setScalar(0.78)
  const response = gesture(scene, item, surface, id, time, motion)
  decor.mount(scene, surface)
  const keyColor = new T.Vector3()
  const edgeColor = new T.Vector3()
  function run(t: number) {
    if (train) {
      train.position.x = ((t * 71 + 258) % 1120) - 560
      train.visible = Math.abs(train.position.x + 107) < 310
    }
    if (id === 0) {
      keyColor.set(1.25, 0.94, 0.74)
      edgeColor.set(0.43, 0.24, 1.52)
    } else if (id === 3) {
      keyColor.set(1.09, 0.89, 1.34)
      edgeColor.set(0.22, 0.61, 1.86)
    } else if (place === 1) {
      const passing = train ? 1 - T.MathUtils.smoothstep(Math.abs(train.position.x + 107), 86, 202) : 0
      keyColor.set(1.16, 1.01, 0.91)
      edgeColor.set(0.13 + passing * 0.26, 0.81 + passing * 0.28, 1.17)
    } else {
      const beam = 0.5 + 0.5 * Math.cos(t * 2.36)
      keyColor.set(1.03 + beam * 0.11, 0.89, 0.99 + beam * 0.26)
      edgeColor.set(0.37 + 0.98 * beam, 0.57 - 0.39 * beam, 1.36)
    }
  }
  return {
    keyColor,
    edgeColor,
    run,
    response,
    dispose() {
      for (const map of maps) map.dispose()
    },
  }
}
