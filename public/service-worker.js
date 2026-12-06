// Asterismo · service worker
// Páginas: rede primeiro, cache como reserva (o puzzle do dia muda todos os dias).
// Ficheiros estáticos do Next e ícones: cache primeiro (têm hash no nome ou mudam pouco).
const CACHE = 'asterismo-v1'
const PRECACHE = ['/', '/catalogo', '/manifest.json', '/icon.svg', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  const isStatic = url.pathname.startsWith('/_next/static/') || /\.(png|svg|ico|json|woff2?)$/.test(url.pathname)

  if (isStatic) {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()))
        return res
      }))
    )
    return
  }

  // Respostas com redirect (ex. /diario) não podem ser servidas da cache a uma navegação,
  // por isso só guardamos o destino final, com o seu próprio URL.
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then(c => {
            if (!res.redirected) c.put(req, copy)
            else c.put(res.url, new Response(copy.body, { status: copy.status, headers: copy.headers }))
          })
        }
        return res
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('/')))
  )
})
