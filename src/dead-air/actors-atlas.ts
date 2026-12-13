import type { Pose } from './street-sprites'

// Shared by the offline WebGL bake and both arcade painters. A tile is cropped
// horizontally at bake time. Restore the 76,104 anchor when drawing it back.
export const tile = { width: 256, height: 224, columns: 8, offset: 44, scale: 2 }

export const clips = {
  idle: { pose: 'ready', times: [0, 14, 27, 41, 54, 68, 81, 95] },
  run: { pose: 'run', times: Array.from({ length: 16 }, (_, i) => i * 2) },
  guard: { pose: 'guard', times: [0, 27] },
  rise: { pose: 'rise', times: [0] },
  fall: { pose: 'fall', times: [0] },
  jab: { pose: 'jab', times: [0, 2, 5] },
  cross: { pose: 'cross', times: [0, 2, 5] },
  kick: { pose: 'kick', times: [0, 2, 5] },
  dash: { pose: 'dash', times: [0, 4, 10] },
  wind: { pose: 'wind', times: [0] },
  hurt: { pose: 'hurt', times: [0] },
  portrait: { pose: 'idle', times: [5] },
  aim: { pose: 'aim', times: Array.from({ length: 16 }, (_, i) => i * 2) },
  aimRise: { pose: 'aimRise', times: [0] },
  aimFall: { pose: 'aimFall', times: [0] },
  duck: { pose: 'duck', times: [0] },
} satisfies Record<string, { pose: Pose; times: number[] }>

export type Clip = keyof typeof clips
const offsets = {} as Record<Clip, number>
export const frames = (Object.keys(clips) as Clip[]).flatMap((name) => {
  const { pose, times } = clips[name]
  return times.map((t) => ({ name, pose, t }))
})
frames.forEach(({ name }, i) => {
  offsets[name] ??= i
})

export function frameIndex(pose: Pose | 'portrait', t: number) {
  const name = pose === 'walk' ? 'run' : pose === 'ride' || pose === 'ready' ? 'idle' : pose
  let step = 0
  switch (name) {
    case 'run':
    case 'aim':
      step = Math.floor(t / 2) & 15
      break
    case 'idle':
      step = Math.floor(t / 13.5) & 7
      break
    case 'guard':
      step = Math.floor(t / 27) & 1
      break
    case 'jab':
    case 'cross':
    case 'kick':
      step = t < 1 ? 0 : t < 5 ? 1 : 2
      break
    case 'dash':
      step = t < 2 ? 0 : t < 10 ? 1 : 2
      break
  }
  return offsets[name] + step
}
