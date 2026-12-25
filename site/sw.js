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
// Only the creation screen is required to start offline. The remaining
// scenes are cached on use or by explicit request from Settings.
const starter=[
 "/assets/3059b163de510aee53fc7d7386eb37e9a0e97e7cef17d6f0efbe162d7e8bd66d.webp",
 "/assets/73a8472d91acbaed9440aea3daf662606b246c3229a3542e23e8a40e156ce04d.webp",
 "/assets/766fd6b6aca9103fc8baf6fcd8ddf6cf4ef6dfe5edcd2249f7088eb6fa08f36a.webp",
 "/assets/dabe9dce0a7bceae2bf936434bab02b3846dddb84c907d73f4d2b4ac1ac20ffb.webp",
 "/assets/f473fe89bf9e6b4f0c868c61d6b0436ba727df83addff1111f2f18574e4a114f.webp"
].filter(path=>pictures.has(path))
const inflight=new Map()
async function scene(path,cache,previous){
 if(!inflight.has(path)){
  const req=(async()=>{
   let r=previous&&await previous.match(path)
   if(!await intact(path,r)){
    r=await fetch(path,{cache:'force-cache',priority:'low'})
    if(!await intact(path,r)){
     r=await fetch(path,{cache:'reload',priority:'low'})
     if(!await intact(path,r))throw Error('Incomplete game artwork')
    }
   }
   await cache.put(path,r.clone())
   return r
  })().finally(()=>inflight.delete(path))
  inflight.set(path,req)
 }
 return (await inflight.get(path)).clone()
}
async function progress130(client,download=false,initial=false){
 const cache=await bucket(artKey)
 const set=initial?starter:[...pictures]
 const known=new Set((await cache.keys()).map(req=>new URL(req.url).pathname))
 const missing=set.filter(path=>!known.has(path))
 let have=set.length-missing.length,failed=0
 const notify=state=>client?.postMessage({art130:state,have,total:set.length})
 if(!download||!missing.length)return notify('ready')
 const legacy=(await caches.keys()).filter(id=>id!==version&&id.startsWith('draconia-site-')).pop()
 const previous=legacy&&await caches.open(legacy)
 notify('busy')
 async function fill(){
  while(missing.length){
   const path=missing.pop()
   try{await scene(path,cache,previous);have++;notify('busy')}
   catch(err){if(initial)throw err;failed++}
  }
 }
 await Promise.all(Array.from({length:Math.min(missing.length,3)},fill))
 notify(failed?'retry':'ready')
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await bucket(version)
 await cache.addAll([...shell].map(path=>new Request(path,{cache:'reload'})))
 await progress130(null,true,true)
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
 if(event.data==='art-load130'||event.data==='art-status130'){
  event.waitUntil(progress130(event.source,event.data==='art-load130').catch(()=>event.source?.postMessage({art130:'error'})))
  return
 }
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
  const hit=await cache.match(root?home:req,{ignoreSearch:true})
  if(hit)return hit
  if(!art)return fetch(req)
  try{return await scene(url.pathname,cache)}
  catch{return fetch(req)}
 })())
})
