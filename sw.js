const cacheName='posture-shell-guide-mail2';
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(['./','./index.html','./app.js?assessment=4','./guide.js?mail=1','./logo.png','./icon-192.png','./icon-512.png','./manifest.webmanifest'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET' && new URL(event.request.url).origin===location.origin){
  const cache = caches.open(cacheName);
  if (event.request.mode === 'navigate') {
   event.respondWith(fetch(event.request, {cache: 'no-cache'}).catch(async () => {
    const saved = await (await cache).match('./index.html');
    return saved || Response.error();
   }));
   return;
  }
  event.respondWith(cache.then(store => store.match(event.request)).then(hit => hit || fetch(event.request)));
 }
});
