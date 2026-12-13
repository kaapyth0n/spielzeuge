import { tone } from './synth'
import { sound } from './ui'
import { prop } from './room-stories'

// Short one-shots on the game's existing mute bus. There are deliberately
// no timers to resume an old sound after the player changes rooms.
export function venueSound(item: string, key: string, bits: number) {
  const output = sound.output
  if (!output || !key || document.hidden) return
  try {
    const t = output.context.currentTime
    if (item === 'dispatch' || item === 'booth') {
      const f = key === '1' ? 697 : key === '4' ? 770 : key === '7' ? 852 : 0
      if (!f) return
      for (const hz of [f, 1209]) tone(output, t, hz, 0.132, 0.042, { hold: 0.082, pan: -0.21 })
      if (bits & prop.connected) {
        for (const a of [0.126, 0.272])
          tone(output, t + a, 491, 0.166, 0.043, { to: 587, glide: 0.039, hold: 0.075, pan: 0.29 })
      } else if (!(bits & (prop.first | prop.second)))
        tone(output, t + 0.112, 195, 0.21, 0.062, { to: 88, wave: 'triangle' })
    } else if (item === 'starter') {
      if (key.endsWith('car')) {
        tone(output, t, 52, 0.52, 0.064, { wave: 'sawtooth', to: 139, glide: 0.273, cut: 360, hold: 0.29 })
        tone(output, t + 0.077, 84, 0.593, 0.094, { wave: 'triangle', to: 156, glide: 0.24, hold: 0.36 })
      } else
        for (const [i, hz] of [392, 494, 659, 784].entries())
          tone(output, t + 0.082 * i, hz, 0.26, 0.048, { pan: 0.16 * i - 0.31 })
    } else if (item === 'projector') {
      for (let j = 0; j < 7; j++)
        tone(output, t + 0.072 * j, 482, 0.041, 0.046, { to: 175, glide: 0.02, pan: 0.13, wave: 'triangle' })
      if (key.endsWith('film')) {
        for (const hz of [151, 201])
          tone(output, t + 0.161, hz, 0.63, 0.039, { wave: 'triangle', attack: 0.08, hold: 0.23, vibrato: true })
      }
    }
  } catch {
    // A suspended audio session doesn't block the prop or the reward.
  }
}
