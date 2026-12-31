/*
 * Offline support.
 * - The page itself: network first, so visitors with a connection always get the latest version.
 *   The saved copy is used when the network fails, is too slow, or returns another page
 *   (airplane and hotel Wi-Fi answer with their own sign-in page).
 * - Files under assets/ have a content hash in their name and never change: cache first.
 * It never reloads an open page, so an update cannot interrupt a running simulation.
 */
const CACHE = 'bina_bina';
const PAGE = new URL('./', self.registration.scope).href;
const MAX_WAIT_MS = 3000;

/** Downloads the page and makes sure it really is this app. */
async function fetchPage() {
  const response = await fetch(PAGE, { cache: 'no-cache' });
  const html = await response.clone().text();
  if (!response.ok || !html.includes('<div id="root">')) throw new Error('Not the app page');
  return response;
}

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
  const saved = await caches.match(PAGE);
  const latest = fetchPage();
  // Keeps downloading in the background even if the saved copy is shown first.
  event.waitUntil(latest.then((response) => savePage(response.clone())).catch(() => {}));
  if (!saved) return latest;
  const timeout = new Promise((resolve) => setTimeout(() => resolve(saved), MAX_WAIT_MS));
  return Promise.race([latest, timeout]).catch(() => saved);
}

self.addEventListener('install', (event) => {
  event.waitUntil(fetchPage().then(savePage));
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
