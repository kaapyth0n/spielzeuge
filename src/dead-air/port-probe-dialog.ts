import { translations, script } from './voice-lines'
import { studioQuestion, windowReply } from './window-seat'
import { furniture } from './port-indoors'
import { contacts, line, type Text } from './story'
import type { Tide } from './tide'
import { fieldObjects, nextLine, switchLine, stage, type RadioSave } from './port-probe-state'
import { clue, radioNear, radioObjective, traced } from './port-probe-scan'

type Choice = { key: string; label: Text }
export type RadioTalk = { aside?: Text; title: Text; person: number; line: Text; choices: Choice[] }
const choice = (key: string, ru: string, de: string, en: string): Choice => ({ key, label: line(ru, de, en) })
const titles: Record<string, Text> = {
  mixer: line(...translations('probe-mixer')),
  tape: line(...translations('probe-tape')),
  ticket: line(...translations('probe-instead')),
  jukebox: line(...translations('probe-record-player')),
  ...Object.fromEntries(fieldObjects.map((o) => [o.id, o.name])),
}
const close = choice('back', 'Ещё раз', 'Noch mal', 'Again')
const impacts = choice('knock', 'Стук', 'Klopfen', 'Tap')
const ring = choice('ring', 'Звон', 'Klingeln', 'Ring')
const voice = choice('play', 'Прослушать', 'Anhören', 'Play')
const explain = choice('how', 'Как найти сигнал?', 'Wie finde ich das Signal?', 'How do I find it?')
const use = choice('arm', 'Включить приёмник', 'Empfänger einschalten', 'Switch on the receiver')
const sync = choice('sync', 'Сравнить дорожки', 'Spuren vergleichen', 'Compare the tracks')

function face(g: Tide, id: string): number {
  return id === 'nika' ? 5 : id === 'kira' ? (g.crew.hero === 2 ? 1 : 2) : -1
}
function page(g: Tide, id: string, text: Text, ...choices: Choice[]): RadioTalk {
  const person = face(g, id)
  const title = person >= 0 ? contacts[person][0] : titles[id] ?? titles.mixer
  return { person, title, line: text, choices }
}

function host(g: Tide, id: string): RadioTalk {
  const r = g.p.radio,
    n = nextLine(r)
  if (id === 'nika') return studioQuestion(g, explain)
  const ruslan = face(g, id) === 1
  if (n === 3) return page(g, id, ruslan ? line(...translations('probe-wait')) : line(...translations('probe-sunday')))
  // Salt remembers evidence brought in from the street, even when the
  // player hasn't been to the studio or turned the receiver on here.
  if (r.relay && !r.bus)
    return page(
      g,
      id,
      ruslan ? line(...translations('probe-click')) : line(...translations('probe-line')),
      choice('seek0', 'Записать номер', 'Nummer notieren', 'Note the number')
    )
  if (!r.relay && (r.bus || r.clues & (clue.contact | clue.callbox | clue.cabinet | clue.buoy) || traced(r, 1)))
    return page(
      g,
      id,
      r.clues & clue.buoy
        ? ruslan
          ? line(...translations('probe-stamp'))
          : line(...translations('probe-buoy'))
        : ruslan
          ? line(...translations('probe-receipt'))
          : line(...translations('probe-lamp')),
      choice('order', 'Кто прислал заказ?', 'Wer hat bestellt?', 'Who placed the order?'),
      choice('music', 'Почему молчит радиола?', 'Warum ist die Musikbox aus?', 'Why is the jukebox quiet?')
    )
  return page(
    g,
    id,
    ruslan ? line(...translations('probe-repair')) : line(...translations('probe-portion')),
    choice('order', 'Кто прислал заказ?', 'Wer hat bestellt?', 'Who placed the order?'),
    choice('music', 'Почему молчит радиола?', 'Warum ist die Musikbox aus?', 'Why is the jukebox quiet?')
  )
}

