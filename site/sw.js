const version='draconia-site-__REV__',paths=__PATHS__
const home=new URL('/',self.location.origin).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(paths.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith('draconia-site-')&&key!==version)await caches.delete(key)
})()))
self.addEventListener('message',event=>{
 if(event.data!=='roads-build')return
 event.waitUntil((async()=>{
  const page=await (await caches.open(version)).match(home)
  if(page)event.source?.postMessage({roadsBuild:version.slice('draconia-site-'.length)})
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const root=req.mode==='navigate'&&['/','/index.html','/play','/play.html','/play/'].includes(url.pathname)
 if(!root&&!paths.includes(url.pathname))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  return await cache.match(root?home:req,{ignoreSearch:true})||fetch(req)
 })())
})
