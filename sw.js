const CACHE='posture-shell-v3';self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./app.js','./logo.png','./icon-192.png','./icon-512.png','./manifest.webmanifest']).then(()=>self.skipWaiting()))));self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(CACHE).then(cache=>cache.match(e.request)).then(r=>r||fetch(e.request)))});

self.addEventListener('activate', e=>e.waitUntil(self.clients.claim()));
