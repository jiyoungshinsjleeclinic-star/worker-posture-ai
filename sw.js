const cacheName='posture-shell-guide-v1';
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(['./','./index.html','./app.js?assessment=4','./guide.js','./logo.png','./icon-192.png','./icon-512.png','./manifest.webmanifest'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET' && new URL(event.request.url).origin===location.origin){
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)));
 }
});
