// In-memory Auth and CAS storage, never reaches production.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import rulesSource from './build.cjs'
const rules=rulesSource.replace('export function','function')
const index=fs.readFileSync(new URL('./index.js',import.meta.url),'utf8').replace(/^import .*$/m,()=>rules)
let handler,rev=0,frame=null,now=Date.UTC(2026,11,25,12)
class Clock extends Date{static now(){return now}}
const Deno={env:{get:()=>''},serve:fn=>handler=fn}
const db=async(url,opts)=>{
 if(url==='/auth/v1/user')return opts.headers.Authorization==='Bearer ok'?Response.json({id:'test'}):new Response(null,{status:401})
 const {owner_id,expected,next_frame}=JSON.parse(opts.body);assert.equal(owner_id,'test')
 if(url.endsWith('roads_unite127'))return Response.json({rev,frame})
 assert(url.endsWith('roads_frame'))
 if(expected!==rev)return Response.json({message:'stale'},{status:409})
 frame=structuredClone(next_frame);return Response.json(++rev)
}
Function('Deno','fetch','Date',index)(Deno,db,Clock)
const post=async(cmd='',extra={},token='ok')=>(await handler(new Request('https://test.invalid/',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify({cmd,rev,...extra})}))).json()
const pick=(r,c,extra={})=>post('identity',{identity:{r,c,sex:0,name:'Ademar',lineage121:null},...extra})
await post()
await pick(0,0)
Object.assign(frame.state,{k:200,l:15,beacons:5,property:3,b:10000,g:3000,mineLv:2,
 farmHand:true,pitHand:true,garden:2,w:0,a:0,made:2,shards:19,smith:32,wagonLevel:1,
 place:'market',united127:true,zone:0})
await post()
const quote='actions/outfit130_7_0_0_1260/0',before=rev
assert.equal((await post('actions/outfit130_7_0_0_1/0',{confirmed:true})).stale,true)
assert.match((await post(quote)).question,/1260/)
assert.equal(before,rev)
const items=await Promise.all([post(quote,{confirmed:true}),post(quote,{confirmed:true})])
assert.equal(items.filter(v=>v.stale).length,1)
assert.deepEqual([frame.state.w,frame.state.a,frame.state.g,rev],[7,7,1740,before+1])
assert((await post(quote,{confirmed:true})).stale)
assert.equal(frame.state.g,1740)
console.log('PASS set quote, full price, concurrent purchase, outdated quote')
assert((await post('rebirth110')).stale)
const reset=await post('rebirth110',{confirmed:true})
assert(reset.create)
assert.equal(reset.state.g,1740)
const born=await pick(0,1)
assert.deepEqual([born.state.k,born.state.c,born.state.w,born.state.a,born.state.g,born.state.b],[0,1,0,0,1740,0])
assert.equal(born.state.held110.property,3)
assert.equal(born.state.held110.b,10000)
assert.equal(born.state.held110.mineLv,2)
assert.equal(born.state.held110.wagonLevel,1)
assert((await pick(0,0)).stale)
now+=7*86400000
await post()
assert.equal(frame.state.held110.b,10500)
for(const k of [1,3,8,16]){
 frame.state.k=k
 const {state:v}=await post()
 assert.equal(v.b,10500)
 assert.equal(v.property,k===1?1:k===16?3:2)
 assert.equal(v.made,2)
 assert.equal(v.mineLv,k>=3?2:0)
 assert.equal(v.farmHand,k>=3)
 assert.equal(v.pitHand,k>=3)
 assert.equal(v.shards,19)
 assert.equal(v.smith,32)
 assert.equal(v.wagonLevel,k>=8?1:0)
 assert.equal(v.g,1740)
}
console.log('PASS throne departure, held income, single identity and holdings returned at ranks 1/3/8/16')