function furnishing(g: Tide, id: string): RadioTalk {
  if (id === 'nika' || id === 'kira') return host(g, id)
  if (id === 'mixer') return page(g, id, line(...translations('probe-channel')), sync, explain)
  if (id === 'tape')
    return {
      ...page(g, id, script['reel-label'], voice, choice('flip', 'Перевернуть', 'Wenden', 'Flip')),
      person: 5,
    }
  if (id === 'ticket')
    return page(
      g,
      id,
      line(...translations('probe-ticket')),
      choice('stamp', 'Поднести штамп к свету', 'Stempel ins Licht halten', 'Hold the stamp to the light')
    )
  return page(
    g,
    id,
    line(...translations('probe-jukebox')),
    voice,
    choice('dial', 'Повернуть ручку', 'Am Knopf drehen', 'Turn the dial')
  )
}

function phone(g: Tide): RadioTalk {
  const r = g.p.radio,
    id = 'callbox'
  if (r.bus)
    return page(g, id, r.bus === 1 ? line(...translations('probe-driver')) : line(...translations('probe-cover')))
  if (r.clues & clue.contact) {
    const cue = page(
      g,
      id,
      script['cue-phone'],
      choice(
        'bus',
        'Автобус отвлечёт патруль от людей · раз в 19 с',
        'Bus lenkt Patrouillen von der Gruppe ab · alle 19 s',
        'Bus draws patrols away from your group · every 19 s'
      ),
      choice('cell', 'Батарея для моста или клиники · +1 ϟ', 'Zelle für Brücke oder Klinik · +1 ϟ', 'Battery for the bridge or clinic · +1 ϟ')
    )
    cue.title = contacts[2][0]
    cue.aside = line(...translations('probe-date'))
    return cue
  }
  return page(
    g,
    id,
    line(
      '«Я жду автобус, Ника». Гудок прерывается тремя тихими щелчками. Чем ответить?',
      '„Ich warte auf den Bus, Nika.“ Drei leise Klicks unterbrechen den Ton. Wie antwortest du?',
      '“I’m waiting for the bus, Nika.” Three soft clicks interrupt the dial tone. How do you answer?'
    ),
    impacts,
    ring
  )
}

function cabinet(g: Tide): RadioTalk {
  const { radio: r } = g.p,
    id = 'relay'
  if (r.relay)
    return page(g, id, r.relay === 1 ? line(...translations('probe-clinic')) : line(...translations('probe-scope')))
  if (r.patch === 2)
    return page(
      g,
      id,
      !(r.clues & clue.ticket) || !r.bus
        ? line(...translations('probe-zero'))
        : line(...translations('probe-verification')),
      g.active(4)
        ? choice('clinic', 'Отдать резерв сети · +1 батарея', 'Reserve ans Netz · +1 Zelle', 'Feed the grid · +1 cell')
        : choice('clinic', 'Запитать клинику', 'Klinik versorgen', 'Power the clinic'),
      choice(
        'veil',
        'Скрыть запросы от патруля',
        'Anfragen vor Patrouillen verbergen',
        'Mask ranging calls from patrols'
      )
    )
  const preview = (mask: number) => [1, 2, 4].map((bit) => (mask & bit ? '●' : '○')).join('\u2009')
  const lamps = preview(r.patch) + '\u2003'
  const seen = !!(r.clues & (clue.ticket | clue.kira | clue.jukebox))
  return page(
    g,
    id,
    line(
      lamps +
        (seen ? 'Оставь только «Кино».' : 'Оставь одну лампу. Стекло над II в копоти. Подсказка на чеке в «Соли».') +
        ' На клавишах показан результат.' +
        (r.fuse ? ' Погаснут все — тревога.' : ' Первый сбой примет предохранитель.'),
      lamps +
        (seen ? 'Nur Kino soll leuchten.' : 'Eine Lampe soll leuchten. Ruß über II. Hinweis auf dem Bon im Salz.') +
        ' Tasten zeigen den nächsten Stand.' +
        (r.fuse ? ' Alle aus löst Alarm aus.' : ' Einmal schützt die Sicherung.'),
      lamps +
        (seen ? 'Leave only Cinema lit.' : 'Leave one light on. Soot above II. Check the Salt receipt for a clue.') +
        ' Each key shows the next lights.' +
        (r.fuse ? ' All dark triggers an alarm.' : ' A fuse covers the first blackout.')
    ),
    ...[3, 7, 6].map((mask, i) => {
      const lights = '\n' + preview(r.patch ^ mask)
      return choice(
        ['left', 'middle', 'right'][i],
        ['Ⅰ Цех', 'Ⅱ Кино', 'Ⅲ Док'][i] + lights,
        ['Ⅰ Werk', 'Ⅱ Kino', 'Ⅲ Dock'][i] + lights,
        ['Ⅰ Works', 'Ⅱ Cinema', 'Ⅲ Dock'][i] + lights
      )
    })
  )
}

