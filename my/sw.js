// Tayb Meals client app: opens without internet (last seen screen) and shows notifications. Scope /my/ only.
const C = 'tayb-my-v2';
const SHELL = ['/my/', '/my/app.css', '/my/app.js', '/my/native.js', '/images/logo.png', '/images/app-icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('tayb-my-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' && u.pathname === '/my/' ? '/my/' : SHELL.includes(u.pathname) ? u.pathname : '';
  if (!key) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(C).then((c) => c.put(key, copy)); } return r; }).catch(() => caches.match(key)));
});
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  e.waitUntil(self.registration.showNotification(d.title || 'Tayb Meals', { body: d.body || '', icon: '/images/app-icon-192.png', badge: '/images/app-icon-192.png', data: { url: d.url || '/my/' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/my/', location.origin);
  const to = url.origin === location.origin && url.pathname.startsWith('/my/') ? url.href : location.origin + '/my/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => {
    const w = l.find((c) => new URL(c.url).pathname.startsWith('/my/'));
    if (w) { w.postMessage({ open: to }); return w.focus(); }
    return self.clients.openWindow(to);
  }));
});
