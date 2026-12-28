// Exercise the real handler, with a committed save and deterministic local dependencies.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const rules=require('./online/guard/build.cjs').replace('export function','function')
const handler=fs.readFileSync(__dirname+'/online/guard/index.js','utf8').replace(/^import .*$/m,()=>rules)
const rng=Object.assign(Object.create(Math),{random:()=>.51})
const step=Function('Math',rules+';return step79')(rng)
let frame=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:1,name:'Лада'}})
Object.assign(frame.state,{united127:true,k:35,l:1,peak:15,zone:0,beacons:5,h:140,g:3198,
 place:'square',room:'',jobs:5,turns:15,secret:-1,identityPending129:false})
let serve,rev=31,events=[]
const Deno={env:{get:()=>''},serve:fn=>serve=fn}
async function mock(url,opts){
 const event=url.split('/').pop()
 events.push(event)
 if(event==='user')return opts.headers.Authorization==='Bearer test'?Response.json({id:'fixture'}):new Response('',{status:401})
 const body=JSON.parse(opts.body)
 assert.equal(body.owner_id,'fixture')
 if(event==='roads_unite127')return Response.json({frame,rev})
 assert.equal(event,'roads_frame')
 if(body.expected!==rev)return Response.json({message:'stale'},{status:409})
 frame=body.next_frame
 return Response.json(++rev)
}
Function('Deno','fetch','Math',handler)(Deno,mock,rng)
async function post(command,version=rev,token='test'){
 events=[]
 return serve(new Request('https://guard.invalid/',{method:'POST',
  headers:{Authorization:'Bearer '+token},body:JSON.stringify({rev:version,...command})}))
}
const locate={cmd:'navigate129',via:['footer/square/0']}
const work={cmd:'actions/work/0',via:['footer/square/0','hub64/trade/0','actions/forge/0']}
const read=['user','roads_unite127','roads_frame'],warm=['user','roads_frame']
;(async()=>{
 const seeded=await (await post(locate)).json()
 assert.equal(seeded.rev,32);assert.deepEqual(events,read)
 assert.equal((await post(work,32,'expired')).status,401)
 assert.deepEqual(events,['user']);assert.equal(rev,32)
 const one=await (await post(work)).json()
 assert.deepEqual(events,warm);assert.equal(one.state.jobs,4);assert.equal(rev,33)
 const wallet=frame.state.g
 // Another client commits first. No stale calculation can publish its result.
 const old=rev++
 const stale=await (await post(work,old)).json()
 assert.deepEqual(events,warm);assert.deepEqual(stale,{stale:true})
 assert.equal(frame.state.g,wallet);assert.equal(frame.state.jobs,4)
 const next=await (await post(work)).json()
 assert.deepEqual(events,read);assert.equal(next.state.jobs,3);assert.equal(rev,35)
 const invalid=await (await post({...work,via:[...work.via,work.cmd]})).json()
 assert.deepEqual(invalid,{stale:true});assert.deepEqual(events,['user'])
 assert.equal(frame.state.jobs,3);assert.equal(rev,35)
 await post(locate)
 const forest=await (await post({cmd:'actions/forest/0',via:['hub64/wild/0']})).json()
 assert.deepEqual(events,warm);assert.equal(forest.state.turns,14);assert(forest.state.e)
 const hit=await (await post({cmd:'actions/attack/0'})).json()
 assert.deepEqual(events,warm);assert.equal(hit.rev,38)
 await post({cmd:''})
 assert.deepEqual(events,['user','roads_unite127'])
 console.log('PASS short routes, authenticated turns, fresh reads, concurrent revision and rejected duplicate effects')
})().catch(e=>{console.error(e);process.exitCode=1})
