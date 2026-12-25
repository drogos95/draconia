const version='draconia-site-__REV__',paths=__PATHS__
const home=new URL('/',self.location.origin).href
// Shells are replaced atomically. A picture belongs to its content hash, so a
// text-only release doesn't need to download or copy the whole gallery.
const artKey='draconia-art-v1'
const pictures=new Set(paths.filter(path=>/^\/assets\/[a-f0-9]{64}\.(webp|jpeg)$/.test(path)))
const shell=new Set(paths.filter(path=>!pictures.has(path)))
// Cache handles only, never player responses or decoded image data.
const handles=new Map()
function bucket(key){
 if(!handles.has(key))handles.set(key,caches.open(key).catch(err=>{handles.delete(key);throw err}))
 return handles.get(key)
}
async function intact(path,r){
 if(!r||r.status!==200)return false
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()))
 return path.slice(8,72)===Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')
}
async function prepareArt(){
 const cache=await bucket(artKey)
 // Reuse images from the previous single-cache installer on the first upgrade.
 const legacy=(await caches.keys()).filter(id=>id!==version&&id.startsWith('draconia-site-')).pop()
 const previous=legacy&&await caches.open(legacy)
 const known=new Set((await cache.keys()).map(req=>new URL(req.url).pathname))
 const missing=[...pictures].filter(path=>!known.has(path))
 async function fill(){
  while(missing.length){
   const path=missing.pop()
   let r=previous&&await previous.match(path)
   if(!await intact(path,r)){
    // Let artwork already loaded by the current screen hit the HTTP cache.
    r=await fetch(path,{cache:'force-cache',priority:'low'})
    if(!await intact(path,r)){
     r=await fetch(path,{cache:'reload',priority:'low'})
     if(!await intact(path,r))throw Error('Incomplete game artwork')
    }
   }
   await cache.put(path,r)
  }
 }
 await Promise.all(Array.from({length:Math.min(missing.length,3)},fill))
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await bucket(version)
 await cache.addAll([...shell].map(path=>new Request(path,{cache:'reload'})))
 await prepareArt()
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith('draconia-site-')&&key!==version)await caches.delete(key)
 // Never purge anything needed by the active build while an update is staging.
 const art=await bucket(artKey)
 for(const req of await art.keys())if(!pictures.has(new URL(req.url).pathname))await art.delete(req)
})()))
self.addEventListener('message',event=>{
 if(event.data!=='roads-build')return
 event.waitUntil((async()=>{
  const page=await (await bucket(version)).match(home)
  if(page)event.source?.postMessage({roadsBuild:version.slice('draconia-site-'.length)})
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin)return
 const root=req.mode==='navigate'&&['/','/index.html','/play','/play.html','/play/'].includes(url.pathname)
 const art=pictures.has(url.pathname)
 if(!root&&!art&&!shell.has(url.pathname))return
 event.respondWith((async()=>{
  const cache=await bucket(art?artKey:version)
  return await cache.match(root?home:req,{ignoreSearch:true})||fetch(req)
 })())
})
