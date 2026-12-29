const CACHE='ai-studyroom-web-651248285fdd';
const PRECACHE=["./", "./index.html", "./style.css", "./app.js", "./data.js", "./offline.js", "./manifest.webmanifest", "./icon.svg", "./assets/1/image2.png", "./assets/1/image3.png", "./assets/1/image4.png", "./assets/2/image1.png", "./assets/3/image1.png", "./assets/3/image2.png", "./assets/4/image1.png", "./assets/4/image2.png", "./assets/6/image1.jpg", "./assets/7/image1.png", "./assets/7/image2.png", "./assets/7/image3.png", "./assets/7/image4.png", "./assets/7/image5.png", "./assets/7/image6.png", "./assets/7/image7.png", "./assets/7/image8.png", "./assets/8/image1.png", "./assets/8/image2.png", "./assets/8/image3.png", "./assets/word-figures/BT phan 1_html_d277efc5.gif"];

self.addEventListener('install',event=>{event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const requests=PRECACHE.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'}));
  await cache.addAll(requests);await self.skipWaiting();
})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k.startsWith('ai-studyroom-web-')&&k!==CACHE);
  await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();
  if(old.length){const pages=await self.clients.matchAll({type:'window'});for(const page of pages){if(page.url.startsWith(self.registration.scope))page.navigate(page.url).catch(()=>{});}}
})());});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
  if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(req.mode==='navigate'){
      try{const res=await fetch(req);if(!res.ok)throw Error('navigation unavailable');await cache.put(req,res.clone());return res;}
      catch{return (await cache.match(req))||(await cache.match('./index.html'));}
    }
    const hit=await cache.match(req);if(hit)return hit;
    const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res;
  })());
});
