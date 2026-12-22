// Konspekt PRO — oflayn işləmək üçün
const V='kp-v74';
const SHELL=['./','index.html','app.css','ui.css','ui.js','ui-a.woff2','ui-b.woff2','main.js','app.js','reader.js','widgets-hw.js','widgets-sw.js','widgets-inf.js','widgets-l1.js','widgets-l2.js','widgets-l5.js','widgets-l6.js','widgets-l10.js','widgets-p1.js','widgets-p2.js','widgets-p3.js','widgets-p4.js','xl.js','widgets-x9.js','widgets-x9b.js','live.js','py.js','widgets-py.js','sinaq.js','db.js','config.js','manifest.webmanifest','logo-192.png','logo-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  const mine=u.origin===location.origin, sdk=u.hostname==='www.gstatic.com'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(!mine&&!sdk)return; // Firebase sorğularına toxunmuruq
  // əvvəl internet, yoxdursa yaddaş (yeniliklər dərhal çatsın)
  e.respondWith(fetch(e.request,mine?{cache:'no-cache'}:{}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
