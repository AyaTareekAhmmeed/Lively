// Keeps LIVELY working without internet. It stores the website itself, never what people write in it.
const name = 'lively-light-80779b19'
const files = ["./","quiz.html","bingo.html","challenge.html","friend.html","ar.html","ar-quiz.html","ar-bingo.html","ar-challenge.html","ar-friend.html","manifest.webmanifest","app-301b5415.js","style-073f3b73.css","fredoka-600.woff2","fredoka-700.woff2","nunito-600.woff2","nunito-800.woff2","icon-192.png"]
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) =>
        // Pages are fetched fresh. Everything else was just downloaded by the page itself and is not sent twice.
        cache.addAll(files.map((file) => new Request(file, { cache: /(?:html|\/)$/.test(file) ? 'reload' : 'default' }))),
      )
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('lively-light-') && key !== name).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  const home = new URL('./', self.registration.scope).href
  if (request.mode === 'navigate') {
    // Pages: the newest version first, the saved one when there is no connection.
    event.respondWith(fetch(request).catch(async () => (await caches.match(request)) ?? Response.redirect(home)))
    return
  }
  event.respondWith(
    caches.match(request).then(
      (saved) =>
        saved ??
        fetch(request).then((answer) => {
          if (answer.ok && /\.(?:css|js|png|svg|woff2)$/.test(new URL(request.url).pathname)) {
            const copy = answer.clone()
            event.waitUntil(caches.open(name).then((cache) => cache.put(request, copy)))
          }
          return answer
        }),
    ),
  )
})
