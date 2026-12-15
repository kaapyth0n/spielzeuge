import * as T from 'three'
import { print, seed, tau } from './night-forge'

type Paint = CanvasRenderingContext2D
const width = 2048,
  height = 896,
  shore = 454

function halo(g: Paint, x: number, y: number, r: number, tint: string, strength = 1) {
  const aura = g.createRadialGradient(x, y, 0, x, y, r)
  aura.addColorStop(0, tint)
  aura.addColorStop(0.34, tint + '50')
  aura.addColorStop(1, tint + '00')
  g.save()
  g.globalAlpha = strength
  g.fillStyle = aura
  g.globalCompositeOperation = 'lighter'
  g.fillRect(x - r, y - r, r * 2, r * 2)
  g.restore()
}

// Paint at the scale of the far shore. The lake below it is sampled in
// the shader so that the windows and the sinking sun both break in the waves.
function shoreline(id: number) {
  const random = seed(127 + id)
  const sunset = id === 0
  const stars = id === 3
  const port = id === 1
  const palette = sunset
    ? ['#160b3b', '#361366', '#982780', '#fc3f73', '#ff9f58']
    : stars
    ? ['#060520', '#1a0d49', '#2e1f77', '#6534a1', '#f95597']
    : port
    ? ['#090e27', '#111b45', '#163253', '#147193', '#4ab2c3']
    : ['#090921', '#1b0e3d', '#31265d', '#7841a8', '#f24b7d']
  const lights = ['#47fdff', '#ff4261', '#9146ff', '#f54cb8', '#ffb95b', '#3d7dff']
  return print(width, height, (g) => {
    const gradient = g.createLinearGradient(0, 0, 0, shore)
    palette.forEach((c, i) => gradient.addColorStop(i / 4, c))
    g.fillStyle = gradient
    g.fillRect(0, 0, width, height)
    for (let j = 0; j < (stars ? 3000 : 530); j++) {
      const x = random() * width,
        y = random() * 395,
        r = 0.4 + 2.1 * random() ** 6
      g.fillStyle = j % 2 ? '#ffd99eb7' : '#bdf3ffa6'
      g.fillRect(x, y, r, r)
      if (stars && r > 2.44) halo(g, x, y, 15, '#568cff')
    }
    if (sunset) {
      halo(g, 731, 309, 355, '#ff7c22', 0.86)
      g.save()
      g.beginPath()
      g.arc(731, 309, 93, 0, tau)
      g.clip()
      const disc = g.createLinearGradient(0, 221, 0, 408)
      disc.addColorStop(0, '#fff795')
      disc.addColorStop(0.58, '#ffcb5d')
      disc.addColorStop(1, '#ff7657')
      g.fillStyle = disc
      g.fillRect(630, 208, 202, 83)
      for (let j = 0; j < 8; j++) g.fillRect(630, 293 + j * 16, 202, 13 - j * 0.97)
      g.restore()
    }
    if (stars) {
      // Two beacons and a meteor drifting down to the horizon.
      for (const [x, y] of [
        [718, 287],
        [766, 257],
      ]) {
        halo(g, x, y, 65, '#6b96ff')
        halo(g, x, y, 26, '#f7eaff')
        g.fillStyle = '#f6f5ff'
        g.fillRect(x - 2, y - 11, 4, 22)
        g.fillRect(x - 11, y - 2, 22, 4)
      }
    }
    // Long cloud banks catch the last warm light on their lower edges.
    for (let j = 0; j < 260; j++) {
      const x = random() * width,
        y = 192 + random() * 235,
        l = 25 + random() * 213,
        h = 1 + random() * 8
      g.fillStyle = j % 3 ? '#23114d34' : '#fb497e32'
      g.beginPath()
      g.moveTo(x, y)
      for (let k = 0; k < 10; k++) g.lineTo(x + (l * k) / 10, y - random() * h)
      g.lineTo(x + l, y + 2)
      g.fill()
    }
    // Crane jibs, service roofs, signal towers and apartment windows.
    for (let row = 0; row < 3; row++) {
      let x = -17
      while (x < width) {
        const w = 13 + random() * 29 + row * 8
        const gap = stars || sunset ? Math.min(1, Math.abs(x - 715) / 251) : 1
        const h = 10 + (22 + random() ** 1.8 * (row === 0 ? 152 : row === 1 ? 269 : 135)) * gap
        const y = shore - h,
          wall = row === 0 ? '#5f387e' : row === 1 ? '#311751' : '#150d32'
        const tint = lights[Math.floor(random() * lights.length)]
        g.globalAlpha = row === 0 ? 0.47 : row === 1 ? 0.79 : 1
        g.fillStyle = wall
        g.fillRect(x, y, w, h)
        g.fillRect(x + w * 0.18, y - 7, w * 0.69, 7)
        g.fillStyle = '#0a102a8b'
        g.fillRect(x + w * 0.6, y, w * 0.4, h)
        if (random() < 0.46 && h > 55) {
          const top = y - 21 - random() * 68
          g.fillStyle = wall
          g.fillRect(x + 8, top, 2, y - top)
          g.fillRect(x + 6, y - 21, 7, 21)
          g.fillStyle = '#ff4b5c'
          g.fillRect(x + 7, top, 4, 4)
          halo(g, x + 9, top, 18, '#ff3c54', 0.71)
        }
        if (row > 0 && h > 18) {
          if (random() < 0.57) {
            g.fillStyle = tint
            g.fillRect(x, y, w * 0.71, 2.3)
            g.fillRect(x + 1, y, 2, h * 0.67)
            halo(g, x + 2, y, 42, tint, 0.58)
          }
          for (let py = y + 6; py < shore; py += 6) {
            const ribbon = random() > 0.89
            g.fillStyle = random() > 0.56 ? tint : '#ffc98c'
            g.globalAlpha = 0.19 + random() * 0.59
            for (let px = x + 5; px < x + w - 4; px += 5)
              if (ribbon || random() < 0.37) g.fillRect(px, py, ribbon ? 4.6 : 2.8, ribbon ? 1.6 : 2.9)
          }
        }
        x += w + random() * 8 - 3
      }
    }
    g.globalAlpha = 1
    for (let i = 0; i < 18; i++) {
      const x = random() * width
      if (Math.abs(x - 715) < 150) continue
      const y = shore - 56 - random() * 92,
        arm = 76 + random() * 73
      g.strokeStyle = '#180f37'
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(x, shore)
      g.lineTo(x, y - 39)
      g.lineTo(x + arm, y + 1)
      g.lineTo(x - 27, y + 1)
      g.lineTo(x, y - 39)
      g.stroke()
      g.lineWidth = 1.5
      g.beginPath()
      g.moveTo(x + arm * 0.71, y)
      g.lineTo(x + arm * 0.71, y + 50)
      g.stroke()
      halo(g, x, y - 39, 17, '#ff4433')
    }
    // Headlights on the distant causeway.
    g.fillStyle = '#1d0e3c'
    g.fillRect(0, shore - 18, width, 11)
    for (let i = 0; i < 191; i++) {
      const x = random() * width,
        y = shore - 19 - random() * 6
      const c = i % 3 ? '#ff4277' : '#ffa954'
      g.fillStyle = c
      g.fillRect(x, y, 4 + random() * 9, 2.5)
      halo(g, x, y, 11, c, 0.65)
    }
  })
}

