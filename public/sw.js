const CACHE='skillproof-static-apps1';
const scope=new URL(self.registration.scope);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['offline.html','manifest.webmanifest','app-icon-192.png','app-icon-256.png','app-icon-512.png'].map(x=>new URL(x,scope).href))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('skillproof-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||u.pathname.includes('/api/')||r.headers.has('authorization'))return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match(new URL('offline.html',scope).href)));return}
 const path=u.pathname.slice(scope.pathname.length);
 if(!/^(assets\/[A-Za-z0-9_-]+-[A-Za-z0-9_-]{6,}\.(js|css|woff2|svg|png)|app-icon-(192|256|512)\.png|manifest\.webmanifest)$/.test(path)||u.search)return;
 e.respondWith(caches.open(CACHE).then(async c=>{const existing=await c.match(r);if(existing)return existing;const response=await fetch(r);if(response.ok&&!response.redirected&&response.type==='basic'&&!/no-store|private/i.test(response.headers.get('cache-control')||''))await c.put(r,response.clone());return response}))
});
