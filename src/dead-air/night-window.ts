import * as T from 'three'
import { print, seed, tau, Forge, brass, black, edge, gold, wood } from './night-forge'

const blue = '#37bfff',
  pink = '#ff3871'
function aura(g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, power: number) {
  const halo = g.createRadialGradient(x, y, 0, x, y, r)
  halo.addColorStop(0, c)
  halo.addColorStop(0.21, c + '70')
  halo.addColorStop(1, c + '00')
  g.save()
  g.globalAlpha = power
  g.globalCompositeOperation = 'lighter'
  g.fillStyle = halo
  g.fillRect(x - r, y - r, 2 * r, 2 * r)
  g.restore()
}

// Two strips of skyline at different speeds, a fixed sky and a layer of
// drops on the carriage glass. Nothing needs to be painted again per frame.
function skyline(near: boolean) {
  const random = seed(near ? 1049 : 457)
  const map = print(3072, 768, (g) => {
    if (!near) {
      const grad = g.createLinearGradient(0, 0, 0, 768)
      for (const [t, c] of [
        [0, '#080724'],
        [0.32, '#09184b'],
        [0.57, '#5d286c'],
        [0.74, '#fa6265'],
        [1, '#180b30'],
      ] as const)
        grad.addColorStop(t, c)
      g.fillStyle = grad
      g.fillRect(0, 0, 3072, 768)
      for (let j = 0; j < 320; j++) {
        g.fillStyle = random() > 0.6 ? '#88c2e7' : '#9d78b5'
        g.fillRect(random() * 3072, random() * 470, 1.8, 1.8)
      }
      for (let j = 0; j < 160; j++) {
        g.fillStyle = 'rgba(12,9,47,.23)'
        g.fillRect(random() * 3072, 220 + random() * 243, 80 + random() * 430, random() * 13)
      }
    }
    const neon = [blue, pink, '#c449ff', '#44fce7', '#ff793f', '#fe367d', '#0478ff']
    let x = -51
    while (x < 3072) {
      const w = (37 + random() * 66) * (near ? 1.44 : 1),
        h = (0.6 + random() * 0.73) * (near ? 289 : 405)
      const y = 768 - h
      const color = neon[Math.floor(random() * neon.length)]
      const r = random(),
        strip = near ? 10 : 6
      const fade = g.createLinearGradient(x, y, x + w, y)
      fade.addColorStop(0, near ? '#191230' : '#292055')
      fade.addColorStop(0.67, near ? '#090920' : '#34275e')
      fade.addColorStop(0.69, near ? '#1c1c46' : '#16234d')
      fade.addColorStop(1, near ? '#181236' : '#251f52')
      g.fillStyle = fade
      g.fillRect(x, y, w, h)
      g.fillRect(x + w * 0.16, y - 17, w * 0.63, 24)
      if (r < 0.71) {
        g.fillRect(x + w * 0.42, y - 41, w * 0.31, 31)
        const a = x + w * 0.6,
          top = y - 50 - 97 * random()
        g.fillRect(a - 1, top, 3, y - top)
        for (let l = 0; l < 3; l++) {
          g.fillStyle = pink
          g.fillRect(a - 2, top + l * 22 - 2, 4, 4)
          aura(g, a, top + l * 22, 20, pink, 0.85)
        }
      }
      for (let a = 0; a < 3; a++) {
        const c = a === 0 ? color : a === 1 ? '#3da9ec' : '#ffa566'
        g.fillStyle = c
        for (let v = y + 9; v < 764; v += strip * 1.48) {
          if (random() < 0.66) continue
          const row = random() > 0.87
          g.globalAlpha = 0.12 + random() * 0.72
          for (let u = x + 6; u < x + w - strip; u += strip)
            if (row || random() < 0.29) g.fillRect(u, v, strip * 0.48, strip * (row ? 0.32 : 0.73))
        }
      }
      g.globalAlpha = 1
      if (r > 0.23) {
        g.fillStyle = color
        g.fillRect(x, y, w * 0.77, near ? 4 : 2.5)
        g.fillRect(x, y, 3, h)
        aura(g, x + w * 0.4, y, w * 0.73, color, 0.74)
        if (near) {
          const pos = x + w * 0.27
          g.fillRect(pos - 4, y + 38, 21, 81)
          g.fillStyle = '#160c41'
          g.fillRect(pos - 1, y + 41, 15, 75)
          for (let k = 0; k < 4; k++) {
            g.fillStyle = color
            g.fillRect(pos + 1, y + 45 + k * 18, 10, 9)
            g.fillRect(pos + 1, y + 56 + k * 18, 10, 3)
          }
          aura(g, pos, y + 64, 81, color, 0.88)
        }
      }
      if (near && r < 0.4) {
        for (let k = 0; k < 3; k++) {
          g.fillStyle = '#0a0923'
          g.fillRect(x, y + 21 + k * 23, w, 11)
          g.fillStyle = color
          g.fillRect(x, y + 23 + k * 23, w, 3)
        }
      }
      x += w + random() * 24 - 5
    }
    if (near) {
      for (let i = 0; i < 176; i++) {
        const a = random() * 3072,
          b = 542 + random() * 173,
          r = 2 + random() * 4
        const hue = neon[Math.floor(random() * neon.length)]
        aura(g, a, b, r * 7, hue, 0.87)
        g.fillStyle = hue
        g.beginPath()
        g.arc(a, b, r, 0, tau)
        g.fill()
        g.fillStyle = '#fff4c9'
        g.fillRect(a - 3, b - 1, 6, 2)
      }
    }
  })
  map.wrapS = T.RepeatWrapping
  return map
}
function condensation() {
  const random = seed(616)
  const tex = print(1536, 768, (g) => {
    for (let i = 0; i < 2210; i++) {
      const x = random() * 1536,
        y = random() * 768,
        size = 0.26 + random() ** 3 * 3.1
      g.save()
      g.translate(x, y)
      g.rotate(0.22)
      g.scale(size, size * (1 + random()))
      const c = g.createLinearGradient(0, -1, 0, 1.1)
      c.addColorStop(0, '#84cbffad')
      c.addColorStop(0.26, '#05091f91')
      c.addColorStop(0.72, '#8778ae37')
      c.addColorStop(0.91, '#b5cdffb2')
      g.fillStyle = c
      g.beginPath()
      g.arc(0, 0, 1, 0, tau)
      g.fill()
      if (random() > 0.962) {
        g.lineWidth = 0.47
        g.strokeStyle = '#e6edff44'
        g.beginPath()
        g.moveTo(0, 1)
        g.quadraticCurveTo(-3, -8, 0.5, -19)
        g.stroke()
      }
      g.restore()
    }
  })
  return tex
}

