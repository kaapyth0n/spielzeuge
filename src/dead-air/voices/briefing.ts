import { forRecording } from './recording'

export const linesBriefing = [
  {
    id: 'brief-drive',
    speaker: 'guide',
    ru: 'Войди в тройку. ← → рули · ↓ сбрось газ · B занос. Выйди из следа и жми A для обгона. Охлади мотор (60+) в воде или прыгни к кольцу.',
    de: 'Unter die ersten drei! ← → lenken · ↓ vom Gas · B Drift. Ausscheren und mit A überholen. Motor (60+) im Wasser kühlen oder zum Ring springen.',
    en: 'Finish top three. ← → steer · ↓ lift off · B drift. Pull out and hit A to pass. Cool a hot engine (60+) in water or jump for the ring.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Финишируй в тройке. Рули влево и вправо. Нажми вниз, чтобы сбросить газ. Би для заноса. Выйди из следа и нажми эй для обгона. Если мотор нагрелся до шестидесяти, охлади его в воде или прыгни к кольцу.',
        de: 'Fahre unter die ersten drei. Lenke mit links und rechts. Mit der Pfeiltaste nach unten gehst du vom Gas. Drifte mit B. Schere aus und überhole mit A. Ab sechzig kühlst du den Motor im Wasser oder springst zum Ring.',
        en: 'Finish in the top three. Steer left and right. Press down to ease off the gas. Press B to drift. Pull out and hit A to pass. When the engine hits sixty, cool it in water or jump for the ring.',
      },
    }),
  },
  {
    id: 'brief-brawl',
    speaker: 'guide',
    ru: 'Выдержи три волны. A серия · B контрудар на жёлтой вспышке. Удерживай B рядом с павшим другом. После попадания отпусти A и нажми B.',
    de: 'Drei Wellen. A Kombo · bei Gelb B zum Kontern. Halte B neben einem gefallenen Partner. Nach Treffer A loslassen, B drücken.',
    en: 'Survive three waves. A combo · B counter on yellow. Hold B by a downed partner to revive. After a hit, release A and tap B.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Продержись три волны. Кнопка эй начинает серию. На жёлтой вспышке нажми би для контрудара. Чтобы поднять друга, удерживай рядом с ним би. После попадания отпусти эй и нажми би.',
        de: 'Halte drei Wellen durch. Mit A startest du eine Kombo, mit B konterst du bei Gelb. Halte B neben einem gefallenen Partner. Lass nach einem Treffer A los und drücke B.',
        en: 'Survive three waves. Press the A button to start a combo. Press B to counter on the yellow flash. Hold B by a downed partner to revive them. After a hit, release the A button and tap B.',
      },
    }),
  },
  {
    id: 'brief-side',
    speaker: 'guide',
    ru: 'Войди в тройку. B на светлой полосе, ↓ под дроном, A нитро. Для рельса прыгни с жёлтой полосы, в воздухе держи →. На каждой метке держи ↑ или ↓ по стрелке. Все стрелки дают разгон.',
    de: 'In die Top 3. B am hellen Streifen, ↓ unter Drohnen, A Nitro. Für die Schiene am gelben Streifen springen, in der Luft → halten. Halte an jedem Pfeil ↑ oder ↓. Alle Pfeile geben Schub.',
    en: 'Finish top three. B on bright strips, ↓ under drones, A for nitro. To ride a rail, jump on the yellow strip and hold → in the air. Hold ↑ or ↓ at each arrow. Match them all for a boost.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Финишируй в тройке. На светлой полосе нажми би. Под дроном нажми вниз. Эй включает нитро. Для рельса прыгни с жёлтой полосы и в воздухе зажми вправо. На каждой метке держи вверх или вниз по стрелке. Собери все стрелки для разгона.',
        de: 'Fahr unter die ersten drei. B am hellen Streifen, nach unten unter Drohnen, A für Nitro. Spring am gelben Streifen auf die Schiene und halte in der Luft rechts. Drücke bei jedem Pfeil oben oder unten. Alle Pfeile geben Schub.',
        en: 'Finish in the top three. B on bright strips, down under drones, A for nitro. To ride a rail, jump on the yellow strip and hold right in the air. Hold up or down at each arrow. Match them all for a boost.',
      },
    }),
  },
  {
    id: 'brief-fly',
    speaker: 'guide',
    ru: '↕ ↔ полёт · A огонь · B импульс. Отпусти A в рамке и прикрой баржу. Рядом с упавшим отпусти A для спасения. Голубые маяки снимают щит.',
    de: '↕ ↔ fliegen · A Feuer · B Impuls. A im Feld loslassen und Kahn schützen. A bei Gestürzten loslassen, um zu helfen. Blaue Baken knacken den Schild.',
    en: '↕ ↔ fly · A fire · B pulse. Release A in a box and guard the barge. Release A near a downed pilot to revive. Cyan beacons break the shield.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Стрелками управляй полётом. Нажми эй для стрельбы, би для импульса. Отпусти эй в рамке и прикрой баржу. Для спасения упавшего пилота отпусти эй рядом с ним. Голубые маяки снимают щит.',
        de: 'Fliege mit den Pfeiltasten. A zum Schießen, B für den Impuls. Lass A im Feld los und schütze den Kahn. Lass A neben Gestürzten los, um zu helfen. Blaue Baken knacken den Schild.',
        en: 'Fly with the arrows. Press A to fire and B for a pulse. Let go of the A button in the box to guard the barge. To revive a downed pilot, release the A button next to them. Cyan beacons break the shield.',
      },
    }),
  },
  {
    id: 'brief-duel',
    speaker: 'guide',
    ru: 'Два раунда до победы. A серия · B рывок · ↓ на жёлтый, ↑ на красный. Полный заряд и A+B дают три удара. После попадания A → B.',
    de: 'Gewinne zwei Runden. A Kombo · B Sprint · ↓ bei Gelb, ↑ bei Rot. Volle Energie und A+B für drei Treffer. Nach Treffer A → B.',
    en: 'Win two rounds. A combo · B rush · ↓ on yellow, ↑ on red. A+B at full charge for three hits. On hit, A → B.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Выиграй два раунда. Эй для серии, би для рывка. Нажимай вниз на жёлтой вспышке и вверх на красной. При полном заряде эй и би вместе дают три удара. После попадания кнопкой эй нажми би.',
        de: 'Gewinne zwei Runden. A für die Kombo, B für den Sprint. Bei Gelb nach unten, bei Rot nach oben. Bei voller Energie geben A und B zusammen drei Treffer. Triff mit A und drücke dann B.',
        en: 'Win two rounds. Press A for a combo. Press B to rush. Down on yellow and up on red. Press A and B together at full charge for three hits. When your A attack lands, tap B.',
      },
    }),
  },
  {
    id: 'brief-top',
    speaker: 'guide',
    ru: 'Войди в тройку. Катер сам даёт газ. Рули ← → в обход красных барьеров. Голубые стрелки заряжают нитро (A). На повороте притормози (B). Три золотых буя подряд дают рывок.',
    de: 'Fahr unter die ersten drei. Das Boot gibt selbst Gas. Umfahre mit ← → die roten Sperren. Blaue Pfeile laden Nitro (A) nach. Bremse in Kurven mit B. Drei goldene Bojen in Folge geben Schub.',
    en: 'Finish in the top three. The boat accelerates on its own. Steer ← → around red barriers. Blue arrows refill nitro (A). Brake with B in turns. Three gold buoys in a row give a burst.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Финишируй в тройке. Катер сам даёт газ. Рули влево и вправо в обход красных барьеров. Голубые стрелки заряжают нитро для кнопки эй. На повороте притормози кнопкой би. Чтобы получить рывок, собери три золотых буйка подряд.',
        de: 'Fahr unter die ersten drei. Das Boot gibt selbst Gas. Steuere nach links und rechts um die roten Sperren. Blaue Pfeile laden Nitro für die Taste A. Bremse in Kurven mit der Taste Be. Drei goldene Bojen in Folge geben Schub.',
        en: 'Finish in the top three. The boat accelerates on its own. Steer left and right around red barriers. Blue arrows refill nitro for the A button. Brake with B in turns. Three gold buoys in a row give a burst.',
      },
    }),
  },
  {
    id: 'brief-jump',
    speaker: 'guide',
    ru: '← → бег · A дважды прыжок · B рывок · ↓ спрыгнуть. В воздухе держи ↑ для троса. Отпусти на золотой дуге и подбрось друзей потоком.',
    de: '← → Laufen · zweimal A Doppelsprung · B Sprint · ↓ fallen. In der Luft ↑ zum Einhaken halten. Bei Gold loslassen für Aufwind im Team.',
    en: '← → run · double tap A to double jump · B dash · ↓ drop through. Hold ↑ in the air to latch. Release on gold to give allies an updraft.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Беги влево и вправо. Дважды нажми эй для двойного прыжка. Би для рывка, вниз — спрыгнуть. В воздухе держи вверх, чтобы зацепиться за трос. Отпусти на золотой дуге и подбрось друзей потоком.',
        de: 'Lauf nach links und rechts. Drücke zweimal A für einen Doppelsprung, B für den Sprint und nach unten zum Fallen. Halte in der Luft nach oben zum Einhaken. Lass bei Gold los, das gibt dem Team Aufwind.',
        en: 'Run left or right. Double tap A to double jump. Press B to dash and down to drop through. Hold up in the air to latch. Release on gold to give allies an updraft.',
      },
    }),
  },
  {
    id: 'brief-run',
    speaker: 'guide',
    ru: '← → бег · A огонь, пауза заряжает ×4 · B прыжок · ↓ пригнись. Держи ↑ на крышу за дроном. Отпусти A у шлюза или раненого. Маяки снимают щит.',
    de: '← → laufen · A Feuer, Pause lädt ×4 · B Sprung · ↓ ducken. ↑ halten, Drohne vom Dach holen. An der Luke oder bei Verletzten A loslassen. Baken brechen den Schild.',
    en: '← → run · A fire, pause to charge ×4 · B jump · ↓ duck. Hold ↑ to reach the drone. Release A at the hatch or near a downed ally. Beacons break the shield.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Беги влево и вправо. Эй для стрельбы, пауза заряжает выстрел вчетверо сильнее. Би для прыжка, вниз — пригнуться. Держи вверх, чтобы достать дрона с крыши. У шлюза или раненого отпусти эй. Маяки снимают щит.',
        de: 'Lauf nach links und rechts. Feuere mit A, eine Pause lädt vierfach auf. Springe mit B und ducke dich mit der Pfeiltaste nach unten. Halte nach oben für die Drohne auf dem Dach. Lass A an der Luke oder bei Verletzten los. Baken brechen den Schild.',
        en: 'Run left or right. Use the A button to fire. Pause for a shot at four times the power. Press B to jump and down to duck. Hold up to reach the drone. Release the A button at the hatch or near a downed ally. Beacons break the shield.',
      },
    }),
  },
  {
    id: 'brief-seawall',
    speaker: 'guide',
    ru: 'Войди в тройку. ← → рули · ↓ сбрось газ · B занос · A турбо. Держись пены для разгона. Глубокая вода тормозит. Перед прыжком доверни к кольцу.',
    de: 'Unter die ersten drei! ← → lenken · ↓ Gas weg · B Drift · A Turbo. Auf der Gischt gibt’s Schub. Tiefes Wasser bremst. Schon auf der Rampe zum Ring lenken.',
    en: 'Finish top three. ← → steer · ↓ lift · B drift · A boost. Ride the foam for speed. Deep water slows you down. Steer for the ring before takeoff.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Финишируй в тройке. Рули влево и вправо. Нажми вниз, чтобы сбросить газ. Би для заноса. Эй для турбо. Держись пены для разгона. Глубокая вода тормозит. Перед прыжком доверни к кольцу.',
        de: 'Fahr unter die ersten drei. Lenke nach links und rechts. Nach unten vom Gas, B zum Driften, A für Turbo. Auf der Gischt gibt es Schub. Tiefes Wasser bremst. Lenke schon auf der Rampe zum Ring.',
        en: 'Finish in the top three. Steer left or right. Press down to ease off the gas, B to drift and A to boost. Ride the foam for speed. Deep water slows you down. Steer for the ring before takeoff.',
      },
    }),
  },
  {
    id: 'brief-relay-side',
    speaker: 'guide',
    ru: 'B прыжок · ↓ пригнись · A нитро. Обгоните 07. Два пилота с лентой берут по 2 заряда. Для паса оба ↑ рядом на земле. Ещё ↑ на золоте — разгон пары, иначе охлаждение. При помехах отпустите A. ↑ подбор.',
    de: 'B Sprung · ↓ ducken · A Nitro. Schlagt Zug 07. Zwei Fahrer holen je 2 Ladungen mit Band. Pass: nah am Boden beide ↑. Noch mal ↑ bei Gold für Doppelturbo, sonst kühlen. Bei Störung A loslassen. ↑ zum Fangen.',
    en: 'B jump · ↓ duck · A boost. Beat 07. Two riders need 2 charges each with the tape. Pass: both ↑ close on ground. Tap ↑ again on gold for a twin boost or wait to cool. Release A when jammed. ↑ to catch.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Би для прыжка, вниз — пригнуться. Эй включает нитро. Обгоните поезд ноль семь. Два пилота с лентой берут по два заряда. Для паса оба нажмите вверх рядом на земле. Ещё раз вверх на золоте для разгона пары, иначе охлаждение. При помехах отпустите эй. Для подбора нажмите вверх.',
        de: 'Springt mit B, duckt euch mit der Pfeiltaste nach unten. A für Nitro. Schlagt Zug null sieben. Zwei Fahrer holen je zwei Ladungen mit dem Band. Zum Passen dicht nebeneinander am Boden beide nach oben drücken. Bei Gold noch mal nach oben für Doppelturbo, sonst kühlen. Bei Störung A loslassen. Zum Fangen nach oben drücken.',
        en: 'Press B to jump and down to duck. Press the A button to boost. Beat train oh seven. Two riders need two charges each with the tape. To pass, both press up close together on the ground. Press up again on gold for a twin boost or wait to cool. Release the A button when jammed. Press up to catch.',
      },
    }),
  },
  {
    id: 'brief-relay-drive',
    speaker: 'guide',
    ru: 'B тормоз · A нитро. Обгоните 07. Два пилота с лентой берут по 2 заряда. Для паса оба ↑ рядом. Ещё ↑ на золоте — разгон пары, иначе охлаждение. При помехах отпустите A. ↑ подбор.',
    de: 'B Bremse · A Nitro. Schlagt Zug 07. Zwei Fahrer holen je 2 Ladungen mit Band. Pass: nah beide ↑. Noch mal ↑ bei Gold für Doppelturbo, sonst kühlen. Bei Störung A loslassen. ↑ zum Fangen.',
    en: 'B brake · A boost. Beat 07. Two riders need 2 charges each with the tape. Pass: both ↑ close. Tap ↑ again on gold for a twin boost or wait to cool. Release A when jammed. ↑ to catch.',
    ...(forRecording && {
      direction:
        'Friendly and precise instructions for a player. Conversational, natural cadence. Clear directions and key names.',
      spoken: {
        ru: 'Би для торможения. Эй включает нитро. Обгоните поезд ноль семь. Два пилота с лентой берут по два заряда. Для паса оба нажмите вверх рядом. Ещё раз вверх на золоте для разгона пары, иначе охлаждение. При помехах отпустите эй. Для подбора нажмите вверх.',
        de: 'Bremst mit B. A für Nitro. Schlagt Zug null sieben. Zwei Fahrer holen je zwei Ladungen mit dem Band. Zum Passen dicht nebeneinander beide nach oben drücken. Bei Gold noch mal nach oben für Doppelturbo, sonst kühlen. Bei Störung A loslassen. Zum Fangen nach oben drücken.',
        en: 'Press B to brake. Press the A button to boost. Beat train oh seven. Two riders need two charges each with the tape. To pass, both press up close together. Press up again on gold for a twin boost or wait to cool. Release the A button when jammed. Press up to catch.',
      },
    }),
  },
  {
    id: 'brief-rewind',
    speaker: 'guide',
    ru: 'R или ◀◀ вернёт время один раз.',
    de: 'Mit R oder ◀◀ einmal zurückspulen.',
    en: 'R or ◀◀ rewinds once.',
    ...(forRecording && {
      spoken: {
        ru: 'Можно один раз вернуть время. Нажми ар или кнопку перемотки.',
        de: 'Mit R oder der Rückspultaste kannst du einmal zurückspulen.',
        en: 'Press R or the rewind button to rewind once.',
      },
    }),
  },
  {
    id: 'brief-tide',
    speaker: 'guide',
    ru: 'Красная вода',
    de: 'Rote Flut',
    en: 'Red tide',
    ...(forRecording && {
      spoken: { ru: 'Красная вода.', de: 'Rote Flut.', en: 'Red tide.' },
    }),
  },
  {
    id: 'brief-night',
    speaker: 'guide',
    ru: 'Ночной рейс · 174 с',
    de: 'Nachtfahrt · 174 s',
    en: 'Night service · 174 s',
    ...(forRecording && {
      spoken: {
        ru: 'Ночной рейс. Сто семьдесят четыре секунды.',
        de: 'Nachtfahrt. Hundertvierundsiebzig Sekunden.',
        en: 'Night service. One hundred and seventy-four seconds.',
      },
    }),
  },
  {
    id: 'brief-relay',
    speaker: 'guide',
    ru: 'Эстафета 89.9',
    de: 'Staffel 89.9',
    en: 'Relay 89.9',
    ...(forRecording && {
      spoken: {
        ru: 'Эстафета восемьдесят девять и девять.',
        de: 'Staffel neunundachtzig Komma neun.',
        en: 'Relay eighty-nine point nine.',
      },
    }),
  },
  {
    id: 'brief-free',
    speaker: 'guide',
    ru: 'Каждый за себя',
    de: 'Jeder für sich',
    en: 'Free for all',
    ...(forRecording && {
      spoken: { ru: 'Каждый за себя.', de: 'Jeder für sich.', en: 'Free for all.' },
    }),
  },
  {
    id: 'brief-club',
    speaker: 'guide',
    ru: 'Клубная трасса',
    de: 'Clubstrecke',
    en: 'Club circuit',
    ...(forRecording && {
      spoken: { ru: 'Клубная трасса.', de: 'Clubstrecke.', en: 'Club circuit.' },
    }),
  },
  {
    id: 'brief-practice',
    speaker: 'guide',
    ru: 'Свободный заезд · ◀◀ ×1',
    de: 'Freie Fahrt · ◀◀ ×1',
    en: 'Free race · ◀◀ ×1',
    ...(forRecording && {
      spoken: {
        ru: 'Свободный заезд. Одна перемотка.',
        de: 'Freie Fahrt. Einmal zurückspulen.',
        en: 'Free race. One rewind.',
      },
    }),
  },
  {
    id: 'brief-archive',
    speaker: 'guide',
    ru: 'Архив',
    de: 'Archiv',
    en: 'Archive',
    ...(forRecording && {
      spoken: { ru: 'Архив.', de: 'Archiv.', en: 'Archive.' },
    }),
  },
] as const
