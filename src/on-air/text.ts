import type { Lang } from '../languages'
import type { Speaker } from './voice-lines'

type T3 = Record<Lang, string>
const t = (ru: string, de: string, en: string): T3 => ({ ru, de, en })
export const names: Record<Speaker, T3 & { color: string }> = {
  vega: { ...t('Вега', 'Vega', 'Vega'), color: '#ff6a5c' },
  nika: { ...t('Ника', 'Nika', 'Nika'), color: '#c39bff' },
  kira: { ...t('Кира', 'Kira', 'Kira'), color: '#ffbf3f' },
  ruslan: { ...t('Руслан', 'Ruslan', 'Ruslan'), color: '#a9d48c' },
  kai: { ...t('Кай', 'Kai', 'Kai'), color: '#e07bff' },
  iskra: { ...t('Искра', 'Iskra', 'Iskra'), color: '#ff9447' },
  signal: { ...t('Сигнал', 'Signal', 'The Signal'), color: '#cdf6ff' },
  director: { ...t('Директор', 'Direktorin', 'The Director'), color: '#dedff2' },
}
export const ui = {
  subtitle: t('Город замолчал. Верни ему музыку.', 'Die Stadt ist verstummt. Bring ihr die Musik zurück.', 'The city went silent. Bring its music back.'),
  start: t('Новая игра', 'Neues Spiel', 'New game'),
  resume: t('Продолжить', 'Fortsetzen', 'Continue'),
  episodes: t('Сцены', 'Szenen', 'Scenes'),
  together: t('Заезд с друзьями', 'Fahrt mit Freunden', 'Ride with friends'),
  settings: t('Настройки', 'Einstellungen', 'Settings'),
  home: t('Все игры', 'Alle Spiele', 'All games'),
  back: t('Назад', 'Zurück', 'Back'),
  skip: t('Пропустить', 'Überspringen', 'Skip'),
  sound: t('Звук', 'Ton', 'Sound'),
  on: t('вкл', 'an', 'on'),
  off: t('выкл', 'aus', 'off'),
  counting: t('Анонимная статистика', 'Anonyme Statistik', 'Anonymous statistics'),
  countingText: t(
    'Где проиграли и сколько это заняло. Кто играет, не записываем.',
    'Wo jemand verliert und wie lange es dauert. Wer spielt, wird nicht gespeichert.',
    'Where people lose and how long it takes. Not who is playing.'
  ),
  language: t('Язык', 'Sprache', 'Language'),
  level: t('Сложность', 'Schwierigkeit', 'Difficulty'),
  levels: [
    t('История: удары слабее', 'Geschichte: schwächere Treffer', 'Story: softer hits'),
    t('Гонщик: как задумано', 'Fahrer: wie gedacht', 'Rider: as intended'),
    t('Без тормозов: ошибок не прощают', 'Ohne Bremsen: verzeiht nichts', 'No brakes: no mistakes'),
  ],
  players: t('Кто едет', 'Wer fährt', 'Who rides'),
  player: [t('Вега одна', 'Vega allein', 'Vega alone'), t('Вдвоём', 'Zu zweit', 'Two riders'), t('Втроём', 'Zu dritt', 'Three riders')],
  sure: t('Начать заново? Прогресс сотрётся.', 'Neu anfangen? Der Fortschritt geht verloren.', 'Start over? Your progress will be lost.'),
  yes: t('Начать заново', 'Neu anfangen', 'Start over'),
  no: t('Оставить', 'Behalten', 'Keep it'),
  paused: t('Пауза', 'Pause', 'Paused'),
  carry: t('Дальше', 'Weiter', 'Resume'),
  again: t('Начать участок заново', 'Abschnitt neu starten', 'Restart this stretch'),
  menu: t('В меню', 'Zum Menü', 'Main menu'),
  silent: t('Сигнал догнал', 'Das Signal hat dich', 'The Signal got you'),
  silentSide: t(
    'Громкость упала до нуля. Каждая нота в такт возвращает музыку.',
    'Die Lautstärke ist auf null. Jede Note im Takt bringt Musik zurück.',
    'Your volume dropped to zero. Every note on the beat brings music back.'
  ),
  silentHint: t(
    'Громкость упала до нуля. Уклоняйся в последний момент: это возвращает музыку.',
    'Die Lautstärke ist auf null. Weich im letzten Moment aus, das bringt die Musik zurück.',
    'Your volume dropped to zero. Dodge at the last moment to win music back.'
  ),
  retry: t('Ещё раз', 'Noch einmal', 'Try again'),
  easier: t('Удары слабее', 'Schwächere Treffer', 'Softer hits'),
  loading: t('Перемотка', 'Spult zurück', 'Rewinding'),
  rotate: t('Поверни телефон боком', 'Dreh das Handy quer', 'Turn your phone sideways'),
  volume: t('ГРОМКОСТЬ', 'LAUTSTÄRKE', 'VOLUME'),
  drive: t('ДРАЙВ', 'DRIVE', 'DRIVE'),
  perfect: t('ВПРИТИРКУ', 'HAARSCHARF', 'CLOSE CALL'),
  soloNow: t('СОЛО', 'SOLO', 'SOLO'),
  boostHint: t('Держи {A}: газ', 'Halte {A}: Gas', 'Hold {A}: throttle'),
  steerHint: t('Рули стрелками', 'Lenke mit den Pfeilen', 'Steer with the arrows'),
  steerDeck: t(
    'Рули стрелками. На Steam Deck включи геймпад, подсказка на паузе',
    'Lenke mit den Pfeilen. Steam Deck: Gamepad einschalten, Hilfe in der Pause',
    'Steer with the arrows. On a Steam Deck, turn on the gamepad: see the pause menu'
  ),
  padless: t(
    'Геймпад пока не виден. На Steam Deck нажми крестовину. Не помогло? На рабочем столе зажми ☰ на две секунды, а в игровом режиме выбери в Steam раскладку геймпада.',
    'Noch kein Gamepad erkannt. Drück auf dem Steam Deck das Steuerkreuz. Hilft das nicht: auf dem Desktop ☰ zwei Sekunden halten, im Spielmodus in Steam ein Gamepad-Layout wählen.',
    'No gamepad found yet. On a Steam Deck, press the D-pad. No luck? On the desktop, hold ☰ for two seconds. In Gaming Mode, choose a gamepad layout in Steam.'
  ),
  deckPage: t('Как играть из Steam', 'So spielst du aus Steam', 'How to play from Steam'),
  steerPad: t('Рули стиком', 'Lenke mit dem Stick', 'Steer with the stick'),
  steerTouch: t('Рули левым кругом', 'Lenke mit dem linken Kreis', 'Steer with the left circle'),
  dodgeHint: t('{B}, когда кольцо сожмётся', '{B}, wenn der Ring sich schließt', '{B} when the ring closes'),
  soloHint: t('{S}: соло', '{S}: Solo', '{S}: Solo'),
  riffHint: t(
    'Жми {A} в такт: каждый аккорд бьёт врага',
    'Drück {A} im Takt: Jeder Akkord trifft',
    'Hit {A} on the beat: every chord hits'
  ),
  ringHint: t(
    'Трамплин и кольцо: полный газ, Драйв и громкость',
    'Rampe und Ring: volles Gas, Drive und Lautstärke',
    'Ramp and ring: full gas, Drive and volume'
  ),
  ring: t('УСИЛИТЕЛЬ!', 'VERSTÄRKER!', 'AMPLIFIER!'),
  // The end of a duel, as in the arcade.
  knockout: t('K.O.', 'K.O.', 'K.O.'),
  beaten: t('Кай повержен', 'Kai ist besiegt', 'Kai is down'),
  flawless: t('Чистая победа', 'Makelloser Sieg', 'Flawless victory'),
  caught: t('ПОЙМАНА!', 'ERWISCHT!', 'GOTCHA!'),
  ramHint: t('Сбит с толку? Тарань с газом!', 'Er taumelt? Mit Vollgas rammen!', 'Off balance? Ram with full throttle!'),
  touchHint: t('Искра бросает мины. Догони её с газом: {A}', 'Iskra wirft Minen. Hol sie mit Vollgas ein: {A}', 'Iskra drops mines. Catch her at full throttle: {A}'),
  broken: t(
    'Не загрузилось. Проверь интернет и попробуй ещё раз',
    'Nicht geladen. Prüf das Internet und versuch es noch einmal',
    'Could not load. Check the connection and try again'
  ),
  jamHint: t('Музыку глушат! {A}: догони фургон и тарань', 'Störsender! {A}: hol den Wagen ein und ramm ihn', 'Jammed! {A}: catch the van and ram it'),
  kaiHint: t(
    'Уклонись впритирку, он откроется. Потом тарань!',
    'Weich haarscharf aus, dann ist er offen. Danach rammen!',
    'Dodge at the last moment to open him up. Then ram!'
  ),
  waveHint: t('Удар барабана: {B} на каждую волну', 'Trommelschlag: {B} bei jeder Welle', 'Drum hit: {B} on every wave'),
  // The runner under the bridge: its stages and what each of them teaches.
  stages: [
    t('Съезд', 'Abfahrt', 'The off-ramp'),
    t('Люди Кая', 'Kais Leute', "Kai's people"),
    t('Трубы', 'Rohre', 'Pipes'),
    t('Шаткий мост', 'Wackelbrücke', 'The shaky bridge'),
    t('Рельс', 'Schiene', 'The rail'),
  ],
  stageHints: [
    t('{B}: прыжок. Жми, когда кольцо сожмётся', '{B}: Sprung. Drück, wenn der Ring sich schließt', '{B}: jump. Press when the ring closes'),
    t('{A}: удар', '{A}: Tritt', '{A}: kick'),
    t('{D}: подкат', '{D}: Rutschen', '{D}: slide'),
    t('{B} на краю трамплина: полёт', '{B} am Rand der Rampe: Flug', '{B} at the edge of the ramp: fly'),
    t('Рельс: {B} и держи. Отпусти в конце', 'Schiene: {B} halten. Am Ende loslassen', 'Rail: hold {B}. Let go at the end'),
  ],
  onBeat: t('Жми в такт: ровно когда кольцо сожмётся', 'Drück im Takt: genau wenn der Ring sich schließt', 'Press on the beat: just as the ring closes'),
  exact: t('ТОЧНО', 'GENAU', 'SPOT ON'),
  early: t('РАНО', 'ZU FRÜH', 'TOO EARLY'),
  late: t('ПОЗДНО', 'ZU SPÄT', 'TOO LATE'),
  clean: t('Чисто!', 'Sauber!', 'Clean!'),
  melody: t('Мелодия', 'Melodie', 'Melody'),
  best: t('Лучшее', 'Bestwert', 'Best'),
  fromStart: t('С самого начала', 'Ganz von vorn', 'From the start'),
  nextStage: t('Следующий уровень', 'Nächstes Level', 'Next level'),
  walkPad: t('Иди стиком, {A}: поговорить или сесть', 'Geh mit dem Stick, {A}: reden oder aufsteigen', 'Walk with the stick, {A}: talk or get on'),
  walkHint: t('Иди стрелками или нажми на место', 'Geh mit den Pfeilen oder tippe auf eine Stelle', 'Walk with the arrows or tap a place'),
  talk: t('Поговорить', 'Reden', 'Talk'),
  ride: t('Сесть и поехать', 'Aufsteigen und losfahren', 'Get on and ride'),
  studio: t('В студию', 'Ins Studio', 'To the studio'),
  roof: t('На крышу к Нике', 'Aufs Dach zu Nika', 'Up to Nika on the roof'),
  closed: t('Закрыто', 'Geschlossen', 'Closed'),
  tapeTitle: t('Какую кассету взять?', 'Welche Kassette nimmst du?', 'Which cassette do you take?'),
  graze: t('Впритирку', 'Haarscharf', 'Close Call'),
  grazeText: t(
    'Уклонение в последний момент сбивает с толку всех вокруг.',
    'Ein Ausweichen im letzten Moment bringt alle ringsum ins Taumeln.',
    'A last-moment dodge throws everyone around you off balance.'
  ),
  ram: t('Таран', 'Rammbock', 'Battering Ram'),
  ramText: t(
    'Удар с газом вдвое сильнее, по Каю и глушилкам в полтора раза.',
    'Rammen mit Vollgas trifft doppelt so hart, Kai und Störsender anderthalbmal.',
    'Ramming at full throttle hits twice as hard. Against Kai and jammers, one and a half times.'
  ),
  harbour: t('Порт Аврора', 'Port Aurora', 'Port Aurora'),
  lastNight: t('Последняя ночь музыки', 'Die letzte Nacht mit Musik', 'The last night of music'),
  climb: t('Подняться на крышу', 'Aufs Dach steigen', 'Climb to the roof'),
  friends: t('С кем едем?', 'Mit wem fährst du?', 'Who is riding with you?'),
  road: t('Какая дорога?', 'Welche Strecke?', 'Which road?'),
  seats: t(
    'Вега: стрелки, {Z} газ, X уклон, C соло. Руслан: WASD, F, G, T. Кира: IJKL, O, P, U. Геймпады подключаются сами.',
    'Vega: Pfeile, {Z} Gas, X ausweichen, C Solo. Ruslan: WASD, F, G, T. Kira: IJKL, O, P, U. Gamepads werden automatisch erkannt.',
    'Vega: arrows, {Z} throttle, X dodge, C Solo. Ruslan: WASD, F, G, T. Kira: IJKL, O, P, U. Gamepads connect by themselves.'
  ),
  won: t('Доехали', 'Geschafft', 'You made it'),
  roads: [
    t('Цепи на шоссе', 'Ketten auf der Autobahn', 'Chains on the highway'),
    t('Ливень', 'Wolkenbruch', 'Cloudburst'),
    t('Глушилка', 'Störsender', 'The jammer'),
    t('Погоня за Искрой', 'Jagd auf Iskra', 'Chasing Iskra'),
    t('Бой с Каем', 'Kampf gegen Kai', 'The fight with Kai'),
  ],
  // Episode two: the test room.
  brawlMenu: t('Эпизод 2, в работе', 'Episode 2, in Arbeit', 'Episode 2, in the works'),
  brawlNote: t('Пробная драка в гардеробе', 'Probekampf in der Garderobe', 'A test fight in the cloakroom'),
  brawlEpisode: t('Эпизод 2. Тихий час', 'Episode 2. Mittagsruhe', 'Episode 2. Nap Time'),
  brawlRoom: t('Гардероб', 'Garderobe', 'Cloakroom'),
  brawlWaves: [
    t('А где сменка?', 'Wo sind die Hausschuhe?', 'Where are your indoor shoes?'),
    t('У нас тихий час', 'Hier ist Mittagsruhe', 'It is nap time in here'),
    t('Без номерка не выдаём', 'Ohne Marke keine Jacke', 'No ticket, no coat'),
    t('Кто здесь топает?', 'Wer trampelt hier?', 'Who is stomping around?'),
    t('Все шестеро к доске!', 'Alle sechs an die Tafel!', 'All six of you, to the board!'),
  ],
  brawlHush: t('тссс!', 'pssst!', 'shhh!'),
  brawlHit: t('{A} в такт: удар включает бас', '{A} im Takt: Dein Schlag ist der Bass', '{A} on the beat: your punch is the bass'),
  brawlDodge: t('Голубое кольцо: уклонись, {B}', 'Blauer Ring: ausweichen mit {B}', 'Blue ring: dodge with {B}'),
  brawlSide: t('Направление и {A}: удар в ту сторону', 'Richtung und {A}: Schlag zu dieser Seite', 'Direction and {A}: strike that way'),
  brawlThrow: t('Четыре удара подряд: бросок', 'Vier Treffer in Folge: Wurf', 'Four hits in a row: a throw'),
  brawlRhythm: t(
    'Не части: одно нажатие на долю, когда кольцо сожмётся',
    'Nicht hämmern: einmal pro Schlag, wenn der Ring sich schließt',
    'No mashing: one press per beat, when the ring closes'
  ),
  brawlAgain: t('Начать комнату заново', 'Raum neu starten', 'Restart this room'),
  brawlDone: t('Гардероб спит', 'Die Garderobe schläft', 'The cloakroom is asleep'),
  brawlHarder: t('Сложнее', 'Schwerer', 'Harder'),
  brawlBass: t('Сыграно баса', 'Bass gespielt', 'Bass played'),
  brawlFlow: t('Долей подряд', 'Schläge in Folge', 'Beats in a row'),
  bass: t('БАС', 'BASS', 'BASS'),
  silentBrawl: t(
    'Громкость упала до нуля. Уклоняйся от голубых колец: это возвращает музыку. Продолжишь с этого же места.',
    'Die Lautstärke ist auf null. Weich den blauen Ringen aus, das bringt die Musik zurück. Es geht an derselben Stelle weiter.',
    'Your volume dropped to zero. Dodge the blue rings to win music back. You go on from the same place.'
  ),
  // The three kinds of tape.
  ranks: [t('Норма', 'Normal', 'Normal'), t('Хром', 'Chrom', 'Chrome'), t('Металл', 'Metall', 'Metal')],
  rankHints: [
    t('Для «Хрома» нужно 75 % баса', 'Für „Chrom“ brauchst du 75 % Bass', 'Chrome needs 75 % of the bass'),
    t('Для «Металла» нужно 92 % и не больше одного пропущенного удара', 'Für „Metall“ brauchst du 92 % und höchstens einen Treffer', 'Metal needs 92 % and no more than one hit taken'),
    t('Лучше кассет не бывает', 'Bessere Kassetten gibt es nicht', 'Tapes do not get better than this'),
  ],
  years: t('Три года спустя', 'Drei Jahre später', 'Three years later'),
  chapterOne: t('Эпизод 1', 'Episode 1', 'Episode 1'),
  kaiRoad: t('Шоссе Кая', 'Kais Autobahn', "Kai's Highway"),
  under: t('Под мостом', 'Unter der Brücke', 'Under the bridge'),
  drumsBack: t('Ударные вернулись', 'Die Drums sind zurück', 'The drums are back'),
  toBe: t('Продолжение следует', 'Fortsetzung folgt', 'To be continued'),
  thanks: t('Конец первого эпизода', 'Ende der ersten Episode', 'End of episode one'),
  goalStudio: t('Кира ждёт у гаража', 'Kira wartet an der Garage', 'Kira is waiting at the garage'),
  goalRide: t('Мотоцикл у гаража. Пора ехать', 'Das Motorrad steht an der Garage. Los geht’s', 'The bike is by the garage. Time to go'),
  goalRoof: t('Ника зовёт на крышу', 'Nika ruft dich aufs Dach', 'Nika is calling you to the roof'),
  perfects: t('Впритирку', 'Haarscharf', 'Close calls'),
  kills: t('Сбито', 'Abgeräumt', 'Knocked out'),
  hits: t('Пропущено', 'Kassiert', 'Hits taken'),
  onward: t('Дальше', 'Weiter', 'Go on'),
  scenes: {
    prologue: t('Пролог. Последний эфир', 'Prolog. Die letzte Sendung', 'Prologue. The last broadcast'),
    base: t('Квартал 89', 'Block 89', 'Block 89'),
    highway: t('Шоссе Кая', 'Kais Autobahn', "Kai's Highway"),
    under: t('Под мостом', 'Unter der Brücke', 'Under the bridge'),
    kai: t('Бой с Каем', 'Kampf gegen Kai', 'The fight with Kai'),
    evening: t('Вечер на крыше', 'Abend auf dem Dach', 'Evening on the roof'),
  },
} as const
