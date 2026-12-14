import type { Song } from './sleeve-audio'
import { bus, drumKit, play, tone } from './synth'

// Side A · 16 bars at the original mix desk's clock. Each friend brings
// one musical phrase. The fourth answers with fragments from the others.
// Low bits carry the game and score accent, the next eight are the actual
// eighth-note positions of the crew's calls. No audio or names are stored.
export const sideA = (codes: number[]): Song => ({
  id: 0,
  bpm: [1, 2, 1, 2][(codes[0] >> 4) & 3],
  pattern: [],
  band(out, step) {
    const hz = (n: number) => 440 * Math.pow(2, (n - 69) / 12)
    const kit = drumKit(out.context)
    const rhythm = bus(out, 0.69),
      bass = bus(out, 0.66),
      high = bus(out, 0.72)
    const echo = out.context.createDelay(1.7)
    const wet = bus(out, 0.31, -0.42)
    high.connect(echo)
    echo.connect(wet)
    echo.delayTime.value = step * 1.5
    const revisit = out.context.createDelay(1.7)
    revisit.delayTime.value = step * 3
    high.connect(revisit)
    revisit.connect(bus(out, 0.139, 0.55))
    // Fmaj9 · G6 · Am9 · Em7 / Dm9 · Fmaj7 · Esus4 · E7
    const chords = [
      [29, 4, 7, 11, 14],
      [31, 4, 7, 9, 14],
      [33, 3, 7, 10, 14],
      [28, 3, 7, 10, 14],
      [26, 3, 7, 10, 14],
      [29, 4, 7, 11, 14],
      [28, 5, 7, 10, 14],
      [28, 4, 7, 10, 14],
    ]
    const motifs = [
      [7, 0, 3, -1, 5, 3, 0, -1],
      [5, 4, 3, -1, 2, 0, 3, 1],
      [0, 2, 3, 4, 3, -1, 2, 1],
      [1, 3, 4, -1, 2, 3, 5, 4],
      [3, 4, 3, 2, -1, 1, 0, 2],
      [5, 4, 3, 0, 1, 3, -1, 4],
      [3, -1, 4, 5, 4, -1, 1, 2],
      [4, 3, 0, 1, 3, -1, 3, 2],
      [0, -1, 2, 4, 5, 4, 2, 1],
    ]
    return (n: number, t: number) => {
      const col = n % 8,
        bar = Math.floor(n / 8) % 16,
        scene = Math.floor(bar / 4)
      const voice = scene === 3 ? (bar + 1) % 3 : scene
      const code = codes[voice]
      const chord = chords[bar % 8],
        key = chord[0]
      const off = (bar === 7 && col >= 4) || (bar === 15 && col >= 6)
      const kick = col % 2 === 0 || (col === 7 && !!(code & 16))
      const sweep = bar === 6 || bar === 14
      if (!col) {
        if (bar % 4 === 0) play(rhythm, kit.crash, t, 0.18, 1.08)
        for (let j = 1; j <= 4; j++) {
          const note = key + 12 + chord[j]
          const pan = j % 2 ? 0.54 : -0.54
          tone(out, t, hz(note), step * 8.15, 0.048, {
            wave: 'sawtooth',
            attack: 0.13,
            hold: step * 6.2,
            pan,
            cut: 360,
            endCut: sweep ? 2240 : 1050,
          })
          tone(out, t, hz(note) * 1.004, step * 8.2, 0.032, {
            wave: 'triangle',
            attack: 0.19,
            hold: step * 5,
            pan: -pan,
          })
        }
      }
      if (!off) {
        if (kick) play(rhythm, kit.kick, t, 0.73)
        play(rhythm, kit.hat, t + step * 0.52, col % 2 ? 0.115 : 0.052, col % 2 ? 1.18 : 1.55)
        if (col % 4 === 2) play(rhythm, kit.snare, t, 0.44, 0.951)
        if (sweep && col >= 6) play(rhythm, kit.snare, t + step * 0.5, 0.206, 1.07)
        const highNote = col === 7 || (col === 3 && !!(code & 32))
        const low = hz(key + (highNote ? 12 : 0))
        tone(bass, t, low, step * 0.95, 0.31, {
          wave: 'sawtooth',
          cut: kick ? 630 : 1080,
          endCut: 165,
          hold: step * 0.32,
        })
        tone(bass, t, low * 0.997, step * 0.87, 0.32, { wave: 'triangle', hold: 0.055 })
      }
      const sel = motifs[(code & 15) % motifs.length][col]
      const degrees = [0, chord[1], chord[2], chord[3], 12, chord[4], 12 + chord[1], 12 + chord[2]]
      if (sel >= 0 && (!col || col % 2 === 1 || bar % 2 === 1 || sweep)) {
        const f = hz(key + 24 + degrees[sel])
        const pan = (voice - 1) * 0.31
        for (const side of [-1, 1])
          tone(high, t, f + side * 1.1, step * (off ? 2.54 : 1.64), 0.106, {
            wave: 'sawtooth',
            cut: 2450,
            endCut: 720,
            to: f,
            attack: 0.011,
            hold: 0.076,
            pan: pan + side * 0.21,
          })
        tone(high, t + 0.004, f * 2, step * 0.66, 0.034, { wave: 'triangle', pan: -pan })
      }
      if (code & (1 << (6 + col))) {
        const f = hz(key + 36 + degrees[(col % 3) + 1])
        tone(high, t + step * 0.53, f, 0.32, 0.115, { pan: voice * 0.56 - 0.56 })
        tone(high, t + step * 0.53, f * 2.002, 0.154, 0.034, { pan: voice * 0.56 - 0.56 })
      }
    }
  },
})
