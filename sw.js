// Konspekt PRO — sürətli açılış və oflayn iş. Versiya dəyişəndə bütün fayllar birlikdə yenilənir.
const V='kp-v129',EXT='kp-ext';
const SHELL=['index.html','app.css','ui.css','ui.js','ui-a.woff2','ui-b.woff2','ui-c.woff2','main.js','app.js','need.js','reader.js','bank.js','units.js','widgets-hw.js','widgets-sw.js','widgets-inf.js','widgets-l1.js','widgets-l2.js','widgets-l5.js','widgets-l6.js','widgets-l10.js','widgets-p1.js','widgets-p2.js','widgets-p3.js','widgets-p4.js','widgets-p5.js','xl.js','fl.js','widgets-al.js','widgets-os.js','widgets-qr.js','widgets-w8.js','widgets-x9.js','widgets-x9b.js','live.js','yeniil.js','kart.js','kagiz.js','canli.js','py.js','widgets-py.js','sinaq.js','db.js','config.js','manifest.webmanifest','logo-192.png','logo-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==V&&k!==EXT)await caches.delete(k);
  await self.clients.claim();
  for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage({kpv:V});
})()));
self.addEventListener('message',e=>{if(e.data==='kpv')e.source?.postMessage({kpv:V})});
const put=async(n,q,r)=>{if(r.ok)try{await(await caches.open(n)).put(q,r.clone())}catch(e){}return r};
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.origin===location.origin){
    const nav=q.mode==='navigate';
    e.respondWith((async()=>{const c=await caches.open(V),h=await c.match(nav?'index.html':q,{ignoreSearch:true});
      if(h)return h;
      try{const r=await fetch(q);return nav?r:put(V,q,r)}catch(x){return(await c.match('index.html'))||Response.error()}})());
    return;
  }
  // dəyişməyən kənar fayllar (Firebase kitabxanası, şriftlər); Firebase sorğularına toxunmuruq
  if((u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))||u.hostname==='fonts.gstatic.com'||u.hostname==='fonts.googleapis.com')
    e.respondWith((async()=>{const h=await(await caches.open(EXT)).match(q);return h||put(EXT,q,await fetch(q))})());
});
