// Run with node economy113.cjs. Each server command uses the same guard as the game.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
let now=Date.UTC(2026,11,24,8,0)
Date.now=()=>now
function advance(minutes){now+=minutes*60000}
function local(){
 motion=false
 L.value=1
 Object.assign(s,{k:0,place:'forge',room:'',turns:0,jobs:5,g:0,herbs:0,firstHerbs:0})
 const command=id=>commands79().get((s.place==='crew'?'crew':'actions')+'/'+id+'/0')
 const twice=el=>{assert(el);el.onclick();el.onclick()}
 render()
 assert(!command('labour113_1'))
 assert(!command('engrave113_w_0_500'))
 twice(command('labour113_0'))
 const end=Date.now()+600000
 assert.deepStrictEqual(s.job113,{id:0,end})
 assert.equal(s.g,0);assert.equal(s.turns,0)
 advance(9);render()
 assert(!command('labour113_0')&&!command('deliver113_'+end))
 advance(1);render()
 twice(command('deliver113_'+end))
 assert.equal(s.g,12);assert(!job113());assert.equal(s.turns,0)
 Object.assign(s,{k:1,g:500,w:1,a:1})
 render()
 window.confirm=()=>false
 command('engrave113_w_0_500').onclick()
 assert.equal(s.g,500);assert.equal(engraving113('w'),0)
 window.confirm=()=>true
 const stale=command('engrave113_w_0_500')
 s.g=499;stale.onclick()
 assert.equal(s.g,499);assert.equal(engraving113('w'),0)
 s.g=500;render()
 twice(command('engrave113_w_0_500'))
 assert.equal(s.g,0);assert.equal(engraving113('w'),1)
 assert(!command('engrave113_w_1_1200'))
 Object.assign(s,{place:'crew',k:4,crew:[{name:'Марко',role:0,lv:1,xp:0,trip:null}],escort57:-1,g:200})
 render()
 const supply=command('supply113_0_5_100')
 window.confirm=()=>false;supply.onclick()
 assert.equal(food113(),0);assert.equal(s.g,200)
 window.confirm=()=>true;twice(command('supply113_0_5_100'))
 assert.equal(food113(),5);assert.equal(s.g,100)
 twice(command('send570_30'))
 assert.equal(food113(),4)
 s.crew[0].trip.roll=.999
 advance(30);render()
 const gold=s.g,shards=s.shards
 twice(command('report570'))
 assert.equal(s.g,gold+expeditionPay(30,1))
 assert.equal(s.shards,shards+1);assert.equal(s.crew[0].xp,9)
 // A paid family expedition must survive the extra reload pass for family slots.
 s.children=[{name:'Ліна',born:s.day-20,skills:[3,3,3]}]
 s.kin57=[{name:'Ліна',role:3,lv:1,xp:0,trip:null},null]
 loadFamily();loadParty();render()
 twice(command('send576_30'))
 twice(command('send570_30'))
 assert.equal(food113(),2)
 for(const member of team57())member.trip.roll=.999
 s.kin57=JSON.parse(JSON.stringify(s.kin57))
 loadParty()
 advance(30);render()
 const staleReport=command('report576')
 twice(command('allReports'))
 staleReport.onclick()
 assert.deepStrictEqual(team57().map(h=>[h.xp,h.trip]),[[18,null],[9,null]])
 assert.equal(s.shards,shards+3);assert.equal(s.exReports.length,3)
 assert.equal(food113(),2)
 console.log('PASS local timed jobs, cancelled purchases, stale prices and double-click protection')
 console.log('PASS family trip reload, guaranteed rewards and bulk report collection')
}
function combat(){
 Object.assign(s,{k:125,l:15,zone:4,c:0,r:0,w:1,a:1,guard:0,h:500})
 const compare=(dragon,rank)=>{
  s.engraving113={w:rank,a:rank}
  s.e={b:dragon,type:foes[0],h:10000,full:10000,phase:0}
  s.h=500
  const damage=strikeBase(false)
  hit()
  return [damage,500-s.h]
 }
 const random=Math.random
 Math.random=()=>.5
 assert.deepStrictEqual(compare(false,0),compare(false,6))
 const plain=compare(true,0),maxed=compare(true,6)
 assert.equal(maxed[0]-plain[0],12)
 assert.equal(plain[1]-maxed[1],6)
 s.e.h=1;hit()
 Math.random=random
 assert.equal(s.k,126)
 assert.deepStrictEqual(s.engraving113,{w:6,a:6})
 assert.equal(runeValue113('w'),0);assert.equal(runeValue113('a'),0)
 s.w=1;s.a=1
 assert.equal(runeValue113('w'),12);assert.equal(runeValue113('a'),6)
 console.log('PASS dragon-only rune effects, rebirth and re-equipping gear')
}
for(const test of [local,combat])
 new Function('require','advance',stub+'\n'+source+'\n;('+test.toString()+')()')(require,advance)

