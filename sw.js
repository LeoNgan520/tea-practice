'use strict';
// Bump RELEASE whenever deployed files (including bank.json) change.
const RELEASE = 'ac37272b1ff33f';
const ROOT = self.registration.scope;
const PREFIX = 'cha-study:' + ROOT + ':';
const CACHE = PREFIX + RELEASE;
const FILES = [
  "index.html",
  "manifest.json",
  "bank.json",
  "assets/icon-180.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/tea-table.webp",
  "media/practical-02.webp",
  "media/practical-03.webp",
  "media/practical-04.webp",
  "media/practical-05.webp",
  "media/practical-06.webp",
  "media/practical-07.webp",
  "media/practical-08.webp",
  "media/practical-09.webp",
  "media/practical-11.webp",
  "media/practical-12.webp",
  "media/practical-14.webp",
  "media/practical-15.webp"
];
const INDEX = new URL('index.html', ROOT).href;
const KNOWN = new Set(FILES.map(file => new URL(file, ROOT).href));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await cache.addAll(FILES.map(file => new Request(new URL(file, ROOT), {cache:'reload'})));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'activate-update') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(ROOT)) return;
  const key = url.origin + url.pathname;
  const navigation = event.request.mode === 'navigate' && (key === ROOT || key === INDEX);
  if (!navigation && !KNOWN.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(navigation ? INDEX : key);
    return response || fetch(event.request);
  })());
});