export function harbour(scene: T.Scene, id: number, time: { value: number }) {
  const map = shoreline(id)
  const material = new T.ShaderMaterial({
    uniforms: { time, shore: { value: map }, meteor: { value: id === 3 ? 1 : 0 } },
    vertexShader: `
      varying vec2 p;
      void main(){ p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader: `
      uniform sampler2D shore;
      uniform float time, meteor;
      varying vec2 p;
      float noise(vec2 c){
        vec3 q=fract(c.xyx*vec3(.1513,.103,.173));
        q+=dot(q,q.xzy+19.12);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec2 uv=p;
        float depth=max(0.,.494-p.y);
        if(depth>0.){
          float row=floor(p.y*388.);
          float wave=sin(17.*row+time*1.84+19.*p.x);
          float crest=noise(vec2(floor(p.x*52.+wave),row));
          uv.x+=wave*(.002+depth*.024);
          uv.y=.494+depth*(.84+crest*.57)+max(.001,depth*.13)*wave;
        }
        vec3 c=texture2D(shore,uv).rgb;
        if(depth>0.){
          float wake=noise(floor(p*vec2(94.,296.)+vec2(time*2.,0.)));
          c=c*vec3(.53,.57,.76)*(.56+1.24*wake*wake)+vec3(.006,.006,.036);
        }else if(meteor>.5){
          float t=mod(time+1.12,11.);
          vec2 a=vec2((p.x-.432)*2.286,p.y-.794);
          vec2 q=vec2(dot(a,vec2(-.82,-.57)),dot(a,vec2(.57,-.82)));
          float head=q.x-t*.147;
          float light=exp(-abs(q.y)*189.)*exp(-abs(head)*31.)*step(head,.005);
          c+=light*vec3(1.,.59,.66)*(1.-smoothstep(1.73,2.28,t));
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const vista = new T.Mesh(new T.PlaneGeometry(640, 280), material)
  vista.position.set(0, 12, -175)
  scene.add(vista)
  return map
}
