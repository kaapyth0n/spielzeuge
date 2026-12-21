import { forRecording } from './recording'

export const linesMixer = [
  {
    id: 'mix-rhythm',
    speaker: 'guide',
    ru: 'Ритм',
    de: 'Beat',
    en: 'Beat',
    ...(forRecording && {
      spoken: { ru: 'Ритм.', de: 'Der Takt.', en: 'Beat.' },
    }),
  },
  {
    id: 'mix-bass',
    speaker: 'guide',
    ru: 'Бас',
    de: 'Bass',
    en: 'Bass',
    ...(forRecording && {
      spoken: { ru: 'Бас.', de: 'Die Bassspur.', en: 'Bass.' },
    }),
  },
  {
    id: 'mix-synth',
    speaker: 'guide',
    ru: 'Синт',
    de: 'Synth',
    en: 'Synth',
    ...(forRecording && {
      spoken: { ru: 'Синт.', de: 'Der Synthesizer.', en: 'Synth.' },
    }),
  },
  {
    id: 'mix-matched',
    speaker: 'guide',
    ru: 'Совпало. Запиши кассету для третьего финала.',
    de: 'Im Takt. Nimm das Band für den dritten Schluss auf.',
    en: 'In sync. Record the tape for the third ending.',
    ...(forRecording && {
      spoken: { de: 'Im Takt. Nimm das Band für den dritten Schluss auf.' },
    }),
  },
  {
    id: 'mix-minimum',
    speaker: 'guide',
    ru: 'Нужны хотя бы две дорожки.',
    de: 'Mindestens zwei Spuren.',
    en: 'Use at least two tracks.',
    ...(forRecording && {
      spoken: { de: 'Nimm mindestens zwei Spuren auf.' },
    }),
  },
  {
    id: 'mix-gold',
    speaker: 'guide',
    ru: 'Слушай синт. Следи за золотыми точками.',
    de: 'Hör auf den Synth. Achte auf die goldenen Punkte.',
    en: 'Listen for the synth. Watch for the gold dots.',
    ...(forRecording && {
      spoken: { de: 'Hör auf den Synthesizer. Achte auf die goldenen Punkte.' },
    }),
  },
  {
    id: 'mix-copy',
    speaker: 'guide',
    ru: 'Повтори пример на синте.',
    de: 'Spiel das Beispiel auf dem Synth nach.',
    en: 'Copy the demo on the synth.',
    ...(forRecording && {
      spoken: { de: 'Spiel das Beispiel auf dem Synthesizer nach.' },
    }),
  },
  {
    id: 'mix-headphones',
    speaker: 'guide',
    ru: 'Слышны обе ленты. Запиши их и поделись наушниками.',
    de: 'Beide Bänder sind zu hören. Nimm sie auf und teile die Kopfhörer.',
    en: 'Both tapes are audible. Record them and share the earphones.',
  },
  {
    id: 'mix-both',
    speaker: 'guide',
    ru: 'Для примирения включи хотя бы по одной ноте на A и B.',
    de: 'Zum Versöhnen mindestens je eine Note auf A und B einschalten.',
    en: 'To make up, play at least one note each on A and B.',
    ...(forRecording && {
      spoken: { ru: 'Чтобы помириться, включи хотя бы по одной ноте на дорожках эй и би.' },
    }),
  },
  {
    id: 'mix-lights',
    speaker: 'guide',
    ru: 'Светящиеся кнопки звучат. Выбери темп и нажми запись.',
    de: 'Leuchtende Tasten erklingen. Tempo wählen und aufnehmen.',
    en: 'Lit pads play. Pick a tempo and press record.',
  },
  {
    id: 'mix-example',
    speaker: 'guide',
    ru: 'Пример',
    de: 'Beispiel',
    en: 'Demo',
    ...(forRecording && {
      spoken: { ru: 'Пример.', de: 'Beispiel.', en: 'Demo.' },
    }),
  },
  {
    id: 'mix-playing',
    speaker: 'guide',
    ru: 'Слушаем',
    de: 'Wiedergabe',
    en: 'Playing',
    ...(forRecording && {
      spoken: { ru: 'Слушаем.', de: 'Wiedergabe.', en: 'Playing.' },
    }),
  },
  {
    id: 'mix-on',
    speaker: 'guide',
    ru: 'Да',
    de: 'An',
    en: 'On',
    ...(forRecording && {
      spoken: { ru: 'Да.', de: 'Eingeschaltet.', en: 'Switched on.' },
    }),
  },
  {
    id: 'mix-off',
    speaker: 'guide',
    ru: 'Нет',
    de: 'Aus',
    en: 'Off',
    ...(forRecording && {
      spoken: { ru: 'Нет.', de: 'Ausgeschaltet.', en: 'Switched off.' },
    }),
  },
  {
    id: 'mix-undo',
    speaker: 'guide',
    ru: 'Шаг отменён',
    de: 'Schritt zurück',
    en: 'Undone',
    ...(forRecording && {
      spoken: { ru: 'Шаг отменён.', de: 'Schritt zurück.', en: 'Undone.' },
    }),
  },
  {
    id: 'mix-restore',
    speaker: 'guide',
    ru: 'Снова исходный рифф',
    de: 'Ursprüngliches Riff',
    en: 'Restored the original riff',
    ...(forRecording && {
      spoken: { ru: 'Снова исходный рифф.', de: 'Ursprüngliches Riff.', en: 'Restored the original riff.' },
    }),
  },
  {
    id: 'mix-record',
    speaker: 'guide',
    ru: 'Пишу кассету',
    de: 'Aufnahme läuft',
    en: 'Recording tape',
    ...(forRecording && {
      spoken: { ru: 'Пишу кассету.', de: 'Aufnahme läuft.', en: 'Recording tape.' },
    }),
  },
  {
    id: 'mix-ready',
    speaker: 'guide',
    ru: 'WAV готов',
    de: 'WAV fertig',
    en: 'WAV ready',
    ...(forRecording && {
      spoken: { ru: 'Файл вэйв готов.', de: 'Die Wave-Datei ist fertig.', en: 'Wave file ready.' },
    }),
  },
  {
    id: 'mix-export',
    speaker: 'guide',
    ru: 'Экспорт недоступен',
    de: 'Export nicht verfügbar',
    en: 'Export unavailable',
    ...(forRecording && {
      spoken: { ru: 'Экспорт недоступен.', de: 'Export nicht verfügbar.', en: 'Export unavailable.' },
    }),
  },
  {
    id: 'mix-unmute',
    speaker: 'guide',
    ru: 'Включи звук',
    de: 'Ton einschalten',
    en: 'Turn on sound',
    ...(forRecording && {
      spoken: { ru: 'Включи звук.', de: 'Ton einschalten.', en: 'Turn on sound.' },
    }),
  },
  {
    id: 'mix-my-tape',
    speaker: 'guide',
    ru: 'Играет ваша кассета',
    de: 'Euer Band läuft',
    en: 'Playing your tape',
    ...(forRecording && {
      spoken: { ru: 'Играет ваша кассета.', de: 'Euer Band läuft.', en: 'Playing your tape.' },
    }),
  },
  {
    id: 'mix-done',
    speaker: 'guide',
    ru: 'Запись готова',
    de: 'Aufnahme fertig',
    en: 'Recording ready',
    ...(forRecording && {
      spoken: { ru: 'Запись готова.', de: 'Aufnahme fertig.', en: 'Recording ready.' },
    }),
  },
  {
    id: 'ensemble-storm',
    speaker: 'guide',
    ru: 'Буря',
    de: 'Sturm',
    en: 'Storm',
    ...(forRecording && {
      spoken: { ru: 'Буря.', de: 'Sturm.', en: 'Storm.' },
    }),
  },
  {
    id: 'ensemble-relay',
    speaker: 'guide',
    ru: 'Эстафета',
    de: 'Staffel',
    en: 'Relay',
    ...(forRecording && {
      spoken: { ru: 'Эстафета.', de: 'Staffel.', en: 'Relay.' },
    }),
  },
  {
    id: 'ensemble-show',
    speaker: 'guide',
    ru: 'Ночной эфир',
    de: 'Nachtsendung',
    en: 'Night show',
    ...(forRecording && {
      spoken: { ru: 'Ночной эфир.', de: 'Nachtsendung.', en: 'Night show.' },
    }),
  },
  {
    id: 'ensemble-photos',
    speaker: 'guide',
    ru: 'Сохранить три кадра',
    de: 'Drei Fotos speichern',
    en: 'Save photo strip',
    ...(forRecording && {
      spoken: { ru: 'Сохранить три кадра.', de: 'Drei Fotos speichern.', en: 'Save photo strip.' },
    }),
  },
  {
    id: 'ensemble-rotation',
    speaker: 'guide',
    ru: 'Нас взяли в ротацию',
    de: 'Wir sind im Programm',
    en: 'On the air',
    ...(forRecording && {
      spoken: { ru: 'Нас взяли в ротацию.', de: 'Wir sind im Programm.', en: 'On the air.' },
    }),
  },
  {
    id: 'ensemble-test',
    speaker: 'guide',
    ru: 'Пробная запись',
    de: 'Demoaufnahme',
    en: 'Demo tape',
    ...(forRecording && {
      spoken: { ru: 'Пробная запись.', de: 'Demoaufnahme.', en: 'Demo tape.' },
    }),
  },
  {
    id: 'ensemble-no-photo',
    speaker: 'guide',
    ru: 'Кадр недоступен',
    de: 'Foto nicht verfügbar',
    en: 'Photo unavailable',
    ...(forRecording && {
      spoken: { ru: 'Кадр недоступен.', de: 'Foto nicht verfügbar.', en: 'Photo unavailable.' },
    }),
  },
  {
    id: 'mix-vega-ready',
    speaker: 'vega',
    ru: 'Точно! Запишем на плёнку?',
    de: 'Genau! Nehmen wir das auf?',
    en: 'That’s it! Shall we put it on tape?',
    ...(forRecording && {
      direction: 'Delighted by playing a tune together. A hopeful question.',
      spoken: { en: 'That’s it! Shall we put it on tape?' },
    }),
  },
  {
    id: 'mix-vega-cue',
    speaker: 'vega',
    ru: 'Два щелчка поворотника. Пауза. Ещё два.',
    de: 'Zweimal blinkt es. Pause. Noch zweimal.',
    en: 'Two clicks of the turn signal. A rest. Two more.',
    ...(forRecording && {
      direction: 'Describing a rhythm to a friend. Emphasise the beats. Talk through it, a natural pace.',
    }),
  },
  {
    id: 'mix-vega-hits',
    speaker: 'guide',
    ru: 'Синт. Оставь только шаги 1, 2, 6, 7.',
    de: 'Synth. Nur diese Schritte anlassen 1, 2, 6, 7.',
    en: 'Synth. Only play steps 1, 2, 6, 7.',
    ...(forRecording && {
      spoken: {
        ru: 'На синте оставь только шаги один, два, шесть, семь.',
        de: 'Lass auf dem Synthesizer nur diese Schritte eingeschaltet. eins, zwei, sechs, sieben.',
        en: 'Synth. Only play steps one, two, six, seven.',
      },
    }),
  },
  {
    id: 'mix-vega-shift',
    speaker: 'guide',
    ru: 'Два слога подряд. Повтори A на дорожке B со сдвигом на +1 по кругу. Оставь паузы.',
    de: 'Zwei Silben direkt nacheinander. Kopiere A auf B, verschoben um +1 im Kreis. Lass Pausen.',
    en: 'Two consecutive syllables. Echo A on B, shifted by +1 around the loop. Leave rests.',
    ...(forRecording && {
      spoken: {
        ru: 'Два слога подряд. Повтори эй на дорожке би со сдвигом на один по кругу. Оставь паузы.',
        de: 'Zwei Silben direkt nacheinander. Kopiere A auf B, um einen Schritt im Kreis verschoben. Lass Pausen.',
        en: 'Two consecutive syllables. Echo A on B, shifted by one around the loop. Leave rests.',
      },
    }),
  },
  {
    id: 'mix-ruslan-ready',
    speaker: 'ruslan',
    ru: 'Точно! Запишем на плёнку?',
    de: 'Genau! Nehmen wir das auf?',
    en: 'That’s it! Shall we put it on tape?',
    ...(forRecording && {
      direction: 'Delighted by playing a tune together. A hopeful question.',
    }),
  },
  {
    id: 'mix-ruslan-cue',
    speaker: 'ruslan',
    ru: 'Два звонка у двери. Потом я отвечаю.',
    de: 'Zweimal klingelt es an der Tür. Dann antworte ich.',
    en: 'Two bells at the doors. Then I answer.',
    ...(forRecording && {
      direction: 'Describing a rhythm to a friend. Emphasise the beats. Talk through it, a natural pace.',
    }),
  },
  {
    id: 'mix-ruslan-hits',
    speaker: 'guide',
    ru: 'Синт. Оставь только шаги 1, 2, 5.',
    de: 'Synth. Nur diese Schritte anlassen 1, 2, 5.',
    en: 'Synth. Only play steps 1, 2, 5.',
    ...(forRecording && {
      spoken: {
        ru: 'На синте оставь только шаги один, два, пять.',
        de: 'Lass auf dem Synthesizer nur diese Schritte eingeschaltet. eins, zwei, fünf.',
        en: 'Synth. Only play steps one, two, five.',
      },
    }),
  },
  {
    id: 'mix-ruslan-shift',
    speaker: 'guide',
    ru: 'Полтакта до звонка. Повтори A на дорожке B со сдвигом на +4 по кругу. Оставь паузы.',
    de: 'Ein halber Takt bis zum Klingeln. Kopiere A auf B, verschoben um +4 im Kreis. Lass Pausen.',
    en: 'Half a bar to the bell. Echo A on B, shifted by +4 around the loop. Leave rests.',
    ...(forRecording && {
      spoken: {
        ru: 'Полтакта до звонка. Повтори эй на дорожке би со сдвигом на четыре по кругу. Оставь паузы.',
        de: 'Ein halber Takt bis zum Klingeln. Kopiere A auf B, um vier Schritte im Kreis verschoben. Lass Pausen.',
        en: 'Half a bar to the bell. Echo A on B, shifted by four around the loop. Leave rests.',
      },
    }),
  },
  {
    id: 'mix-kira-ready',
    speaker: 'kira',
    ru: 'Точно! Запишем на плёнку?',
    de: 'Genau! Nehmen wir das auf?',
    en: 'That’s it! Shall we put it on tape?',
    ...(forRecording && {
      direction: 'Delighted by playing a tune together. A hopeful question.',
      spoken: { en: 'That’s it! Shall we put it on tape?' },
    }),
  },
  {
    id: 'mix-kira-cue',
    speaker: 'kira',
    ru: 'Шаг, два быстрых, поворот.',
    de: 'Schritt, zwei schnelle, Drehung.',
    en: 'Step, two quick steps, turn.',
    ...(forRecording && {
      direction: 'Describing a rhythm to a friend. Emphasise the beats. Talk through it, a natural pace.',
    }),
  },
  {
    id: 'mix-kira-hits',
    speaker: 'guide',
    ru: 'Синт. Оставь только шаги 1, 3, 4, 7.',
    de: 'Synth. Nur diese Schritte anlassen 1, 3, 4, 7.',
    en: 'Synth. Only play steps 1, 3, 4, 7.',
    ...(forRecording && {
      spoken: {
        ru: 'На синте оставь только шаги один, три, четыре, семь.',
        de: 'Lass auf dem Synthesizer nur diese Schritte eingeschaltet. eins, drei, vier, sieben.',
        en: 'Synth. Only play steps one, three, four, seven.',
      },
    }),
  },
  {
    id: 'mix-kira-shift',
    speaker: 'guide',
    ru: 'Три шага до двери. Повтори A на дорожке B со сдвигом на +3 по кругу. Оставь паузы.',
    de: 'Drei Schritte zur Tür. Kopiere A auf B, verschoben um +3 im Kreis. Lass Pausen.',
    en: 'Three steps to the door. Echo A on B, shifted by +3 around the loop. Leave rests.',
    ...(forRecording && {
      spoken: {
        ru: 'Три шага до двери. Повтори эй на дорожке би со сдвигом на три по кругу. Оставь паузы.',
        de: 'Drei Schritte zur Tür. Kopiere A auf B, um drei Schritte im Kreis verschoben. Lass Pausen.',
        en: 'Three steps to the door. Echo A on B, shifted by three around the loop. Leave rests.',
      },
    }),
  },
  {
    id: 'mix-sol-ready',
    speaker: 'sol',
    ru: 'Точно! Запишем на плёнку?',
    de: 'Genau! Nehmen wir das auf?',
    en: 'That’s it! Shall we put it on tape?',
    ...(forRecording && {
      direction: 'Delighted by playing a tune together. A hopeful question.',
    }),
  },
  {
    id: 'mix-sol-cue',
    speaker: 'sol',
    ru: 'Мой маяк моргает через каждые три шага.',
    de: 'Mein Leuchtfeuer blinkt alle drei Schritte.',
    en: 'My beacon flashes every three steps.',
    ...(forRecording && {
      direction: 'Describing a rhythm to a friend. Emphasise the beats. Talk through it, a natural pace.',
    }),
  },
  {
    id: 'mix-sol-hits',
    speaker: 'guide',
    ru: 'Синт. Оставь только шаги 2, 5, 8.',
    de: 'Synth. Nur diese Schritte anlassen 2, 5, 8.',
    en: 'Synth. Only play steps 2, 5, 8.',
    ...(forRecording && {
      spoken: {
        ru: 'На синте оставь только шаги два, пять, восемь.',
        de: 'Lass auf dem Synthesizer nur diese Schritte eingeschaltet. zwei, fünf, acht.',
        en: 'Synth. Only play steps two, five, eight.',
      },
    }),
  },
  {
    id: 'mix-sol-shift',
    speaker: 'guide',
    ru: 'Пять вспышек маяка. Повтори A на дорожке B со сдвигом на +5 по кругу. Оставь паузы.',
    de: 'Fünf Lichtblitze. Kopiere A auf B, verschoben um +5 im Kreis. Lass Pausen.',
    en: 'Five lighthouse flashes. Echo A on B, shifted by +5 around the loop. Leave rests.',
    ...(forRecording && {
      spoken: {
        ru: 'Пять вспышек маяка. Повтори эй на дорожке би со сдвигом на пять по кругу. Оставь паузы.',
        de: 'Fünf Lichtblitze. Kopiere A auf B, um fünf Schritte im Kreis verschoben. Lass Pausen.',
        en: 'Five lighthouse flashes. Echo A on B, shifted by five around the loop. Leave rests.',
      },
    }),
  },
  {
    id: 'mix-grom-ready',
    speaker: 'grom',
    ru: 'Точно! Запишем на плёнку?',
    de: 'Genau! Nehmen wir das auf?',
    en: 'That’s it! Shall we put it on tape?',
    ...(forRecording && {
      direction: 'Delighted by playing a tune together. A hopeful question.',
    }),
  },
  {
    id: 'mix-grom-cue',
    speaker: 'grom',
    ru: 'Два стежка. Поверни ткань. Ещё два.',
    de: 'Zwei Stiche. Stoff drehen. Noch zwei.',
    en: 'Two stitches. Turn the cloth. Two more.',
    ...(forRecording && {
      direction: 'Describing a rhythm to a friend. Emphasise the beats. Talk through it, a natural pace.',
    }),
  },
  {
    id: 'mix-grom-hits',
    speaker: 'guide',
    ru: 'Синт. Оставь только шаги 1, 4, 5, 8.',
    de: 'Synth. Nur diese Schritte anlassen 1, 4, 5, 8.',
    en: 'Synth. Only play steps 1, 4, 5, 8.',
    ...(forRecording && {
      spoken: {
        ru: 'На синте оставь только шаги один, четыре, пять, восемь.',
        de: 'Lass auf dem Synthesizer nur diese Schritte eingeschaltet. eins, vier, fünf, acht.',
        en: 'Synth. Only play steps one, four, five, eight.',
      },
    }),
  },
  {
    id: 'mix-grom-shift',
    speaker: 'guide',
    ru: 'Каждый второй удар. Повтори A на дорожке B со сдвигом на +2 по кругу. Оставь паузы.',
    de: 'Jeder zweite Schlag. Kopiere A auf B, verschoben um +2 im Kreis. Lass Pausen.',
    en: 'Every other strike. Echo A on B, shifted by +2 around the loop. Leave rests.',
    ...(forRecording && {
      spoken: {
        ru: 'Каждый второй удар. Повтори эй на дорожке би со сдвигом на два по кругу. Оставь паузы.',
        de: 'Jeder zweite Schlag. Kopiere A auf B, um zwei Schritte im Kreis verschoben. Lass Pausen.',
        en: 'Every other strike. Echo A on B, shifted by two around the loop. Leave rests.',
      },
    }),
  },
  {
    id: 'mix-nika-ready',
    speaker: 'nika',
    ru: 'Точно! Запишем на плёнку?',
    de: 'Genau! Nehmen wir das auf?',
    en: 'That’s it! Shall we put it on tape?',
    ...(forRecording && {
      direction: 'Delighted by playing a tune together. A hopeful question.',
    }),
  },
  {
    id: 'mix-nika-cue',
    speaker: 'nika',
    ru: 'Три коротких. Остальное оставь тишине.',
    de: 'Dreimal kurz. Den Rest überlassen wir der Stille.',
    en: 'Three quick taps. Leave the rest to silence.',
    ...(forRecording && {
      direction: 'Describing a rhythm to a friend. Emphasise the beats. Talk through it, a natural pace.',
    }),
  },
  {
    id: 'mix-nika-hits',
    speaker: 'guide',
    ru: 'Синт. Оставь только шаги 1, 2, 3.',
    de: 'Synth. Nur diese Schritte anlassen 1, 2, 3.',
    en: 'Synth. Only play steps 1, 2, 3.',
    ...(forRecording && {
      spoken: {
        ru: 'На синте оставь только шаги один, два, три.',
        de: 'Lass auf dem Synthesizer nur diese Schritte eingeschaltet. eins, zwei, drei.',
        en: 'Synth. Only play steps one, two, three.',
      },
    }),
  },
  {
    id: 'mix-nika-shift',
    speaker: 'guide',
    ru: 'Пауза в шесть шагов. Повтори A на дорожке B со сдвигом на +6 по кругу. Оставь паузы.',
    de: 'Sechs Schritte Pause. Kopiere A auf B, verschoben um +6 im Kreis. Lass Pausen.',
    en: 'A six-step pause. Echo A on B, shifted by +6 around the loop. Leave rests.',
    ...(forRecording && {
      spoken: {
        ru: 'Пауза в шесть шагов. Повтори эй на дорожке би со сдвигом на шесть по кругу. Оставь паузы.',
        de: 'Sechs Schritte Pause. Kopiere A auf B, um sechs Schritte im Kreis verschoben. Lass Pausen.',
        en: 'A six-step pause. Echo A on B, shifted by six around the loop. Leave rests.',
      },
    }),
  },
  {
    id: 'mix-step-1',
    speaker: 'guide',
    ru: 'Шаг 1',
    de: 'Schritt 1',
    en: 'Step 1',
    ...(forRecording && {
      spoken: { ru: 'Шаг один.', de: 'Schritt eins.', en: 'Step one.' },
    }),
  },
  {
    id: 'mix-step-2',
    speaker: 'guide',
    ru: 'Шаг 2',
    de: 'Schritt 2',
    en: 'Step 2',
    ...(forRecording && {
      spoken: { ru: 'Шаг два.', de: 'Schritt zwei.', en: 'Step two.' },
    }),
  },
  {
    id: 'mix-step-3',
    speaker: 'guide',
    ru: 'Шаг 3',
    de: 'Schritt 3',
    en: 'Step 3',
    ...(forRecording && {
      spoken: { ru: 'Шаг три.', de: 'Schritt drei.', en: 'Step three.' },
    }),
  },
  {
    id: 'mix-step-4',
    speaker: 'guide',
    ru: 'Шаг 4',
    de: 'Schritt 4',
    en: 'Step 4',
    ...(forRecording && {
      spoken: { ru: 'Шаг четыре.', de: 'Schritt vier.', en: 'Step four.' },
    }),
  },
  {
    id: 'mix-step-5',
    speaker: 'guide',
    ru: 'Шаг 5',
    de: 'Schritt 5',
    en: 'Step 5',
    ...(forRecording && {
      spoken: { ru: 'Шаг пять.', de: 'Schritt fünf.', en: 'Step five.' },
    }),
  },
  {
    id: 'mix-step-6',
    speaker: 'guide',
    ru: 'Шаг 6',
    de: 'Schritt 6',
    en: 'Step 6',
    ...(forRecording && {
      spoken: { ru: 'Шаг шесть.', de: 'Schritt sechs.', en: 'Step six.' },
    }),
  },
  {
    id: 'mix-step-7',
    speaker: 'guide',
    ru: 'Шаг 7',
    de: 'Schritt 7',
    en: 'Step 7',
    ...(forRecording && {
      spoken: { ru: 'Шаг семь.', de: 'Schritt sieben.', en: 'Step seven.' },
    }),
  },
  {
    id: 'mix-step-8',
    speaker: 'guide',
    ru: 'Шаг 8',
    de: 'Schritt 8',
    en: 'Step 8',
    ...(forRecording && {
      spoken: { ru: 'Шаг восемь.', de: 'Schritt acht.', en: 'Step eight.' },
    }),
  },
  {
    id: 'mix-bpm-102',
    speaker: 'guide',
    ru: '102 BPM',
    de: '102 BPM',
    en: '102 BPM',
    ...(forRecording && {
      spoken: {
        ru: 'сто два удара в минуту.',
        de: 'Das Tempo beträgt einhundertzwei Schläge pro Minute.',
        en: 'one hundred and two beats per minute.',
      },
    }),
  },
  {
    id: 'mix-bpm-114',
    speaker: 'guide',
    ru: '114 BPM',
    de: '114 BPM',
    en: '114 BPM',
    ...(forRecording && {
      spoken: {
        ru: 'сто четырнадцать ударов в минуту.',
        de: 'einhundertvierzehn Schläge pro Minute.',
        en: 'one hundred and fourteen beats per minute.',
      },
    }),
  },
  {
    id: 'mix-bpm-124',
    speaker: 'guide',
    ru: '124 BPM',
    de: '124 BPM',
    en: '124 BPM',
    ...(forRecording && {
      spoken: {
        ru: 'сто двадцать четыре удара в минуту.',
        de: 'einhundertvierundzwanzig Schläge pro Minute.',
        en: 'one hundred and twenty-four beats per minute.',
      },
    }),
  },
  {
    id: 'mix-bpm-138',
    speaker: 'guide',
    ru: '138 BPM',
    de: '138 BPM',
    en: '138 BPM',
    ...(forRecording && {
      spoken: {
        ru: 'сто тридцать восемь ударов в минуту.',
        de: 'einhundertachtunddreißig Schläge pro Minute.',
        en: 'one hundred and thirty-eight beats per minute.',
      },
    }),
  },
] as const
