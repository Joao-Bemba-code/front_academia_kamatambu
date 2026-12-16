// Service Worker para notificações no aparelho (Web Push).
// Recebe a notificação enviada pela API e mostra-a mesmo com o site fechado.

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch (e) {
    data = { title: 'Academia Kamatambu', body: event.data ? event.data.text() : '' }
  }

  const title = data.title || 'Academia Kamatambu'
  const options = {
    icon: '/logo-aeupa.svg',
    badge: '/logo-aeupa.svg',
    tag: data.tag || undefined,
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: data.url || '/dashboard/home' },
  }

  event.waitUntil(self.registration.showNotification(title, { ...options, body: data.body || '' }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = (event.notification.data && event.notification.data.url) || '/dashboard/home'
  const destino = new URL(url, self.location.origin)

  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    let painel = null
    let outra = null
    for (const client of list) {
      try {
        const cUrl = new URL(client.url)
        if (cUrl.origin !== self.location.origin) continue
        if (cUrl.pathname.startsWith('/dashboard')) painel = client
        else if (!outra) outra = client
      } catch (e) { /* ignora */ }
    }

    if (painel) {
      await painel.focus()
      // Se o painel já está na aba certa, só foca.
      try {
        const atual = new URL(painel.url)
        if (atual.pathname === destino.pathname && atual.searchParams.get('tab') === destino.searchParams.get('tab')) {
          return
        }
      } catch (e) { /* ignora */ }
      // Abre a aba certa directamente no painel.
      try {
        const nav = await painel.navigate(destino.href)
        if (nav) return
      } catch (e) { /* ignora */ }
      try {
        painel.postMessage({ type: 'navigate', tab: destino.searchParams.get('tab') })
        return
      } catch (e) { /* ignora */ }
    }

    if (outra) {
      await outra.focus()
      try {
        const nav = await outra.navigate(destino.href)
        if (nav) return
      } catch (e) { /* ignora */ }
    }

    await self.clients.openWindow(destino.href)
  })())
})
