/* Держит игру в памяти устройства. Есть сеть: берёт свежую версию, нет сети: сохранённую */
const BOX = 'slime-1', FILES = ['./', 'app.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
addEventListener('install', e => { e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES)).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('slime-') && k !== BOX).map(k => caches.delete(k)))).then(() => clients.claim())); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  e.respondWith((async () => {
    const box = await caches.open(BOX), old = await box.match(key), net = fetch(e.request).then(r => { if (r.ok) box.put(key, r.clone()); return r; });
    if (!old) return net; net.catch(() => {}); return Promise.race([net.catch(() => old), new Promise(ok => setTimeout(() => ok(old), 2500))]);
  })());
});
