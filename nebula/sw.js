// Offline copy for booth mode only (hub.js registers this when the address has ?booth).
// Visitors' phones never install it, and hub.js unregisters any leftover booth worker on
// the regular visitor view so testing ?booth never leaves stale cached videos behind.

const VERSION = '14';
const CACHE = 'nebula-booth-v' + VERSION;
const V = '?v=' + VERSION;
const FILES = [
  './', 'index.html', 'hub.css' + V, 'hub.js' + V, 'config.js' + V, 'clips/clips.js' + V,
  'films/hop-film.mp4' + V, 'films/hop-film.jpg' + V,
  'clips/hop.mp4' + V, 'clips/notebook.mp4' + V, 'clips/mybot.mp4' + V, 'clips/writer.mp4' + V,
  'clips/hop.jpg' + V, 'clips/notebook.jpg' + V, 'clips/mybot.jpg' + V, 'clips/writer.jpg' + V,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(FILES.map((f) => cache.add(f).catch(() => null))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function partial(request, response) {
  const header = request.headers.get('range');
  const match = header && /bytes=(\d+)-(\d*)/.exec(header);
  if (!match) return response;
  const data = await response.arrayBuffer();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), data.byteLength - 1) : data.byteLength - 1;
  return new Response(data.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${data.byteLength}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const isVideo = /\.mp4(\?|$)/.test(request.url);
    if (!isVideo) {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) cache.put(request, fresh.clone());
        return fresh;
      } catch {
        return (await cache.match(request, { ignoreSearch: true })) || Response.error();
      }
    }
    // Video: match the exact versioned URL (?v=...) first so bumped versions always fetch fresh!
    const exact = await cache.match(request.url);
    if (exact) return partial(request, exact);
    try {
      // Fetch full file once to store in cache for offline byte-range playback if online.
      const cleanReq = new Request(request.url, { method: 'GET' });
      const fresh = await fetch(cleanReq);
      if (fresh.ok && fresh.status === 200) {
        await cache.put(request.url, fresh.clone());
        return partial(request, fresh);
      }
      return fetch(request);
    } catch {
      const fallback = await cache.match(request.url, { ignoreSearch: true });
      if (fallback) return partial(request, fallback);
      return Response.error();
    }
  })());
});
