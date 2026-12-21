import { forRecording } from './recording'

export const linesChampionship = [
  {
    id: 'champ-league',
    speaker: 'guide',
    ru: 'Ночная лига',
    de: 'Nachtliga',
    en: 'Midnight league',
    ...(forRecording && {
      spoken: { ru: 'Ночная лига.', de: 'Nachtliga.', en: 'Midnight league.' },
    }),
  },
  {
    id: 'champ-stretch',
    speaker: 'guide',
    ru: 'Последние 165 м · поймай след, отпусти A и снова нажми для рывка. Нужен заряд 14+.',
    de: 'Letzte 165 m · im Windschatten A loslassen und erneut drücken. Ab 14 Ladung.',
    en: 'Last 165 m · draft, release A and tap again to sprint. Requires 14 charge.',
    ...(forRecording && {
      spoken: {
        ru: 'Последние сто шестьдесят пять метров. Поймай след, отпусти эй и снова нажми для рывка. Нужен заряд не меньше четырнадцати.',
        de: 'Auf den letzten hundertfünfundsechzig Metern im Windschatten A loslassen und erneut drücken. Du brauchst mindestens vierzehn Ladungspunkte.',
        en: 'In the last hundred and sixty-five meters, get into the slipstream. Release the A button and tap it again to sprint. You need at least fourteen charge.',
      },
    }),
  },
  {
    id: 'champ-you',
    speaker: 'guide',
    ru: 'Ты',
    de: 'Du',
    en: 'You',
    ...(forRecording && {
      spoken: { de: 'Das bist du.', ru: 'Ты.', en: 'You.' },
    }),
  },
  {
    id: 'champ-catapult',
    speaker: 'guide',
    ru: 'Катапульта',
    de: 'Katapult',
    en: 'Catapult',
    ...(forRecording && {
      spoken: { ru: 'Катапульта.', de: 'Katapult.', en: 'Catapult.' },
    }),
  },
  {
    id: 'champ-launch',
    speaker: 'guide',
    ru: 'Дай турбо с места. Первые полсекунды байк ускоряется вдвое резче.',
    de: 'Turbo aus dem Stand. In der ersten halben Sekunde beschleunigt das Bike doppelt so stark.',
    en: 'Boost from a standstill. The bike accelerates twice as hard for half a second.',
    ...(forRecording && {
      spoken: { de: 'Turbo aus dem Stand. In der ersten halben Sekunde beschleunigt das Bike doppelt so stark.' },
    }),
  },
  {
    id: 'champ-dynamo',
    speaker: 'guide',
    ru: 'Динамо',
    de: 'Dynamo',
    en: 'Dynamo',
    ...(forRecording && {
      spoken: { ru: 'Динамо.', de: 'Der Dynamo.', en: 'Dynamo.' },
    }),
  },
  {
    id: 'champ-brake',
    speaker: 'guide',
    ru: 'Тормози на скорости, чтобы вернуть выносливость.',
    de: 'Bremse bei hohem Tempo, um Ausdauer zu gewinnen.',
    en: 'Brake at speed to recover stamina.',
  },
  {
    id: 'champ-quiet',
    speaker: 'guide',
    ru: 'Тихий ход',
    de: 'Freilauf',
    en: 'Freewheel',
    ...(forRecording && {
      spoken: { ru: 'Тихий ход.', de: 'Der Freilauf.', en: 'Freewheel.' },
    }),
  },
  {
    id: 'champ-conserve',
    speaker: 'guide',
    ru: 'После секунды на прямой байк тратит вдвое меньше выносливости на турбо.',
    de: 'Nach einer Sekunde auf der Geraden kostet der Turbo halb so viel Ausdauer.',
    en: 'After a second in a straight line, boost costs half as much stamina.',
  },
  {
    id: 'champ-stock',
    speaker: 'guide',
    ru: 'Заводская настройка',
    de: 'Serie',
    en: 'Stock',
    ...(forRecording && {
      spoken: { ru: 'Заводская настройка.', de: 'Serie.', en: 'Stock.' },
    }),
  },
  {
    id: 'champ-duel',
    speaker: 'guide',
    ru: 'Дуэль за тобой',
    de: 'Duell gewonnen',
    en: 'Duel won',
    ...(forRecording && {
      spoken: { ru: 'Дуэль за тобой.', de: 'Duell gewonnen.', en: 'Duel won.' },
    }),
  },
  {
    id: 'champ-lost',
    speaker: 'guide',
    ru: 'Дуэль проиграна',
    de: 'Duell verloren',
    en: 'Duel lost',
    ...(forRecording && {
      spoken: { ru: 'Дуэль проиграна.', de: 'Duell verloren.', en: 'Duel lost.' },
    }),
  },
  {
    id: 'champ-gold',
    speaker: 'guide',
    ru: 'Кубок твой',
    de: 'Dein Pokal',
    en: 'You take the cup',
    ...(forRecording && {
      spoken: { ru: 'Кубок твой.', de: 'Dein Pokal.', en: 'You take the cup.' },
    }),
  },
  {
    id: 'champ-timeout',
    speaker: 'guide',
    ru: 'Время вышло',
    de: 'Zeit abgelaufen',
    en: 'Time up',
    ...(forRecording && {
      spoken: { ru: 'Время вышло.', de: 'Die Zeit ist abgelaufen.', en: 'Time up.' },
    }),
  },
  {
    id: 'champ-podium',
    speaker: 'guide',
    ru: 'На подиуме',
    de: 'Podium',
    en: 'On the podium',
    ...(forRecording && {
      spoken: { ru: 'На пьедестале.', de: 'Podium.', en: 'On the podium.' },
    }),
  },
  {
    id: 'champ-miss',
    speaker: 'guide',
    ru: 'Вне тройки',
    de: 'Kein Podium',
    en: 'Off the podium',
    ...(forRecording && {
      spoken: { ru: 'Вне тройки.', de: 'Kein Podium.', en: 'Off the podium.' },
    }),
  },
  {
    id: 'champ-tie',
    speaker: 'guide',
    ru: 'Ничья',
    de: 'Gleichstand',
    en: 'Tie',
    ...(forRecording && {
      spoken: { ru: 'Ничья.', de: 'Gleichstand.', en: 'Tie.' },
    }),
  },
  {
    id: 'champ-winner',
    speaker: 'guide',
    ru: 'Победитель',
    de: 'Sieger',
    en: 'Winner',
    ...(forRecording && {
      spoken: { ru: 'Победитель.', de: 'Sieger.', en: 'Winner.' },
    }),
  },
  {
    id: 'champ-kai',
    speaker: 'guide',
    ru: 'Кай',
    de: 'Kai',
    en: 'Kai',
    ...(forRecording && {
      spoken: { ru: 'Кай.', en: 'Kai.' },
    }),
  },
  {
    id: 'champ-kai-trick',
    speaker: 'kai',
    ru: 'Первым на трамплин. В воздухе не обойдут.',
    de: 'Als Erster auf die Rampe. In der Luft holt mich keiner ein.',
    en: 'First up the ramp. No one passes me in midair.',
    ...(forRecording && {
      direction: 'Giving a rival a little friendly advice.',
    }),
  },
  {
    id: 'champ-kai-won',
    speaker: 'guide',
    ru: 'Кубок у Кай',
    de: 'Pokal für Kai',
    en: 'Cup goes to Kai',
    ...(forRecording && {
      spoken: { ru: 'Кубок у Кая.', de: 'Der Pokal geht an Kai.', en: 'The cup goes to Kai.' },
    }),
  },
  {
    id: 'champ-kai-radio',
    speaker: 'kai',
    ru: 'Слышишь, как палуба поёт? Отец тут сварщиком был. По этому звуку я узнавал, что он дома.',
    de: 'Hörst du das Deck singen? Mein Vater war Schweißer hier. An dem Klang wusste ich, dass er da war.',
    en: 'Hear the deck sing? Dad used to weld here. That sound meant he was home.',
    ...(forRecording && {
      direction:
        'Talking into your headset. An intimate memory you have never spoken of before. Speak at the pace of an everyday conversation.',
    }),
  },
  {
    id: 'champ-kai-win',
    speaker: 'kai',
    ru: 'Кай · На рассвете ставлю последний пролёт. Приезжай. Первым по мосту должен проехать твой байк.',
    de: 'Kai · Bei Tagesanbruch montiere ich das letzte Stück. Komm vorbei. Dein Bike soll als Erstes über die Brücke.',
    en: 'Kai · I’m fitting the last span at dawn. Come by. I want your bike to be the first across.',
    ...(forRecording && {
      direction: 'On the radio just after losing a race. A genuine compliment to the winner.',
      spoken: {
        ru: 'На рассвете ставлю последний пролёт. Приезжай. Первым по мосту должен проехать твой байк.',
        de: 'Bei Tagesanbruch montiere ich das letzte Stück. Komm vorbei. Dein Bike soll als Erstes über die Brücke.',
        en: 'I’m fitting the last span at dawn. Come by. I want your bike to be the first across.',
      },
    }),
  },
  {
    id: 'champ-kai-loss',
    speaker: 'kai',
    ru: 'Кай · За мостом ещё горит свет. Кто-то всё ждёт автобус. Давай ещё круг, пока я не передумал.',
    de: 'Kai · Hinter der Brücke brennt noch Licht. Jemand wartet auf den Bus. Noch eine Runde, bevor ich’s mir anders überlege.',
    en: 'Kai · The lights are still on across the bridge. Someone’s waiting for the bus. One more run, before I change my mind.',
    ...(forRecording && {
      direction: 'You won the race. Be generous and share your thoughts.',
      spoken: {
        ru: 'За мостом ещё горит свет. Кто-то всё ждёт автобус. Давай ещё круг, пока я не передумал.',
        de: 'Hinter der Brücke brennt noch Licht. Jemand wartet auf den Bus. Noch eine Runde, bevor ich’s mir anders überlege.',
        en: 'The lights are still on across the bridge. Someone’s waiting for the bus. One more run, before I change my mind.',
      },
    }),
  },
  {
    id: 'champ-ruta',
    speaker: 'guide',
    ru: 'Рута',
    de: 'Ruta',
    en: 'Ruta',
    ...(forRecording && {
      spoken: { ru: 'Рута.', de: 'Ruta.', en: 'Ruta.' },
    }),
  },
  {
    id: 'champ-ruta-trick',
    speaker: 'ruta',
    ru: 'Умей тормозить. Тогда и на выходе будешь впереди.',
    de: 'Wer bremsen kann, kommt vorn aus der Kurve.',
    en: 'Brake well and you’ll lead out of the turn.',
    ...(forRecording && {
      direction: 'Giving a rival a little friendly advice.',
    }),
  },
  {
    id: 'champ-ruta-won',
    speaker: 'guide',
    ru: 'Кубок у Рута',
    de: 'Pokal für Ruta',
    en: 'Cup goes to Ruta',
    ...(forRecording && {
      spoken: { ru: 'Кубок у Руты.', de: 'Der Pokal geht an Ruta.', en: 'The cup goes to Ruta.' },
    }),
  },
  {
    id: 'champ-ruta-radio',
    speaker: 'ruta',
    ru: 'Я раньше водила седьмой. Где сейчас финиш, там моя первая остановка.',
    de: 'Ich fuhr früher die Sieben. Das Ziel war meine erste Haltestelle.',
    en: 'I used to drive the Seven. Your finish line was my first stop.',
    ...(forRecording && {
      direction:
        'Talking into your headset. An intimate memory you have never spoken of before. Speak at the pace of an everyday conversation.',
    }),
  },
  {
    id: 'champ-ruta-win',
    speaker: 'ruta',
    ru: 'Рута · Оставь мне запись заезда. Хочу показать сменщику, как ты вошёл в последний поворот.',
    de: 'Ruta · Lass mir die Aufnahme. Mein Kollege soll mal sehen, wie du die letzte Kurve genommen hast.',
    en: 'Ruta · Leave me the tape. I want the next driver to see how you took that last turn.',
    ...(forRecording && {
      direction: 'On the radio just after losing a race. A genuine compliment to the winner.',
      spoken: {
        ru: 'Оставь мне запись заезда. Хочу показать сменщику, как ты вошёл в последний поворот.',
        de: 'Lass mir die Aufnahme. Mein Kollege soll mal sehen, wie du die letzte Kurve genommen hast.',
        en: 'Leave me the tape. I want the next driver to see how you took that last turn.',
      },
    }),
  },
  {
    id: 'champ-ruta-loss',
    speaker: 'ruta',
    ru: 'Рута · Слишком рано давишь на газ. Слышишь шипение? Автобус так же вздыхал перед спуском.',
    de: 'Ruta · Zu früh am Gas. Hörst du das Zischen? Der Bus seufzte immer so vor der Abfahrt.',
    en: 'Ruta · You’re on the throttle too early. Hear the hiss? The bus used to sigh like that before the descent.',
    ...(forRecording && {
      direction: 'You won the race. Be generous and share your thoughts.',
      spoken: {
        ru: 'Слишком рано давишь на газ. Слышишь шипение? Автобус так же вздыхал перед спуском.',
        de: 'Zu früh am Gas. Hörst du das Zischen? Der Bus seufzte immer so vor der Abfahrt.',
        en: 'You’re on the throttle too early. Hear the hiss? The bus used to sigh like that before the descent.',
      },
    }),
  },
  {
    id: 'champ-zero',
    speaker: 'guide',
    ru: 'Ноль',
    de: 'Null',
    en: 'Zero',
    ...(forRecording && {
      spoken: { de: 'Null.', ru: 'Ноль.' },
    }),
  },
  {
    id: 'champ-zero-trick',
    speaker: 'zero',
    ru: 'Я поберегу заряд. Встретимся у черты.',
    de: 'Ich spare mir den Schub. Wir sehen uns im Ziel.',
    en: 'I’ll save my boost. See you at the line.',
    ...(forRecording && {
      direction: 'Giving a rival a little friendly advice.',
    }),
  },
  {
    id: 'champ-zero-won',
    speaker: 'guide',
    ru: 'Кубок у Ноль',
    de: 'Pokal für Null',
    en: 'Cup goes to Zero',
    ...(forRecording && {
      spoken: { ru: 'Кубок у Ноля.', de: 'Der Pokal geht an Null.', en: 'The cup goes to Zero.' },
    }),
  },
  {
    id: 'champ-zero-radio',
    speaker: 'zero',
    ru: 'Рацию я не выключаю. На этой частоте сестра учила меня считать от десяти до нуля.',
    de: 'Mein Funkgerät bleibt an. Auf dieser Frequenz hat meine Schwester mir den Countdown beigebracht.',
    en: 'I leave my radio on. This is the frequency where my sister taught me to count down from ten.',
    ...(forRecording && {
      direction:
        'Talking into your headset. An intimate memory you have never spoken of before. Speak at the pace of an everyday conversation.',
    }),
  },
  {
    id: 'champ-zero-win',
    speaker: 'zero',
    ru: 'Ноль · Всю гонку слышала в эфире два мотора. Давно так спокойно не было. Оставь себе приёмник.',
    de: 'Null · Zwei Motoren im Funk, das ganze Rennen lang. So ruhig war ich lange nicht mehr. Behalt den Empfänger.',
    en: 'Zero · Two engines over the radio, the whole race. I haven’t felt that calm in years. Keep the receiver.',
    ...(forRecording && {
      direction: 'On the radio just after losing a race. A genuine compliment to the winner.',
      spoken: {
        ru: 'Всю гонку слышала в эфире два мотора. Давно так спокойно не было. Оставь себе приёмник.',
        de: 'Zwei Motoren im Funk, das ganze Rennen lang. So ruhig war ich lange nicht mehr. Behalt den Empfänger.',
        en: 'Two engines over the radio, the whole race. I haven’t felt that calm in years. Keep the receiver.',
      },
    }),
  },
  {
    id: 'champ-zero-loss',
    speaker: 'zero',
    ru: 'Ноль · В конце я отпустила газ. Между нашими моторами кто-то постучал. Ты тоже слышишь?',
    de: 'Null · Am Ende ging ich vom Gas. Zwischen unseren Motoren hat jemand geklopft. Hörst du es auch?',
    en: 'Zero · I lifted at the line. In the gap between our engines someone knocked. Can you hear it too?',
    ...(forRecording && {
      direction: 'You won the race. Be generous and share your thoughts.',
      spoken: {
        ru: 'В конце я отпустила газ. Между нашими моторами кто-то постучал. Ты тоже слышишь?',
        de: 'Am Ende ging ich vom Gas. Zwischen unseren Motoren hat jemand geklopft. Hörst du es auch?',
        en: 'I lifted at the line. In the gap between our engines someone knocked. Can you hear it too?',
      },
    }),
  },
] as const
