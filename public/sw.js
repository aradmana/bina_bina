/*
 * Offline support.
 * - The page itself: network first, so visitors with a connection always get the latest version.
 *   The saved copy is used only when the network fails.
 * - Files under assets/ have a content hash in their name and never change: cache first.
 * It never reloads an open page, so an update cannot interrupt a running simulation.
 */
const CACHE = 'bina_bina';
const PAGE = new URL('./', self.registration.scope).href;

/** Saves a new page together with its files, then drops files of older versions. */
async function savePage(response) {
  const html = await response.clone().text();
  const files = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => new URL(m[1], PAGE).href);
  const cache = await caches.open(CACHE);
  const missing = [];
  for (const file of files) if (!(await cache.match(file))) missing.push(file);
  await cache.addAll(missing);
  await cache.put(PAGE, response);
  for (const request of await cache.keys()) {
    if (request.url !== PAGE && !files.includes(request.url)) await cache.delete(request);
  }
}

async function loadPage(event) {
  try {
    const response = await fetch(PAGE, { cache: 'no-cache' });
    if (response.ok) event.waitUntil(savePage(response.clone()).catch(() => {}));
    return response;
  } catch (error) {
    const saved = await caches.match(PAGE);
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(fetch(PAGE, { cache: 'no-cache' }).then(savePage));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(PAGE)) return;
  if (request.mode === 'navigate') {
    event.respondWith(loadPage(event));
  } else {
    event.respondWith(caches.match(request).then((saved) => saved ?? fetch(request)));
  }
});
