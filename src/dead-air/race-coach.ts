import type { Driver } from './races'
import { A } from './engine'

export type Note = {
  time: number
  slot: number
  type: 'undertow' | 'takeoff' | 'jumpSpeed' | 'gate' | 'lock' | 'follow' | 'rail' | 'ring' | 'start' | 'sprint'
  x: number
  aim: number
}

// Watch the same tape that the player sees, including their edits. Prefer
// specific, replayable trouble to a score-based guess at what happened.
export function raceNote(tape: Driver[][], slot: number, step: number, breakwater = false) {
  let chosen: Note | undefined,
    rank = 0
  const offer = (type: Note['type'], time: number, weight: number, p: Driver, aim = p.x) => {
    if (rank >= weight) return
    rank = weight
    chosen = { time, slot, type, x: p.x, aim }
  }
  for (let i = 1; i < tape.length; i++) {
    const p = tape[i][slot]
    const last = tape[i - 1][slot]
    const tick = i * step
    if (p.arrived !== undefined) break
    if (breakwater && (p.water ?? 0) > 0.79 && (last.water ?? 0) > 0.79) {
      const debt = Math.min(20, Math.max(0, 1.3 - p.v) * 36)
      offer('undertow', tick, 43 + debt, p, 0)
    }
    if (p.field && p.field.tick !== last.field?.tick) {
      const from = p.field.x
      const to = from > 0 ? from - 0.48 : from < 0 ? from + 0.48 : p.x >= 0 ? 0.49 : -0.49
      offer('gate', p.field.tick, 50 + (last.v - p.v) * 40, p, to)
    }
    if (p.lock > last.lock && p.lock > 80) offer('lock', tick, 56 + (p.key & A ? 4 : 0), p)
    if (p.rail && !last.rail) offer('rail', tick, 14 + Math.max(0, last.v - p.v) * 90, p)
    if (p.call?.type === 'miss' && p.call.until !== last.call?.until) {
      if (breakwater) {
        const shot = p.arc ?? last.arc
        const lip = shot ? Math.max(0, Math.floor(shot.time / step)) : i
        const jump = tape[lip][slot]
        const side = jump.jumpLine || last.jumpLine || Math.sign(jump.x)
        const aim = -side * 0.32
        if (!p.jumpLine || p.flight < 1.6) offer('jumpSpeed', lip * step, 47, jump)
        else offer('takeoff', lip * step, 47, p, aim)
      } else offer('ring', tick, 41, p, -p.jumpLine * 0.32)
    }
    if (
      p.touch &&
      p.touch.tick !== last.touch?.tick &&
      p.touch.z < -3 &&
      p.touch.x === 0 &&
      p.field?.tick !== p.touch.tick
    )
      offer('follow', p.touch.tick, 31 + Math.min(15, 35 * p.touch.force), p)
    if (p.kick === 10 && !p.kickUntil && p.charge >= 14 && !p.lock && !p.hit && p.heat < 93)
      offer('sprint', tick, 19, p)
    if (tick > 400 && p.clean === 0 && p.charge > 90 && !p.boost) offer('start', tick, 12, p)
  }
  return chosen
}

export function tip(note: Note, t: (ru: string, de: string, en: string) => string) {
  const side = note.aim > note.x ? '→' : '←'
  switch (note.type) {
    case 'undertow':
      return t(
        'Слишком глубоко. Вернись ' + side + ' на белую пену, пока не загорится накат.',
        'Zu tief. Zurück ' + side + ' auf die weiße Gischt, bis der Schub einsetzt.',
        'Too deep. Move ' + side + ' onto the white foam and hold until the boost kicks in.'
      )
    case 'takeoff':
      return t(
        'Мимо кольца. Доверни ' + side + ' ещё на подъёме. В воздухе руль уже не поможет.',
        'Ring verpasst. Noch auf der Rampe ' + side + ' lenken. In der Luft ist es zu spät.',
        'Missed ring. Steer ' + side + ' halfway up the ramp. Once you’re airborne it’s too late.'
      )
    case 'jumpSpeed':
      return t(
        'Не хватило высоты. Разгонись до края трамплина.',
        'Zu niedrig. Nimm mehr Tempo auf die Rampe mit.',
        'Too low. Carry more speed onto the ramp.'
      )
    case 'gate':
      return t(
        'Красный луч. Раньше смести жёлтую метку ' + side + '.',
        'Rote Schranke. Bewege die gelbe Marke früher ' + side + '.',
        'Red barrier. Shift the gold marker ' + side + ' sooner.'
      )
    case 'lock':
      return t(
        'Мотор перегрелся. Отпусти A до красной зоны.',
        'Motor heiß. Vor dem roten Bereich A loslassen.',
        'Overheated. Lift off A before the red zone.'
      )
    case 'rail':
      return t(
        'Цепляешь борт. Сбрось газ на ↓ и верни руль раньше.',
        'Leitplanke. Mit ↓ vom Gas und früher gegenlenken.',
        'Rail scrape. Lift with ↓ and straighten earlier.'
      )
    case 'ring':
      return t(
        'Мимо кольца. На краю трамплина подай руль ' + side + '.',
        'Ring verpasst. Lenke an der Kante ' + side + '.',
        'Missed ring. Steer ' + side + ' at the lip of the ramp.'
      )
    case 'follow':
      return t(
        'Догоняешь. Выходи из следа до удара, затем жми A.',
        'Du holst auf. Erst ausscheren, dann A drücken.',
        'Closing fast. Pull out before contact, then hit A.'
      )
    case 'sprint':
      return t(
        'След даёт рывок. Выйди вбок и нажми A ещё раз.',
        'Sog für den Sprint. Ausscheren, dann erneut A.',
        'Sprint ready. Pull out, then tap A again.'
      )
    case 'start':
      return t(
        'Голубые стрелки заряжают нитро. Жми A порциями.',
        'Türkise Pfeile laden Nitro. Gib kurze Schübe mit A.',
        'Cyan arrows charge nitro. Use short bursts of A.'
      )
  }
}
