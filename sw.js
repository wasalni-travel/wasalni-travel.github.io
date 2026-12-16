const C='wasalni-v191';
const VER='191';
const seen=new Map();
self.addEventListener('message',e=>{try{
  if(e.data&&e.data.ver&&e.source&&e.source.id)seen.set(e.source.id,String(e.data.ver));
}catch(_){}});
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(
  caches.open(C).then(async c=>{
    let ok=0;
    for(const a of ASSETS){ try{ await c.add(new Request(a,{cache:'reload'})); ok++ }catch(_){ } }
    if(ok<2) throw new Error('precache failed');      /* never take over with an empty cache */
  }).then(()=>self.skipWaiting())
)});
self.addEventListener('activate',e=>{e.waitUntil(
 caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim())
)});
function withTimeout(p,ms){return new Promise(res=>{let done=false;const t=setTimeout(()=>{if(!done){done=true;res(null)}},ms);p.then(v=>{if(!done){done=true;clearTimeout(t);res(v)}}).catch(()=>{if(!done){done=true;clearTimeout(t);res(null)}})})}
async function fromCache(req){
 const hit=await caches.match(req); if(hit)return hit;
 const idx=await caches.match('./index.html');
 if(idx)return idx;
 return new Response('<h1>وصلني</h1><p>مقدرناش نفتح التطبيق من غير نت.</p>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});
}
self.addEventListener('fetch',e=>{
  const nav=e.request.mode==='navigate';
  const u=new URL(e.request.url);
  e.respondWith((async()=>{
    if(e.request.method!=='GET'||(!nav&&u.origin!==location.origin))return fetch(e.request);
    if(nav){
      const r=await withTimeout(fetch(e.request,{cache:'no-store'}),3000);
      if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./index.html',cp));return r}
      return fromCache(e.request);
    }
    const hit=await caches.match(e.request);
    if(hit)return hit;
    try{const r=await fetch(e.request);if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}
    catch(err){return fromCache(e.request)}
  })());
});
