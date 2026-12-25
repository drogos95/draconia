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
const first=await post()
assert.equal(first.create,true)
assert.equal((await post('hub64/wild/0')).stale,true)
assert.equal((await pick(3,0)).stale,true)
const start=rev
const attempts=await Promise.all([pick(2,1,{rev:start}),pick(1,2,{rev:start})])
assert.equal(attempts.filter(v=>v.stale).length,1)
assert.equal(rev,start+1)
assert.equal(frame.state.identityPending129,false)
assert((await pick(0,0)).stale)
assert.equal((await post()).create,false)
Object.assign(frame.state,{k:0,l:15,h:80,x:120,zone:4,beacons:4,place:'wild',turns:4,g:5000,b:1000000,e:{b:true,h:1,type:'ogre'},united127:true})
const victory=await post('actions/attack/0')
assert.equal(victory.create,true)
assert.deepEqual([victory.state.k,victory.state.g,victory.state.b],[1,5020,1000000])
const born=await pick(3,2)
assert.deepEqual([born.state.r,born.state.c,born.state.g,born.state.b],[3,2,5020,1000000])
assert((await pick(0,0)).stale)
now+=4*60*60*1000
const receipt=await post()
assert.equal(receipt.state.b,1050000)
assert.equal(frame.state.b,1050000)
const paidAt=rev
assert.equal((await post()).state.b,1050000)
assert.equal(rev,paidAt)
console.log('PASS Auth/CAS, simultaneous selection, rejection of stale choices, dragon unlock, one-time deposit commit')
