import { line } from './story'
import { tone, drumKit, bus, play } from './synth'
export const calls = [
  line(
    '«Руслан, придержи двери. Мне ещё два пролёта с этим пианино».',
    '„Ruslan, halt die Tür auf. Noch zwei Treppen mit dem Klavier.“',
    '“Ruslan, hold the doors. Two more flights with this piano.”'
  ),
  line(
    '«Не объявляй мою остановку. Хочу ещё немного послушать, как она играет».',
    '„Sag meine Haltestelle nicht an. Ich will ihr noch ein bisschen zuhören.“',
    '“Skip my stop. I want to hear her play a little longer.”'
  ),
  line(
    '«Последняя. Никто не вышел. Пришлось ехать по кругу до рассвета».',
    '„Endstation. Niemand stieg aus. Wir fuhren bis zum Morgen im Kreis.“',
    '“End of the line. Nobody got off. Had to keep going round till dawn.”'
  ),
]

export const ticketTitle = line('Билет 43', 'Fahrschein 43', 'Ticket 43')
export const takes = [
  line('Ночное кольцо', 'Nachtlinie', 'Night loop'),
  line('Тише, Рыжий спит', 'Leise, der Kater schläft', 'Shh, Ginger’s asleep'),
]
// The claw marks on the three bits of tape each correspond to a piano
// phrase. The fourth phrase is heard only when the pieces resolve.
const piano = [
  [57, 64, 69, 72, 76, 74],
  [53, 60, 65, 69, 72, 71],
  [52, 59, 64, 68, 71, 69],
  [57, 64, 69, 71, 72, 69],
]
const pitch = (n: number) => 440 * 2 ** ((n - 69) / 12)
function key(node: AudioNode, at: number, midi: number, pan: number, gain = 1) {
  const h = pitch(midi)
  tone(node, at, h, 0.92, 0.16 * gain, { pan, wave: 'triangle', cut: 1800, endCut: 530, attack: 0.004 })
  tone(node, at, h * 2.005, 0.46, 0.042 * gain, { pan, attack: 0.002 })
}
export function lostPiano(node: AudioNode, at: number, i: number) {
  piano[i].forEach((m, j) => key(node, at + j * 0.227, m, (j - 2.5) * 0.11))
}
export function ticketSong(ticket: number) {
  return { id: 6, bpm: ticket === 1 ? 2 : 0, pattern: [], ticket }
}
const chords = [
  [33, 52, 57, 60, 71],
  [29, 48, 53, 57, 64],
  [28, 47, 52, 56, 62],
  [33, 52, 55, 60, 64],
]
const response = [
  [81, 79, 76, 74],
  [77, 76, 72, 69],
  [71, 74, 71, 68],
  [69, 64, 69, 76],
]
export function ticketBand(out: AudioNode, ticket: number, step: number) {
  const kit = drumKit(out.context)
  const h = bus(out, 0.71)
  const room = out.context.createDelay(1.5)
  room.delayTime.value = step * 1.5
  h.connect(room).connect(bus(out, 0.24, 0.46))
  const soft = ticket === 2
  const playStep = (n: number, t: number) => {
    const col = n % 8,
      bar = Math.floor(n / 8) % 4,
      part = Math.floor(n / 32) % 4
    const c = chords[bar]
    // The unadorned A minor pickup is exactly the first mouse.
    if (col < 6 && (part !== 2 || col % 2 === 0)) key(h, t, piano[bar][col], (col - 2.5) * 0.12, 0.86)
    if (col === 0) {
      for (const [k, v] of c.slice(1).entries())
        tone(out, t, pitch(v), step * 8.6, 0.049, {
          wave: soft ? 'triangle' : 'sawtooth',
          attack: step * 0.84,
          hold: step * 5.7,
          pan: k % 2 ? 0.54 : -0.54,
          cut: 428,
          endCut: 1150,
        })
    }
    if (part && col % 2 === 0 && (part === 2 || col > 2)) {
      const midi = response[bar][col >> 1]
      tone(h, t, pitch(midi), step * 2.82, 0.096, {
        attack: 0.063,
        hold: step * 1.13,
        pan: -0.21,
        vibrato: true,
        wave: 'triangle',
      })
    }
    if (soft) {
      if (col === 0 || col === 4) tone(out, t, pitch(c[0]), step * 4.23, 0.25, { attack: 0.047, hold: 0.41 })
      if (col === 7) play(out, kit.hat, t, 0.052, 0.77)
      if (col === 0 && bar === 3 && part % 2) key(h, t, 81, 0.24, 0.44)
    } else {
      if (!(col % 2)) play(out, kit.kick, t, 0.62)
      if (col === 2 || col === 6) play(out, kit.snare, t, 0.39)
      if (col % 2 || part === 2) play(out, kit.hat, t + step * 0.06, 0.135, 1.14)
      if (col % 2 || col === 0) {
        const f = pitch(c[0] + (col === 7 ? 12 : 0))
        tone(out, t, f, step * 1.27, 0.22, { wave: 'sawtooth', cut: 970, endCut: 140, hold: 0.042 })
        tone(out, t, f * 0.994, step * 1.09, 0.24, { wave: 'triangle', hold: 0.049 })
      }
    }
  }
  return { step, playStep, kit }
}
