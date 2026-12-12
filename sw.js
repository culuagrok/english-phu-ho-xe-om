/* Cache offline tối giản. Luôn tăng VERSION cùng lúc với ?v= trong index.html. */
var VERSION = "9";
var CACHE = "ehpxo-v" + VERSION;
var ASSETS = [
  "./",
  "./index.html",
  "./favicon.svg?v=" + VERSION,
  "./phu-ho.svg?v=" + VERSION,
  "./xe-om.svg?v=" + VERSION,
  "./town.svg?v=" + VERSION,
  "./manifest.webmanifest",
  "./css/style.css?v=" + VERSION,
  "./data/phu-ho.js?v=" + VERSION,
  "./data/xe-om.js?v=" + VERSION,
  "./js/icons.js?v=" + VERSION,
  "./js/speech.js?v=" + VERSION,
  "./js/storage.js?v=" + VERSION,
  "./js/app.js?v=" + VERSION
];

// Chỉ tải gói 3D khi người học yêu cầu trong Cài đặt.
var WORLD = [
  "./3d/", "./3d/style.css?v=6", "./3d/app.js?v=6", "./3d/kit.js?v=6",
  "./3d/worlds.js?v=6", "./3d/quests.js?v=6", "./3d/vendor/three.module.min.js"
];
self.addEventListener("message", function (e) {
  if (e.data !== "save-3d" || !e.ports[0]) return;
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(WORLD);
  }).then(function () {
    e.ports[0].postMessage(true);
  }).catch(function () {
    e.ports[0].postMessage(false);
  }));
});

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (k) {
          return k === CACHE || !/^ehpxo-v\d+$/.test(k) ? null : caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.href.startsWith(self.registration.scope)) return;
  var path = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (req.mode === "navigate") {
    var world = path === "3d/" || path === "3d/index.html";
    if (!world && path && path !== "index.html") return;
    e.respondWith(fetch(req).catch(function () {
      return caches.match(world ? "./3d/" : "./index.html", { cacheName: CACHE });
    }));
    return;
  }

  e.respondWith(
    caches.match(req, { cacheName: CACHE }).then(function (cached) {
      return cached || fetch(req);
    })
  );
});
