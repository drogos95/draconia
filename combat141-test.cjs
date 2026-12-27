// Run locally with node combat141-test.cjs. No server or player data needed.
const fs=require('node:fs'), assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
function combat(){
 const base=structuredClone(s)
 motion=false;art=false;L.value=1;Math.random=()=>.5
 function encounter(k,l,zone,boss=false,props={}){
  s=structuredClone(base)
  Object.assign(s,{identityPending129:false,turns:5,h:1,guard:0,m:3,place:'wild',p:6,q:0,
   k,l,peak:l,zone,r:0,c:0,rareGap:0,w:0,a:0,e:null,dead:false},props)
  s.h=max()
  spawn(boss)
  assert(modern141());assert.equal(s.e.full,s.e.h)
 }
 encounter(0,1,0)
 assert.equal(s.e.full,16)
 hit(false);assert(s.e&&!s.dead&&s.h>max()*.8)
 encounter(8,9,2)
 const ordinary=s.e.full,weak=forecast115(false)
 encounter(8,9,2,false,{a:3,w:3,g:9000})
 assert.equal(s.e.full,ordinary)
 assert(forecast115(false).hi<weak.hi)
 encounter(8,9,2,false,{rareGap:8})
 assert(validKind(s.e.rare)>=0&&s.e.full>ordinary)
 s.e=null;s.halls[2]=2;enterDen()
 assert(warden141()&&modern141()&&s.e.full>ordinary)
 for(const flag of [{keeper:1},{mentor:true},{match:true}]){
  s.e={h:75,full:75,...flag};prepare141();assert(!modern141());assert.equal(s.e.h,75)
 }
 encounter(8,9,2)
 s.e.style78=2;s.e.fury78=true
 assert(windup141())
 const wound=forecast115(false)
 const blocked=prepared141('shield',()=>forecast115(false))
 assert(wound.lo>blocked.hi*2)
 const before=structuredClone(s)
 s.h=wound.lo;assert(forecast115(false).fatal)
 hit(false);assert(s.dead&&s.h===0)
 s=structuredClone(before);s.h=wound.lo;s.guard=guardLength();s.m--
 hit(false);assert(!s.dead&&s.h>0&&wound.lo-s.h<=blocked.hi)
 s=structuredClone(before);s.h=1;s.reprieve=true
 assert(!forecast115(false).lethal);hit(false);assert(!s.dead&&s.h===1&&!s.reprieve)
 s=structuredClone(before);delete s.e.balance141
 assert(!modern141()&&!windup141()&&!scaledHeal130())
 assert.equal(guard141(60),20)
 assert(forecast115(false).hi<wound.lo)
 console.log('PASS protected opening, gear, rare foes, wardens, safety, death, reprieve, old encounters and exempt duels')
 encounter(49,15,4,true,{c:2,talentPaths:[[],[],[17,20,23]]})
 const dragon=structuredClone(s)
 assert(artReady()&&stepDelay()===2)
 hit(false,true);assert.equal(s.e.shadowWait,2);assert.equal(s.guard,1)
 hit(false);assert.equal(s.e.shadowWait,1);assert(!artReady());assert(adapted113())
 hit(true);assert.equal(s.e.chain113,1)
 hit(false);assert(artReady())
 s=structuredClone(dragon);delete s.e.balance141
 assert.equal(stepDelay(),1)
 hit(false,true);assert.equal(s.e.shadowWait,1);assert.equal(s.e.chain113,0)
 encounter(49,15,4,true)
 s.e.wait=0
 const exposed=forecast115(false),covered=prepared141('cover78',()=>forecast115(false))
 assert(exposed.lo>covered.hi*2)
 const hp=s.h;s.e.cover78=true;hit(false)
 assert(hp-s.h>=covered.lo&&hp-s.h<=covered.hi)
 assert.equal(s.e.cover78,false)
 assert(txt78('cover').includes('60%'))
 delete s.e.balance141;assert(!txt78('cover').includes('60%'))
 console.log('PASS breath exposure, cover, physical and magic chains, Shadow Step and previous dragon rules')
}
new Function('require',stub+'\n'+source+'\n;('+combat.toString()+')()')(require)
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const tap=(f,k)=>step(structuredClone(f),{cmd:'actions/'+k+'/0',confirmed:true})
function start(k=8){
 const f=step(null,{cmd:''})
 Object.assign(f.state,{identityPending129:false,k,l:15,peak:15,r:0,c:0,a:1,w:1,q:2,guard:0,h:30,m:3,p:7,
  place:'wild',zone:0,turns:5,e:{type:'wolf',style78:1,h:800,full:800,balance141:1,round115:0}})
 return f
}
let f=tap(start(),'potion')
assert.equal(f.state.e.doses130,1);assert.equal(f.state.p,6)
f=tap(f,'shield')
assert.throws(()=>tap(f,'potion'),/invalid action/)
f=tap(tap(f,'attack'),'potion')
assert.equal(f.state.e.doses130,2);assert.equal(f.state.p,5)
f=tap(f,'attack')
assert.throws(()=>tap(f,'potion'),/invalid action/)
f=tap(f,'flee')
assert(!f.state.dead&&!f.state.e&&f.state.msg==='escaped')
let old=start();delete old.state.e.balance141
old=tap(tap(old,'potion'),'potion')
assert.equal(old.state.p,5);assert(!old.state.e.doses130&&!old.state.e.balance141)
let boss=start(199)
Object.assign(boss.state,{zone:4,e:null,h:390})
boss=tap(boss,'dragon')
assert(boss.state.e.b&&boss.state.e.balance141===1)
boss=tap(boss,'shield')
for(let i=1;i<=3;i++){
 boss=tap(boss,'potion')
 assert.equal(boss.state.e.doses130,i)
 assert.throws(()=>tap(boss,'potion'),/invalid action/)
 boss=tap(boss,i===2?'fire':'attack')
}
assert(boss.state.e&&boss.state.h>0&&boss.state.p===4)
assert.throws(()=>tap(boss,'potion'),/invalid action/)
console.log('PASS saved server fights, 2 / 3 doses, no extra dose after shield or reload, retreat, legacy saves')

