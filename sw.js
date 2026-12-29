const name='nyilas-v23-family-fixes1',files=['index.html','nyilas.html','sudoku.html','memoria.html','virag.html','icon.png','roka-180.png','roka-192.png','roka-512.png','app.webmanifest','kert.css','art.png','garden.png','pets.png','boards.js','more.js','friends.webp','lang.js','levels.js','ui.js','kert.mp3'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name);
 await c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==name&&(/^nyilas-v\d+(-flowers(-menu|-direct1)?|-fox|-family-fixes1)?$/.test(k)||k==='jatek-v4'))await caches.delete(k);
 const oldPages=await self.clients.matchAll({type:'window'});
 await self.clients.claim();
 void Promise.allSettled(oldPages.filter(p=>p.url.startsWith(self.registration.scope)&&p.visibilityState==='visible').map(p=>p.navigate(p.url)))
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),base=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 const f=u.pathname.slice(base.pathname.length)||'index.html';
 if(files.includes(f))e.respondWith(caches.open(name).then(c=>c.match(f)).then(r=>r||fetch(e.request)))
})
