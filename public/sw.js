const CACHE = 'spielzeuge-v40'

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll([
        './',
        './index.html',
        './domik/',
        './domik/index.html',
        './kvisti/',
        './kvisti/index.html',
        './on-air/',
        './on-air/index.html',
        './dead-air/',
        './devochka/',
        './devochka/index.html',
        './prints/',
        './prints/index.html',
        './kuckuck/',
        './kuckuck/index.html',
        './chunyashka/',
        './chunyashka/index.html',
        './slime-check/',
        './slime-check/index.html',
        './sobachka/',
        './sobachka/index.html',
        './morozhenka/',
        './morozhenka/index.html',
        './pesenki/',
        './pesenki/index.html',
        './bolnica/',
        './bolnica/index.html',
        './puzzles/',
        './puzzles/index.html',
        './loshadka/',
        './loshadka/index.html',
        './tamagochi/',
        './tamagochi/index.html',
        './manifest.webmanifest',
        './icons/app-192.png',
        './icons/app-512.png',
      ]),
    ),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  // Let the browser negotiate byte ranges when streaming a film.
  // Cache.put rejects 206 responses and a cached full body loses seeking.
  if (event.request.headers.has('range')) return
  const url = new URL(event.request.url)
  if (url.origin !== location.origin || url.pathname === '/dead-air/health' || url.pathname === '/kvisti/health') return
  const isDocument =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html')

  if (isDocument) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(event.request, copy))
          return response
        })
        .catch(() => caches.match(event.request)),
    )
    return
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetched = fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(event.request, copy))
          }
          return response
        })
        .catch(() => {
          // A first visit to the shop may be offline. Give VoiceTrack a
          // failed HTTP response so it can fall back without WebKit
          // rejecting respondWith(undefined) for an uncached recording.
          if (!cached && url.pathname.startsWith('/domik/voices/')) return new Response(null, { status: 503 })
          return cached
        })
      return cached ?? fetched
    }),
  )
})
