// Run with node domain113.cjs. Local browser stub and server action handler, no real players.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
let now=Date.UTC(2026,11,24,8,0)
Date.now=()=>now
const advance=minutes=>{now+=minutes*60000}
function local(){
 L.value=1;motion=false
 Object.assign(s,{place:'estate',room:'domain113',k:9,zone:0,g:10000,b:0,property:0,turns:0,grain:0,shards:0})
 const key=op=>'actions/domain113_'+(s.domain113?.serial??0)+'_'+op+'/0'
 const act=op=>commands79().get(key(op))
 const title=el=>[el.textContent,...el.children.map(title)].join(' ')
 render()
 assert(!act('start_0_0'))
 s.k=10;render()
 assert(act('start_0_0'));assert(!act('build_1_0_25000'))
 const stale=act('start_0_0')
 window.confirm=()=>false
 act('build_0_0_10000').onclick()
 assert.equal(s.g,10000);assert(!s.domain113)
 window.confirm=()=>true
 const buy=act('build_0_0_10000')
 buy.onclick();buy.onclick();stale.onclick()
 assert.deepEqual([s.g,s.domain113.owned,s.domain113.job,s.turns],[0,1,null,0])
 assert(!act('start_1_0_100'))
 const send=act('start_0_0');send.onclick();send.onclick()
 assert(!act('start_0_0'))
 const deadline=domainDeadline113()
 assert.equal(deadline,Date.now()+1800000)
 assert(!domainReady113(deadline-1));assert(domainReady113(deadline))
 advance(30)
 s.k=35;render()
 const collect=act('collect_'+s.domain113.job.start)
 collect.onclick();collect.onclick()
 assert.equal(s.g,80);assert.equal(s.turns,0);assert(!domainDeadline113())
 s.g=100;s.grain=3;render()
 const staleGrain=act('start_1_0_100')
 s.grain=2;staleGrain.onclick()
 assert(!s.domain113.job);assert.equal(s.grain,2)
 s.grain=3;s.firstGrain=3;render();act('start_1_0_100').onclick()
 assert.equal(s.grain,0);assert.equal(s.firstGrain,0)
 assert(!act('start_1_0_100'))
 advance(60);render()
 act('collect_'+s.domain113.job.start).onclick()
 assert.equal(s.g,430)
 const before=s.g
 s.domain113.job={kind:999,k:35,z:0,start:Date.now()-9000000,coins:9999999}
 render();assert(!domainReady113());assert.equal(s.g,before)
 Object.assign(s,{k:200,g:900000,mineLv:2,property:3})
 for(let lang=0;lang<5;lang++){
  L.value=lang;render()
  const text=title(actions)
  assert(!text.includes('undefined')&&!text.includes('NaN'))
  assert(text.includes(words(...works113[1]))&&text.includes(words(...spheres113[3])))
 }
 console.log('PASS local orders, no turns, stale clicks, cancellations, saved deadlines and five languages')
}
new Function('require','advance',stub+'\n'+source+'\n;('+local.toString()+')()')(require,advance)
let f=step(null,{cmd:''})
if(f.state.identityPending129)f=step(f,{cmd:'identity',identity:{sex:0,r:0,c:0,name:'Lands'}})
Object.assign(f.state,{place:'estate',room:'domain113',k:10,g:1000000,zone:0,mineLv:0,property:0,turns:0,shards:25,grain:0,firstGrain:0})
const command=key=>'actions/domain113_'+(f.state.domain113?.serial??0)+'_'+key+'/0'
const run=(cmd,confirmed=true)=>step(structuredClone(f),{cmd,confirmed})
const tap=key=>{f=run(command(key))}
const reject=key=>assert.throws(()=>run(command(key)),/invalid action/)
const build=(i,p)=>'build_'+i+'_0_'+p
function claim(){
 const job=f.state.domain113.job,key='collect_'+job.start
 reject(key)
 advance(480)
 const cmd=command(key)
 tap(key);assert.equal(f.state.domain113.job,null)
 assert.throws(()=>run(cmd),/invalid action/)
}
assert.throws(()=>run(command(build(0,10000)),false),e=>e.question?.includes('10000'))
reject(build(0,1));reject(build(1,25000))
tap(build(0,10000));reject(build(0,10000))
f.state.property=2;f.state.mineLv=1
tap(build(1,25000));assert.equal(f.state.mineLv,1)
tap('start_2_0_208')
const old=f.state.shards
f.state=JSON.parse(JSON.stringify(f.state))
claim();assert.equal(f.state.shards,old+5)
f.state.property=3;reject(build(2,50000))
f.state.k=30;tap(build(2,50000));reject(build(3,100000))
f.state.k=50;tap(build(3,100000));reject(build(4,250000))
f.state.k=70;tap(build(4,250000))
assert.equal(f.state.domain113.owned,31)
assert.equal(f.state.g,1000000-435000-208+1120)
reject('start_6_0_274')
f.state.k=100
for(let z=0;z<5;z++){
 tap('start_6_'+z+'_274');claim();reject('start_7_'+z)
}
assert.equal(f.state.domain113.maps,31)
f.state.k=150;f.state.grain=200;f.state.firstGrain=200
for(let z=0;z<5;z++){
 tap('start_8_'+z);claim()
 assert.equal(f.state.domain113.influence[z],2)
 tap('start_7_'+z);claim()
 assert.equal(f.state.domain113.influence[z],3)
 reject('start_7_'+z)
}
reject(build(5,500000));reject('cult_0_0')
f.state.k=200
tap('cult_0_0')
const before=f.state.g
tap(build(5,500000));assert.equal(f.state.g,before-500000)
assert.equal(f.state.domain113.owned,63)
for(let i=0;i<2;i++){tap('start_0_0');claim()}
assert.equal(f.state.domain113.faith,2)
f.state.turns=60;reject('cult_0_2')
f.state.turns=0;tap('cult_0_2')
assert.equal(f.state.turns,3);assert.equal(f.state.domain113.faith,0)
reject('cult_0_2')
function verifyPower(state){
 Object.assign(s,state)
 const current=strikeBase(false)
 assert.equal(domainPower113(),13)
 s.domain113=null
 assert.equal(current-strikeBase(false),13)
}
new Function('require','state',stub+'\n'+source+'\n;('+verifyPower.toString()+')(state)')(require,f.state)
console.log('PASS server confirmations, rank gates, 6 buildings, mine, city, kingdom, five worlds, influence, cult and artifact')
