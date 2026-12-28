// Internet nélkül a mentett változatot adja, internettel a frisset.
const C='jatek-v4';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['index.html','nyilas.html','sudoku.html','memoria.html','icon.png'])))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.mode!=='navigate')return;
 const key=new URL(e.request.url).pathname.split('/').pop()||'index.html';
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,k)))}return r})
  .catch(()=>caches.match(key)))
});