const newHero=()=>step(step(null,{cmd:''}),{cmd:'identity',identity:{name:'Орел',sex:0,r:0,c:0}})
let frame=newHero()
const cmd=id=>(frame.state.place==='crew'?'crew':'actions')+'/'+id+'/0'
const run=(id,confirmed=true)=>step(structuredClone(frame),{cmd:cmd(id),confirmed})
const tap=id=>{frame=run(id)}
const reject=id=>assert.throws(()=>run(id),/invalid action/,id)
const question=(id,cost)=>assert.throws(()=>run(id,false),e=>e.question?.includes(frame.state.g+' → '+(frame.state.g-cost)+' ⬡'))
Object.assign(frame.state,{place:'forge',room:'',k:9,property:1,turns:0,g:0,herbs:1,firstHerbs:1})
reject('labour113_1')
frame.state.herbs=2
tap('labour113_1')
const pending=frame.state.job113
assert.deepEqual([frame.state.herbs,frame.state.firstHerbs,pending.end],[0,0,now+1800000])
const claim='deliver113_'+pending.end
reject('labour113_0');reject(claim)
frame=JSON.parse(JSON.stringify(frame))
frame.state.k=10
advance(30);tap(claim)
assert.equal(frame.state.g,55)
reject(claim);reject('labour113_0');reject('labour113_1')
console.log('PASS server herb cost, deadline, saved order and last payment after the tenth dragon')

const gates=[1,5,15,30,70,125],prices=[500,1200,2600,5000,9000,15000]
frame.state.g=2*prices.reduce((sum,n)=>sum+n)
for(let tier=0;tier<6;tier++){
 const key=slot=>'engrave113_'+slot+'_'+tier+'_'+prices[tier]
 frame.state.k=gates[tier]-1
 reject(key('w'));reject(key('a'))
 frame.state.k=gates[tier]
 for(const slot of ['w','a']){
  const id=key(slot),before=frame.state.g
  question(id,prices[tier])
  reject(id.replace(/_\d+$/,'_1'))
  tap(id)
  assert.equal(frame.state.engraving113[slot],tier+1)
  assert.equal(frame.state.g,before-prices[tier])
  reject(id)
 }
}
assert.equal(frame.state.g,0)
assert.deepEqual(frame.state.engraving113,{w:6,a:6})
frame.state.g=100000
reject('engrave113_w_6_15000');reject('engrave113_a_6_15000')
console.log('PASS server rank gates for all 12 runes, confirmations and forged prices')

frame=newHero()
Object.assign(frame.state,{place:'crew',k:4,g:1500,turns:0,crew:[],escort57:-1,shards:0})
reject('supply113_0_5_100')
tap('hire570')
const pack='supply113_0_60_1000'
question(pack,1000);reject('supply113_0_60_1')
tap(pack)
assert.equal(frame.state.g,470);assert.equal(frame.state.rations113,60)
reject(pack);reject('supply113_60_5_100')
for(const mins of [5,30,120]){
 const stock=frame.state.rations113,dust=frame.state.shards,paid=mins>=30
 const send='send570_'+mins
 tap(send);reject(send);reject('report570')
 const trip=frame.state.crew[0].trip
 assert.equal(trip.mins,mins);assert.equal(trip.end,now+mins*60000)
 assert.equal(frame.state.rations113,stock-Number(paid))
 trip.roll=.999
 frame=JSON.parse(JSON.stringify(frame))
 advance(mins)
 tap('report570')
 const report=frame.state.exReports[0]
 assert.equal(report.win,paid)
 assert.equal(report.xp,paid?mins/5+3:1)
 assert.equal(frame.state.shards,dust+Number(paid))
 assert.equal(frame.state.rations113,stock-Number(paid))
 reject('report570')
}
assert.deepEqual([frame.state.crew[0].lv,frame.state.crew[0].xp],[2,7])
frame.state.rations113=0
tap('send570_30')
frame.state.crew[0].trip.roll=.999
advance(30);tap('report570')
assert(!frame.state.exReports[0].win)
assert.equal(frame.state.shards,2)
console.log('PASS server ration cap, short and long trips, guaranteed rewards and normal odds without supplies')
