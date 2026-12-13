import { Panels, type Paint, type V, sides, tau } from './interceptor-mesh'
import { generator } from './frequency-air'

type Finish = (c: number, hot?: boolean) => Paint
const enamel = 0x32304e,
  metal = 0x5c5271,
  ink = 0x14162b,
  vermillion = 0xa51c48,
  copper = 0xd68657,
  pink = 0xff1a51,
  ice = 0x76fdff,
  white = 0xffeedf
const paint =
  (code: number): Finish =>
  (color, hot = false) =>
    [color, 100 * code + (hot ? 5 : 0)]

function express(g: Panels, make: Finish, x: number, end: number) {
  const skin = make(enamel),
    seam = make(ink),
    hood = make(vermillion)
  g.box(seam, x, 1.254, 0, 13.16, 2.52, 2.421)
  g.box(skin, x, 1.73, 0, 13.033, 1.996, 2.584)
  g.box(make(metal), x, 2.774, 0, 12.611, 0.239, 2.371)
  g.box(hood, x, 0.581, 0, 13.034, 0.414, 2.521)
  g.box(make(pink, true), x, 0.699, 1.31, 13.23, 0.093, 0.017)
  g.box(make(ice, true), x, 2.463, 1.31, 13.163, 0.041, 0.039)
  for (const s of sides) {
    const u = x + s * 4.631
    g.box(seam, u, 0.161, 0, 2.382, 0.417, 2.16)
    g.box(make(ink), u, 1.477, 1.34, 1.317, 2.12, 0.071)
    g.box(make(white, true), u, 1.76, 1.391, 0.966, 0.787, 0.068)
    g.box(seam, u, 1.394, 1.425, 0.061, 2.19, 0.027)
    g.box(make(steelColor), u, 2.961, 0, 1.83, 0.394, 1.68)
  }
  for (let i = 0; i < 6; i++) {
    const u = x - 3.175 + i * 1.271
    g.box(seam, u, 1.791, 1.333, 1.201, 1.026, 0.061)
    g.box(make(i % 3 === 0 ? 0xffb84f : 0xf9d9a8, true), u, 1.801, 1.371, 1.094, 0.894, 0.054)
    if (i % 2 === 0) g.box(make(0x7d4253), u + 0.14, 1.612, 1.411, 0.217, 0.527, 0.023)
  }
  if (end) {
    const x0 = x + end * 6.38
    const points = (s: number): V[] => [
      [x0, 0.126, s * 1.13],
      [x0 + end * 2.345, 0.524, s * 1.02],
      [x0 + end * 2.543, 1.463, s * 0.998],
      [x0 + end * 0.467, 2.683, s * 1.195],
      [x0, 2.649, s * 1.21],
    ]
    const a = points(-1),
      b = points(1)
    g.face(hood, ...a)
    g.face(hood, ...b)
    g.join(hood, a, b)
    g.face(
      seam,
      [x0 + 2.457 * end, 1.476, 1.049],
      [x0 + 0.476 * end, 2.6, 1.281],
      [x0 + 0.041 * end, 2.41, 1.293],
      [x0 + 0.119 * end, 1.451, 1.291]
    )
    g.box(make(end > 0 ? white : pink, true), x0 + 2.071 * end, 1.021, 1.111, 0.732, 0.284, 0.138)
  }
}

const steelColor = 0x8c7187
function shuttle(g: Panels, make: Finish) {
  const metalwork = make(enamel),
    joint = make(ink),
    glass = make(0x29284b),
    light = make(copper)
  const sections = [
    [-4.12, 0.46, 0.54, -0.22],
    [-2.63, 1.27, 1.1, 0.01],
    [-1.42, 1.69, 1.48, 0.06],
    [1.97, 1.52, 1.33, 0.16],
    [3.58, 0.81, 0.81, 0.37],
    [4.92, 0.439, 0.33, 0.31],
  ]
  const section = ([x, d, h, o]: number[]): V[] => [
    [x, o - h * 0.83, -d * 0.61],
    [x, o - h * 0.83, d * 0.61],
    [x, o - h * 0.32, d],
    [x, o + h * 0.48, d * 0.98],
    [x, o + h, d * 0.49],
    [x, o + h, -d * 0.49],
    [x, o + h * 0.48, -d * 0.98],
    [x, o - h * 0.32, -d],
  ]
  for (let j = 1; j < sections.length; j++) {
    const a = section(sections[j - 1]),
      b = section(sections[j])
    const shell = [
      joint,
      make(vermillion),
      j < 3 ? glass : metalwork,
      j < 3 ? glass : metalwork,
      metalwork,
      metalwork,
      metalwork,
      make(steelColor),
    ]
    for (let i = 0; i < 8; i++) {
      const n = (i + 1) % 8
      g.face(shell[i], a[i], b[i], b[n], a[n])
    }
    if (j === 1) g.face(joint, ...a)
    if (j === sections.length - 1) g.face(joint, ...b)
  }
  g.box(make(ice, true), -3.794, -0.318, 0.658, 0.788, 0.243, 0.208)
  g.rod(joint, [-2.56, -0.174, 1.284], [-2.61, 1.127, 0.701], 0.071)
  g.rod(make(ice, true), [-3.63, -0.212, 0.912], [-1.42, -0.071, 1.69], 0.033)
  for (let j = 0; j < 4; j++) {
    const x = -1.011 + j * 0.76,
      z = 1.681 - j * 0.036
    g.box(joint, x, 0.431, z, 0.681, 0.553, 0.081)
    g.box(make(ice, true), x, 0.416, z + 0.051, 0.544, 0.298, 0.061)
    g.box(make(ice, true), x, 0.942, z - 0.187, 0.49, 0.051, 0.041)
  }
  for (const s of sides) {
    const a = s * 2.943
    g.box(joint, 1.971, 0.78, s * 1.97, 1.428, 0.236, 2.04)
    g.rod(metalwork, [0.474, 0.941, a], [3.725, 0.984, a], 0.584, 10, true)
    g.rod(joint, [3.192, 0.984, a], [4.016, 0.984, a], 0.411, 12, true)
    g.rod(make(pink, true), [3.891, 0.984, a], [4.141, 0.984, a], 0.297, 12, true)
    g.box(make(ice, true), 1.139, 0.916, a + s * 0.579, 1.347, 0.116, 0.147)
    const top = (l: number): V[] => [
      [1.997, 0.841, s * 0.77 + l],
      [3.561, 2.437, s * 0.99 + l],
      [4.63, 2.684, s * 1.08 + l],
      [4.031, 0.312, s * 0.91 + l],
    ]
    const a0 = top(0),
      b = top(0.16)
    g.join(joint, a0, b)
    g.face(metalwork, ...a0)
    g.face(metalwork, ...b)
    g.rod(light, a0[1], a0[2], 0.109)
    g.box(make(pink, true), 4.561, 2.711, s * 1.09, 0.33, 0.138, 0.221)
    g.rod(joint, [0.17, -0.41, s * 1.07], [1.39, -1.301, s * 1.32], 0.112)
    g.rod(metalwork, [-1.42, -1.338, s * 1.32], [2.06, -1.338, s * 1.32], 0.129)
  }
}