function buoy(g: Tide): RadioTalk {
  const r = g.p.radio,
    id = 'buoy'
  if (r.vera)
    return page(g, id, r.vera === 1 ? line(...translations('probe-bus')) : line(...translations('probe-record')))
  if (!(r.clues & clue.cut) || (!r.pattern && r.round < 2))
    return page(
      g,
      id,
      line(...translations('probe-wires')),
      choice('cut', 'Отсоединить запись', 'Aufnahme trennen', 'Disconnect the recording')
    )
  if (r.round < 2) return challenge(g)
  if (!(r.clues & clue.reply)) {
    return page(
      g,
      id,
      line(
        'Ответ совпал. О борт звякает ложка. «Кому чай?» У Ники срывается голос. «Вера…»',
        'Die Antwort stimmt. Ein Löffel klirrt am Rumpf. „Wer will Tee?“ Nikas Stimme bricht. „Vera…“',
        'A match. A spoon strikes the hull. “Who wants tea?” Nika’s voice breaks. “Vera…”'
      ),
      choice('reply', 'Спросить, где она', 'Frag, wo sie ist', 'Ask where she is')
    )
  }
  const reply = page(
    g,
    id,
    script['cue-line'],
    choice('cover', 'Вера прикроет эвакуацию', 'Vera deckt die Evakuierung', 'Vera covers the evacuation'),
    choice(
      'private',
      'Личная волна · ускорить импульс',
      'Privatkanal · schnellerer Puls',
      'Private line · faster pulse'
    )
  )
  reply.title = line('Вера', 'Vera', 'Vera')
  reply.aside = line(...translations('probe-ferry'))
  return reply
}

function horn(g: Tide): RadioTalk {
  const r = g.p.radio
  return page(
    g,
    'horn',
    r.muted ? line(...translations('probe-silenced')) : line(...translations('probe-horn')),
    r.muted
      ? choice('unmute', 'Вернуть эхо', 'Echo einschalten', 'Restore echo')
      : choice('mute', 'Заглушить эхо', 'Echo ausschalten', 'Silence echo')
  )
}

const seek = [
  choice('seek0', 'Телефон · 89,2', 'Telefon · 89,2', 'Phone · 89.2'),
  choice('seek1', 'Шкаф · 91,3', 'Kasten · 91,3', 'Cabinet · 91.3'),
]
function field(g: Tide, id: string): RadioTalk {
  const i = fieldObjects.findIndex((o) => o.id === id),
    r = g.p.radio
  if (i === 3) return horn(g)
  if (i === 0 && !r.bus && !traced(r, 0)) {
    if (!(r.clues & clue.callbox))
      return page(
        g,
        id,
        line(...translations('probe-phone')),
        choice('lift', 'Снять трубку', 'Abheben', 'Pick up'),
        use
      )
    return page(
      g,
      id,
      line(
        '«Ника, оставь…» Щелчок. Снова начало фразы. На проводе бирка «Ответ через FM». Настрой 89,2 и сними пеленг у трубки.',
        '„Nika, halt mir…“ Klick. Der Satz beginnt von vorn. Am Kabel steht „Antwort über FM“. Stell 89,2 ein und peile am Hörer.',
        '“Nika, save me…” Click. The sentence starts again. A tag on the wire reads “Reply via FM”. Tune to 89.2 and take a bearing here.'
      ),
      use
    )
  }
  if (i === 1 && !r.relay && !traced(r, 1)) return page(g, id, line(...translations('probe-slot')), use)
  if (i === 2 && !r.vera) {
    if (!traced(r, 2)) return page(g, id, line(...translations('probe-pier')), use)
    if (!r.bus || !r.relay)
      return page(g, id, line(...translations('probe-metal')), ...seek.filter((_, k) => (k === 0 ? !r.bus : !r.relay)))
  }
  return i === 0 ? phone(g) : i === 1 ? cabinet(g) : buoy(g)
}

