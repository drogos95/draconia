// Offline. Replay signed actions against Guard, then cover every narrative branch.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
let now=Date.UTC(2026,11,29,0,40)
class Clock extends Date{static now(){return now}}
const rng=Object.assign(Object.create(Math),{random:()=>.51})
const rule=require('./online/guard/build.cjs').replace('export function','function')
const step=Function('Date','Math',rule+';return step79')(Clock,rng)
const action=(f,cmd)=>step(structuredClone(f),{cmd})
const base=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:1,name:'Лада'}})
let d=base.state.day
while((d+2*Math.floor(d/5))%5!==0)d++
now=d*14400000+4000
const choose='hub64/accord151_0_'+d+'_0_0_0/0',claim=choose.replace('_0_0/0','_2_0/0')
const reject=(f,cmd)=>assert.throws(()=>action(f,cmd),/invalid action/)
let f=structuredClone(base)
Object.assign(f.state,{place:'square',room:'',zone:0,day:d,k:0,l:3,turns:40,turnAt164:now,secret:-1})
reject(f,choose)
Object.assign(f.state,{l:7,k:8,peak:15,beacons:5,jobs:5,x:0})
reject(f,claim)
f=action(f,choose)
const zone=f.state.civic151.z
assert.equal(f.state.civic151.side,0)
reject(f,choose)
for(const cmd of ['hub64/trade/0','actions/forge/0','actions/work/0'])f=action(f,cmd)
assert.equal(f.state.civic151.n,1)
now+=14400000
f=action(action(f,''),'actions/work/0')
assert.equal(f.state.civic151.n,2)
f=action(f,'footer/square/0')
const gold=f.state.g,x=f.state.x
f=action(f,claim)
assert.equal(f.state.councils151[zone],1)
assert.equal(f.state.trust151,1)
assert.equal(f.state.g,gold+35);assert.ok(f.state.x>x)
reject(f,claim)
reject(f,choose)
f=action(f,'')
assert.equal(f.state.councils151[zone],1)
f.state.legacy151={id:1,start:8,z:0,n:2,side:1}
f.state.zone=1
const rare='hub64/accord151_1_8_1_2_1/0'
reject(f,rare)
f.state.zone=0
const shards=f.state.shards
f=action(f,rare)
assert.equal(f.state.shards,shards+3);assert.equal(f.state.trust151,-1)
assert.equal(f.state.treasures151,2);assert.equal(f.state.legacy151.n,3)
reject(f,rare)
console.log('PASS Guard, cross-day work, travel, repeated claim and old saves')
function world(){
 const assert=require('node:assert/strict')
 const clean=structuredClone(s)
 const reset=()=>{
  s=Object.assign(structuredClone(clean),{identityPending129:false,sex70:0,name70:'Лада',k:10,l:7,peak:15,x:0,g:1000,
   zone:0,r:0,c:0,beacons:5,day:Math.floor(Date.now()/period),turns:60,turnAt164:Date.now(),place:'square',room:'',e:null,dead:false})
  s.h=max();render()
 }
 L.value=1;motion=false
 for(const list of [crises151,legends151])for(const row of list)for(const field of row)
  if(typeof field==='string')assert.equal(field.split('|').filter(Boolean).length,5)
 for(const rare of [false,true])for(const [id,row] of (rare?legends151:crises151).entries())for(const side of [0,1]){
  reset()
  if(rare)s.legacy151={id,z:2,start:s.k,side:-1,n:0}
  else while(civic151().id!==id)s.day++
  const arc=()=>rare?legendArc151():civic151(),start=arc(),z=start.z
  const prev=effects65(z)
  resolve151(rare,start,side)
  if(!rare){
   const local=effects65(z),key=['price','w','xp','xp','w'][id]
   assert.equal(local[key]-prev[key],[2,3,4,4,3][id])
  }
  const jobs=['work','hunt','win'],job=row[6+side]
  mark64(jobs[(job+1)%3]);assert.equal(arc().n,0)
  mark64(jobs[job]);s.day+=10
  if(rare){s.k+=55;discover151();assert.equal(arc().id,id)}
  else assert.deepEqual(effects65(z),prev)
  assert.equal(arc().n,1);mark64(jobs[job]);mark64(jobs[job]);assert.equal(arc().n,2)
  const before=structuredClone(arc()),cash=s.g
  if(rare){resolve151(true,before,side);assert.equal(s.g,cash)}
  s.zone=z
  resolve151(rare,before,1-side);assert.equal(s.g,cash)
  resolve151(rare,before,side);resolve151(rare,before,side)
  assert.equal(s.g,cash+(rare?125:35));assert.equal(trust151(),(side?-1:1)*(rare?2:1))
  if(!rare){
   assert.equal(ruler151(z),1+side);assert.equal(arc().n,3)
   s.day++;assert.equal(arc().side,-1);assert.equal(ruler151(z),1+side)
   s.trust151=side?-3:3;assert.equal(side?policy151(z).xp:policy151(z).price,side?7:-3)
  }else assert.equal(s.treasures151,1<<id)
 }
 for(const roll of [0,.51,.99999]){
  reset();Math.random=()=>roll
  const seen=new Set()
  for(let i=1;i<=260;i++){
   s.k=i;turn65()
   const a=legendArc151()
   if(!a||a.n===3)continue
   if(seen.size<6)assert.ok(!seen.has(a.id))
   seen.add(a.id)
   if(seen.size===1)assert.ok(i<=7)
   s.zone=a.z;resolve151(true,a,0)
   const task=legends151[a.id][6];progress151(task);progress151(task)
   resolve151(true,legendArc151(),0)
   assert.ok(s.nextTale151-i>=23&&s.nextTale151-i<=40)
  }
  assert.equal(seen.size,6);assert.equal(s.treasures151,63);assert.equal(trust151(),9)
 }
 console.log('PASS 22 story choices, 5 languages, local effects, reputation and 3 × 260 dragon calendar')
}
new Function('require','Math','Date',stub+'\n'+game+'\n;('+world.toString()+')()')(require,rng,Clock)
