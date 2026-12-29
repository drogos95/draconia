// Deterministic previews, real win payouts and pre-1.53 pet saves. No network.
const fs=require('node:fs')
const source=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
function test(){
 const baseline=structuredClone(s)
 L.value=1;art=false;motion=false
 function start(id,enemy={},level=5){
  s=structuredClone(baseline)
  Object.assign(s,{k:36,l:level,peak:15,x:0,g:1000,r:0,c:0,m:3,guard:0,zone:0,place:'wild',
   beacons:5,familiar:id,famXP:[0,0,0,0,0,0,0],e:{h:30,full:90,type:'wolf',...enemy}})
  s.h=max()-4
 }
 for(let id=0;id<7;id++){
  start(id)
  const xp=[2,17,32,46,60,18,7]
  s.famXP=xp.slice();restorePets162()
  assert.deepEqual(s.famXP,xp)
  assert.equal(activePet163(),id)
  assert.equal(bond([0,1,2,0,1,2,0][id]),1+Math.floor(xp[id]/15))
  const before=structuredClone(s)
  Math.random=()=>{throw Error('Unexpected random pet preview')}
  const stats=[strikeBase(false),strikeBase(true),petStrike153(false),petStrike153(true)]
  assert.deepEqual([strikeBase(false),strikeBase(true),petStrike153(false),petStrike153(true)],stats)
  assert.deepEqual(before,s)
  s.beacons=0
  assert.equal(trainedPet153(),-1)
  assert.equal(petStrike153(false)+petStrike153(true),0)
 }
 for(let k=0;k<5;k++){
  L.value=k
  const labels=petGate.map((_,id)=>petGift153(id))
  assert.equal(new Set(labels).size,7)
  assert(!labels.some(v=>!v||v.includes('undefined')))
 }
 L.value=1
 start(0);const low=strikeBase(false);assert.equal(petStrike153(true),0)
 s.e.h++;assert.equal(low-strikeBase(false),2)
 start(2,{b:true});assert.equal(petStrike153(true),3);assert.equal(petStrike153(false),0)
 s.e.b=false;assert.equal(petStrike153(true),0)
 start(5);s.h=Math.floor(max()/2);assert.equal(petStrike153(true),2);assert.equal(petStrike153(false),0)
 s.h++;assert.equal(petStrike153(true),0)
 for(const flag of [{mentor:true},{match:true},{keeper:1},{ambush:true}]){
  start(0,flag);assert.equal(petStrike153(false),0)
  start(5,flag);s.h=1;assert.equal(petStrike153(true),0)
 }
 function win(id,enemy={},health,level=5){
  start(id,{h:1,...enemy},level)
  if(health)s.h=health
  let draws=0
  Math.random=()=>{draws++;return .55}
  hit(false)
  assert(!s.e&&!s.dead)
  return {gold:s.g,xp:s.x,h:s.h,draws}
 }
 const forest=win(-1),deep=win(-1,{deep:true})
 assert.deepEqual(win(3),{...forest,gold:forest.gold+1})
 assert.deepEqual(win(3,{deep:true}),deep)
 assert.deepEqual(win(4,{deep:true}),{...win(1,{deep:true}),gold:deep.gold+2})
 assert.deepEqual(win(6),{...forest,h:forest.h+1})
 assert.deepEqual(win(6,{deep:true}),deep)
 assert.equal(win(6,{},max()).h,max())
 assert.equal(win(1).xp-win(1,{usedMagic16:true}).xp,2)
 assert.equal(win(1,{deep:true}).xp,win(1,{deep:true,usedMagic16:true}).xp)
 assert.equal(win(1,{},null,15).xp,win(1,{usedMagic16:true},null,15).xp)
 assert.equal(win(3,{ambush:true}).gold,win(-1,{ambush:true}).gold)
 console.log('PASS all seven pet specialties, five languages, old XP, gates, previews, win limits and RNG counts')
}
new Function('require',stub+'\n'+source+'\n;('+test.toString()+')()')(require)
