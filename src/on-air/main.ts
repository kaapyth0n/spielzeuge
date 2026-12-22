import { Ride, type Beat } from './ride'
import { createRideView } from './ride-view'

const beats: Beat[] = [
  { at: 60, do: 'notes', x: -0.4, to: 0.4, n: 10 },
  { at: 160, do: 'gang', side: -1 },
  { at: 420, do: 'wall', gap: 0 },
  { at: 560, do: 'van', x: 0.3 },
  { at: 900, do: 'drone' },
  { at: 1100, do: 'gang', side: 1, n: 2 },
  { at: 1400, do: 'mines', row: [-0.5, 0.1] },
]
const q = new URLSearchParams(location.search)
const ride = new Ride(
  { seed: Number(q.get('seed') ?? 3), length: 3300, goal: 'chase', beats },
  { players: Number(q.get('n') ?? 1), level: 1, tapes: ['graze'] }
)
ride.race.mood = q.get('mood') === 'night' ? { dark: [1, 1], dawn: [0, 0], rain: [0.8, 0.8] } : { dark: [0, 0.4], dawn: [0, 0], rain: [0, 0.2] }
const view = await createRideView(ride)
document.querySelector('#game')!.append(view.canvas)
Object.assign(document.body.style, { margin: '0', background: '#000' })
view.canvas.style.cssText = 'width:100vw;height:100vh;display:block'
view.resize(innerWidth, innerHeight)
const lab = { ride, view, keys: [0, 0, 0], step(n: number) {
  for (let i = 0; i < n; i++) { ride.tick(lab.keys); view.react(ride.drain()); view.draw(1, { mute: [0], beat: 0 }) }
} }
Object.assign(window, { lab })
