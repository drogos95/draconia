import {step79} from './rules.js'

const base=Deno.env.get('SUPABASE_URL')
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type','Access-Control-Allow-Methods':'OPTIONS,POST','Access-Control-Max-Age':'600','Cache-Control':'no-store'}
const reply=(data,status=200)=>Response.json(data,{headers,status})
// Only a committed frame can feed a rapid follow-up. Never answer a read,
// migration, prompt or editor from memory. Every success requires the same
// database revision check, even on a warm worker, after rechecking Auth.
const recent=new Map()
const rapid=/^actions\/(?:attack|fire|shield|potion|art[012]|cover78|forest|hunt|work|buyPotion)\/0$/
function remember(id,rev,frame){
 recent.delete(id)
 if(!frame.state?.united127||frame.state.night126||frame.create||frame.reborn||frame.heir13)return
 // Serialize before redaction. step79 mutates its input, so don't share objects.
 const json=JSON.stringify(frame)
 if(json.length>64000)return
 if(recent.size>=32)recent.delete(recent.keys().next().value)
 recent.set(id,{rev,json,expires:Date.now()+30000})
}
async function rpc(args,endpoint='roads_frame'){
 const response=await fetch(base+'/rest/v1/rpc/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify(args)})
 const data=await response.json()
 if(!response.ok)throw Object.assign(Error(data.message),{throttled:data.message==='slow'&&response.status>=400&&response.status<500})
 return data
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST')return reply({},405)
 const auth=req.headers.get('Authorization')
 if(!auth?.startsWith('Bearer '))return reply({},401)
 try{
  const raw=await req.text()
  if(raw.length>4096)return reply({},413)
  const body=JSON.parse(raw)
  if(!body||typeof body.cmd!=='string'||body.cmd.length>120||!Number.isSafeInteger(body.rev)||
   Object.keys(body).some(k=>!['cmd','rev','identity','confirmed','values','via'].includes(k)))return reply({},400)
  if(body.cmd==='navigate129'&&!body.via)return reply({},400)
  if('via' in body&&(!body.cmd||body.cmd==='rebirth110'||body.cmd.startsWith('heir13:')||
   !Array.isArray(body.via)||!body.via.length||body.via.length>6||
   body.via.some(k=>typeof k!=='string'||k.length>64)))return reply({},400)
  // The Auth server verifies the access token. No caller-supplied account ID.
  const user=await fetch(base+'/auth/v1/user',{headers:{apikey:Deno.env.get('SUPABASE_ANON_KEY'),Authorization:auth}})
  if(!user.ok)return reply({},401)
  const {id}=await user.json()
  if(!id)return reply({},401)
  // Accounts are server-only. No upload or client-provided import is accepted.
  if(body.cmd==='unite127')return reply({message:'changed'},409)
  const open=()=>rpc({owner_id:id},'roads_unite127')
  const last=recent.get(id)
  recent.delete(id)
  // step79 replays every link from the committed frame. Even a warm route
  // authenticates above and commits with the same revision check below.
  const warm=last&&body.rev===last.rev&&last.expires>Date.now()&&rapid.test(body.cmd)
  const saved=warm?{rev:last.rev,frame:JSON.parse(last.json)}:await open()
  // First access hydrates transient UI fields from the locked server copy.
  // Actions from an old open tab must refresh before continuing.
  const migrated=saved.frame?.migrating128===true
  if(body.cmd&&(migrated||!saved.frame||body.rev!==saved.rev||saved.frame.state?.night126))return reply({stale:true})
  if(saved.frame?.state?.identityPending129===true&&body.cmd&&body.cmd!=='identity')return reply({stale:true})
  const heir=/^heir13:([1-9][0-9]{0,8})$/.exec(body.cmd)
  const reborn=body.cmd==='rebirth110'||!!heir
  if(reborn&&(body.confirmed!==true||!(saved.frame.state.k>=200)))return reply({stale:true})
  // A timer can earn gold and stock before the first click. Publish that tick
  // with the same optimistic lock as an action, before exposing the balance.
  const economy=h=>JSON.stringify([h.g,h.b,h.held110?.b,h.deposit129,h.deposit130,h.grain,h.herbs,h.stock114,h.cash,h.branches?.map(x=>x?.cash),h.day])
  const prior=!body.cmd&&saved.frame?.state?.united127&&!saved.frame.state.night126?economy(saved.frame.state):null
  if(migrated){
   const current=saved.frame.state
   if(current?.united127!==true||current.night126)throw Error('changed')
   const seed=step79(null,{cmd:'',approved127:current})
   for(const key of ['g','k','l','sex70','r','c']){
    if(seed.state[key]!==current[key])throw Error('changed')
   }
   if((seed.state.b||seed.state.held110?.b||0)!==(current.b||current.held110?.b||0))throw Error('changed')
   saved.frame=seed
  }
  let next
  try{next=reborn?step79(null,{cmd:''}):step79(saved.frame,body)}
  catch(err){
   // No state may be returned from a warm calculation without a CAS.
   if(warm&&err.question)return reply({stale:true})
   throw err
  }
  if(reborn){
   // Keep the purse and deposit once, using the verified prior state only.
   next.state.g=saved.frame.state.g
   next.state.b=saved.frame.state.b??0
   if(saved.frame.state.deposit130)next.state.deposit130=saved.frame.state.deposit130
   // Paid holdings, the collection and supplies follow the family, never the combat
   // loadout, guards or progression flags. ranks110 parks locked holdings.
   for(const k of ['property','garden','mineLv','pitHand','pitDay','farmHand','pens','beds','harvest',
    'jewels140','kit180','shards','wagonLevel','wagonTrip','made','runes']){
    if(Object.hasOwn(saved.frame.state,k))next.state[k]=saved.frame.state[k]
   }
   // Pass down each artifact at its own level. A new heir chooses their loadout.
   if(next.state.jewels140||next.state.kit180)next.state.jewels140={...next.state.jewels140,worn:Array(8).fill(-1)}
   delete next.state.ledger130
   next.state.deposit129=saved.frame.state.deposit129===true
   // The common warehouse and paid branches outlive a campaign reset.
   for(const k of ['smith','brewXP','cookXP','farmXP','tradeXP','huntXP','minerXP127','stock114','herbs','grain','ownWood114','firstGrain','firstHerbs','united127',
    'branches','inCity','innPublic127','house','host','bio','pool','tav','tavAt','cash','guests','renown','rate','inHall','inStaff','inMenu','inTips','inMeals','inCosts','inTaper143','inSteps','stays','served','carried','qualityPay','recipe','logo','markup','cupCredit','cupSold','cupGross','poolDay']){
    if(Object.hasOwn(saved.frame.state,k))next.state[k]=saved.frame.state[k]
   }
   for(const k of Object.keys(saved.frame.state))if(/^label[0-9]+$/.test(k))next.state[k]=saved.frame.state[k]
   next.reborn=true;next.create=!heir;if(heir)next.heir13=Number(heir[1])}
  let rev=saved.rev
  if(migrated||body.cmd||!saved.frame||prior!==null&&prior!==economy(next.state)){
   const write=()=>rpc({owner_id:id,expected:saved.rev,next_frame:next})
   try{rev=await write()}catch(err){
    // Only the explicit database throttle guarantees no commit took place.
    if(!err.throttled)throw err
    await new Promise(done=>setTimeout(done,110))
    rev=await write()
   }
   if(!reborn&&!migrated&&saved.frame)remember(id,rev,next)
  }
  if(heir||!saved.frame){
   const current=await open()
   if(heir&&current.rev!==rev)return reply({stale:true})
   rev=current.rev
   Object.assign(next,current.frame)
  }
  // Hide the face-down deck from the browser.
  const pairs=next.state.pairsGame
  if(pairs)pairs.deck=pairs.deck.map((v,i)=>pairs.found&(1<<v)||i===pairs.first||i===pairs.second?v:-1)
  const runes=next.state.runesGame
  if(runes){
   let lights=511
   for(let i=0;i<9;i++)if(runes.solution&(1<<i))for(let j=0;j<9;j++)
    if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)lights^=1<<j
   runes.lights=lights;delete runes.solution
  }
  const hunt=next.state.hobbyRounds[4],herbs=next.state.hobbyRounds[5]
  if(hunt){
   hunt.distances=Array.from({length:16},(_,i)=>hunt.dug&(1<<i)?Math.abs(i%4-hunt.hidden%4)+Math.abs((i>>2)-(hunt.hidden>>2)):null)
   delete hunt.hidden
  }
  if(herbs&&!herbs.preview)delete herbs.flowers
  return reply({rev,state:next.state,view:next.view,create:next.create||!saved.frame})
 }catch(e){
  if(['changed','married127','range127'].includes(e.message))return reply({message:e.message},409)
  if(e.question)return reply({question:e.question})
  if(e.throttled)return reply({slow:true})
  if(e.message==='stale'||e.message==='invalid action')return reply({stale:true})
  console.error('guard',e.name,e.stack?.split('\n')[1])
  return reply({message:'guard'},503)
 }
})
