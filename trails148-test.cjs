// Replay the actual Guard menu commands against synthetic saves, without network access.
const assert=require('node:assert/strict')
const rules=require('./online/guard/build.cjs').replace('export function','function')
let now=Date.UTC(2026,11,29,0,45)
class Clock extends Date{static now(){return now}}
const rng=Object.assign(Object.create(Math),{random:()=>.51}) // Regular encounter, not a shrine or gold.
const step=Function('Date','Math',rules+';return step79')(Clock,rng)
const first=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:1,name:'Лада'}})
const day=first.state.day
const wild='hub64/wild/0',fight='actions/forest/0',rest='actions/tavern/0',shop='actions/market/0'
function hero(extra={}){
 const f=structuredClone(first)
 Object.assign(f.state,{place:'square',room:'',zone:0,k:35,l:1,peak:15,beacons:5,h:168,g:3198,
  jobs:0,turns:0,turnAt164:now,secret:-1,lunchDay:-1,dealDay170:-1,...extra})
 return f
}
function run(f,cmd,via,confirmed=false){
 return step(structuredClone(f),{cmd,via,confirmed})
}
const reject=(f,cmd,via)=>assert.throws(()=>run(f,cmd,via,true),/invalid action/)
const square=hero()
const trails=run(square,'navigate129',[wild])
assert.deepEqual([trails.state.place,trails.state.turns,trails.state.g,trails.state.e],['wild',0,3198,null])
reject(trails,fight)
reject(square,fight,[wild])
reject(trails,'actions/hunt/0')
const spent=hero({lunchDay:day,dealDay170:day,tipsOff:true})
assert.equal(run(spent,wild).state.place,'wild')
reject(spent,fight,[wild])

const lunch=run(square,'actions/supper/0',[wild,rest])
assert.deepEqual([lunch.state.place,lunch.state.lunchDay,lunch.state.turns,lunch.state.g],['tavern',day,3,3198])
lunch.state.turns=0
reject(lunch,'actions/supper/0')

// On this game day in zone 0 the discounted day offer is 80% of (450 + 4 × 150).
const offer='actions/deal170_0_'+day+'_840/0'
const market=run(square,'navigate129',[wild,shop])
assert.deepEqual([market.state.place,market.state.turns,market.state.g],['market',0,3198])
assert.throws(()=>run(market,offer),/confirm/)
const purchase=run(square,offer,[wild,shop],true)
assert.deepEqual([purchase.state.turns,purchase.state.g,purchase.state.dealDay170],[5,3198-840,day])
reject(purchase,offer)
const poor=structuredClone(market)
poor.state.g=839
reject(poor,offer)
reject(spent,offer,[wild,shop])

const secret=run(hero({secret:0}),'secretCard/take/0',[wild])
assert.deepEqual([secret.state.place,secret.state.secret,secret.state.turns],['wild',-1,0])
reject(secret,'secretCard/take/0')
reject(secret,fight)

now+=90*60000-1
reject(trails,fight)
now++
const refreshed=run(trails,'')
assert.equal(refreshed.state.turns,15)
for(const result of [run(refreshed,fight),run(square,fight,[wild])]){
 assert.equal(result.state.turns,14)
 assert(result.state.e)
 assert.equal(run(result,'').state.turns,14)
}
console.log('PASS Guard · forest at zero, replay, lunch, daily purchase, secret and 90-minute refill')
