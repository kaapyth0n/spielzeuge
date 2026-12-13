import { line, type Text } from './story'
import { pack, type Layout } from './kit'

type Module = { name: Text; action: Text; price?: Text; symbol: string }
const chip = (symbol: string, name: Text, action: Text, price?: Text): Module => ({ symbol, name, action, price })
const base = line('Штатный', 'Serie', 'Stock')

export const sockets = [
  line('Тяга', 'Antrieb', 'Drive'),
  line('Импульс', 'Puls', 'Pulse'),
  line('Накопитель', 'Speicher', 'Bank'),
]
export const cards: Module[][] = [
  [
    chip(
      'stock',
      base,
      line(
        'Байк тормозит без газа. Группа идёт своим шагом.',
        'Das Motorrad bremst ohne Gas. Die Gruppe geht im eigenen Tempo.',
        'The bike slows off throttle. The group sets its own pace.'
      )
    ),
    chip(
      'gyro',
      line('Гироскоп', 'Kreisel', 'Gyro'),
      line(
        'Разгонись на байке. Держи рывок, поверни без газа и по знаку «Газ!» жми прямо вперёд. Выход из заноса вернёт 18 сил и 2 деления.',
        'Auf Tempo kommen. Sprint halten, ohne Gas einlenken. Bei „Gas!“ geradeaus beschleunigen. Der Drift bringt 18 Ausdauer und 2 Balken.',
        'Speed up on the bike. Hold sprint and turn off throttle. At “Go!” accelerate straight ahead. Drifting returns 18 stamina and 2 bars.'
      ),
      line(
        'Турбо расходует 39 сил в секунду вместо 31. Удар о стену обнулит накопитель.',
        'Turbo kostet 39 statt 31 Ausdauer pro Sekunde. Ein Aufprall leert den Speicher.',
        'Boost costs 39 stamina per second instead of 31. Crashing drains the bank.'
      )
    ),
    chip(
      'winch',
      line('Лебёдка', 'Winde', 'Winch'),
      line(
        'Беги не дальше 6 м от группы. Трос подтянет людей и даст деление за каждые 6 м буксировки.',
        'Sprinte im Umkreis von 6 m zur Gruppe. Die Winde zieht alle mit und lädt alle 6 m einen Balken.',
        'Sprint within 6 m of your group to tow them. Gain one bar every 6 m of towing.'
      ),
      line(
        'Буксировка расходует 34 силы в секунду вместо 20. Отстанут — вернись за ними.',
        'Ziehen kostet 34 statt 20 Ausdauer pro Sekunde. Hol die Gruppe ab, wenn sie zurückfällt.',
        'Towing drains 34 stamina per second instead of 20. Double back if they fall behind.'
      )
    ),
  ],
  [
    chip(
      'stock',
      base,
      line(
        'Импульс оглушает патрули и бойцов поблизости, открывает люки Смотрителя.',
        'Der Puls betäubt Wachen und Kämpfer in der Nähe und öffnet die Luken des Wächters.',
        'Pulse stuns patrols and fighters nearby and opens the Warden’s hatches.'
      )
    ),
    chip(
      'mirror',
      line('Зеркало', 'Spiegel', 'Mirror'),
      line(
        'Импульс ловит один удар за 4,5 с и заряжает деление. В метро он сдержит прилив. Группа защищена в пределах 6 м.',
        'Puls fängt 4,5 s lang einen Treffer ab und lädt einen Balken. In der U-Bahn hält er die Flut ab. Gruppe im Umkreis von 6 m geschützt.',
        'Pulse catches one hit within 4.5 s and adds one bar. In the metro it blocks a surge. Keep your group within 6 m.'
      ),
      line(
        'Заменяет оглушение и открытие люков. Не держит волну Смотрителя.',
        'Ersetzt Betäubung und Lukenöffnung. Hält die Welle des Wächters nicht ab.',
        'Replaces stun and hatch opening. Doesn’t block the Warden’s wave.'
      )
    ),
    chip(
      'decoy',
      line('Приманка', 'Köder', 'Decoy'),
      line(
        'На улице дай импульс и отойди. Ложная цель на 5,5 с отвлечёт патруль и бойцов. Смотритель целится в неё. За первого дрона получишь деление.',
        'Draußen Puls auslösen und weg. Für 5,5 s lockt der Köder Wachen und Kämpfer an. Der Wächter zielt darauf. Die erste Drohne lädt einen Balken.',
        'Outside, pulse and move away. A decoy draws patrols and fighters for 5.5 s. The Warden targets it. Gain one bar for the first drone.'
      ),
      line(
        'Вместо оглушения и открытия люков. Вблизи противник узнает тебя. Начатый удар не перенаправить.',
        'Ersetzt Betäubung und Lukenöffnung. Aus der Nähe wirst du erkannt. Laufende Angriffe bleiben auf Kurs.',
        'Replaces stun and hatch opening. They recognise you up close. Attacks already underway stay on target.'
      )
    ),
  ],
  [
    chip(
      'stock',
      base,
      line(
        'Без накопителя деления сгорают. Импульс готов после обычной перезарядки.',
        'Ohne Speicher verfallen Balken. Der Puls ist nach der normalen Ladezeit bereit.',
        'Extra bars are lost without a bank. Pulse is available after its regular cooldown.'
      )
    ),
    chip(
      'repeat',
      line('Дубль', 'Doppel', 'Replay'),
      line(
        'Заполни три деления и ещё раз нажми импульс во время перезарядки. Получишь второй разряд.',
        'Mit drei Balken beim Aufladen erneut Puls drücken. Das löst einen zweiten Puls aus.',
        'With all three bars full, press pulse again while cooling down to fire a second pulse.'
      ),
      line(
        'Каждая перезарядка на 2 с дольше. Новый эффект заменит предыдущий.',
        'Jede Ladezeit dauert 2 s länger. Der neue Effekt ersetzt den alten.',
        'Pulse takes 2 s longer to recharge. The new effect replaces the old one.'
      )
    ),
    chip(
      'phase',
      line('Фаза', 'Phase', 'Phase'),
      line(
        'За три деления нажми импульс при перезарядке. Патруль и прилив не заденут тебя и группу в 6 м. Днём 2,5 с, ночью 4,5 с. В начале фазы сработает уворот.',
        'Mit drei Balken beim Aufladen Puls drücken. Wachen und Flut meiden dich und die Gruppe in 6 m. Tags 2,5 s, nachts 4,5 s. Kurzes Ausweichen im Kampf.',
        'Spend three bars by pressing pulse during cooldown. Evade patrols and surges for 2.5 s by day or 4.5 s by night. Group protected within 6 m. Dodge briefly on activation.'
      ),
      line(
        'Выносливость восстанавливается вдвое медленнее.',
        'Ausdauer regeneriert sich nur halb so schnell.',
        'Stamina recovers at half speed.'
      )
    ),
  ],
]