export function radioTalk(g: Tide, id: string): RadioTalk {
  return fieldObjects.some((o) => o.id === id) ? field(g, id) : furnishing(g, id)
}

function conversation(g: Tide, id: string, key: string): RadioTalk {
  const { radio: r } = g.p
  const answer = (ru: string, de: string, en: string) => page(g, id, line(ru, de, en), close)
  const ruslan = face(g, id) === 1
  if (key === 'tea' && (g.p.berth || g.p.keepsakes & 16)) return answer(...translations('probe-white'))
  if (key === 'tea') return answer(...translations('probe-keep'))
  if (key === 'game') return answer(...translations('probe-game'))
  if (key === 'roll') return answer(...translations('probe-dispatch'))
  if (id === 'nika') {
    const reply = windowReply(g, key)
    if (reply) return reply
  }
  if (key === 'how') {
    switchLine(r, nextLine(r))
    if (stage(r) === 0) r.clues |= clue.nika
    r.on = true
    return stage(r) === 0
      ? page(g, id, script['fm-how'], close)
      : page(g, id, radioObjective(r), close)
  }
  if ((id === 'kira' || id === 'ticket' || id === 'jukebox') && !r.relay) {
    switchLine(r, 1)
    r.on = true
  } else if ((id === 'tape' || id === 'mixer') && !r.bus) switchLine(r, 0)
  if (key === 'order') {
    r.clues |= clue.kira
    return ruslan ? answer(...translations('probe-order')) : answer(...translations('probe-cinema'))
  }
  if (key === 'music') return answer(...translations('probe-music'))
  if (key === 'sync') {
    r.on = true
    r.clues |= clue.mixer
    return answer(...translations('probe-delay'))
  }
  if (id === 'tape') {
    r.clues |= clue.tape
    if (!r.bus) r.on = true
    if (key === 'play') return { ...radioTalk(g, id), line: script.window, person: -1 }
    return {
      ...page(g, id, script['reel-flip'], voice),
      title: line('Сторона Б · 89,2 FM', 'Seite B · 89,2 FM', 'Side B · 89.2 FM'),
      person: 5,
    }
  }
  if (id === 'ticket') {
    r.on = true
    r.clues |= clue.ticket
    return answer(...translations('probe-movie'))
  }
  r.on = true
  r.clues |= clue.jukebox
  return key === 'dial' ? answer(...translations('probe-echo')) : answer(...translations('probe-tea'))
}

function resetBand(r: RadioSave) {
  switchLine(r, nextLine(r))
  r.peak = r.lock = 0
  if (r.bus) r.taps = ''
  r.on = true
}
function alarm(g: Tide) {
  g.patrol.broadcast(g, 24, 3.5)
}

function atPhone(g: Tide, key: string): RadioTalk {
  const { radio: r } = g.p
  if (key === 'bus' || key === 'cell') {
    r.bus = key === 'bus' ? 1 : 2
    if (r.bus === 2) g.p.reserve++
    g.gain(90, 45)
    resetBand(r)
    if (r.relay)
      return result(
        g,
        'callbox',
        r.bus === 1 ? line(...translations('probe-guard')) : line(...translations('probe-battery'))
      )
    const reply = page(g, 'callbox', script[r.bus === 1 ? 'fm-bus' : 'fm-cell'])
    reply.title = contacts[2][0]
    reply.aside = line(...translations('probe-diner'))
    return reply
  }
  if (key === 'ring') {
    r.taps = ''
    return page(g, 'callbox', line(...translations('probe-fail')), impacts, ring)
  }
  r.taps += '.'
  if (r.taps.length >= 3) {
    r.clues |= clue.contact
    r.taps = ''
    return phone(g)
  }
  return page(
    g,
    'callbox',
    r.taps.length === 1 ? line(...translations('probe-tap')) : line(...translations('probe-twice')),
    impacts,
    ring
  )
}

