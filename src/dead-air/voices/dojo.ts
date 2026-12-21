import { forRecording } from './recording'

export const linesDojo = [
  {
    id: 'lesson-1',
    speaker: 'guide',
    ru: '1/10  Удар в ритм. Нажми A, затем снова A при вспышке под ногами.',
    de: '1/10  Rhythmus. Drücke A. Wenn die Anzeige am Boden aufblitzt, erneut A.',
    en: '1/10  Link attack. Tap A, then tap A again when the mark flashes at your feet.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок один. Удар в ритм. Нажми эй, затем снова эй при вспышке под ногами.',
        de: 'Übung eins. Rhythmus. Drücke A. Wenn die Anzeige am Boden aufblitzt, erneut A.',
        en: 'Lesson one. Link attack. Tap A, then tap A again when the mark flashes at your feet.',
      },
    }),
  },
  {
    id: 'lesson-2',
    speaker: 'guide',
    ru: '2/10  Подсечка. Одновременно ↓ и A. Низкий удар достаёт дальше кулака.',
    de: '2/10  Feger. ↓ und A zugleich. Der Fuß reicht weiter als die Faust.',
    en: '2/10  Sweep. Press ↓ and A together. Your leg reaches farther than your fist.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок два. Подсечка. Одновременно стрелку вниз и эй. Низкий удар достаёт дальше кулака.',
        de: 'Übung zwei. Feger. die Pfeiltaste nach unten und A zugleich. Der Fuß reicht weiter als die Faust.',
        en: 'Lesson two. Sweep. Press Down and A together. Your leg reaches farther than your fist.',
      },
    }),
  },
  {
    id: 'lesson-3',
    speaker: 'guide',
    ru: '3/10  В воздухе. ↑ и A вместе. Отпусти обе кнопки. Подбросив соперника, снова нажми A.',
    de: '3/10  Luftkombo. ↑ und A zugleich, beide loslassen. Drücke A, sobald der Gegner abhebt.',
    en: '3/10  Air link. Press ↑ and A together. Release both, then tap A once your opponent is airborne.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок три. В воздухе. Нажми стрелку вверх и эй вместе. Отпусти обе кнопки. Подбросив соперника, снова нажми эй.',
        de: 'Übung drei. Luftkombo. die Pfeiltaste nach oben und A zugleich, beide loslassen. Drücke A, sobald der Gegner abhebt.',
        en: 'Lesson three. Air link. Press Up and A together. Release both, then tap A once your opponent is airborne.',
      },
    }),
  },
  {
    id: 'lesson-4',
    speaker: 'guide',
    ru: '4/10  За спину. У самого блока нажми → и B. Соперник упадёт за твоей спиной.',
    de: '4/10  Schulterwurf. Nah am Gegner → und B drücken. Wirf ihn hinter dich.',
    en: '4/10  Throw. Up close press → and B to throw a blocking opponent behind you.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок четыре. За спину. У самого блока нажми стрелку вправо и би. Соперник упадёт за твоей спиной.',
        de: 'Übung vier. Schulterwurf. Nah am Gegner die Pfeiltaste nach rechts und Be drücken. Wirf ihn hinter dich.',
        en: 'Lesson four. The throw. Get close. Press right and B to throw a blocking opponent behind you.',
      },
    }),
  },
  {
    id: 'lesson-5',
    speaker: 'guide',
    ru: '5/10  Пробой. Нажми A и B одновременно. Локоть пробивает защиту за 24 заряда.',
    de: '5/10  Block brechen. A und B gleichzeitig. Der Ellbogen bricht den Block für 24 Energie.',
    en: '5/10  Guard break. Press A and B together. Spend 24 charge to break guard with an elbow.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок пять. Пробой. Нажми эй и би одновременно. Локоть пробивает защиту за двадцать четыре единицы заряда.',
        de: 'Übung fünf. Block brechen. A und Be gleichzeitig. Der Ellbogen bricht den Block für vierundzwanzig Energie.',
        en: 'Lesson five. Guard break. Press A and B together. Spend twenty-four charge to break guard with an elbow.',
      },
    }),
  },
  {
    id: 'lesson-6',
    speaker: 'guide',
    ru: '6/10  Уворот. ← и B вместе. Откатись за 14 заряда.',
    de: '6/10  Rolle. Rolle mit ← und B zurück. Kostet 14 Energie.',
    en: '6/10  Roll. Press ← and B together. Spend 14 charge to roll back.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок шесть. Уворот. Нажми стрелку влево и би вместе. На перекат уйдут четырнадцать единиц заряда.',
        de: 'Übung sechs. Rolle. Drücke die linke Pfeiltaste und Be, um zurückzurollen. Das kostet vierzehn Energiepunkte.',
        en: 'Lesson six. Roll. Press Left and B together. Spend fourteen charge to roll back.',
      },
    }),
  },
  {
    id: 'lesson-7',
    speaker: 'guide',
    ru: '7/10  Отражение. На жёлтой вспышке нажми ↓. Отпусти и ответь ударом A.',
    de: '7/10  Parade. Drücke bei Gelb ↓, lasse los und kontere mit A.',
    en: '7/10  Parry. Tap ↓ on yellow, release and answer with A.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок семь. Отражение. На жёлтой вспышке нажми стрелку вниз. Отпусти и ответь ударом эй.',
        de: 'Übung sieben. Parade. Drücke bei Gelb die Pfeiltaste nach unten, lasse los und kontere mit A.',
        en: 'Lesson seven. Parry. Tap Down on yellow, release and answer with A.',
      },
    }),
  },
  {
    id: 'lesson-8',
    speaker: 'guide',
    ru: '8/10  Нырок. Прыгни ↑. В высшей точке нажми A.',
    de: '8/10  Flugtritt. Springe mit ↑. Drücke am höchsten Punkt A.',
    en: '8/10  Diving kick. Jump with ↑. At the top of your jump, hit A.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок восемь. Нырок. Для прыжка нажми стрелку вверх. В высшей точке нажми эй.',
        de: 'Übung acht. Flugtritt. Springe mit der Pfeiltaste nach oben. Drücke am höchsten Punkt A.',
        en: 'Lesson eight. Diving kick. Jump with Up. At the top of your jump, hit A.',
      },
    }),
  },
  {
    id: 'lesson-9',
    speaker: 'guide',
    ru: '9/10  Три удара. При полном заряде нажми A и B одновременно. Не дай сопернику отойти.',
    de: '9/10  Dreifachschlag. Mit voller Energie A und B gleichzeitig drücken. Bleib nah dran.',
    en: '9/10  Triple strike. Press A and B together at full charge. Stay close for all three hits.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок девять. Три удара. При полном заряде нажми эй и би одновременно. Не дай сопернику отойти.',
        de: 'Übung neun. Dreifachschlag. Mit voller Energie A und Be gleichzeitig drücken. Bleib nah dran.',
        en: 'Lesson nine. Triple strike. Press A and B together at full charge. Stay close for all three hits.',
      },
    }),
  },
  {
    id: 'lesson-10',
    speaker: 'guide',
    ru: '10/10  Сквозняк. Попади A, отпусти. На розовом нажми B без стрелок. Пройди насквозь. Развернись для удара.',
    de: '10/10  Durchzug. Mit A treffen, loslassen. Bei Rosa nur B drücken. Durchstoßen, umdrehen und zuschlagen.',
    en: '10/10  Slipstream. Land A, release. On pink tap B without directions. Pass through. Turn for the next hit.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок десять. Сквозняк. Нанеси удар кнопкой эй и отпусти её. На розовом нажми би без стрелок. Пройди насквозь. Развернись для удара.',
        de: 'Übung zehn. Durchzug. Mit A treffen, loslassen. Bei Rosa nur Be drücken. Durchstoßen, umdrehen und zuschlagen.',
        en: 'Lesson ten. Slipstream. Land A, release. On pink tap B without directions. Pass through. Turn for the next hit.',
      },
    }),
  },
  {
    id: 'lesson-11',
    speaker: 'guide',
    ru: '10/10  Катапульта. Попади A, отпусти. На розовом нажми B без стрелок. Брось спиной в стену или в толпу.',
    de: '10/10  Katapult. Mit A treffen, loslassen. Bei Rosa nur B drücken. Gegen die Wand oder in die Menge werfen.',
    en: '10/10  Catapult. Land A, release. On pink tap B without directions. Toss them into the wall or crowd.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок десять. Катапульта. Нанеси удар кнопкой эй и отпусти её. На розовом нажми би без стрелок. Брось спиной в стену или в толпу.',
        de: 'Übung zehn. Katapult. Mit A treffen, loslassen. Bei Rosa nur Be drücken. Gegen die Wand oder in die Menge werfen.',
        en: 'Lesson ten. Catapult. Land A, release. On pink tap B without directions. Toss them into the wall or crowd.',
      },
    }),
  },
  {
    id: 'lesson-12',
    speaker: 'guide',
    ru: '10/10  Ласточка. Попади A, отпусти. На розовом нажми B без стрелок. Взлети следом. Добей в воздухе кнопкой A.',
    de: '10/10  Schwalbe. Mit A treffen, loslassen. Bei Rosa nur B drücken. Mit abheben. In der Luft noch einmal A.',
    en: '10/10  Swallow. Land A, release. On pink tap B without directions. Rise with them. Tap A in midair.',
    ...(forRecording && {
      direction:
        'A friendly coach giving clear instructions to one learner. Matter of fact. Distinct pauses between steps.',
      spoken: {
        ru: 'Урок десять. Ласточка. Нанеси удар кнопкой эй и отпусти её. На розовом нажми би без стрелок. Взлети следом. Добей в воздухе кнопкой эй.',
        de: 'Übung zehn. Schwalbe. Mit A treffen, loslassen. Bei Rosa nur Be drücken. Mit abheben. In der Luft noch einmal A.',
        en: 'Lesson ten. Swallow. Land A, release. On pink tap B without directions. Rise with them. Tap A in midair.',
      },
    }),
  },
  {
    id: 'lesson-master',
    speaker: 'guide',
    ru: 'Все десять приёмов освоены!',
    de: 'Alle zehn Techniken sitzen!',
    en: 'All ten techniques mastered!',
  },
  {
    id: 'lesson-success',
    speaker: 'guide',
    ru: 'Получилось! Повтори или перейди дальше.',
    de: 'Geschafft! Wiederhole oder geh weiter.',
    en: 'Got it! Repeat or move on.',
    ...(forRecording && {
      spoken: { de: 'Du hast es geschafft. Wiederhole die Übung oder geh weiter.' },
    }),
  },
  {
    id: 'coach-pulse',
    speaker: 'guide',
    ru: 'Красная полоса замирает. Выйди из неё по диагонали или перескочи рывком.',
    de: 'Das rote Feld bleibt stehen. Weiche diagonal oder mit einem Sprint aus.',
    en: 'The red strip locks in place. Move diagonally out, or dash through it.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-throw',
    speaker: 'guide',
    ru: 'Захват. Оставь шаг между вами. Вернись с ударом после промаха.',
    de: 'Griff. Halte einen Schritt Abstand und schlag nach dem Fehlgriff zurück.',
    en: 'Throw. Stay a step away. Come back in as the grab misses.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-guard',
    speaker: 'guide',
    ru: 'Блок сломан. Отпусти защиту на разрыве дистанции.',
    de: 'Deckung gebrochen. Löse den Block, sobald Abstand da ist.',
    en: 'Guard broken. When you get some space, release your guard.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-sweep',
    speaker: 'guide',
    ru: 'Подсечка. Взлетай на замахе, на спуске жми A.',
    de: 'Feger. Spring beim Ausholen und drücke im Fallen A.',
    en: 'Sweep. Jump on the windup, then press A on the way down.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
      spoken: { ru: 'Подсечка. Взлетай на замахе, на спуске жми эй.' },
    }),
  },
  {
    id: 'coach-launch',
    speaker: 'guide',
    ru: 'Апперкот. Отойди до замаха, затем вернись за ответом.',
    de: 'Aufwärtshaken. Geh vorher zurück und nutze die Lücke.',
    en: 'Uppercut. Step back early, then close in as the arm falls.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-overhead',
    speaker: 'guide',
    ru: 'Удар сверху. Дай сопернику приземлиться перед тобой.',
    de: 'Angriff von oben. Lass den Gegner vor dir landen.',
    en: 'Diving kick. Make them land just short.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-run',
    speaker: 'guide',
    ru: 'Рывок. На красный прыгай. На жёлтый можно отразить.',
    de: 'Ansturm. Bei Rot springen, bei Gelb parieren.',
    en: 'Rush. Jump on red. A yellow flash can be parried.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
      spoken: { de: 'Ein Ansturm. Bei Rot springen, bei Gelb parieren.' },
    }),
  },
  {
    id: 'coach-punish',
    speaker: 'guide',
    ru: 'Контрудар. Задержи второе нажатие, дай противнику раскрыться.',
    de: 'Konter. Warte vor dem zweiten Schlag, bis die Deckung fällt.',
    en: 'Counter. Delay the follow-up until their guard opens.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-fury',
    speaker: 'guide',
    ru: 'Смотритель разворачивается. Уйди с линии и дождись обратного прохода.',
    de: 'Der Wächter wendet. Weiche aus und warte auf den Rückweg.',
    en: 'The Warden turns. Leave the lane and wait for the return.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-normal',
    speaker: 'guide',
    ru: 'Поймай жёлтую вспышку кнопкой B или смени полосу заранее.',
    de: 'Bei Gelb B drücken oder vorher die Spur wechseln.',
    en: 'Press B on yellow or change lanes early.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
      spoken: {
        ru: 'Поймай жёлтую вспышку кнопкой би или смени полосу заранее.',
        de: 'Bei Gelb Be drücken oder vorher die Spur wechseln.',
      },
    }),
  },
  {
    id: 'coach-duel',
    speaker: 'guide',
    ru: 'Когда метка станет жёлтой, нажми ↓. На отражении ответь кнопкой A.',
    de: 'Bei Gelb ↓, nach der Parade mit A kontern.',
    en: 'Tap ↓ on yellow, then press A to counter.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
      spoken: {
        ru: 'Когда метка станет жёлтой, нажми стрелку вниз. На отражении ответь кнопкой эй.',
        de: 'Bei Gelb die Pfeiltaste nach unten, nach der Parade mit A kontern.',
        en: 'Tap Down on yellow, then press A to counter.',
      },
    }),
  },
  {
    id: 'coach-link',
    speaker: 'guide',
    ru: 'Следующий удар пришёл в ритм. После попадания отпусти A и пробуй B.',
    de: 'Der Treffer saß im Takt. Lass nach dem Treffer A los und versuch B.',
    en: 'That hit was on beat. Release A after contact and try B.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
      spoken: {
        ru: 'Следующий удар пришёл в ритм. После попадания отпусти эй и пробуй би.',
        de: 'Der Treffer saß im Takt. Lass nach dem Treffer A los und versuch Be.',
        en: 'That hit was on beat. Let go of the A button after contact and try B.',
      },
    }),
  },
  {
    id: 'coach-save',
    speaker: 'guide',
    ru: 'Помощь. Вдвоём рядом с павшим поднимете его быстрее.',
    de: 'Rettung. Zu zweit helft ihr dem Gefallenen schneller hoch.',
    en: 'Rescue. Two helpers can get a fallen teammate up faster.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-finish',
    speaker: 'guide',
    ru: 'Конец раунда. Разбери последние секунды.',
    de: 'Rundenende. Schau dir die letzten Sekunden an.',
    en: 'End of the round. Review the last few seconds.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
      spoken: { de: 'Die Runde ist zu Ende. Schau dir die letzten Sekunden an.' },
    }),
  },
  {
    id: 'coach-friend',
    speaker: 'guide',
    ru: 'Следи за дистанцией между бойцами и моментом, когда цель меняется.',
    de: 'Achte auf den Abstand und den Zielwechsel.',
    en: 'Watch the spacing and the moment the target changes.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-landed',
    speaker: 'guide',
    ru: 'Твоё попадание. Сравни дистанцию до замаха и в момент контакта.',
    de: 'Dein Treffer. Vergleiche den Abstand vor dem Schlag und beim Kontakt.',
    en: 'Your hit. Compare the gap before the swing and at contact.',
    ...(forRecording && {
      direction: 'A coach reviewing a recording of a fight. Address one person directly, with quiet confidence.',
    }),
  },
  {
    id: 'coach-review',
    speaker: 'guide',
    ru: 'Разбор боя',
    de: 'Kampfanalyse',
    en: 'Fight review',
    ...(forRecording && {
      spoken: { ru: 'Разбор боя.', de: 'Kampfanalyse.', en: 'Fight review.' },
    }),
  },
  {
    id: 'coach-hurt',
    speaker: 'guide',
    ru: 'Урон',
    de: 'Schaden',
    en: 'Damage',
    ...(forRecording && {
      spoken: { ru: 'Урон.', de: 'Schaden.', en: 'Damage.' },
    }),
  },
  {
    id: 'coach-damage',
    speaker: 'guide',
    ru: 'Потери',
    de: 'Verlust',
    en: 'Taken',
    ...(forRecording && {
      spoken: { ru: 'Потери.', de: 'Verlust.', en: 'Taken.' },
    }),
  },
  {
    id: 'coach-pause',
    speaker: 'guide',
    ru: 'Пауза',
    de: 'Pause',
    en: 'Pause',
    ...(forRecording && {
      spoken: { ru: 'Пауза.', de: 'Pause.', en: 'Pause.' },
    }),
  },
  {
    id: 'coach-practice',
    speaker: 'guide',
    ru: 'Тренировка',
    de: 'Training',
    en: 'Practice',
    ...(forRecording && {
      spoken: { ru: 'Тренировка.', de: 'Training.', en: 'Practice.' },
    }),
  },
  {
    id: 'coach-change',
    speaker: 'guide',
    ru: '→',
    de: '→',
    en: '→',
    ...(forRecording && {
      spoken: { ru: 'Теперь.', de: 'Und jetzt.', en: 'Now.' },
    }),
  },
  {
    id: 'coach-speed-25',
    speaker: 'guide',
    ru: '0.25×',
    de: '0.25×',
    en: '0.25×',
    ...(forRecording && {
      spoken: { ru: 'Четверть скорости.', de: 'Ein Viertel der Geschwindigkeit.', en: 'Quarter speed.' },
    }),
  },
  {
    id: 'coach-speed-50',
    speaker: 'guide',
    ru: '0.5×',
    de: '0.5×',
    en: '0.5×',
    ...(forRecording && {
      spoken: { ru: 'Вдвое медленнее.', de: 'Halbe Geschwindigkeit.', en: 'Half speed.' },
    }),
  },
  {
    id: 'coach-speed-100',
    speaker: 'guide',
    ru: '1×',
    de: '1×',
    en: '1×',
    ...(forRecording && {
      spoken: { ru: 'Обычная скорость.', de: 'Normale Geschwindigkeit.', en: 'Normal speed.' },
    }),
  },
  {
    id: 'kit-night',
    speaker: 'guide',
    ru: 'Ночная фаза. Четыре с половиной секунды.',
    de: 'Nachtphase. Viereinhalb Sekunden.',
    en: 'Night phase. Four and a half seconds.',
  },
  {
    id: 'kit-phase',
    speaker: 'guide',
    ru: 'Фаза на две с половиной секунды.',
    de: 'Phase für zweieinhalb Sekunden.',
    en: 'Phase for two and a half seconds.',
  },
  {
    id: 'kit-screen',
    speaker: 'guide',
    ru: 'Экран держит волну. Держитесь вместе.',
    de: 'Schild hält die Welle ab. Bleibt zusammen.',
    en: 'Shield up against the surge. Stay together.',
  },
  {
    id: 'kit-mirror',
    speaker: 'guide',
    ru: 'Зеркало поймает один удар.',
    de: 'Spiegel fängt einen Treffer ab.',
    en: 'Mirror will catch one hit.',
  },
  {
    id: 'kit-decoy',
    speaker: 'guide',
    ru: 'Приманка включена. Уходи с места.',
    de: 'Köder aktiv. Weg von hier.',
    en: 'Decoy active. Move away.',
  },
  {
    id: 'kit-parry',
    speaker: 'guide',
    ru: 'Зеркало разбито. Удар отражён.',
    de: 'Spiegel zerbrochen. Treffer abgewehrt.',
    en: 'Mirror spent. Hit deflected.',
  },
  {
    id: 'kit-charge',
    speaker: 'guide',
    ru: 'Рекуперация! Выход на тяге.',
    de: 'Energie zurück. Schub am Ausgang.',
    en: 'Energy recovered. Boost out.',
  },
] as const
