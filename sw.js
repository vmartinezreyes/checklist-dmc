const C='chk-dmc-5b5189d3', REV='Rev. 30';
const ASSETS=['./manifest.webmanifest','./icon-192.png','./icon-512.png'];
/* instala la versión nueva: index.html se baja sin caché y se verifica que sea la misma versión que este service worker */
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(C);
  await c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})));
  let r=await fetch('./index.html',{cache:'reload'}), t=r.ok?await r.clone().text():'';
  if(!t.includes(C)){r=await fetch('./index.html?v='+C,{cache:'reload'}); t=r.ok?await r.clone().text():'';}
  if(!t.includes(C)) throw new Error('index.html todavía no es la versión '+C);
  await c.put('./index.html',r.clone()); await c.put('./',r);
})());self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('chk-dmc-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('message',e=>{if(e.data==='ver'&&e.ports&&e.ports[0]) e.ports[0].postMessage({ver:C,rev:REV}); else if(e.data==='skip') self.skipWaiting();});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url); if(u.origin!==location.origin) return;
  const nav=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
  e.respondWith(caches.open(C).then(async c=>{
    const hit=nav?await c.match('./index.html'):await c.match(r,{ignoreSearch:true});
    if(hit){if(!nav) e.waitUntil(fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic') return c.put(r,res);}).catch(()=>{})); return hit;}
    try{return await fetch(r);}catch(err){return Response.error();}
  }));
});
