import { loftLink } from './loft-ui'
import { arrived, berth } from './port-reunion'
import { packs } from './quay'
import { buoy, gaps, pontoon } from './port-leap'
import { clamp, dist, turn, type Point } from './port'
import { t, $, btn, lang, activate, say } from './ui'
import { bit, countBits, type Tide } from './tide'
import { optional } from './port-path'

export const codes: Record<string, string> = { KeyJ: 'attack', KeyK: 'heavy', KeyL: 'guard', KeyC: 'jump' }
const buttons = () => [
  ['jump', 'C', t('Прыжок', 'Sprung', 'Jump')],
  ['attack', 'J', t('Удар', 'Schlag', 'Strike')],
  ['heavy', 'K', t('Силовой', 'Stark', 'Heavy')],
  ['guard', 'L', t('Защита', 'Deckung', 'Guard')],
]
export function shortcuts() {
  const controls = buttons()
    .map(
      ([skill, key, label]) =>
        `<button class="pr-control" type="button" data-skill="${skill}" aria-keyshortcuts="${key}"><kbd>${key}</kbd><span>${label}</span></button>`
    )
    .join('')
  return `<div class="pr-acts">${controls}</div>
 <div id="pr-bout" hidden>
   <div id="pr-match"></div><div class="pr-crush"><i></i></div>
   <div class="pr-counters"><span></span><b></b></div>
 </div>`
}
const pending = new Set<string>()
const touch = new Map<number, string>()
const keyboard = new Set<string>()
export function resetAction(keepKeys = false) {
  touch.clear()
  if (!keepKeys) {
    pending.clear()
    keyboard.clear()
  }
}
export function actuate(code: string, down: boolean, repeat: boolean) {
  const skill = codes[code]
  if (!skill) return false
  if (down && !repeat) {
    activate()
    keyboard.add(skill)
    pending.add(skill)
  }
  if (!down) keyboard.delete(skill)
  return true
}
export function attachMoves(root: HTMLElement) {
  root.addEventListener('pointerdown', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-skill]')
    if (!target || root.classList.contains('pr-paused')) return
    activate()
    target.setPointerCapture(e.pointerId)
    const skill = target.dataset.skill!
    pending.add(skill)
    touch.set(e.pointerId, skill)
    target.classList.add('engaged')
  })
  const release = (e: PointerEvent) => {
    touch.delete(e.pointerId)
    ;(e.target as HTMLElement)?.closest('[data-skill]')?.classList.remove('engaged')
  }
  root.addEventListener('lostpointercapture', release)
  root.addEventListener('pointercancel', release)
  root.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-skill]')
    if (target && e.detail === 0) {
      activate()
      pending.add(target.dataset.skill!)
      say(target.innerText)
    }
  })
}
export function strikeInput(keys: number) {
  const gestures = [...touch.values()]
  const held = (skill: string) => pending.has(skill) || keyboard.has(skill) || gestures.includes(skill)
  const result = {
    attack: held('attack') || !!(keys & 128),
    heavy: held('heavy') || !!(keys & 4),
    guard: held('guard') || !!(keys & 64),
    jump: held('jump') || !!(keys & 16),
  }
  pending.clear()
  return result
}
export function autoLook(g: Tide, dt: number) {
  const { p, battle: b } = g
  if (p.ride) return
  g.cameraFree = Math.max(0, g.cameraFree - dt)
  if (!b.active || g.cameraFree > 0) return
  let look: Point | undefined
  if (b.pack === 3) {
    // At arm's length the free hand can cross the player's shoulder.
    // Keep the machine in view while the fighter tracks the fist separately.
    const wrist = b.boss
    const weight = wrist.vulnerable ? 0.74 * clamp((dist(p, wrist) - 1.65) / 3.8, 0, 1) : 0
    look = { x: -22 + (wrist.x + 22) * weight, z: wrist.z * weight }
  } else look = b.enemies.find((e) => e.key === b.target)
  if (!look || dist(p, look) < 0.76) return
  const dx = look.x - p.x,
    dz = p.z - look.z
  const yaw = Math.atan2(dx, dz)
  const delta = turn(p.bearing, yaw, 1) - p.bearing
  const cone = b.pack === 3 ? 0.16 : 0.34
  const speed = b.pack === 3 ? 1.77 : 2.48
  if (Math.abs(delta) > cone)
    p.bearing += Math.sign(delta) * Math.min(speed * dt, (Math.abs(delta) - cone) * (1 - Math.exp(-dt * 5)))
}
export const fieldLabel = () => t('Причалы и переправы', 'Kais und Fähren', 'Quays and crossings')
export function fieldBook(g: Tide) {
  const { p } = g
  const routes = [...packs, ...gaps]
  const can = pontoon(p) && !g.battle.active && !g.leap.elevated
  const choice = (i: number) => {
    const done = i < 4 ? bit(p.victory, i) : bit(p.ferries, i - 4)
    const disabled = !can || (i === 3 && (p.victory & 7) !== 7)
    const q = routes[i]
    return btn(
      'path' + i,
      (done ? '✓ ' : '') + q.name[lang] + (i === 3 && disabled && !done ? ' · ' + countBits(p.victory & 7) + '/3' : ''),
      p.course === i + 1 ? 'hot' : '',
      disabled ? 'disabled' : ''
    )
  }
  return `<article class="pr-rules pr-book">
 <h2>${fieldLabel()}</h2>
 ${arrived(p) ? btn('path8', berth.name[lang], 'hot') : ''}
 <p data-voice>${t(
   'Три банды держат передатчики Смотрителя. Если они замолчат, с машиной можно будет встретиться у западного причала.',
   'Drei Banden bewachen die Sender des Wächters. Verstummen sie, stellt sich die Maschine am Westkai.',
   'Three gangs hold the Warden’s transmitters. Silence them to face the machine on the western quay.'
 )}</p>
 ${
   can
     ? ''
     : '<p>' +
       t(
         'Маршрут можно выбрать на улице, когда ты один и бой окончен.',
         'Wähle draußen eine Route, wenn du allein und außer Kampf bist.',
         'Choose a route outside, on foot, alone and out of combat.'
       ) +
       '</p>'
 }
 <div class="pr-courses">${[0, 1, 2, 3].map(choice).join('')}</div>
 <p>${t(
   'Подойди пешком и нажми J или K. На красном рынке сначала разбей защиту сильным ударом. Если уйдёшь за пределы улицы, погоня прекратится.',
   'Geh zu Fuß hin und drücke J oder K. Brich auf dem Roten Markt zuerst die Deckung mit einem starken Schlag. Verlasse die Straße, um die Verfolger loszuwerden.',
   'Approach on foot and press J or K. At the Red Market, open a guard with a heavy strike. Leave the block to shake the gang off.'
 )}</p>
 <ol>
 <li>${t(
   'J начинает серию. Меняй последний удар на K или удерживай K для разгона.',
   'J beginnt eine Serie. Schließe mit K ab oder halte K für mehr Kraft.',
   'Start a chain with J. Finish on K or hold K to charge.'
 )}</li>
 <li>${t(
   'L в последний момент парирует. Удерживай для блока. В движении L даёт уклонение.',
   'L pariert im letzten Moment. Halten zum Blocken. In Bewegung weichst du mit L aus.',
   'Time L for a parry. Hold for a block. Press L while moving to dodge.'
 )}</li>
 <li>${t(
   'Красная полоса показывает направление атаки. Голубую волну перепрыгивай. Импульс сбивает натиск.',
   'Rot zeigt den Angriff. Spring über die blaue Welle. Ein Puls verschafft dir Luft.',
   'Red shows the attack path. Jump over blue waves. A pulse creates space.'
 )}</li>
 <li>${t(
   'Смотритель · отвлеки его, пока горят капсулы. Открой капсулы импульсом и бей по кулаку после удара.',
   'Wächter · Achtung auf die Kapseln. Öffne die Kapseln per Puls und triff nach seinem Schlag die Faust.',
   'Warden · watch the pods. Use a pulse to open the pods, hit the fist after a slam.'
 )}</li></ol>
 <strong>${t('Три понтона', 'Drei Pontons', 'Three pontoons')}</strong>
 <p>${t(
   'С разбега нажми C. Приземлись на все три генератора за одну переправу, чтобы получить батарею. Начни с Рыбного рынка. Красная платформа вот-вот уйдёт под воду.',
   'Lauf an und spring mit C. Lande bei einer Überquerung auf allen drei Generatoren für eine Zelle. Fang am Fischmarkt an. Rot kündigt das Abtauchen an.',
   'Take a run-up and jump with C. Land on all three generators in one crossing to recover a power cell. Start at the fish market. Red means a platform is about to sink.'
 )}</p>
 <p>${
   bit(p.cleared, 10)
     ? t(
         'Пружина депо · ещё раз нажми прыжок в воздухе. Расходует 18 выносливости.',
         'Depotfeder · in der Luft erneut springen. Kostet 18 Ausdauer.',
         'Depot spring · jump again in midair. Costs 18 stamina.'
       )
     : t(
         'Заверши забег на крыше депо, чтобы получить второй прыжок.',
         'Schließe den Lauf auf dem Depotdach ab, um den Doppelsprung zu erhalten.',
         'Complete the depot roof run to unlock a double jump.'
       )
 }</p>
 <p>${t(
   'На сенсорном экране вытяни стик за кольцо, чтобы бежать. Второй рукой жми прыжок.',
   'Zum Rennen den Stick über den Rand ziehen. Mit der anderen Hand springen.',
   'On touchscreens, drag the stick beyond the ring to run. Use the other thumb to jump.'
 )}</p>
 <div class="pr-courses">${[4, 5, 6].map(choice).join('')}</div>
 <p>${t(
   'Геймпад · LB прыжок, RT удар, X силовой в бою, LT защита.',
   'Gamepad · LB Sprung, RT Schlag, X im Kampf starker Schlag, LT Deckung.',
   'Gamepad · LB jump, RT strike, X heavy in combat, LT guard.'
 )}</p>
 ${loftLink(g)}
 ${p.course ? btn('path7', t('Снять метку', 'Markierung löschen', 'Clear route')) : ''}
 ${btn('closeport', t('Дальше', 'Weiter', 'Continue'), 'hot')}
 </article>`
}
function strategy(g: Tide) {
  const b = g.battle
  if (b.pack === 3) {
    if (g.events.some((e) => e.kind === 'rage' && g.p.clock - e.time < 1.24))
      return t('Два удара · две волны', 'Zwei Schläge · zwei Wellen', 'Two slams · two waves')
    if (b.boss.phase === 'wake') return t('Дрон оглушён', 'Drohne gestört', 'Drone jammed')
    if (b.threats.some((q) => q.kind === 'wave' && q.eta > 0 && q.eta < 0.62)) return t('Прыжок!', 'Spring!', 'Jump!')
    if (b.threats.some((q) => q.kind === 'slam' && dist(g.p, q) < q.radius + 0.31))
      return t('Уходи из круга!', 'Raus aus dem Kreis!', 'Leave the circle!')
    if (b.boss.phase === 'wave') return t('Следи за волной', 'Achte auf die Welle', 'Watch the wave')
    if (b.boss.vulnerable) return t('Бей по кулаку', 'Faust treffen', 'Hit the fist')
    if (b.boss.phase === 'recover' && b.boss.hp < 0.5) return t('Второй удар!', 'Zweiter Schlag!', 'Second swing!')
    if (b.pods.some((q) => q.active && q.open)) return t('Бей по капсуле', 'Kapsel treffen', 'Hit the pod')
    if (b.pods.some((q) => q.active) && !g.cooldown)
      return t('Импульс у капсул', 'Puls an der Kapsel', 'Pulse by the pods')
    return t('Отойди от метки', 'Aus der Markierung', 'Leave the marker')
  }
  if (b.threats.some((q) => q.kind === 'sweep' && q.eta < 0.64))
    return t('Перепрыгни подсечку', 'Spring über den Feger', 'Jump the sweep')
  if (b.charge > 0) return t('Заряд', 'Kraft', 'Charge') + ' ' + Math.round(b.charge * 100) + '%'
  const q = b.enemies.find((e) => e.key === b.target)
  return q?.role === 'wall'
    ? t('Пробей защиту', 'Deckung brechen', 'Break guard')
    : q?.role === 'echo'
    ? t('Меняй серию', 'Serie wechseln', 'Vary the chain')
    : t('Парируй или уклонись', 'Parieren oder ausweichen', 'Parry or dodge')
}
export function streetStatus(g: Tide, set: (s: string, x: string) => void) {
  const { p, battle: b, leap: l } = g
  const onFoot = !p.room && !p.below && !p.ride
  const close = !g.loft.active && (b.active || (onFoot && b.invitesChallenge(g)))
  const water = !g.loft.active && onFoot && pontoon(p) ? buoy(p) : -1
  const root = $('#port')
  root.classList.toggle(
    'pr-spring',
    !g.loft.active && bit(p.cleared, 10) && l.air && !l.kicked && l.flight > 0.15 && g.stamina >= 18
  )
  root.classList.toggle('pr-combat', b.active)
  root.classList.toggle('pr-release', !!b.outcome)
  root.classList.toggle('pr-service', b.boss.phase === 'rest' && onFoot && !g.loft.active && dist(p, packs[3]) < 14)
  root.classList.toggle('pr-ready', close)
  root.classList.toggle('pr-ferry', water >= 0)
  $('.pr-acts').hidden = !onFoot || p.radio.on
  $('#pr-bout').hidden = !b.active
  if (b.active) {
    const row = packs[b.pack]
    const hp =
      b.pack === 3
        ? b.boss.hp
        : b.enemies.filter((e) => e.pack === b.pack).reduce((a, e) => a + e.hp, 0) /
          Math.max(
            1,
            b.enemies.filter((e) => e.pack === b.pack).reduce((a, e) => a + e.maxHp, 0)
          )
    set('#pr-match', row.name[lang])
    set('.pr-counters span', strategy(g))
    set('.pr-counters b', b.combo ? '× ' + b.combo : '')
    $('.pr-crush i').style.width = clamp100(hp) + '%'
  }
  const goal = optional(g)
  const listenHere = !!goal && 'listenHere' in goal && goal.listenHere
  root.classList.toggle('pr-tune-here', listenHere)
  const jump = water >= 0 && !close && !p.radio.on
  // Passing a gang on the way to a shelter must not steal the selected route.
  if (close && !b.active && (p.course === b.near + 1 || b.provoked > 0)) {
    set('#pr-hint', packs[b.near].name[lang])
    set(
      '#pr-tip',
      b.provoked > 0
        ? t('Отступи или дерись', 'Zurück oder kämpfen', 'Withdraw or fight')
        : t('Вызов · удар или силовой', 'Herausfordern · Schlag', 'Strike to challenge')
    )
  } else if (jump) {
    set('#pr-hint', gaps[water].name[lang] + '  ' + (bit(p.ferries, water) ? '✓' : countBits(l.crossed) + '/3'))
    set('#pr-tip', t('Прыгай по понтонам', 'Über Pontons springen', 'Jump across the pontoons'))
  } else if (goal) {
    // Keep the compass route length until the receiver takes over.
    if (listenHere) set('#pr-hint', goal.name[lang])
    set('#pr-tip', goal.skill[lang])
  }
}
const clamp100 = (x: number) => Math.max(0, Math.min(100, x * 100))
