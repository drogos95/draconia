// Run with node online/guard/latency130-test.cjs. No live accounts.
const assert=require('node:assert/strict'),fs=require('node:fs')
const rules=require('./build.cjs').replace('export function','function')
const src=fs.readFileSync(__dirname+'/index.js','utf8').replace(/^import .*$/m,()=>rules)
let handle,reads=0,writes=0,auth=0,now=Date.now(),fault='',account='A'
const players=new Map()
const reply=data=>Response.json(data)
const error=message=>Response.json({message},{status:409})
async function backend(url,options){
 if(url==='/auth/v1/user'){
  auth++
  return options.headers.Authorization==='Bearer ok'?reply({id:account}):new Response(null,{status:401})
 }
 const {owner_id,expected,next_frame}=JSON.parse(options.body)
 assert.equal(owner_id,account)
 const p=players.get(owner_id)
 if(url.endsWith('roads_unite127')){reads++;return reply(p)}
 assert(url.endsWith('/roads_frame'));writes++
 if(fault==='slow'||fault==='race'||fault==='busy'){
  if(fault==='race'){p.rev++;p.frame.state.g+=17}
  if(fault!=='busy')fault=''
  return error('slow')
 }
 if(expected!==p.rev)return error('stale')
 p.frame=next_frame;p.rev++
 if(fault==='lost')throw Error('slow') // even this string must not trigger an ambiguous second write
 return reply(p.rev)
}
const Deno={env:{get:()=>''},serve:fn=>handle=fn}
class Clock extends Date{static now(){return now}}
const step=Function('Deno','fetch','Date',src+'\nreturn step79')(Deno,backend,Clock)
for(const [id,g] of [['A',300],['B',900]]){
 const frame=step(null,{cmd:''})
 Object.assign(frame.state,{place:'forge',g,sex70:1,identityPending129:false,united127:true,stock114:[0,0,0,0,0,0,0]})
 players.set(id,{frame,rev:id==='A'?1:2})
}
let calls=0
const post=async(cmd='actions/work/0',token='ok',rev=players.get(account).rev)=>{
 calls++
 const r=await handle(new Request('https://example.invalid/',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify({cmd,rev})}))
 assert.equal(auth,calls,'auth on every request')
 return r.json()
}
;(async()=>{
 const a=players.get('A')
 assert.equal((await post()).state.jobs,4)
 assert.equal(reads,1)
 assert.equal((await post(undefined,'expired')).state,undefined)
 account='B'
 assert((await post()).state.g>=900)
 assert.equal(reads,2,'never share a frame across users')
 account='A'
 fault='slow'
 const v=await post()
 assert.equal(v.state.jobs,3)
 assert.equal(writes,4)
 assert.equal(reads,2,'warm action skipped one read')
 console.log('PASS indexed by verified actor and revision, auth always checked, one retry after rejected write')
 const old=a.rev
 a.frame.state.g+=10;a.rev++
 const balance=a.frame.state.g
 assert((await post(undefined,'ok',old)).stale)
 assert.equal(a.frame.state.g,balance)
 assert.equal(a.frame.state.jobs,3)
 const readsBefore=reads
 assert.equal((await post('')).state.g,balance)
 assert.equal(reads,readsBefore+1,'manual refresh always reads DB')
 fault='race'
 assert((await post()).stale)
 assert.equal(a.frame.state.jobs,3)
 assert.equal(a.frame.state.g,balance+17)
 fault='busy'
 const before=writes
 assert((await post()).slow)
 assert.equal(writes,before+2)
 assert.equal(a.frame.state.jobs,3)
 fault=''
 assert.equal((await post()).state.jobs,2)
 now+=60000
 const cold=reads
 fault='lost'
 const saved=writes
 assert.equal((await post()).message,'guard')
 assert.equal(reads,cold+1)
 assert.equal(writes,saved+1)
 assert.equal(a.frame.state.jobs,1)
 fault=''
 assert.equal((await post('')).state.jobs,1)
 account='B'
 const b=players.get(account)
 const beforeRace=b.rev,priorJobs=b.frame.state.jobs
 const replies=await Promise.all([post(undefined,'ok',beforeRace),post(undefined,'ok',beforeRace)])
 assert.equal(replies.filter(x=>x.stale).length,1)
 assert.equal(b.rev,beforeRace+1)
 assert.equal(b.frame.state.jobs,priorJobs-1)
 console.log('PASS simultaneous work commands debit one shift')
 console.log('PASS concurrent revision, expired snapshot, bounded throttle, lost response after commit')
})()