function result(g: Tide, id: string, effect: Text) {
  const r = g.p.radio
  const lead = !r.bus
    ? line(...translations('probe-phone-tag'))
    : traced(r, 2)
      ? line(...translations('probe-both'))
      : radioObjective(r)
  return page(g, id, line(effect.ru + ' ' + lead.ru, effect.de + ' ' + lead.de, effect.en + ' ' + lead.en))
}

function atCabinet(g: Tide, key: string): RadioTalk {
  const p = g.p,
    r = p.radio
  if (key === 'clinic' || key === 'veil') {
    const powered = g.active(4)
    r.relay = key === 'clinic' ? 1 : 2
    if (r.relay === 1) {
      p.reserve++
      if (!powered) {
        p.power |= 1 << 4
        p.wired |= 1 << 4
      }
    }
    resetBand(r)
    g.gain(135, 60)
    return result(
      g,
      'relay',
      r.relay === 2
        ? line(...translations('probe-hide'))
        : powered
          ? line(...translations('probe-cell'))
          : line(...translations('probe-lit'))
    )
  }
  r.patch ^= key === 'left' ? 3 : key === 'middle' ? 7 : 6
  if (!r.patch && !r.fuse) {
    r.fuse = true
    const talk = cabinet(g)
    talk.line = line(...translations('probe-fuse'))
    return talk
  }
  if (!r.patch) alarm(g)
  const talk = cabinet(g)
  if (!r.patch) talk.line = line(...translations('probe-alarm'))
  return talk
}

// Avoid palindromes. Playing the sounds in the same order never wins.
const patterns = [
  ['..-', '.--', '-..', '--.'],
  ['..-.-', '-.--.', '-..--', '.----', '--..-', '.-...', '..--.', '.--.-'],
]
function nextPattern(g: Tide) {
  const r = g.p.radio
  const options = patterns[r.round]
  const index = Math.floor(g.p.clock * 31) + r.bus * 3 + r.relay * 7
  r.pattern = options[index % options.length]
  r.assist = false
  r.taps = ''
  r.mistake = false
}
function challenge(g: Tide, replay = false) {
  const r = g.p.radio
  const prefix = r.round + 1 + ' / 2\u2003'
  const show = (a: string, b: string) => [...r.pattern].map((v) => (v === '.' ? '● ' + a : '━ ' + b)).join('\u2002')
  const reply = [...r.taps].map((v) => (v === '.' ? '●' : '━')).join(' ')
  const progress = r.taps.length + 1 + ' / ' + r.pattern.length
  // Speak the sounds too. The pattern stays on screen, even during input
  // or after reopening the receiver with audio unavailable.
  const prompt = r.mistake
    ? line(
        'Ритм не совпал. ' +
          show('стук', 'звон') +
          '. Подсказка включена. Верные звуки остаются. Играй с конца по одному. Шаг ' +
          progress +
          '.',
        'Rhythmus verfehlt. ' +
          show('Klopf', 'Kling') +
          '. Hilfe aktiv. Richtige Töne bleiben. Rückwärts, Ton für Ton. Schritt ' +
          progress +
          '.',
        'Rhythm missed. ' +
          show('tap', 'ring') +
          '. Help is on. Correct notes kept. Reverse, one sound at a time. Step ' +
          progress +
          '.'
      )
    : replay || !r.taps.length
    ? line(
        prefix +
          show('стук', 'звон') +
          (r.assist ? '. С конца, по одному звуку. Шаг ' : '. С конца, весь ответ целиком. Шаг ') +
          progress +
          '.',
        prefix +
          show('Klopf', 'Kling') +
          (r.assist ? '. Rückwärts, Ton für Ton. Schritt ' : '. Ganz rückwärts spielen. Schritt ') +
          progress +
          '.',
        prefix +
          show('tap', 'ring') +
          (r.assist ? '. Reverse, one sound at a time. Step ' : '. Play the entire answer in reverse. Step ') +
          progress +
          '.'
      )
    : line(
        prefix +
          show('стук', 'звон') +
          (r.assist ? '. Верно. ' : '. Ответ с конца · ') +
          reply +
          '   Следующий звук ' +
          progress +
          '.',
        prefix +
          show('Klopf', 'Kling') +
          (r.assist ? '. Richtig. ' : '. Rückwärts · ') +
          reply +
          '   Nächster Ton ' +
          progress +
          '.',
        prefix +
          show('tap', 'ring') +
          (r.assist ? '. Correct. ' : '. Reverse reply · ') +
          reply +
          '   Next sound ' +
          progress +
          '.'
      )
  return page(
    g,
    'buoy',
    prompt,
    impacts,
    ring,
    choice('again', 'Показать и повторить', 'Zeigen und abspielen', 'Show and replay')
  )
}
function atBuoy(g: Tide, key: string): RadioTalk {
  const r = g.p.radio
  if (key === 'cut') {
    r.clues |= clue.cut
    if (r.round >= 2) r.round = 0
    nextPattern(g)
  } else if (key === 'again') {
    r.mistake = false
    return challenge(g, true)
  } else if (key === 'knock' || key === 'ring') {
    const symbol = key === 'knock' ? '.' : '-'
    const answer = [...r.pattern].reverse().join('')
    r.mistake = r.assist && symbol !== answer[r.taps.length]
    if (!r.mistake) r.taps += symbol
    if (r.taps.length === answer.length) {
      // The first pass is a phrase. No per-note oracle (even on reload).
      // On a miss keep just the real prefix and offer guided continuation.
      if (r.taps !== answer) {
        let correct = 0
        while (correct < answer.length && r.taps[correct] === answer[correct]) correct++
        r.taps = r.taps.slice(0, correct)
        r.mistake = r.assist = true
        return challenge(g)
      }
      r.assist = false
      r.round++
      r.taps = r.pattern = ''
      if (r.round < 2) nextPattern(g)
    }
  } else if (key === 'reply') r.clues |= clue.reply
  else {
    r.vera = key === 'cover' ? 1 : 2
    resetBand(r)
    r.freq = 899
    r.nextCover = 0
    g.gain(230, 110)
    return page(
      g,
      'buoy',
      r.vera === 1 ? line(...translations('probe-patrol')) : line(...translations('probe-private'))
    )
  }
  return buoy(g)
}

