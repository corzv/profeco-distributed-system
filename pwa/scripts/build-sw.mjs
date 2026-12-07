import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const root = new URL('../dist/', import.meta.url);
async function files(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(e => e.isDirectory()
    ? files(new URL(`${e.name}/`, directory), `${prefix}${e.name}/`)
    : [`/${prefix}${e.name}`]))).flat();
}
const assets = (await files(root)).filter(f => f !== '/sw.js');
const hash = createHash('sha256');
for (const asset of assets.sort()) hash.update(await readFile(new URL(`.${asset}`, root)));
const cache = `profeco-shell-${hash.digest('hex').slice(0, 12)}`;
await writeFile(new URL('sw.js', root), `
const CACHE = ${JSON.stringify(cache)};
const ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('profeco-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('push', e => {
  e.waitUntil(self.registration.showNotification('Profeco', {
    body: 'Tienes una nueva notificación. Inicia sesión para consultarla.',
    icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'profeco-nuevo-aviso',
    data: { url: '/#avisos' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async windows => {
    const target = new URL('/#avisos', self.location.origin).href;
    for (const client of windows) {
      if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
        await client.navigate(target); return client.focus();
      }
    }
    return self.clients.openWindow(target);
  }));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/notificaciones/')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => r.ok ? r : caches.match('/index.html')).catch(() => caches.match('/index.html')));
  } else if (ASSETS.includes(url.pathname)) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
  }
});
`);
console.log(`Service worker generado: ${cache}, ${assets.length} archivos.`);