export function traffic(g: Panels) {
  const rnd = generator(306)
  for (let i = 0; i < 5; i++) express(g, paint(1), -13.84 * i, i === 0 ? 1 : i === 4 ? -1 : 0)
  for (let i = 0; i < 19; i++) {
    const x = i * 7.42
    const c = paint(2)
    const w = 2.7 + rnd() * 2.2
    g.box(c(ink), x, 0.56, 0, w, 0.716, 1.66)
    g.box(c(enamel), x + 0.2, 1.003, 0, w * 0.57, 0.431, 1.47)
    g.box(c(pink, true), x + w * 0.48, 0.668, 0.86, 0.54, 0.183, 0.16)
    g.box(c(ice, true), x - w * 0.48, 0.656, 0.86, 0.61, 0.189, 0.151)
  }
  shuttle(g, paint(3))
  // Smaller wingmen in the far lane and shoreline safety lights.
  for (let j = 0; j < 4; j++) {
    const make = paint(4)
    const x = j * 8.6,
      y = 2.91 * Math.sin(j)
    g.box(make(ink), x, y, 0, 4.92, 1.138, 2.1)
    g.box(make(metal), x + 0.3, y + 0.596, 0, 2.941, 0.521, 1.981)
    g.box(make(ice, true), x + 1.663, y, 1.12, 1.476, 0.367, 0.161)
    g.box(make(pink, true), x - 2.041, y, 1.111, 0.971, 0.362, 0.224)
    g.rod(make(ink), [x - 2, y, 0.951], [x - 3, y + 1.67, 0.961], 0.23)
  }
  for (let i = 0; i < 13; i++) {
    const make = paint(5),
      x = rnd() * 34,
      z = rnd() * 17,
      y = rnd() * 11
    const u = 0.41 + 0.213 * rnd()
    for (const s of sides) {
      const point = (d: number, h: number, l: number): V => [x + u * d * s, y + u * h, z + l]
      g.face(
        make(ink),
        point(0, 0, 0.139),
        point(0.57, 0.53, 0.051),
        point(1.33, 0.13, -0.049),
        point(0.491, 0.321, -0.129)
      )
    }
  }
  // Mooring beacons on breakwater ends.
  for (const x of [-36, -54, -21]) {
    const z = -107
    g.rod([0x29233f, 0], [x, -19, z], [x, -13.751, z], 0.41, 8)
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8,
        b = ((k + 1) * tau) / 8
      const pt = (a: number, y: number): V => [x + 0.68 * Math.sin(a), y, z + 0.68 * Math.cos(a)]
      g.face([ice, 5], pt(a, -14.481), pt(b, -14.481), pt(b, -14.221), pt(a, -14.221))
    }
  }
}

export const fly = `
  float id=floor(enamel.w*.01+.0001);
  pigment.a-=100.*id;
  if(id==1.){
    local+=vec3(mod(15.7*time+82.,247.)-125.,-4.311,-128.18);
  }else if(id==2.){
    local+=vec3(73.-mod(time*8.1+136.,316.),-4.351,-130.831);
  }else if(id==3.){
    float age=mod(time+1.834,17.937);
    float lean=.086+.064*sin(age*1.576);
    local.xy=mat2(cos(lean),sin(lean),-sin(lean),cos(lean))*local.xy;
    local+=vec3(54.421-age*12.971,18.761+.529*sin(3.313*age)-.731*age,-81.-age*2.36);
  }else if(id==4.){
    float age=mod(time+7.61,23.91);
    local+=vec3(-152.+age*12.1,33.6+.53*age+2.29*sin(age*.82),-178.75);
  }else if(id==5.){
    float age=mod(time+4.81,31.28);
    local.y+=sin(local.x*8.2+local.z+time*5.44)*.221;
    local+=vec3(-8.97-age*7.771,35.42+age*.26,-203.);
  }
`
