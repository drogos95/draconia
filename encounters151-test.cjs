// Real combat resolution and server dispatcher. Synthetic heroes, no storage or network.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
function exercise(){
 motion=false;art=false;L.value=1
 const fresh=structuredClone(s)
 function start(k,boss=true,l=15){
  s=structuredClone(fresh)
  Object.assign(s,{identityPending129:false,k,l,c:0,peak:l,m:2,p:5,r:0,guard:0,h:1,turns:5,
   w:2,a:2,zone:boss?4:1,place:'wild',e:null,q:1})
  Math.random=()=>.51
  s.h=max()
  spawn(boss)
  assert(s.e)
  s.e.h=s.e.full=1200
  s.e.edge115=2
 }
 function checked(magic,tech=false){
  const saved=JSON.stringify(s)
  Math.random=()=>assert.fail('counter preview drew a new mood')
  const r=forecast115(magic,tech),attack=strikeBase(magic,tech)
  assert.equal(JSON.stringify(s),saved)
  Math.random=()=>.51
  const hp=s.h,enemy=s.e.h
  hit(magic,tech)
  assert(s.e&&!s.dead)
  assert(hp-s.h>=r.lo&&hp-s.h<=r.hi)
  assert.equal(enemy-s.e.h,attack+2)
 }
 const outcomes=new Set()
 for(let id=0;id<9;id++){
  start(18+id)
  assert.equal(pattern151(),id)
  const response=intent115()
  if(response===2)s.guard=1
  const fire=response===1
  const match=wager151(fire,false)
  assert(match.ok)
  outcomes.add([match.bonus,match.scale,match.mp,match.shield,match.skill].join())
  const copy=structuredClone(s)
  delete s.e.mind151
  assert.equal(pattern151(),-1)
  const ordinary=strikeBase(fire)
  s=copy
  assert.equal(strikeBase(fire),ordinary+match.bonus)
  checked(fire)
  assert.equal(s.e.seen151,1)
  assert.equal(pattern151(),-1)
  assert.equal(s.m,2-Number(fire)+match.mp)
  if(match.shield)assert.equal(s.guard,1)
  s.e.h=700;s.e.wait=0
  assert.equal(pattern151(),-1)
  s.e.wait=1
  assert.equal(pattern151(),element())
  checked(false)
  assert.equal(s.e.seen151,2)
  s.e.h=390;s.e.wait=1
  assert.equal(pattern151(),element())
  checked(true)
  assert.equal(s.e.seen151,3)
 }
 assert.equal(outcomes.size,9)
 start(21)
 Object.assign(s,{c:2})
 s.e.shadowWait=2
 checked(false)
 assert(artReady())
 start(27)
 Object.assign(s.e,{h:650,round115:2,seen151:1,lastMagic:false,chain113:1})
 for(let i=0;i<3;i++){
  s.e.mind151=i
  assert.equal(intent115(),i)
  for(let lang=0;lang<5;lang++){
   L.value=lang
   assert(temper151()&&!temper151().includes('undefined'))
  }
 }
 start(199)
 assert.equal(pattern151(),-1)
 s.e.charm78=true
 assert.equal(pattern151(),element())
 start(0,false,15)
 assert.equal(s.e.mind151,undefined)
 for(const id of [0,1,2]){
  start(20,false,11)
  s.e.mind151=id
  assert.equal(pattern151(),-1)
  checked(false)
  assert.equal(pattern151(),9+id)
  assert.equal(intent115(),id===0?2:1)
  checked(false)
  assert.equal(s.e.run151,2)
  assert.equal(wager151(false,false).scale,125)
  if(id===0)s.guard=1
  checked(id!==0)
  assert.equal(!!s.e.braced151,id===0)
  if(id!==0)assert.equal(s.e.run151,1)
  s.m=0;s.guard=0;delete s.e.technique
  assert([0,3].includes(intent115()))
  assert(wager151(false,false).ok)
  delete s.e.mind151
  assert.equal(wager151(false,false),null)
 }
 console.log('PASS 9 signature effects, 3 phases, breath priority, temperament, counter forecasts, 3 adaptive opponents, zero MP and legacy encounters')
}
new Function('require','Math',stub+'\n'+source+'\n;('+exercise.toString()+')()')(require,Object.create(Math))
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const act=(frame,id)=>step(JSON.parse(JSON.stringify(frame)),{cmd:'actions/'+id+'/0',confirmed:true})
let frame=step(null,{cmd:''})
Object.assign(frame.state,{identityPending129:false,k:36,l:15,c:0,peak:15,r:0,m:3,h:180,p:2,w:3,a:3,turns:5,place:'wild',zone:4})
frame=act(frame,'dragon')
const mood=frame.state.e.mind151
assert([0,1,2].includes(mood))
frame=act(frame,'shield')
assert.equal(frame.state.e.seen151,undefined)
frame=act(frame,'attack')
assert.equal(frame.state.e.seen151,1)
frame=act(frame,'attack')
assert.equal(frame.state.e.seen151,1)
assert.equal(frame.state.e.mind151,mood)
assert.equal(frame.state.e.wait,0)
console.log('PASS server phase memory, encounter temperament and preparation without consuming a signature')
