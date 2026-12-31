/* The deploy workflow replaces "dev" with the commit hash, so every deploy gets a fresh cache. */
const CACHE_VERSION = "dev";
const PREFIX = "happy-little-eggs-";
const CACHE_NAME = PREFIX + CACHE_VERSION;
/* Pal icons get a cache of their own that outlives deploys, so an update never re-downloads them.
   Same name as ICONS in index.html. */
const ICON_CACHE = PREFIX + "icons-v1";
const ICON_HOST = "palworld.wiki.gg";
const APP_SHELL = ["./", "./index.html", "./manifest.json", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL.map((path) => new Request(path, { cache: "reload" })))));
  self.skipWaiting();
});

/* Cache storage is shared by every app on this github.io origin (Horde Play too),
   so only ever delete caches that carry this app's prefix. */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE_NAME && k !== ICON_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

const keep = (request, response) => {
  if (!response.ok && response.type !== "opaque") return;
  const copy = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
};
const own = (request) => caches.open(CACHE_NAME).then((cache) => cache.match(request));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Page loads: newest version when online, saved copy when not. GitHub Pages sends
  // max-age=600, so "no-cache" makes the browser check with the server every time.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then(async (response) => {
          if (response.ok) { keep("./index.html", response); return response; }
          return (await own("./index.html")) || response;
        })
        .catch(() => own("./index.html"))
    );
    return;
  }

  // Pal icons: once saved, never fetched again. The reply is opaque (no CORS), so a bad
  // one can't be spotted here. The page deletes any copy that fails to draw.
  if (url.hostname === ICON_HOST && url.pathname.endsWith("_icon.png")) {
    event.respondWith(
      caches.open(ICON_CACHE).then(async (cache) => {
        const cached = await cache.match(request, { ignoreVary: true });
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok || response.type === "opaque") {
          await cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })
    );
    return;
  }

  // App icons, manifest and web fonts: saved copy first, refreshed in the background.
  if (url.origin === self.location.origin || FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(
      own(request).then((cached) => {
        const fresh = fetch(request).then((response) => { keep(request, response); return response; });
        if (!cached) return fresh;
        fresh.catch(() => {});
        return cached;
      })
    );
  }
});
