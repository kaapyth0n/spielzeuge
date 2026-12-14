export const cast = {
  vega: {
    voice: 'ono_anna',
    description: 'A confident 27-year-old woman. Alert and lively, a little out of breath.',
  },
  kira: {
    voice: 'sohee',
    description: 'A cool, confident woman in her thirties with a strong chest voice.',
  },
  ruslan: {
    voice: 'ryan',
    description: 'A 36-year-old bus driver. Low, natural, slightly rough male voice.',
  },
  nika: {
    voice: 'vivian',
    description: 'A 28-year-old radio host. Clear, warm, confident adult female voice.',
  },
  vera: {
    voice: 'serena',
    description: 'A 25-year-old woman. Sweet, gentle and light voice.',
  },
  lada: {
    voice: 'sohee',
    description: 'A 42-year-old working woman, mature, low and slightly hoarse.',
  },
} as const

// The recording script and the on-screen captions have a single source.
export const takes = [
  {
    id: 'ticket',
    speaker: 'ruslan',
    ru: 'Порт Аврора. Последняя семёрка. Ника, для кого второе место?',
    de: 'Hafen Aurora. Die letzte Sieben. Nika, für wen ist der zweite Platz?',
    en: 'Port Aurora. Last number seven tonight. Nika, who’s the other seat for?',
  },
  {
    id: 'sister',
    speaker: 'nika',
    ru: 'Для сестры. Руслан, подожди ещё минутку. Вон она, у телефона.',
    de: 'Für meine Schwester. Ruslan, warte noch eine Minute. Da ist sie, am Telefon.',
    en: 'My sister. Ruslan, give her another minute. There she is, by the phone.',
  },
  {
    id: 'window',
    speaker: 'vera',
    ru: 'Ника, оставь мне место у окна.',
    de: 'Nika, halt mir den Fensterplatz frei.',
    en: 'Nika, save me the window seat.',
  },
  {
    id: 'flood',
    speaker: 'ruslan',
    ru: 'Дамбу прорвало! Всем наверх!',
    de: 'Der Damm ist gebrochen! Alle nach oben!',
    en: 'The dam just broke! Everybody up the stairs!',
  },
  {
    id: 'lost',
    speaker: 'nika',
    ru: 'Вера? Вер, беги оттуда!',
    de: 'Vera? Vera, lauf weg da!',
    en: 'Vera? Vera, get out of there!',
  },
  {
    id: 'morning',
    speaker: 'nika',
    ru: 'Три года эта остановка под водой. А сегодня оттуда позвонили.',
    de: 'Seit drei Jahren steht die Haltestelle unter Wasser. Und heute kam ein Anruf von dort.',
    en: 'That stop’s been underwater for three years. Today I got a call from there.',
  },
  {
    id: 'tune',
    speaker: 'nika',
    ru: 'Это Ника, радио «Аврора». Настройся на восемьдесят девять и девять.',
    de: 'Hier ist Nika von Radio Aurora. Stell dein Radio auf neunundachtzig Komma neun.',
    en: 'Nika here, Radio Aurora. Tune in to eighty-nine point nine.',
  },
  {
    id: 'voice',
    speaker: 'nika',
    ru: 'Голос Веры. А стук за ним слышишь?',
    de: 'Veras Stimme. Hörst du das Klopfen dahinter?',
    en: 'That’s Vera’s voice. Can you hear the knocking behind it?',
  },
  {
    id: 'works',
    speaker: 'lada',
    ru: 'Это Лада. Мы в цехе. Нас тут одиннадцать. Кто-нибудь слышит?',
    de: 'Hier ist Lada. Wir sind im Werk. Elf Leute. Hört uns jemand?',
    en: 'This is Lada. We’re at the works. Eleven of us. Can anybody hear me?',
  },
  {
    id: 'rescue',
    speaker: 'nika',
    ru: 'Найди Ладу в цехе. Выведи её людей к седьмому автобусу.',
    de: 'Finde Lada im Werk. Bring ihre Leute zum Bus der Linie sieben.',
    en: 'Find Lada at the works. Get her people to the number seven bus.',
  },
  {
    id: 'studio',
    speaker: 'nika',
    ru: 'Жду тебя в студии. Хочу понять, кто звонил со дна залива.',
    de: 'Ich warte im Studio. Ich will wissen, wer vom Grund der Bucht angerufen hat.',
    en: 'Meet me at the studio. I want to know who called from the bottom of the bay.',
  },
  {
    id: 'check',
    speaker: 'nika',
    ru: 'Аврора. Приём.',
    de: 'Aurora, bitte kommen.',
    en: 'Aurora, come in.',
  },
  {
    id: 'knock',
    speaker: 'nika',
    ru: 'Цех на связи. Лада стучит дважды. А третий удар чей?',
    de: 'Das Werk meldet sich. Lada klopft zweimal. Von wem ist der dritte Schlag?',
    en: 'The works are on the line. Lada taps twice. Where did the third knock come from?',
  },
  {
    id: 'gate',
    speaker: 'ruslan',
    ru: 'Там Лада и ещё десять человек. Два удара по трубе, и она откроет. Третий стук слышу впервые.',
    de: 'Da sind Lada und zehn andere. Klopf zweimal ans Rohr, dann öffnet sie. Der dritte Schlag ist neu.',
    en: 'Lada and ten others are in there. Tap twice on the pipe and she’ll open up. I’ve never heard that third knock before.',
  },
  {
    id: 'windowroom',
    speaker: 'nika',
    ru: 'Тише, сейчас будет. Слышишь? «Оставь мне место у окна». А потом три раза вот так.',
    de: 'Pst, jetzt kommt’s. Hörst du? „Halt mir den Fensterplatz frei.“ Und dann dreimal so.',
    en: 'Shh, here it comes. Hear that? “Save me the window seat.” Then three taps like this.',
  },
  {
    id: 'bus',
    speaker: 'ruslan',
    ru: 'Маршрут семь. Билеты больше не нужны. Я посчитаю всех по именам.',
    de: 'Linie sieben. Heute ohne Fahrkarte. Ich zähle alle mit Namen.',
    en: 'Route seven. No tickets tonight. I’ll count everyone by name.',
  },
  {
    id: 'studio-door',
    speaker: 'nika',
    ru: 'Кто-то просит место у окна голосом моей сестры. Плёнка в студии. Выведи хотя бы 25 человек, и я включу передатчик.',
    de: 'Jemand mit der Stimme meiner Schwester bittet um einen Fensterplatz. Das Tonband ist im Studio. Bring mindestens 25 Menschen raus, dann gehe ich auf Sendung.',
    en: 'Someone with my sister’s voice is asking for a window seat. The tape’s in the studio. Bring out at least 25 people and I’ll power up the transmitter.',
  },
  {
    id: 'vega',
    speaker: 'vega',
    ru: 'Лада, слышу тебя! Это Вега. Я только что приехала на причал.',
    de: 'Lada, ich höre dich! Hier ist Vega. Ich bin gerade am Kai angekommen.',
    en: 'Lada, I hear you! Vega here. Just pulled up at the dock.',
  },
  {
    id: 'kira',
    speaker: 'kira',
    ru: 'Лада, я Кира. Слышу тебя с причала. Держи линию, ладно?',
    de: 'Lada, hier ist Kira. Ich höre dich am Kai. Bleib dran, ja?',
    en: 'Lada, it’s Kira. I can hear you from the dock. Stay on the line, okay?',
  },
  {
    id: 'ruslan',
    speaker: 'ruslan',
    ru: 'Лада, слышу. Это Руслан, водитель семёрки. Я снова на причале.',
    de: 'Lada, ich höre dich. Hier ist Ruslan, der Fahrer der Sieben. Ich bin wieder am Kai.',
    en: 'Lada, I hear you. Ruslan here. I drive the number seven. I’m back at the dock.',
  },
] as const
export type Part = (typeof takes)[number]
export type TakeId = Part['id']
export const script = Object.fromEntries(takes.map((part) => [part.id, part])) as {
  [K in TakeId]: Extract<Part, { id: K }>
}
