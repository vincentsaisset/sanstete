// L'ancien site installait un service worker à cette adresse : celui-ci vide son cache et se désinscrit.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) { await caches.delete(key) }
    await self.registration.unregister()
  })())
})
