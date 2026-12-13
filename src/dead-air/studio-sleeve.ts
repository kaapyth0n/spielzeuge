// Four original FM sleeves. Kept in a separate image document so drawing the
// meters above the transport never reflows all the windows in the skyline.
type Art = 'salt' | 'platform' | 'redline' | 'synth'
type Random = () => number
const ink = '#100f30'
const moon = '#fff6b8'
const cyan = '#8affef'
const hot = '#ff3169'
const many = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const path = (d: string, c: string, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`
const wire = (d: string, c: string, w = 1, o = 1) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`
const rect = (x: number, y: number, w: number, h: number, c: string, o = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${o}"/>`
const disc = (x: number, y: number, r: number, c: string, o = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`
const gradient = (id: string, ...colors: string[]) =>
  `<linearGradient id="${id}" x2="0" y2="1">${colors
    .map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`)
    .join('')}</linearGradient>`
const lamp = (x: number, y: number, c: string, r = 4) =>
  disc(x, y, r * 3, c, 0.15) +
  disc(x, y, r * 1.6, c, 0.38) +
  disc(x, y, r, c) +
  disc(x, y, r * 0.54, 'white') +
  rect(x - r * 8, y - r * 0.15, r * 16, r * 0.3, c, 0.7)
const windows = (x: number, y: number, n: number, pitch: number, w: number, h: number, c: string) =>
  many(n, (i) => rect(x + i * pitch, y, w, h, c))

function city(rand: Random, y: number, color: string, light: string) {
  let x = -5,
    result = ''
  while (x < 480) {
    const h = Math.round(16 + rand() * 74 + (rand() > 0.84 ? 58 : 0)),
      w = Math.round(9 + rand() * 32)
    result += rect(x, y - h, w, h + 1, color) + rect(x + w * 0.6, y - h - 5, w * 0.28, 5, color)
    if (h > 60) result += rect(x + w * 0.74, y - h - 22, 1, 18, color) + disc(x + w * 0.74, y - h - 22, 1.3, hot)
    for (let j = 7; j < h; j += 5)
      if (rand() < 0.4) result += rect(x + 3, y - h + j, (w - 5) * rand(), 1.4, light, rand() * 0.6)
    x += w - 1
  }
  return result
}

function salt(rand: Random) {
  const mirror =
    rect(0, 227, 480, 32, '#753769') +
    many(65, () =>
      rect(rand() * 460, 228 + rand() * 31, 8 + 27 * rand(), 0.5 + rand(), rand() < 0.5 ? hot : moon, 0.54)
    )
  const lamps = many(5, (i) => {
    const s = [0.12, 0.21, 0.38, 0.7, 1.35][i]
    return (
      `<g transform="translate(${225 - s * 186} ${224 + 58 * s}) scale(${s})">` +
      path('M-3 0L-1-190H4L6 0ZM0-191L57-217H82V-212H60L3-182Z', ink) +
      wire('M2-190L57-210', cyan, 1.4) +
      lamp(73, -212, moon, 3) +
      '</g>'
    )
  })
  const tail =
    path('M-15 33L-7-10 48-30 170-46 219-47 284-6 304 4 296 38 245 39 234 28 15 49-6 49Z', ink) +
    path('M-15 25L-5-8 71-24 174-42 177-38 76-19 3-3Z', cyan) +
    path('M72-22L183-44 219-44 270-11Z', '#933968') +
    path('M81-23L182-42 212-42 170-38 135-23Z', hot) +
    path('M146-26L180-39 212-41 253-17Z', ink) +
    path('M-4-1L70-16 258-8 290 2 76-7Z', '#523e74') +
    path('M80-9L80-16 249-10 264-7V-4Z', ink) +
    wire('M80-16L249-10 264-7', hot, 2) +
    path('M35 6L283-1 282 15 34 31Z', '#fb1154', 0.5) +
    many(
      7,
      (i) =>
        rect(45 + i * 13, 5, 10, 14, hot) +
        rect(190 + i * 12, 2, 9, 12, hot) +
        rect(45 + i * 13, 7, 10, 4, moon) +
        rect(190 + i * 12, 4, 9, 3, moon)
    ) +
    rect(141, 11, 36, 13, '#ceb7c9') +
    rect(147, 14, 16, 6, ink) +
    wire('M36 29L278 15', '#9b4b84', 3) +
    lamp(54, 10, '#ffc091', 4) +
    lamp(257, 7, '#ffc091', 4)
  return (
    gradient('sky', '#311442', '#a02c78', '#ff506c', '#fcae63') +
    gradient('sun', '#ffffb0', '#ffda66', '#ff5831') +
    gradient('road', '#5d3b80', '#272451', '#161636') +
    rect(0, 0, 480, 245, 'url(#sky)') +
    many(65, () => disc(rand() * 480, rand() * 117, 0.45 + rand(), moon, rand() * 0.8)) +
    disc(228, 147, 118, '#ffb268', 0.1) +
    disc(228, 147, 106, '#ffa362', 0.18) +
    disc(228, 147, 99, 'url(#sun)') +
    many(10, (i) => rect(129, 116 + i * 10, 198, 1 + i * 0.7, '#ff5868')) +
    path('M0 193L117 159 137 180 190 190 227 206 290 167 330 172 408 119 480 126V242H0Z', '#983468') +
    city(rand, 227, '#622858', moon) +
    mirror +
    path('M0 245L216 222H255L480 258V480H0Z', 'url(#road)') +
    path('M0 240L224 221 0 249ZM252 223L480 242V266Z', ink) +
    wire('M0 250L220 222M257 224L480 270', hot, 4) +
    wire('M0 255L218 223M257 225L480 276', moon, 1.5) +
    path('M36 480L234 226 66 480ZM0 383L230 224 0 356ZM480 438L247 225 480 398Z', '#ffc1b4', 0.74) +
    path('M0 340L228 225 0 310ZM480 319L259 225 480 340ZM480 480H360L252 226Z', hot, 0.8) +
    path('M0 293L218 225 0 273ZM480 353L247 226 480 367Z', cyan) +
    many(47, (i) => {
      const x = rand() * 720 - 100,
        y = 233 + rand() * 240
      return wire(`M236 224L${x} ${y}`, i % 3 ? hot : cyan, 1.5, 0.4)
    }) +
    lamps +
    `<g transform="translate(480 1) scale(-1 1)">${lamps}</g>` +
    wire('M150 306L0 441M365 305L480 418', hot, 34, 0.4) +
    wire('M154 298L0 448M367 302L480 412', '#ffa06e', 5, 0.8) +
    `<g transform="translate(125 301) rotate(-4)">${tail}</g>` +
    many(66, () => wire(`M${rand() * 480} ${rand() * 480}l-9 19`, cyan, 1.1, 0.5)) +
    path('M0 409L134 417 480 389V480H0Z', ink) +
    path('M0 409L121 416 480 389 462 399 126 423 0 412Z', '#dd397a') +
    path('M0 480V438L27 427 156 435 168 480Z', '#5d356a') +
    path('M0 480V445L28 432 150 440 162 480Z', ink) +
    windows(12, 447, 9, 13, 9, 5, hot) +
    path('M35 410L326 356 341 355 328 363 37 416ZM215 389L388 412 412 407 236 384Z', ink) +
    wire('M40 410L323 357', '#e48390', 2)
  )
}

function redline(rand: Random) {
  const boat =
    path('M27 318L49 305 105 316 262 283 370 277 471 328 338 364 105 364Z', ink) +
    path('M53 316L244 289 354 284 309 370 91 352Z', '#a12140') +
    path(
      'M53 315L100 307 113 272 184 255 185 220 205 214 205 169 313 139 428 185 410 221 399 219 391 281 368 296Z',
      ink
    ) +
    path('M199 170L315 137 304 210 210 230Z', '#fd7339') +
    path('M175 230L309 201 398 218 388 237 192 245Z', '#c02637') +
    path('M110 271L296 225 280 282 110 320Z', '#dd3038') +
    path(
      'M110 271L294 225 285 232 109 276ZM180 228L307 199 422 217 410 223 305 208 191 235ZM193 166L315 133 430 183 415 184 312 143 199 174Z',
      moon
    ) +
    `<g transform="translate(113 280) skewY(-14)">${windows(0, 0, 12, 14, 11, 18, ink)}${windows(
      1,
      1,
      12,
      14,
      8,
      7,
      moon
    )}${windows(15, 26, 10, 14, 7, 5, ink)}</g>` +
    `<g transform="translate(203 179) skewY(-15)">${windows(0, 0, 7, 15, 12, 20, ink)}${windows(
      1,
      1,
      7,
      15,
      10,
      5,
      moon
    )}</g>` +
    `<g transform="translate(322 152) skewY(22)">${windows(0, 0, 7, 14, 10, 17, '#e9433c')}${windows(
      0,
      0,
      7,
      14,
      8,
      10,
      moon
    )}</g>` +
    path('M247 299L355 252 473 294 440 349 318 404Z', ink) +
    path('M246 299L356 252 329 397 277 366Z', '#f2413c') +
    path('M287 300L341 277 331 346 300 333Z', '#b02239') +
    path('M229 299L352 245 476 288 473 295 354 255 236 306Z', moon) +
    wire('M240 297L240 282 353 229 461 268 461 284M355 230L355 251M305 251V266M270 268V283M407 251V266', ink, 3) +
    disc(307, 308, 10, ink) +
    disc(382, 310, 11, '#511939') +
    wire('M217 161V82M273 148V30M345 152V92M238 88H308M255 64H289M89 290L180 130 450 294', ink, 4) +
    wire('M195 161L273 49 383 169M277 42L203 128 81 266M274 63L332 120 466 164', ink, 1.8) +
    path('M274 39L222 27 180 36 221 40 242 52 274 48Z', hot) +
    lamp(273, 30, moon) +
    lamp(350, 248, '#fff6b8', 7)
  const foam = many(115, (i) => {
    const x = rand() * 480,
      y = 363 + rand() * 117
    return path(`M${x} ${y}l${(x - 310) * 0.7} ${rand() * 58}l${(310 - x) * 0.2} -17Z`, i % 4 ? moon : hot, 0.8)
  })
  return (
    gradient('sky', '#790f43', '#ec1b4c', '#ff8350') +
    gradient('water', '#642346', ink) +
    rect(0, 0, 480, 330, 'url(#sky)') +
    disc(173, 171, 145, '#ffb259', 0.34) +
    disc(173, 171, 133, moon) +
    many(54, (i) => path(`M${rand() * 470} ${80 + rand() * 200}l-160 -8 128 3Z`, i % 2 ? hot : moon, 0.55)) +
    city(rand, 326, '#98203b', '#ffcf69') +
    rect(0, 317, 480, 163, 'url(#water)') +
    many(56, () => rect(rand() * 440, 316 + rand() * 132, rand() * 128, 2, hot, 0.68)) +
    `<g transform="rotate(-8,234,240)">${boat}</g>` +
    path(
      'M0 312L128 365 184 362 276 400 316 383 328 356 352 373 402 342 449 342 480 299V390L345 418 313 407 218 421 0 347Z',
      moon
    ) +
    foam +
    many(118, (i) => disc(rand() * 480, 321 + rand() * 105, rand() * 3, i % 3 ? moon : hot)) +
    wire('M18 146L69 159 123 143M2 91L33 101 59 92M130 112L142 119 181 110', ink, 4)
  )
}

function platform(rand: Random) {
  const train =
    path('M0 124L217 179Q233 182 242 218L259 337 18 372H0Z', ink) +
    path('M0 152Q18 125 46 132L190 170Q215 174 222 197L239 344 0 390Z', '#155669') +
    path('M0 198L38 176 187 198 201 256 0 256Z', ink) +
    path('M56 185L93 191 90 247 38 247ZM101 191L173 203 183 249H101Z', '#48a9ad') +
    path('M110 248L110 202 174 211 183 249ZM36 247L58 196 80 207 76 247Z', '#195a6a') +
    path('M94 248L121 195 140 199 115 246ZM47 246L79 189 89 190 55 246Z', cyan, 0.45) +
    path('M21 268L201 265 207 288 10 310Z', hot) +
    path('M11 305L208 281V288L10 318Z', moon) +
    wire('M33 176L58 144 201 177 218 258 230 345M199 207L212 264M15 260L213 257', cyan, 2.4, 0.74) +
    `<g transform="translate(230 197) skewY(18)">${windows(0, 0, 4, 14, 8, 55, cyan)}</g>` +
    path('M229 180L335 224 335 317 246 343Z', '#142849') +
    many(7, (i) => rect(240 + 13 * i, 209 + i * 4, 7, 47 - i * 4, moon, 0.95)) +
    path('M228 263H333V274L231 290Z', hot) +
    rect(80, 158, 57, 20, ink) +
    `<text fill="${moon}" font-family="sans-serif" font-weight="bold" font-size="17" x="85" y="174">89.9</text>` +
    lamp(48, 294, moon, 11) +
    lamp(186, 281, moon, 10) +
    lamp(29, 297, '#ff8134', 4) +
    lamp(205, 280, '#ff8134', 4)
  return (
    gradient('sky', '#092044', '#056284', '#6ff4e6', ink) +
    gradient('water', '#257d98', '#142e58', ink) +
    rect(0, 0, 480, 480, 'url(#sky)') +
    many(9, (i) =>
      wire(
        `M${i * 25 - 7} 387 Q${i * 25 - 50} ${-94 + i * 37} 285 ${-34 + i * 27} Q${468 - i * 14} ${-10 + i * 27} ${
          498 - i * 21
        } 370`,
        ink,
        Math.max(3, 14 - i),
        0.65
      )
    ) +
    path('M0 0H480V37L402 22 229 28 16 108 0 165Z', ink) +
    wire('M0 129Q116 -13 460 33M0 174Q210 26 417 48M302 0Q294 104 371 107', ink, 4) +
    many(10, (i) => path(`M${240 + i * 21} 0L${-188 + i * 45} 480H${i * 44 - 118}Z`, cyan, 0.13)) +
    path('M345 268L480 210V350L344 312Z', '#092447') +
    path('M337 310L480 334V370L337 320Z', hot) +
    train +
    rect(0, 338, 480, 142, 'url(#water)') +
    path('M0 345L227 330 0 376ZM244 350L339 312 392 337 330 358Z', cyan, 0.9) +
    many(96, (i) => rect(rand() * 445, 329 + rand() * 166, 13 + rand() * 124, rand() * 2.2, i % 4 ? cyan : hot, 0.52)) +
    many(42, (i) =>
      rect(
        (i % 2 ? 47 : 189) - rand() * 37,
        343 + rand() * 115,
        10 + rand() * 35,
        1 + rand() * 4,
        i % 4 ? moon : hot,
        0.76
      )
    ) +
    path('M338 311L480 324V443L292 354Z', ink) +
    path('M331 325L480 349V371L322 335Z', cyan) +
    path('M438 0H461V329H435ZM398 124H476V134H398Z', ink) +
    wire('M461 0V318', hot, 5) +
    rect(374, 165, 106, 38, ink) +
    rect(374, 166, 105, 4, hot) +
    `<text x="390" y="194" font-size="23" font-family="sans-serif" font-weight="bold" fill="${moon}">M 02</text>` +
    lamp(379, 173, moon, 4) +
    disc(362, 268, 7, ink) +
    path('M354 272L367 270 382 299 368 298 365 320 361 320 362 303 354 318 349 318 353 299 339 299Z', ink) +
    wire('M354 271Q361 258 369 268L375 283M373 298L369 293', hot, 3) +
    many(83, () => disc(rand() * 480, rand() * 340, 0.65 + rand() * 2, cyan, rand() * 0.8))
  )
}

function synth() {
  const reel = (x: number) =>
    disc(x, 236, 99, ink) +
    disc(x, 236, 78, '#4c3153') +
    disc(x, 236, 62, ink) +
    disc(x, 236, 50, moon) +
    disc(x, 236, 41, ink) +
    many(6, (i) => `<g transform="rotate(${i * 60} ${x} 236)">${rect(x - 9, 194, 18, 19, moon)}</g>`)
  return (
    gradient('tape', '#402465', hot, '#ffb777') +
    rect(0, 0, 480, 480, 'url(#tape)') +
    `<g transform="rotate(-13,240,240)">` +
    rect(-80, 55, 640, 390, ink) +
    rect(-70, 83, 620, 287, '#ffdd9e') +
    rect(-70, 175, 620, 187, '#ffa545') +
    many(5, (i) => rect(-70, 215 + i * 26, 624, 20, [hot, '#ad2b58', '#703068', '#42224b', '#15163c'][i])) +
    // Hand-marked oscillator trace on the insert.
    wire('M66 110h175m-178 12h134m-141 11h207', ink, 3, 0.77) +
    wire('M228 115h17l6-14 8 25 6-16 5 5h14', hot, 4) +
    path('M299 95h51v32h-51Z', ink) +
    `<text x="307" y="121" font-size="27" font-family="sans-serif" font-weight="bold" fill="${moon}">B</text>` +
    rect(20, 178, 440, 107, ink) +
    reel(110) +
    reel(370) +
    rect(173, 196, 134, 87, ink) +
    windows(210, 206, 8, 8, 4, 26, cyan) +
    path('M40 452L61 376H430L450 452Z', '#383258') +
    disc(103, 410, 19, ink) +
    disc(379, 410, 19, ink) +
    '</g>'
  )
}

const sleeves: Partial<Record<Art, string>> = {}
export function sleeve(which: Art) {
  let seed = 899
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  return (sleeves[which] ??=
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">${{
        salt,
        redline,
        platform,
        synth,
      }[which](rand)}</svg>`.replace(/(\.\d\d)\d+/g, '$1')
    ))
}
