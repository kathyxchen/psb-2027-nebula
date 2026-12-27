// Offline copy for booth mode only (hub.js registers this when the address has ?booth).
// Visitors' phones never install it.
//
// On first load with a connection it stores the page and all five clips. After
// that the booth iPad plays them with no network. Safari asks for video in byte
// ranges, so stored videos are answered with proper 206 partial responses.

// Raise this with `version` in config.js whenever the clips are rebuilt, so the iPad replaces its stored copies.
const CACHE = 'nebula-booth-v2';
const FILES = [
  './', 'index.html', 'hub.css', 'hub.js', 'config.js', 'clips/clips.js',
  'clips/overview.mp4', 'clips/notebook.mp4', 'clips/hop.mp4', 'clips/mybot.mp4', 'clips/writer.mp4',
  'clips/overview.jpg', 'clips/notebook.jpg', 'clips/hop.jpg', 'clips/mybot.jpg', 'clips/writer.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // One missing clip should not stop the rest from being stored.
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
      // Page, script and images: use the network when there is one, so edits show up.
      try {
        const fresh = await fetch(request);
        if (fresh.ok) cache.put(request, fresh.clone());
        return fresh;
      } catch {
        return (await cache.match(request, { ignoreSearch: true })) || Response.error();
      }
    }
    // Video: the stored copy first, whole or as the byte range asked for.
    const stored = await cache.match(request.url, { ignoreSearch: true });
    if (stored) return partial(request, stored);
    return fetch(request);
  })());
});