export function windowScene(group: T.Group, wall: Forge, time: { value: number }) {
  const distant = skyline(false),
    nearby = skyline(true),
    glass = condensation()
  const mat = new T.ShaderMaterial({
    uniforms: { time, city: { value: distant }, blocks: { value: nearby }, glass: { value: glass } },
    vertexShader: `
    varying vec2 p;
    void main() {
      p=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec2 p;
    uniform sampler2D city,blocks,glass;
    uniform float time;
    void main(){
      vec2 uv=vec2(p.x*.561, p.y*.79+.025);
      vec4 drops=texture2D(glass,p);
      float tick=time+.7;
      uv+=vec2(.0009,.006)*(drops.g-.13)*drops.a;
      vec3 far=texture2D(city,uv+vec2(.18+tick*.005,0.)).rgb;
      float moon=length((p-vec2(.732,.567))*vec2(2.31,1.));
      far+=vec3(.11,.33,.62)*exp(-11.*moon);
      far+=vec3(.52,.63,.87)*(1.-smoothstep(.093,.096,moon));
      vec4 close=texture2D(blocks,uv+vec2(.345+tick*.015,.07));
      vec3 c=mix(far,close.rgb,close.a);
      float lights=cos(p.x*39.+tick*6.4);
      float rail=(1.-smoothstep(.001,.011,abs(p.y-.208)));
      c*=1.-.85*rail;
      c+=vec3(.36,.044,.21)*exp(-300.*abs(p.y-.199)) * (.96+.36*lights);
      // The opposite track occasionally carries a lit express. The windows
      // run faster than the waterfront, behind the poles and glass.
      float opposite=mod(tick,18.)-6.5;
      float train=p.x*3.1+opposite*2.7;
      float coach=smoothstep(.03,.16,train)*(1.-smoothstep(5.9,6.11,train));
      float carriage=smoothstep(.104,.111,p.y)*(1.-smoothstep(.336,.35,p.y));
      float lamp=step(.16,fract(train*3.2))*step(.08,fract(train*.81));
      float pane=lamp*smoothstep(.186,.193,p.y)*(1.-smoothstep(.292,.301,p.y));
      vec3 express=mix(vec3(.014,.02,.061),vec3(.69,.209,.081),pane);
      express+=vec3(.08,.27,.54)*exp(-302.*abs(p.y-.315));
      express+=vec3(.61,.021,.082)*exp(-284.*abs(p.y-.139));
      c=mix(c,express,carriage*coach*.92);
      float pole=fract(p.x*.718+tick*.126+.088);
      c*=.118+.882*smoothstep(.007,.009,abs(pole-.5));
      float flash=pow(.5+.5*lights,24.)*exp(-abs(p.y-.228)*92.);
      c+=vec3(1.,.4,.15)*(flash+flash*.51*exp(-abs(p.y-.228)*20.));
      c=mix(c,drops.rgb,drops.a*.78);
      float band=fract(p.x*5.-p.y*.93+.17);
      c+=vec3(.1,.12,.19)*(.32*step(.91,band)+.22*step(.98,band));
      float flare=length((p-vec2(.225,.216))*vec2(2.,1.));
      c+=vec3(.31,.072,.022)*(exp(-10.*flare)+.3*(1.-smoothstep(.096,.135,flare)));
      c*=vec3(.61,.79,.78)*(.76+.18*sin(37.*p.y+3.1*p.x));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
  const windowpane = new T.Mesh(new T.PlaneGeometry(279, 125), mat)
  windowpane.position.set(0, 73, -59)
  group.add(windowpane)
  // Wide double brass frame, a rubber inner seal and an inset channel.
  for (const s of [-1, 1]) {
    wall.box(wood, [s * 202, 69, -55], [152, 173, 10])
    wall.box(0x291223, [s * 133, 69, -45], [8, 129, 9], 0, 1.4)
    for (const k of [-1, 1]) wall.rod(gold, [s * 133 + k * 3, 0, -40], [s * 133 + k * 3, 138, -40], 0.65, brass)
    const a = 118 * s
    for (const [r, depth, t, c] of [
      [8, -55, 3, black],
      [10, -53, 1.8, gold],
      [13, -52, 1, edge],
      [15, -52, 0.82, black],
    ]) {
      const x = (118 + r) * s
      const points: V3[] = [
        [-0.1 * s, 28 - r, depth],
        [a * 0.33, 28 - r, depth],
        [a * 0.72, 28 - r, depth],
        [a, 28 - r, depth],
      ]
      for (let n = 1; n < 9; n++)
        points.push([a + s * r * Math.sin((n * tau) / 32), 28 - r * Math.cos((n * tau) / 32), depth])
      points.push([x, 56, depth], [x, 88, depth], [x, 117, depth])
      for (let n = 1; n < 9; n++)
        points.push([a + s * r * Math.cos((n * tau) / 32), 117 + r * Math.sin((n * tau) / 32), depth])
      points.push([a * 0.75, 117 + r, depth], [a * 0.36, 117 + r, depth], [-0.1 * s, 117 + r, depth])
      wall.tube(c, points, t, c === black ? 0 : brass, 136)
    }
    for (let j = 0; j < 7; j++) {
      const x = s * (100 + j * 6.9)
      wall.rod(0x590f27, [x + 9 * s, 127, -43], [x - 8 * s, 18, -48], 4.8, 0, 18)
    }
  }
  wall.box(wood, [0, 3, -49], [270, 30, 17])
  wall.box(wood, [0, 139, -49], [297, 26, 17])
  wall.box(0x39101d, [0, 18, -45], [266, 3, 24], 0, 1)
  for (const y of [16, 19, 124, 127]) wall.rod(gold, [-142, y, -33], [142, y, -33], 0.69, brass)
  for (const y of [115, 118, 121]) wall.box(0x49303e, [0, y, -46], [264, 1.36, 5], 0, 0, [0.16, 0, 0])
  for (const x of [-89, 89]) wall.rod(black, [x, 114, -42], [x, 132, -42], 0.24)
  return () => {
    distant.dispose()
    nearby.dispose()
    glass.dispose()
  }
}
type V3 = [number, number, number]