const preset = (layout: Layout, name: Text, plan: Text) => ({ code: pack(layout), name, plan })
export const presets = [
  preset(
    [0, 0, 0],
    line('База', 'Serie', 'Stock'),
    line(
      'Обычные правила. Купленные улучшения сохраняются в любой сборке.',
      'Normale Regeln. Gekaufte Upgrades gelten für alle Kombinationen.',
      'Standard rules. Purchased upgrades stay active in every build.'
    )
  ),
  preset(
    [1, 2, 1],
    line('Курьер', 'Kurier', 'Courier'),
    line(
      'Оставь приманку перед поворотом. Заряди дубль в заносе и смани погоню снова.',
      'Köder vor der Kurve setzen. Im Drift nachladen und die Verfolger erneut ablenken.',
      'Drop a decoy before the bend. Recharge in a drift and mislead the pursuit again.'
    )
  ),
  preset(
    [2, 1, 1],
    line('Эскорт', 'Geleit', 'Escort'),
    line(
      'Подтяни группу на бегу. Повторным импульсом прикрой хвост на выходе из метро.',
      'Die Gruppe im Sprint mitziehen. Am Ausgang mit dem zweiten Puls Nachzügler schützen.',
      'Tow the group at a sprint. Use a second pulse to protect the stragglers leaving the metro.'
    )
  ),
  preset(
    [0, 2, 2],
    line('Тень', 'Schatten', 'Shade'),
    line(
      'Оставь маяк у люка Смотрителя, дождись замаха и уйди в фазу. Старайся действовать ночью.',
      'Köder an der Luke platzieren, den Schlag abwarten und in die Phase wechseln. Nutze die Nacht.',
      'Plant the decoy by the Warden’s hatch. Wait for the windup, then phase away. Phase lasts longer at night.'
    )
  ),
  preset(
    [0, 1, 2],
    line('Дуэль', 'Duell', 'Duel'),
    line(
      'Парируй первый удар вручную. Зеркало поймает второй. Перед третьим включи фазу.',
      'Ersten Treffer parieren. Den zweiten fängt der Spiegel ab. Kurz vor dem dritten in die Phase wechseln.',
      'Parry the first hit manually. Let the mirror catch the second. Phase just before the third.'
    )
  ),
]
export const charging = line(
  'Одно деление за 24 м бега или турбо. Точное парирование даёт два. Второй импульс доступен, когда шкала золотая. После смены сборки или загрузки шкала пуста.',
  'Ein Balken pro 24 m Sprint oder Turbo. Perfekte Parade gibt zwei. Goldene Balken erlauben den zweiten Puls. Nach Umbau oder Neuladen ist der Speicher leer.',
  'Gain one bar per 24 m of sprint or boost and two for a perfect parry. Gold bars mean you can press pulse again. Switching builds or reloading empties the bank.'
)
