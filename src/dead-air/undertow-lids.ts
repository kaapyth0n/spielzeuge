import { imprint } from './undertow-imprint'
import * as T from 'three'
import { grates } from './undertow'
import type { Waves } from './undertow-motion'

// Cast frames, two independent leaves, fixed crossbars over lit inspection
// wells. A different number of brass teeth makes each lid readable at rest.
export function drains(scene: T.Scene, uniforms: Waves) {
  const positions: number[] = [],
    data: number[] = [],
    colours: number[] = [],
    normals: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const cube = new T.BoxGeometry()
  const stud = new T.CylinderGeometry(0.5, 0.5, 1, 6)
  const tint = new T.Color()
  const flip = (i: number, x: number, z: number) => (i === 0 ? [x, z] : [-z, x])
  for (let i = 0; i < 3; i++) {
    const tile = grates[i],
      span = i === 0 ? 0.85 : 1.04
    const part = (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      l: number,
      c: number,
      motion = 0,
      lamp = 0,
      hex = false
    ) => {
      const shape = hex ? stud : cube
      const first = positions.length / 3,
        p = shape.getAttribute('position'),
        n = shape.getAttribute('normal')
      tint.setHex(c)
      for (let j = 0; j < p.count; j++) {
        const u = p.getX(j) * w + x,
          v = p.getZ(j) * l + z
        const [dx, dz] = flip(i, u, v)
        const [nx, nz] = flip(i, n.getX(j), n.getZ(j))
        positions.push(tile.x + dx, y + p.getY(j) * h, tile.z + dz)
        normals.push(nx, n.getY(j), nz)
        colours.push(tint.r, tint.g, tint.b)
        data.push(i, motion, lamp)
        uv.push(u, v)
      }
      for (const k of shape.index!.array) indices.push(k + first)
    }
    const dark = 0x14162b,
      steel = 0x37334c,
      edge = 0x716981,
      brass = 0xc58b54
    part(0, 0.026, 0, span + 0.27, 0.018, 2.51, dark)
    part(0, 0.037, 0, span + 0.17, 0.014, 2.43, steel)
    part(0, 0.043, 0, span - 0.055, 0.015, 2.22, 0x100d17)
    part(0, 0.066, 0, span - 0.107, 0.001, 2.04, 0xff963a, 0, i === 2 ? 5 : 1)
    if (i !== 2) part(0, 0.068, (i === 1 ? -1 : 1) * 0.551, span - 0.24, 0.002, 0.83, dark, 0, i + 3)
    for (const a of [-1, 1]) {
      part(0, 0.053, a * 1.142, span + 0.09, 0.017, 0.101, edge)
      part(0, 0.065, a * 1.144, span * 0.42, 0.015, 0.066, 0xffbc62, 0, 2)
      part(a * (span * 0.5 + 0.074), 0.048, 0, 0.03, 0.012, 2.33, brass)
      part(a * (span * 0.5 - 0.004), 0.059, 0, 0.067, 0.039, 2.17, edge)
      for (const b of [-1, 1]) {
        part(a * (span * 0.5 - 0.009), 0.077, b * 0.916, 0.075, 0.026, 0.075, dark, 0, 0, true)
        part(a * (span * 0.5 - 0.009), 0.092, b * 0.916, 0.049, 0.008, 0.049, brass, 0, 0, true)
        part(a * (span * 0.5 - 0.009), 0.072, b * 0.651, 0.09, 0.04, 0.205, dark)
        part(a * (span * 0.5 - 0.009), 0.092, b * 0.651, 0.051, 0.018, 0.155, 0xff9c31, 0, 2)
      }
      for (const b of [-1, 1]) {
        part(a * 0.038, 0.064, b * 0.537, 0.039, 0.037, 0.976, dark, 0, b === (i === 1 ? -1 : 1) && i !== 2 ? -2 : 0)
        part(a * (span * 0.5 - 0.11), 0.083, 0.527 * b, 0.048, 0.045, 1.005, steel, b)
        part(a * (span * 0.5 - 0.086), 0.105, 0.527 * b, 0.017, 0.009, 1.015, brass, b)
      }
      for (let k = 0; k < 8; k++) {
        const z = a * (0.105 + k * 0.127)
        const slat = a === (i === 1 ? -1 : 1) ? 2 * a : a
        part(0, 0.081, z, span - 0.126, 0.026, 0.051, steel, slat, -0.17)
        part(0, 0.095, z - 0.02, span - 0.132, 0.004, 0.013, edge, slat)
      }
      part(0, 0.086, a * 0.99, span - 0.15, 0.045, 0.089, steel, a)
      part(0, 0.092, a * 0.078, span - 0.15, 0.055, 0.092, brass, a)
      part(0, 0.116, a * 0.078, span - 0.193, 0.014, 0.061, dark, a)
    }
    for (let k = 0; k <= i; k++) part((k - i * 0.5) * 0.084, 0.128, 0, 0.047, 0.01, 0.22, 0xffb55e, 0, 2)
  }
  cube.dispose()
  stud.dispose()
  const geo = new T.BufferGeometry()
  for (const [name, array, size] of [
    ['position', positions, 3],
    ['normal', normals, 3],
    ['paint', colours, 3],
    ['lid', data, 3],
    ['uv', uv, 2],
  ] as const)
    geo.setAttribute(name, new T.Float32BufferAttribute(array, size))
  geo.setIndex(indices)
  const signature = imprint()
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { ...uniforms, signature: { value: signature } },
      vertexShader: `
    uniform vec4 lids[3];
    uniform vec3 reveal;
    uniform float clock,calm;
    attribute vec3 paint,lid;
    varying vec3 col;
    varying vec2 cell;
    varying vec3 energy;
    void main(){
      vec4 v=lids[int(lid.x)];
      vec3 point=position;
      point.y=.016+(point.y-.016)*.61;
      point.y+=min(abs(lid.y),1.)*v.x*(1.-abs(uv.y))*(lid.y>0.?1.:.77);
      float openGlass=reveal[int(lid.x)];
      if(lid.z< -1.)point.y-=openGlass*.022;
      if(abs(lid.y)>1.5){
        if(lid.x<1.5){
          float slide=(uv.y-sign(lid.y)*.968)*.912*openGlass;
          point.xz-=slide*(lid.x<.5?vec2(0.,1.):vec2(-1.,0.));
        }else{
          float chatter=pow(max(0.,sin(clock*1.73)),7.);
          point.y+=openGlass*(1.-calm)*(.012+.048*chatter)*(.5+.5*sin(clock*19.+uv.y*13.));
        }
      }
      vec3 toEye=normalize(cameraPosition-point);
      vec3 reflectRay=reflect(-toEye,normal);
      float gloss=pow(max(0.,dot(reflectRay,normalize(vec3(.4,.36,-1.)))),12.);
      col=paint*(.48+.38*normal.y+dot(normal,vec3(-.2,.0,.13)))+vec3(.21,.23,.33)*gloss;
      col+=vec3(.38,.15,.022)*v.y*(1.-max(0.,normal.y));
      energy=vec3(lid.z,v.y,openGlass);
      cell=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
    }`,
      fragmentShader: `
    uniform float clock;
    uniform sampler2D signature;
    uniform float calm;
    varying vec3 col;
    varying vec2 cell;
    varying vec3 energy;
    void main(){
      vec3 gold=mix(vec3(1.,.345,.027),vec3(1.,.66,.15),energy.z);
      float noise=fract(sin(dot(floor(cell*142.),vec2(247.45,88.82)))*635.1);
      vec3 c=col*(.83+.24*noise);
      float cycle=clock*(1.-calm);
      float heat=energy.y+.019*sin(2.4*cycle);
      if(energy.x>.5){
        float slit=abs(fract(cell.y*2.+cycle*(.22+energy.z))-.5);
        float beam=.45+.21*cos(cell.x*19.)+.28*smoothstep(.03,.16,slit);
        c=gold*(energy.x>1.5?.92+heat:beam*(.925+heat*2.7));
      }
      if(energy.x>4.5){
        // The last grille breathes like the reeds of a harmonica.
        float reed=floor((cell.y+1.)*7.9);
        float air=.5+.5*sin(cycle*6.28+reed*1.41);
        float tongue=.045+.283*air;
        float flicker=1.-smoothstep(tongue,tongue+.031,abs(cell.x));
        c=mix(c,.06*gold+flicker*mix(gold,vec3(.44,.94,1.),air*.42),energy.z);
      }else if(energy.x>2.5){
        float plate=energy.x-3.;
        vec2 st=(1.-2.*plate)*cell;
        vec2 q=vec2(.5+st.x/mix(.61,.8,plate),.5-(st.y-.551)/.83);
        vec3 deposit=texture2D(signature,vec2(.5*(plate+q.x),q.y)).rgb;
        c=mix(c,deposit*1.13,energy.z);
      }
      gl_FragColor=vec4(c,1.);
    }`,
    })
  )
  scene.add(mesh)
  return { mesh, dispose: () => signature.dispose() }
}
