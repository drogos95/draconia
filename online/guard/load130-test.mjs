// node online/guard/load130-test.mjs [path/to/online/guard]
// Single-process burst benchmark. No sockets, real tokens, Auth, or persistent DB.
// Each cohort has fresh fixtures and an empty worker cache. All requests in a
// wave start together. Latencies include the Node event queue and JSON parsing.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
const dir=resolve(process.argv[2]||dirname(fileURLToPath(import.meta.url)))
const rules=(await import(pathToFileURL(resolve(dir,'build.cjs')))).default
const source=readFileSync(resolve(dir,'index.js'),'utf8').replace(/^import .*$/m,()=>rules.replace('export function','function'))
class Clock extends Date{static now(){return Date.UTC(2026,11,26,12)}}
function latency(results){
 const times=results.map(x=>x.ms).sort((a,b)=>a-b)
 const q=p=>Math.round(times[Math.ceil(times.length*p)-1]*10)/10
 return {requests:times.length,p50_ms:q(.5),p95_ms:q(.95)}
}
async function cohort(size){
 const db=new Map(),tokens=new Map()
 let handle,auth=0,committed=0,conflicts=0,reads=0
 const Deno={env:{get:()=>''},serve:fn=>handle=fn}
 async function mock(url,opt){
  if(url==='/auth/v1/user'){
   auth++
   const id=tokens.get(opt.headers.Authorization)
   return id?Response.json({id}):new Response(null,{status:401})
  }
  const {owner_id,expected,next_frame}=JSON.parse(opt.body)
  const row=db.get(owner_id)
  assert.ok(row)
  if(url==='/rest/v1/rpc/roads_unite127'){reads++;return Response.json(row)}
  assert.equal(url,'/rest/v1/rpc/roads_frame')
  if(expected!==row.rev){
   conflicts++
   return Response.json({message:'stale'},{status:409})
  }
  committed++
  row.frame=next_frame
  return Response.json(++row.rev)
 }
 const step=Function('Deno','fetch','Date',source+'\nreturn step79')(Deno,mock,Clock)
 const seed=step(step(null,{cmd:''}),{cmd:'identity',identity:{name:'Ademar',sex:0,r:0,c:0,lineage121:null}})
 const sessions=Array.from({length:size},(_,i)=>{
  const id='local-'+size+'-'+i,token='Bearer fixture-'+i
  tokens.set(token,id)
  const frame=structuredClone(seed)
  Object.assign(frame.state,{k:12,l:12,h:80,zone:0,beacons:5,turns:60,g:1000+i,b:5000+i,
   place:'wild',e:{type:'wolf',h:1,full:20},united127:true,identityPending129:false})
  db.set(id,{rev:1,frame})
  return {id,token}
 })
 function request(session,body){
  return new Request('https://local.invalid/',{method:'POST',headers:{Authorization:session.token,'Content-Type':'application/json'},body:JSON.stringify(body)})
 }
 async function run(requests){
  return Promise.all(requests.map(async req=>{
   const start=performance.now()
   try{
    const response=await handle(req),data=await response.json()
    return {ms:performance.now()-start,status:response.status,stale:data.stale===true,rev:data.rev,g:data.state?.g,b:data.state?.b,enemy:!!data.state?.e}
   }catch(error){return {ms:performance.now()-start,status:0,error:String(error)}}
  }))
 }
 const fights=await run(sessions.map(s=>request(s,{cmd:'actions/attack/0',rev:1})))
 let fightFailures=0,bankFailures=0,stale=0
 sessions.forEach(({id},i)=>{
  const row=db.get(id),v=fights[i],h=row.frame.state
  if(v.status!==200||v.stale||v.rev!==2||row.rev!==2||v.enemy||h.e||v.g!==h.g||v.b!==5000+i||h.b!==v.b)fightFailures++
  // Fixture placement only, outside timed calls. Both bank submits use the
  // same committed revision and the real authoritative transfer command.
  h.place='banking'
 })
 const payments=await run(sessions.flatMap(s=>{
  const body={cmd:'actions/bankPut130/0',rev:2,values:['17']}
  return [request(s,body),request(s,body)]
 }))
 sessions.forEach(({id},i)=>{
  const row=db.get(id),h=row.frame.state,pair=payments.slice(2*i,2*i+2)
  const ok=pair.filter(v=>v.status===200&&v.rev===3&&!v.stale)
  const rejected=pair.filter(v=>v.status===200&&v.stale)
  stale+=rejected.length
  if(ok.length!==1||rejected.length!==1||row.rev!==3||h.g!==fights[i].g-17||h.b!==fights[i].b+17||ok[0].g!==h.g||ok[0].b!==h.b)bankFailures++
 })
 const report={sessions:size,attack:{...latency(fights),failures:fightFailures},depositPair:{...latency(payments),expectedStale:stale,failedPairs:bankFailures},
  unexpectedHTTP:[...fights,...payments].filter(v=>v.status!==200).length,auth,reads,committed,conflicts}
 console.log(JSON.stringify(report))
 if(fightFailures||bankFailures)console.error('first session',fights[0],payments.slice(0,2))
 assert.equal(fightFailures+bankFailures,0)
 assert.equal(auth,size*3)
 assert.equal(committed,size*2)
 assert.equal(stale,size)
 assert.equal(conflicts,size)
}
for(const size of [100,300,1000])await cohort(size)
console.log('PASS isolated HTTP combat and duplicate deposits, one commit per operation')