/** A stale button cannot pay twice, switch a remote line or skip a puzzle.
 * Return the new page so the UI can narrate it in the current language. */
export function radioChoose(g: Tide, id: string, key: string): RadioTalk {
  const previous = radioTalk(g, id),
    r = g.p.radio
  if ((g.p.room ? furniture(g)?.id : radioNear(g)) !== id || !previous.choices.some((c) => c.key === key))
    return previous
  if (key === 'lift') {
    r.clues |= clue.callbox
    return field(g, 'callbox')
  }
  if (key === 'seek0' || key === 'seek1') {
    if (id === 'buoy') r.clues |= clue.buoy
    switchLine(r, key === 'seek0' ? 0 : 1)
    r.on = true
    return page(g, id, radioObjective(r))
  }
  if (key === 'arm') {
    const n = fieldObjects.findIndex((o) => o.id === id)
    r.seen |= 1 << n
    r.clues |= [0, clue.cabinet, clue.buoy][n]
    switchLine(r, n)
    r.on = true
    const f = n === 0 ? 892 : n === 1 ? 913 : r.marks[0]?.freq === 888 ? 910 : 888
    const band = (f / 10).toFixed(1),
      local = band.replace('.', ',')
    return page(
      g,
      id,
      line(
        'Вернись на улицу. Настрой ' + local + ', стой у корпуса до сигнала и нажми «Пеленг».',
        'Zurück auf die Straße. Stell ' + local + ' ein, bleib am Gehäuse stehen und drück beim Signal „Peilen“.',
        'Back on the street, tune to ' + band + '. Stand by the casing until the signal locks and press Bearing.'
      )
    )
  }
  if (id === 'callbox') return atPhone(g, key)
  if (id === 'relay') return atCabinet(g, key)
  if (id === 'buoy') return atBuoy(g, key)
  if (id === 'horn') {
    r.muted = key === 'mute'
    r.clues |= clue.horn
    return horn(g)
  }
  return conversation(g, id, key)
}
