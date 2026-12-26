// Offline integration test of the handler with fake Auth and transactional storage.
const assert=require('node:assert/strict'),fs=require('node:fs')
const rules=require('./build.cjs').replace('export function','function')
const source=fs.readFileSync(__dirname+'/index.js','utf8').replace(/^import .*$/m,rules.replaceAll('$','$$$$'))
let handle,rev=0,frame=null
const Deno={env:{get:()=>''},serve:f=>handle=f}
async function fetch(url,opts){
 if(url==='/auth/v1/user')return opts.headers.Authorization==='Bearer test'?Response.json({id:'test-player'}):new Response('',{status:401})
 assert(['/rest/v1/rpc/roads_frame','/rest/v1/rpc/roads_unite127'].includes(url))
 const {owner_id,expected,next_frame}=JSON.parse(opts.body)
 assert.equal(owner_id,'test-player')
 if(!next_frame)return Response.json({frame,rev})
 if(expected!==rev)return Response.json({message:'stale'},{status:409})
 frame=next_frame
 if(frame.heir13===7){frame.state.name70='Рута';frame.state.sex70=1;frame.state.c=2;delete frame.heir13}
 return Response.json(++rev)
}
Function('Deno','fetch',source)(Deno,fetch)
const post=(cmd='',args={},token='test')=>handle(new Request('https://game.invalid/',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify({cmd,rev,...args})}))
async function run(cmd,args){
 const v=await (await post(cmd,args)).json()
 assert.equal(v.rev,rev,cmd)
 return v.state
}
;(async()=>{
 assert.equal((await post('',{},'invalid')).status,401)
 assert.equal((await post('',{state:{k:200}})).status,400)
 const first=await run('')
 assert.equal(first.identityPending129,true)
 assert((await (await post('hub64/wild/0')).json()).stale)
 await run('identity',{identity:{sex:1,r:1,c:1,name:''}})
 assert.equal(frame.state.identityPending129,false)
 {
  // A route may contain menu clicks only. The optional action is committed once.
  const origin=frame,start=rev,trade='hub64/trade/0',market='actions/market/0',forge='actions/forge/0',buy='actions/buyPotion/0',back='back/-/0'
  const route=[trade,market,back,back,'hub64/tavern/0','innTabs74/-/1']
  for(const via of [undefined,[],market,[market,42],[...route,back]]){
   assert.equal((await post('navigate129',{via})).status,400)
  }
  for(const via of [[trade,market,buy],[trade,forge,'actions/work/0'],[trade,market,'hub64/tavern/0'],['footer/travel/0']]){
   assert.equal((await (await post('navigate129',{via})).json()).stale,true)
  }
  assert.equal((await (await post(buy,{via:[trade,forge]})).json()).stale,true)
  assert.equal(rev,start)
  assert.equal(frame,origin)
  const menu=await run('navigate129',{via:route})
  assert.equal(rev,start+1)
  assert.deepEqual([menu.place,frame.view.tavern74,frame.view.trail.map(x=>x.place)],['tavern','stories',['square']])
  assert.deepEqual([menu.g,menu.p,menu.turns,menu.jobs],[first.g,first.p,first.turns,first.jobs])
  const order={rev,via:[back,trade,market]}
  const paid=await run(buy,order)
  assert.equal(rev,start+2)
  assert.deepEqual([paid.place,paid.p,paid.turns],['market',first.p+1,first.turns])
  assert(paid.g<first.g)
  assert.equal((await (await post(buy,order)).json()).stale,true)
  assert.deepEqual([rev,frame.state.p,frame.state.g],[start+2,paid.p,paid.g])
  frame=origin;rev=start
  await run(trade)
  await run(market)
  const direct=await run(buy)
  assert.deepEqual([paid.g,paid.p],[direct.g,direct.p])
  frame=origin;rev=start
  console.log('PASS menu replay, atomic potion purchase, invalid routes, locked tabs and stale retries')
 }
 assert.deepEqual([first.g,first.l,first.turns,first.k],[300,1,15,0])
 assert((await (await post('actions/dragon/0')).json()).stale)
 assert((await (await post('identity',{identity:{sex:1,r:5,c:0,name:''}})).json()).stale)
 assert.equal((await run('identity',{identity:{sex:1,r:1,c:1,name:''}})).r,1)
 await run('hub64/trade/0')
 await run('actions/forge/0')
 const old=rev
 await Promise.all([post('actions/work/0'),post('actions/work/0')])
 assert.equal(rev,old+1)
 assert.equal(frame.state.jobs,4)
 for(let i=0;i<4;i++)await run('actions/work/0')
 assert((await (await post('actions/work/0')).json()).stale)
 await run('back/-/0')
 await run('actions/market/0')
 const gold=frame.state.g
 assert((await run('actions/buyPotion/0')).g<gold)
 await run('back/-/0')
 await run('back/-/0')
 await run('hub64/wild/0')
 const hero=await run('actions/forest/0')
 assert.equal(hero.turns,14)
 assert.deepEqual((await run('')).e,hero.e)
 if(hero.e)await run('actions/attack/0')
 assert((await (await post('rebirth110',{confirmed:true})).json()).stale)
 Object.assign(frame.state,{k:0,property:3,b:200,tav:1,tavAt:Date.now(),wagonLevel:2,w:4,a:3,beds:[null,null,null,{i:0,end:Date.now()+5000}]})
 const held=await run('')
 assert.deepEqual([held.property,held.b,held.tav,held.wagonLevel,held.w,held.a],[0,0,0,0,1,1])
 frame.state=JSON.parse(JSON.stringify(held))
 const again=await run('')
 assert.deepEqual(again.held110,held.held110)
 frame.state.k=10
 const waiting=await run('')
 assert(waiting.property<3)
 assert.equal(waiting.held110.property,3)
 frame.state=JSON.parse(JSON.stringify(waiting))
 frame.state.k=16
 const unlocked=await run('')
 assert.deepEqual([unlocked.property,unlocked.b,unlocked.tav,unlocked.wagonLevel,unlocked.beds[3].i],[3,200,1,2,0])
 frame.state.k=200
 assert((await (await post('rebirth110')).json()).stale)
 const purse=frame.state.g,deposit=frame.state.b
 const fresh=await run('rebirth110',{confirmed:true})
 assert.deepEqual([fresh.g,fresh.b],[purse,deposit])
 assert.equal(fresh.k,0);assert.equal(fresh.l,1);assert.equal(fresh.turns,15)
 assert((await (await post('heir13:7',{confirmed:true})).json()).stale)
 await run('identity',{identity:{sex:0,r:0,c:0,name:''}})
 frame.state.k=200;frame.state.g=4397;frame.state.b=131
 assert((await (await post('heir13:7')).json()).stale)
 const heir=await run('heir13:7',{confirmed:true})
 assert.deepEqual([heir.g,heir.b],[4397,131])
 assert.deepEqual([heir.name70,heir.sex70,heir.c,heir.l,heir.k,heir.turns],['Рута',1,2,1,0,15])
 await run('identity',{identity:{sex:1,r:0,c:2,name:'Рута'}})
 // Pre-1.6.2 online frames have only three pet XP slots.
 Object.assign(frame.state,{place:'crew',beacons:1,famXP:[2,6,11],familiar:0,road15:null})
 assert.equal((await run('actions/pet3/0')).familiar,3)
 assert.equal(frame.look.friend15,4)
 await run('actions/pet3/0')
 assert.equal(frame.look.friend15,null)
 await run('actions/pet0/0')
 assert.equal(frame.look.friend15,5)
 await run('actions/pet3/0')
 assert.deepEqual(frame.state.famXP,[2,6,11,0,0,0,0])
 {
  const saved=structuredClone(frame),baseRev=rev
  try{
   frame.state.road15={chapter:3,pet:0,trials:0,care:0}
   const care='actions/petCare132_3_'+frame.state.day+'/0'
   assert.equal((await run(care)).road15.care,1)
   await run('')
   assert((await (await post(care)).json()).stale)
   assert.equal(frame.state.road15.care,1)
   await run('footer/square/0')
   Object.assign(frame.state,{k:14,fort:1,vault:100,clanName:'Авалон',club:0,holds:[0,0,0,0,0],sieges:[0,0,0,0,0],sigil:0,tint:0,clanOrders:1})
   // Early solo forts did not store per-city arrays.
   delete frame.state.holds; delete frame.state.sieges
   await run('hub64/leisure/0');await run('actions/seals/0')
   assert((await (await post('actions/clanGift/0')).json()).stale)
   await run('footer/square/0')
   assert.equal((await run('hub64/legacy132/0')).room,'legacy132')
   assert.equal((await run('')).vault,100)
   assert.deepEqual(frame.state.holds,[0,0,0,0,0])
   assert.deepEqual(frame.state.sieges,[0,0,0,0,0])
   assert.equal((await run('back/-/0')).place,'square')
   console.log('PASS pet care in the crew, legacy fort reconnect and separation from guilds')
  }finally{frame=saved;rev=baseRev}
 }
 await run('footer/hero/0')
 assert((await (await post('actions/camp162/0')).json()).stale)
 await run('footer/square/0')
 {
  const saved=structuredClone(frame),baseRev=rev
  try{
   Object.assign(frame.state,{turns:0,turnAt164:Date.now(),k:10,peak:15,property:1,
    road15:{chapter:6,home:2,before:0,page:'camp'}})
   await run('hub64/pastime/0')
   assert(frame.view.table)
   await run('')
   for(const path of ['road15','freeestate','journeyrecognize','journeyplot']){
    assert.equal((await (await post('tabletop/'+path+'/0')).json()).stale,true,path)
   }
   assert.equal((await run('tabletop/cardPairs/0')).pairsGame.deck.length,12)
   await run('tabletop/tableClose/0')
   await run('path62/saga/0')
   await run('actions/camp162/0')
   await run('')
   assert.equal((await run('tabletop/journeyrecognize/0')).road15.before,undefined)
   assert.equal((await run('tabletop/journeyexit/0')).place,'tasks')
   console.log('PASS Guard restores games separately from home, rejects removed links and keeps rebirth in the journal')
  }finally{frame=saved;rev=baseRev}
 }
 await run('hub64/estate/0')
 assert((await (await post('actions/camp162/0')).json()).stale)
 await run('footer/square/0')
 await run('path62/saga/0')
 await run('actions/camp162/0')
 assert(frame.view.table)
 assert.equal(frame.look.camp15,0)
 assert.equal(frame.look.tier118,0)
 if(frame.state.road15.page==='camp')await run('tabletop/journeyplot/0')
 assert.equal((await run('tabletop/journeywheel/0')).road15.chapter,1)
 await run('tabletop/journeyexit/0')
 assert.equal(frame.view.table,false)
 assert.equal(frame.state.place,'tasks')
 Object.assign(frame.state,{k:6,l:9,r:5,c:1,beacons:5,familiar:2,property:2})
 const beforeLogs127=frame.state.stock114?.[0]||0
 Object.assign(frame.state.road15,{home:5,build:7})
 await run('actions/camp162/0')
 assert.deepEqual([frame.look.camp15,frame.look.tier118,frame.look.friend15],[3,6,3])
 assert((await (await post('tabletop/journeybuild/0')).json()).stale)
 assert((await (await post('tabletop/journeyvillage118/0')).json()).stale)
 await run('tabletop/journeyexit/0')
 await run('footer/square/0');await run('hub64/estate/0')
 const order=k=>'actions/estate127_village'+k+'_'+frame.state.day+'/0'
 assert((await (await post(order('Gather'))).json()).stale)
 await run('actions/domain113/0')
 const loaded=await run(order('Gather'))
 assert.equal(loaded.road15.village118.stock,2)
 assert((await (await post(order('Gather'))).json()).stale)
 frame.state.road15.village118.day--
 await run(order('Invite'))
 frame.state.road15.village118.day--
 const cash=frame.state.g
 assert.equal((await run(order('Trade'))).g,cash+2)
 assert((await (await post(order('Trade'))).json()).stale)
 frame.state.k=18
 await run('back/-/0')
 assert.equal(frame.look.tier118,13)
 assert.equal(frame.state.road15.build,0)
 assert.equal(frame.state.stock114[0],beforeLogs127+70)
 console.log('PASS settlement, veteran, repeated orders and fortress restoration')
 Object.assign(frame.state,{l:1,k:3,r:0,dead:false,e:null})
 const asRace=(r,lineage121)=>post('identity',{identity:{sex:0,r,lineage121,c:1,name:''}})
 assert((await (await asRace(4,17)).json()).stale)
 assert((await (await asRace(3,17)).json()).stale)
 // 1.23 primary choices still use their original family in saves and profiles.
 async function rejectRace(r,id,c=1){
  const before=rev,saved=frame
  const reply=await post('identity',{identity:{sex:0,r,lineage121:id,c,name:''}})
  assert.equal((await reply.json()).stale,true,'unexpected race edit '+r+'/'+id)
  assert.equal(rev,before)
  assert.equal(frame,saved)
 }
 // A client on the previous version cannot choose a suspended race.
 const paused=[[4,6],[3,7],[0,8],[2,10],[0,11],[1,12],[4,13],[5,14],[5,15],[3,16],[3,17]]
 for(const [r,id] of paused){
  Object.assign(frame.state,{k:35,l:1,r})
  await rejectRace(r,id)
  Object.assign(frame.state,{lineage121:id,h:900,l:6})
  const {g,b,turns}=frame.state
  const saved=await run('')
  assert.deepEqual([saved.r,saved.k,saved.l,saved.g,saved.b,saved.turns,saved.pausedLineage124],[r,35,6,g,b,turns,id])
  assert(!('lineage121' in saved))
  assert(saved.h>0&&saved.h<900)
  const renamed=await run('identity',{identity:{sex:0,r,c:frame.state.c,name:'Крук'}})
  assert.equal(renamed.pausedLineage124,id)
  assert.equal(frame.look.race,r)
  assert(!('lineage121' in frame.look))
  await rejectRace(r,id)
 }
 console.log('PASS 11 suspended races rejected by server, existing heroes keep progress and public family portraits')
 Object.assign(frame.state,{r:0,l:2,k:0})
 await rejectRace(1,undefined)
 frame.state.l=1;frame.state.identityPending129=true
 await rejectRace(3,undefined)
 assert.equal((await (await asRace(1)).json()).state.r,1)
 for(const [r,id,need,alternate] of [[0,18,3,8],[1,9,7,12]]){
  Object.assign(frame.state,{l:1,k:need-1,identityPending129:true})
  await rejectRace(r,id)
  frame.state.k=need
  await rejectRace(1-r,id)
  await rejectRace(id,undefined)
  await rejectRace(r,String(id))
  const selected=await run('identity',{identity:{sex:1,r,lineage121:id,c:1,name:'Рута'}})
  assert.deepEqual([selected.r,selected.lineage121,frame.look.race,frame.look.lineage121],[r,id,r,id])
  assert.equal((await run('')).lineage121,id)
  // Changing race or class is blocked after confirmation, whatever the level.
  Object.assign(frame.state,{l:6,k:35})
  await rejectRace(r,alternate)
  await rejectRace(1-r,r===0?9:18)
  await rejectRace(r,id,2)
  const renamed=await run('identity',{identity:{sex:0,r,c:1,name:'Крук'}})
  assert.deepEqual([renamed.name70,renamed.lineage121,frame.look.lineage121],['Крук',id,id])
  frame.state.l=5
  await rejectRace(r,alternate)
  await rejectRace(1-r,r===0?9:18)
  assert.equal((await (await asRace(r,id)).json()).state.lineage121,id)
  if(id===18)assert.equal((await run('identity',{identity:{sex:0,r,c:1,name:'Крук'}})).lineage121,id)
  await rejectRace(r,null)
  frame.state.l=1;frame.state.identityPending129=true
  const base=await run('identity',{identity:{sex:0,r,c:1,name:'',lineage121:null}})
  assert.deepEqual([base.r,frame.look.race],[r,r])
  assert(!('lineage121' in base)&&!('lineage121' in frame.look))
 }
 console.log('PASS Elir and Dark Elf thresholds, family, reconnect, level 5/6 locks and base portraits')
 console.log('PASS auth, state isolation, actions, race locks, CAS, forge limits, shop, forest, reconnect')
 // Compare the same opener in three races at identical rolls. Reloading cannot
 // refresh a spent opener or manufacture a Shadow step.
 {
  const saved=structuredClone(frame),baseRev=rev,random=Math.random
  try{
   Math.random=()=>.30
   const playStep=async(r,lineage121)=>{
    frame=structuredClone(saved)
    Object.assign(frame.state,{l:1,k:7,m:3,h:56,peak:15,r,lineage121,c:2,place:'wild',zone:0,
     guard:0,dead:false,e:{type:'wolf',h:500,full:500,round115:0}})
    const after=await run('actions/art2/0')
    assert.equal(after.e.shadowWait,2)
    assert.equal(after.m,3)
    const again=await run('')
    assert(again.e.struck)
    assert.equal(again.e.h,after.e.h)
    assert.equal((await (await post('actions/art2/0')).json()).stale,true)
    const next=await run('actions/attack/0')
    return [500-after.e.h,after.e.h-next.e.h,after.e.crit]
   }
   const normal=await playStep(5,null),dark=await playStep(1,9),orc=await playStep(3,null)
   assert.deepEqual(dark,[normal[0]+13+9,normal[1]+9,true])
   assert.deepEqual(orc,[normal[0]+4,normal[1]+4,false])
  }finally{Math.random=random;frame=saved;rev=baseRev}
  console.log('PASS Guard dark elf rogue, opener and crit vs vampire and orc, stale Step after reconnect')
 }
 // Reconnect before and after an elf's first non-fire strike in the same fight.
 frame.state.l=1;frame.state.identityPending129=true
 await run('identity',{identity:{sex:0,r:1,c:0,name:'',lineage121:null}})
 Object.assign(frame.state,{l:1,k:0,m:3,h:35,place:'wild',zone:0,e:{type:'wolf',h:500,full:500,round115:0}})
 assert.equal((await run('actions/fire/0')).m,2)
 assert.equal((await run('')).e.usedMagic16,true)
 assert.equal((await run('actions/attack/0')).m,3)
 assert.equal((await run('')).e.refund125,true)
 assert.equal((await run('actions/fire/0')).m,2)
 assert.equal((await run('actions/attack/0')).m,2)
 console.log('PASS elf mana returns only once across reconnects in one server fight')
 const resume=structuredClone(frame)
 Object.assign(frame.state,{united127:true,held110:{},k:8,day:Math.floor(Date.now()/14400000)-1,g:110,b:0,e:null,farmHand:true,property:2,grain:12,herbs:3})
 const prev=rev
 const firstRead=await run('')
 assert.equal(firstRead.g,140);assert.equal(frame.state.g,140)
 assert.equal(rev,prev+1)
 assert.equal((await run('')).grain,firstRead.grain);assert.equal(frame.state.g,140)
 assert.equal(rev,prev+1);frame=resume
 console.log('PASS daily production saved before exchange access and awarded only once')
 // Account loading may see the sleep token but mutations must wait for wake.
 assert.equal((await post('unite127',{rev:82,confirmed:true,approved127:{g:200}})).status,400)
 assert.equal((await post('unite127',{rev:82,confirmed:true})).status,409)
 const before128=structuredClone(frame)
 const at=Date.now(),base128={...frame.state,place:'tavern',zone:0,inCity:0,held110:{},g:165,b:72,e:null,k:8,l:7,r:0,sex70:1,c:0,stock114:[32,0,0,0,0,0,0],queue114:[],united127:true,
  tav:3,house:"М'ята",cash:74,tavAt:at,branches:[null,{tav:4,house:'Берег',cash:38,tavAt:at,renown:87},null,null,null],innPublic127:{0:"М'ята",1:"Берег"}}
 frame={state:base128,migrating128:true,view:{},look:{}}
 const old128=rev
 assert((await (await post('actions/attack/0')).json()).stale)
 assert.equal(rev,old128)
 const arrived=await run('')
 assert(!frame.migrating128);assert.equal(rev,old128+1)
 assert.deepEqual([arrived.g,arrived.b,arrived.k,arrived.sex70,arrived.stock114[0]],[165,72,8,1,32])
 assert.deepEqual([arrived.tav,arrived.cash,arrived.house,arrived.branches[1].tav,arrived.branches[1].house,arrived.branches[1].renown,arrived.branches[1].cash],[3,74,"М'ята",4,'Берег',87,38])
 await run('');assert.equal(rev,old128+1)
 console.log('PASS one-time server hydration, old action blocked and both inns, upgrades, gold and deposit preserved')
 frame=before128
 frame.state.night126=56
 const sleeping=rev
 assert.equal((await run('')).night126,56)
 assert((await (await post('actions/attack/0')).json()).stale)
 assert((await (await post('rebirth110',{confirmed:true})).json()).stale)
 assert.equal(rev,sleeping)
 console.log('PASS sleeping accounts can reconnect but not play or reset until awake')
})()
