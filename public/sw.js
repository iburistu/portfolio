// gatsby-plugin-offline left every returning visitor with a service worker
// that serves the old build from cache. This one replaces it, wipes those
// caches and unregisters itself, then reloads open tabs onto the network.
// It handles no fetch events, so it never serves anything itself.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.map((key) => caches.delete(key)))
      await self.registration.unregister()
      const clients = await self.clients.matchAll({ type: 'window' })
      clients.forEach((client) => client.navigate(client.url))
    })()
  )
})
