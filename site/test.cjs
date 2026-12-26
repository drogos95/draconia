const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/site/index.html','utf8')
const [raw,code]=html.split('<script id="builtin" type="application/json">')[1].split('</script><script>')
const app=JSON.parse(raw)
const handlers={}
const origin='https://example.invalid'
const self={location:{origin},addEventListener:(name,f)=>handlers[name]=f,skipWaiting(){},clients:{claim(){}}}
let paths=[]
const urlOf=req=>new URL(typeof req==='string'?req:req.url,origin)
const cache={
 addAll(reqs){paths.push(...reqs.map(r=>urlOf(r).pathname))},
 match(url){return typeof url==='string'?url:url.url}
}
let missing=0,invalid=false
const content=new Map()
const art={
 keys:async()=>[...content.keys()].map(path=>({url:origin+path})),
 match:async req=>content.get(urlOf(req).pathname),
 put:(path,response)=>{content.set(path,response);paths.push(path)},
 delete:req=>content.delete(urlOf(req).pathname)
}
let opens=0
const caches={open:async id=>{opens++;return id==='draconia-art-v1'?art:cache},keys:async()=>[]}
const fetch=async (path,init)=>{
 assert.equal(init.priority,'low')
 missing++
 return new Response(invalid?'bad asset':fs.readFileSync('dist/site'+path))
}
vm.runInNewContext(fs.readFileSync('dist/site/sw.js','utf8'),{self,caches,URL,crypto,fetch,Request:class{constructor(p){this.url=origin+p}}})
async function test(){
 const install=()=>new Promise(resolve=>handlers.install({waitUntil:resolve}))
 await install()
 const pictures=Object.values(app.assets)
 const preloaded=content.size
 assert.equal(preloaded,5)
 assert.equal(missing,preloaded)
 assert(preloaded<pictures.length)
 let report
 const artCall=data=>new Promise(resolve=>handlers.message({data,source:{postMessage:m=>report=m},waitUntil:resolve}))
 await artCall('art-status130')
 assert.equal(report.have,preloaded)
 const later=pictures.find(p=>!content.has(p))
 const lazy=()=>new Promise(resolve=>handlers.fetch({request:{url:origin+later,method:'GET'},respondWith:resolve}))
 assert.equal((await lazy()).status,200)
 assert.equal(content.size,preloaded+1)
 await lazy();assert.equal(missing,preloaded+1)
 await artCall('art-load130')
 assert.equal(report.art130,'ready')
 assert.equal(missing,pictures.length)
 assert.equal(content.size,pictures.length)
 const [sample]=pictures
 const getArt=()=>new Promise(resolve=>handlers.fetch({request:{url:origin+sample,method:'GET'},respondWith:resolve}))
 assert.equal(await getArt(),content.get(sample))
 assert.equal(await getArt(),content.get(sample))
 assert.equal(opens,2)
 missing=0
 await install()
 assert.equal(missing,0)
 content.delete(sample)
 invalid=true
 await artCall('art-load130')
 assert.equal(report.art130,'retry')
 assert.equal(content.size,pictures.length-1)
 invalid=false;missing=0
 await artCall('art-load130')
 assert.equal(report.art130,'ready')
 assert.equal(missing,1)
 assert.equal(content.size,pictures.length)
 console.log('PASS offline art reuse, retry after interrupted install, integrity and recovery')
 paths=[...new Set(paths)]
 for(const p of paths)assert(fs.statSync('dist/site'+(p==='/'?'/index.html':p)).isFile())
 for(const p of Object.values(app.assets))assert(paths.includes(p))
 assert.equal(await new Promise(resolve=>handlers.fetch({request:{url:origin+'/?start',method:'GET',mode:'navigate'},respondWith:resolve})),origin+'/')
 assert.equal(fs.readFileSync('dist/site/play.html','utf8'),html)
 assert.equal(await new Promise(resolve=>handlers.fetch({request:{url:origin+'/play',method:'GET',mode:'navigate'},respondWith:resolve})),origin+'/')
 let announced
 await new Promise(resolve=>handlers.message({data:'roads-build',source:{postMessage:m=>announced=m.roadsBuild},waitUntil:resolve}))
 assert.match(announced,/^[a-f0-9]{64}$/)
 assert(html.includes(announced))
 for(const req of [{method:'POST',url:origin},{method:'GET',url:'https://example.com/'}])handlers.fetch({request:req,respondWith:()=>assert.fail('unexpected cache')})
 async function boot(initial={},mockFetch){
  const stub=JSON.parse(fs.readFileSync('test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
  const storage={...initial,getItem(k){return this[k]??null},setItem(k,v){this[k]=v}}
  // Multiple subscribers share the online event (session and presence).
  const events={}
  const context=vm.createContext({events,fetch:mockFetch,require,crypto,TextEncoder,TextDecoder,atob,btoa,AbortController,setTimeout:()=>{},clearTimeout,matchMedia:()=>({matches:false}),navigator:{},storageMock:storage})
  const run=x=>vm.runInContext(x,context)
  run(stub.replace('localStorage={setItem(){}}','localStorage=storageMock').split('const window=')[0]+'globalThis.window=globalThis;window.localStorage=storageMock;window.addEventListener=(name,fn)=>{const previous=events[name];events[name]=(...args)=>{previous?.(...args);fn(...args)}};E.prototype.prepend=function(x){this.children.unshift(x)};document.open=()=>{};document.close=()=>{};document.body=new E;document.readyState="complete"')
  const get=id=>run("document.getElementById('"+id+"')")
  run('E.prototype.showModal=function(){this.open=true};E.prototype.close=function(){this.open=false}')
  get('builtin').textContent=raw
  run('document').write=s=>{assert(s.includes('rel="manifest"'));assert(!s.includes('@@'));run(s.split('<script>')[1].split('</script>')[0])}
  await run(code.split('</script>')[0])
  return {storage,run,get}
 }
 const {storage,run,get}=await boot()
 assert.equal(get('create70').open,true)
 assert.equal(run('document.body.textContent'),undefined)
 assert.equal(run('document.documentElement.lang'),'uk')
 assert.equal(JSON.parse(storage.road13).l,1)
 assert.equal(get('service').firstChild.firstChild.textContent,'На головний екран')
 assert.equal(typeof get('gate67').onclick,'function')
 assert.equal(run('typeof Roads.canRefresh'),'function')
 assert.equal(run('s.e={};Roads.canRefresh()'),false)
 assert.equal(run('s.e=null;moving=true;Roads.canRefresh()'),false)
 assert.equal(run('moving=false;Roads.canRefresh()'),true)
 assert.equal(run('accountSave176=()=>{};Roads.canRefresh()'),false)
 // No real accounts, network or timers. Reconnect after a failed refresh,
 // handle an expired access token once and reboot from the rotated token.
 let rotations=0,queries=0
 const state={...JSON.parse(storage.road13),sex70:1,club:4,clubXP:[1,2,3,4,5]}
 const api=async(url,req)=>{
  const data=JSON.parse(req.body)
  if(url.includes('grant_type=refresh_token')){
   if(++rotations===1)return Response.json({},{status:503})
   return Response.json({access_token:'a'+rotations,refresh_token:'r'+rotations,expires_at:Date.now()/1000+3600})
  }
  if(data.op==='info')return ++queries===1?Response.json({},{status:401}):Response.json({name:'Tester',id:123})
  if(url.endsWith('/roads_hero176'))return Response.json({source:'campaign',rev:2})
  if(url.split('?')[0].endsWith('/roads-guard')){
   assert.equal(data.cmd,'')
   return Response.json({state:{...state,united127:true},rev:12,view:{"trail":[],"navGroup":"city","editingPath":null,"open78":"","log60":false,"expanded60":-1,"target":null,"visiting":null,"reply":"","playing":false,"rumorIndex":0,"gateOpen":-1,"clanOpen":false,"affairOpen66":-1,"projectOpen64":false,"bookOpen64":false,"tavern74":"","office74":"","innZone74":-1,"bagPage77":"gear","openBed":-1,"richSeed":false,"barnOpen":false,"priceOrigin":-1,"pricesOpen":false,"priceHere":-1,"wagonOpen":false,"wagonTarget":-1,"wagonQty":1,"wagonGuard":-1,"wagonOrigin":-1,"pubExpanded":false,"ledger60":-1,"festOpen":"","confirm55":-1,"familyOpen":false,"naming":false,"draft56":"","residentPage":"","residentIndex":-1,"wrong54":-1,"journal":[],"table79":-1,"editor79":null,"fields":false,"table":false,"hint":-1}})
  }
  return Response.json({})
 }
 const tick=()=>new Promise(resolve=>setImmediate(resolve))
 const online=await boot({roadsSession69:JSON.stringify({id:'fixture',token:'r1'})},api)
 await tick()
 assert.equal(JSON.parse(online.storage.roadsSession69).token,'r1')
 online.run('const select117=document.querySelector;document.querySelector=k=>k==="dialog[open]"?null:select117(k);events.online()');await tick()
 assert.equal(JSON.parse(online.storage.roadsSession69).token,'r3')
 assert.equal(online.run('s.club'),4)
 assert.match(online.get('gate67').textContent,/Tester/)
 const again=await boot({roadsSession69:online.storage.roadsSession69},api)
 await tick()
 assert.equal(JSON.parse(again.storage.roadsSession69).token,'r4')
 assert.equal(again.run('s.club'),4)
 assert.match(again.get('gate67').textContent,/Tester/)
 console.log('PASS reconnect, 401 retry, token rotation, guild and account reload')
 // Both early 1.35 autosaves and new parent-based records survive a reload.
 const traveller={...state,k:18,beacons:5,g:15237,l:10,place:'caravans135',room:'',wagonLevel:2}
 const first=await boot({road13:JSON.stringify(traveller)})
 assert.equal(first.run('s.place'),'caravans135')
 assert.equal(first.run('Roads.canRefresh()'),true)
 assert.equal(JSON.parse(first.storage.road13).place,'trade')
 assert.equal(JSON.parse(first.storage.road13).caravanOpen135,true)
 const resumed=await boot({road13:first.storage.road13})
 assert.equal(resumed.run('s.place'),'caravans135')
 assert.equal(resumed.run('s.g'),15237)
 assert.equal(resumed.run('s.k'),18)
 assert.equal(resumed.run('s.wagonLevel'),2)
 resumed.run("openPage('trade');saveRoads()")
 assert.equal(JSON.parse(resumed.storage.road13).caravanOpen135,undefined)
 assert.equal((await boot({road13:resumed.storage.road13})).run('s.place'),'trade')
 for(const place of ['adventures135','caravans135']){
  const novice=await boot({road13:JSON.stringify({...state,k:0,place,room:'',g:412})})
  assert.equal(novice.run('s.place'),'square')
  assert.equal(novice.run('s.g'),412)
 }
 console.log('PASS guest caravan, legacy and current saves, exit, gated and online-only locations')
 // A saved hero must survive a fresh boot with every attainable appearance.
 for(let tier=0;tier<=7;tier++){
  run("Object.assign(s,{k:200,l:15,g:5000,w:0,a:0,place:'hero',lookw:0,looka:0})")
  run("equip('w',"+tier+");equip('a',"+tier+");Roads.save(s,1)")
  const saved=JSON.parse(storage.road13)
  assert.deepEqual([saved.lookw,saved.looka],[tier,tier])
  const next=await boot({road13:storage.road13})
  const read=()=>JSON.parse(next.run('JSON.stringify([s.k,s.l,s.w,s.a,s.g])'))
  assert.deepEqual(read(),[200,15,tier,tier,saved.g])
  next.run('s.g++;Roads.save(s,1)')
  assert.equal(JSON.parse(next.storage.road13).g,saved.g+1)
 }
 for(const value of [-1,8,2.5,'7']){
  const raw=JSON.stringify({...JSON.parse(storage.road13),lookw:value})
  const invalid=await boot({road13:raw})
  assert.equal(invalid.run('s.k'),0)
  assert.equal(invalid.storage.road13,raw)
 }
 console.log('PASS reload, wallet and autosave for tiers 0–7, invalid records preserved')
 console.log('PASS site bootstrap, Ukrainian, service controls, saved game, offline routes, cache files',paths.length)
}
test().catch(e=>{console.error(e);process.exitCode=1})
