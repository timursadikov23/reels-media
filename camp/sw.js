/* без интернета: открытые раньше уроки берутся из памяти устройства; лежат они там зашифрованными */
const C="in2-v1";
const SH=["./","index.html","gate.js","gate.css","fflate.js","icon.svg","k.json","app.bin","f/latin.woff2","f/ext.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(SH.map(f=>c.match(f).then(h=>h||c.add(new Request(f,{cache:"no-cache"}))).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
const put=async(r,q)=>{if(r.ok){const c=await caches.open(C);await c.put(q,r.clone());if(/\/x\//.test(q.url)){const b=q.url.split("?")[0];for(const k of await c.keys())if(k.url.split("?")[0]===b&&k.url!==q.url)c.delete(k)}}return r};
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;const key=new Request(u.href.split("#")[0]);
 if(/\/x\//.test(u.pathname)||/\/f\//.test(u.pathname))return e.respondWith(caches.match(key).then(h=>h||fetch(q).then(r=>put(r,key))));
 e.respondWith((async()=>{const old=await caches.match(key);const net=fetch(q,{cache:"no-cache"}).then(r=>put(r,key));if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])})())});
