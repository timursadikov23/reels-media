self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const n of await caches.keys()){const c=await caches.open(n);for(const k of await c.keys())if(k.url.startsWith(self.registration.scope))await c.delete(k)}await self.registration.unregister();for(const w of await self.clients.matchAll({type:"window"}))w.navigate(w.url)})()));
