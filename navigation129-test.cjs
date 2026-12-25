// From the repo root: node navigation129-test.cjs [roundtrip-ms=250] [cycles=3] [between-clicks-ms=70]
// Optional baseline: append the name of a folder with base.html, guard.js, rules.js.
// Real click handlers + Guard and step79, synthetic account, in-memory transactional store only.
// Timings end when the DOM stub contains the target page, title and content. No browser paint.
const fs=require('node:fs'),assert=require('node:assert/strict')
const [latency='250',cycles='3',gap='70',baseline='']=process.argv.slice(2)
const delay=+latency,repeat=+cycles,pause=+gap
assert([delay,repeat,pause].every(Number.isSafeInteger)&&repeat>0&&delay>=0&&pause>=0)
const read=p=>fs.readFileSync(p,'utf8')
const script=read(baseline?baseline+'/base.html':'game.html').split('<script>')[1].split('</script>')[0]
const rules=(baseline?read(baseline+'/rules.js'):require(process.cwd()+'/online/guard/build.cjs')).replace('export function','function')
const server=read(baseline?baseline+'/guard.js':'online/guard/index.js').replace(/^import .*$/m,()=>rules)
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let handle,frame,rev=1,pending=0,fault='',failure
const sent=[],events=[]
const endpoint=async (url,opts)=>{
 if(url==='/auth/v1/user')return Response.json({id:'fixture'})
 assert(['/rest/v1/rpc/roads_frame','/rest/v1/rpc/roads_unite127'].includes(url))
 const {owner_id,expected,next_frame}=JSON.parse(opts.body)
 assert.equal(owner_id,'fixture')
 if(!next_frame)return Response.json({frame,rev})
 if(expected!==rev)return Response.json({message:'stale'},{status:409})
 frame=next_frame
 return Response.json(++rev)
}
const step=Function('Deno','fetch',server+'\nreturn step79')({env:{get:()=>''},serve:fn=>handle=fn},endpoint)
frame=step(null,{cmd:''})
if(frame.state.identityPending129)frame=step(frame,{cmd:'identity',identity:{name:'',sex:1,r:0,c:0,lineage121:null}})
Object.assign(frame.state,{sex70:1,k:8,beacons:3,l:6,peak:6,p:4,tipsOff:true,united127:true,stock114:[0,0,0,0,0,0,0],grain:0,g:300})
frame.create=false
const send=async (url,opts)=>{
 const {op,cmd,via}=JSON.parse(opts.body)
 const endpoint=url.split('?')[0].split('/').pop()
 events.push({endpoint,op,cmd,url})
 if(endpoint==='roads-guard'){
  pending++
  try{
   if(cmd){
    sent.push({cmd,via})
    if(via)assert(via.length<=6&&Array.isArray(via))
    await wait(delay)
   }
   if(fault==='offline')return new Response('',{status:503})
   const answer=await handle(new Request('https://fixture.invalid',opts))
   assert.equal(answer.status,200)
   if(fault==='lost')return new Response('',{status:503})
   return answer
  }catch(err){failure=err;throw err}finally{pending--}
 }
 if(url.includes('grant_type=refresh_token'))return Response.json({access_token:'fixture',refresh_token:'fixture',expires_at:Date.now()/1000+600})
 if(url.endsWith('/roads_hero176'))return Response.json({source:'campaign',rev:1,campaignRev:1})
 if(op==='friends'||op==='sync')await wait(20)
 if(op==='friends')return Response.json([])
 if(op==='info')return Response.json({id:7,name:'Крук',rev:0})
 if(op==='town')return Response.json({total:0,people:[]})
 if(url.endsWith('/roads_social'))return Response.json({requests:0,unread:{}})
 return Response.json({})
}
const db={
 get current(){return frame.state},
 get revision(){return rev},
 get pending(){return pending},
 get error(){return failure},
 set failure(mode){fault=mode},
 otherTab(){rev++;frame.state.g+=10},
 sent,events
}
async function bench(){
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false;this.onclose?.()}
 E.prototype.closest=()=>null
 E.prototype.setAttribute=function(k,v){this[k]=v}
 E.prototype.removeAttribute=function(k){delete this[k]}
 const clicks=[]
 document.addEventListener=(kind,fn,capture)=>{if(kind==='click'&&capture)clicks.push(fn)}
 storage.roadsNick69='Крук'
 storage.roadsSession69=JSON.stringify({id:'fixture',token:'fixture'})
 window.localStorage=storage
 window.Roads={}
 L.value=1
 syncSquare67=online67()
 const until=async (fn,tag)=>{
  const deadline=performance.now()+6000
  while(!fn()){
   if(db.error)throw db.error
   if(performance.now()>deadline)throw Error(tag+' timed out at '+s.place+' server '+db.current.place+' '+$('pin79').textContent+' '+$('status67').textContent)
   await wait(1)
  }
 }
 const idle=async page=>{
  await wait(1)
  await until(()=>window.Roads.canRefresh()&&!db.pending&&guard79.rev===db.revision,'sync '+page)
  assert(!guard79.retry)
  assert.equal(s.place,page)
  assert.equal(db.current.place,page)
  for(const k of ['g','p','turns','k','l'])assert.equal(s[k],db.current[k],'server '+k)
 }
 const press=key=>{
  const buttons=commands79(),target=buttons.get(key)
  assert(target,key+' not found at '+s.place+': '+[...buttons.keys()].join(' '))
  // Simulate a click on a nested icon. Both the old full scan and the scoped
  // lookup must find the original button and use its real command index.
  const id=key.split('/')[0]
  const container=id==='footer'?{tagName:'FOOTER'}:{id}
  const icon={parentElement:target,closest:selector=>selector.includes('footer')?container:null}
  const event={target:icon,preventDefault(){this.cancel=true},stopImmediatePropagation(){this.stop=true}}
  const start=performance.now()
  for(const click of clicks){click(event);if(event.stop)break}
  if(!event.cancel)target.onclick()
  return start
 }
 const visit=async(key,page)=>{
  const oldTitle=$('title').textContent,start=press(key)
  const visible=()=>$('main64').dataset.page74===page&&$('title').textContent&&$('title').textContent!==oldTitle&&
   (page==='square'?$('hub64').children.length:page==='crew'?$('crew').children.length||$('crew').innerHTML:actions.children.length||actions.innerHTML)
  const immediate=!!visible()
  if(!immediate)await until(visible,key+' view')
  const elapsed=performance.now()-start
  if(!baseline)assert(immediate,key+' waited for server')
  return elapsed
 }
 await until(()=>guard79&&s.united127,'init')
 await idle('square')
 const places=[
  ['footer/bag/0','bag'],['footer/hero/0','hero'],['footer/crew/0','crew'],
  ['footer/travel/0','travel'],['footer/square/0','square'],
  ['hub64/estate/0','estate'],['back/-/0','square'],
  ['hub64/tavern/0','tavern'],['back/-/0','square'],
  ['hub64/wild/0','wild'],['back/-/0','square'],
  ['hub64/trade/0','trade'],['actions/market/0','market'],['back/-/0','trade'],
  ['actions/forge/0','forge'],['back/-/0','trade'],['back/-/0','square'],
 ]
 const results=[],startGold=s.g,startPotion=s.p,startTurns=s.turns
 for(let n=0;n<repeat;n++)for(const [key,page] of places){
  results.push(await visit(key,page))
  await wait(pause)
  assert.equal(s.place,page,'late reply replaced '+page)
  if(baseline)assert.equal(db.current.place,page)
 }
 await idle('square')
 assert.deepEqual([s.g,s.p,s.turns],[startGold,startPotion,startTurns])
 const path=db.sent.flatMap(({cmd,via})=>cmd==='navigate129'?via:[cmd])
 assert.deepEqual(path,Array.from({length:repeat},()=>places.map(([key])=>key)).flat())
 results.sort((a,b)=>a-b)
 const pick=q=>results[Math.ceil(results.length*q)-1].toFixed(1)
 console.log('PASS navigation. RTT '+delay+' ms, gap '+pause+' ms, n='+results.length+', median '+pick(.5)+' ms, p95 '+pick(.95)+' ms, Guard writes '+db.sent.length)
 if(baseline)return
 assert(db.sent.length<results.length)
 assert(db.events.filter(e=>e.endpoint==='roads-guard').every(e=>e.url.endsWith('?forceFunctionRegion=eu-central-1')))
 // Simulate reading the shop menu before buying on a slow connection.
 const priorWrites=db.sent.length
 const buy='actions/buyPotion/0'
 await visit('hub64/trade/0','trade')
 await visit('actions/market/0','market')
 await wait(950)
 const submitted=performance.now()
 press(buy);press(buy)
 assert.deepEqual([s.p,s.g],[startPotion,startGold],'purchase must wait for Guard')
 assert(!window.Roads.canRefresh())
 await idle('market')
 assert.equal(s.p,startPotion+1)
 assert(s.g<startGold)
 assert.equal(db.sent.filter(x=>x.cmd===buy).length,1)
 assert.deepEqual(db.sent.at(-1).via,['hub64/trade/0','actions/market/0'])
 assert.equal(db.sent.length-priorWrites,1,'reading pause should not enqueue a separate save')
 console.log('PASS shop after 950 ms pause, single write; button to result '+(performance.now()-submitted).toFixed(1)+' ms')
 // A second purchase after the seventh link starts a six-link flush must
 // wait for the new revision and carry the route chosen in the meantime.
 const before=s.g
 for(const key of ['square','bag','hero','crew','travel','square'])await visit('footer/'+key+'/0',key)
 assert(!window.Roads.canRefresh())
 assert.equal(db.pending,0,'the sixth link can still piggyback on an action')
 await visit('hub64/trade/0','trade')
 assert.equal(db.pending,1)
 await visit('actions/market/0','market')
 press(buy);press(buy)
 assert.deepEqual([s.g,s.p],[before,startPotion+1])
 await idle('market')
 assert.equal(s.p,startPotion+2)
 assert(s.g<before)
 assert.equal(db.sent.filter(x=>x.cmd===buy).length,2)
 assert.deepEqual(db.sent.at(-1).via,['hub64/trade/0','actions/market/0'])
 console.log('PASS a pending batch preserves the next route and uses the new revision')
 const balance=s.g,potions=s.p
 db.otherTab()
 press(buy)
 await idle('market')
 assert.deepEqual([s.g,s.p],[balance+10,potions])
 console.log('PASS stale purchase rejected, newer balance preserved')
 db.failure='offline'
 press(buy)
 await until(()=>guard79.retry,'retry')
 assert(!window.Roads.canRefresh())
 db.failure=''
 await $('pin79').onclick()
 await idle('market')
 assert.deepEqual([s.g,s.p],[balance+10,potions])
 db.failure='lost'
 press(buy)
 await until(()=>guard79.retry,'lost response')
 assert.equal(s.p,potions)
 assert.equal(db.current.p,potions+1)
 assert(db.events.filter(e=>e.endpoint==='roads-guard').at(-1).url.endsWith('/roads-guard'),'route after 503')
 const after=db.current.g
 db.failure=''
 await $('pin79').onclick()
 await idle('market')
 assert.deepEqual([s.g,s.p],[after,potions+1])
 console.log('PASS failed or lost purchase responses recover without double spending')
 await visit('footer/square/0','square')
 const startEvents=db.events.length
 const inbox=$('inbox71').onclick()
 await wait(1)
 const overlap=db.events.slice(startEvents)
 assert(overlap.some(x=>x.cmd==='navigate129'))
 for(const op of ['friends','sync'])assert(overlap.some(x=>x.op===op),op+' serialized behind navigation')
 await inbox
 await idle('square')
 assert($('net67').open)
 console.log('PASS inbox + status reads alongside route, independent of Guard latency')
}
Function('require','fetch','wait','delay','repeat','pause','baseline','db',stub+'\nconst location={reload(){}};window.location=location;\n'+script+'\nreturn ('+bench.toString()+')()')(
 require,send,wait,delay,repeat,pause,baseline,db
).catch(err=>{console.error(failure||err);process.exit(1)})
