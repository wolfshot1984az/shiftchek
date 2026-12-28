const V='shiftcheck-v10',F=['./','./index.html','./manifest.json','./drugs.js','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))))});
// Web Push (برای مرحله‌ی سرور): payload = {title, body, bed}
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={body:e.data&&e.data.text()}}
e.waitUntil(self.registration.showNotification(d.title||'شیفت‌چک',{body:d.body||'دستور جدید',icon:'./icons/icon-192.png',tag:'sc-'+(d.bed||'order'),dir:'rtl',lang:'fa',vibrate:[200,100,200],data:{url:'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w.length?w[0].focus():clients.openWindow('./')))});
