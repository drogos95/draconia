// node boss113.cjs — synthetic saves only, no network requests.
const assert=require('node:assert/strict'),fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const rules=read('game.html').split('<script>')[1].split('</script>')[0]
function check(fn){new Function('require',stub+'\n'+rules+'\n;('+fn.toString()+')()')(require)}

check(function dragons(){
 L.value=1;motion=false;Math.random=()=>.5
 function spawnAt(k){
  Object.assign(s,{k,l:15,x:0,place:'wild',zone:4,turns:5,e:null,a:0,w:0,m:3,guard:0,dead:false,scales:0})
  s.h=max();spawn(true)
 }
 for(let lang=0;lang<5;lang++){
  L.value=lang
  for(let k=0;k<200;k++){
   spawnAt(k)
   const special=(k+1)%10===0,chapter=(k+1)%50===0
   assert.equal(opening113(),special)
   assert.equal(!!chapter113(),chapter)
   assert.equal(scales113(),chapter?4:special?2:1)
   if(chapter)assert(story113().length>10&&title113().length>3)
   const blast=power113(100,true),melee=power113(100,false)
   assert.equal(blast,100);assert.equal(melee,k===49?50:special?75:100)
   s.e.charm78=true
   const magic=affinity113(wyrm())
   assert(power113(100,magic)>(magic?blast:melee))
   assert.equal(power113(100,!magic),magic?melee:blast)
  }
 }
 L.value=1
 s.loot[0]=4;spawnAt(0)
 while(s.e)hit()
 assert(s.dead);assert.equal(s.k,0)
 spawnAt(0);hit();hit()
 assert(adapted113());assert.equal(s.e.chain113,2)
 hit(true);assert(!adapted113());assert.equal(s.e.chain113,1)
 spawnAt(0);delete s.e.chain113
 while(s.e)hit()
 assert.equal(s.k,1);assert(!s.dead)
 spawnAt(9);s.m=1;s.e.charm78=true;hit()
 assert(!opening113());s.e.h=Math.ceil(s.e.full*2/3)+1
 hit();assert(opening113());assert.equal(s.m,2)
 spawnAt(99);assert.equal(counter113(50,{wait:0}),68)
 s.guard=1;assert.equal(counter113(50,{wait:0}),50)
 spawnAt(149);s.e.h=101;s.e.chain113=3;counter113(50,{wait:1});assert.equal(s.e.h,115)
 spawnAt(199);s.e.lastMagic=false;const first=strikeBase(false)
 s.e.lastMagic=true;assert(strikeBase(false)>first)
 for(const k of [0,9,49,99,149,199]){
  spawnAt(k);const amount=scales113()
  render();if(k%10===9)assert($('title').textContent===title113())
  s.e.h=1;hit();assert.equal(s.scales,amount);assert.equal(s.k,k+1)
  if(amount>1)assert(s.detail.includes(title113(k)))
 }
 console.log('PASS dragon tactics, elemental charms, 20 elite fights, 4 chapters, 5 languages, legacy save and rewards')
})
check(function exams(){
 L.value=1;motion=false;Math.random=()=>.5
 const exam=n=>commands79().get('actions/exam113_'+n+'/0')
 for(const [k,cap] of [[49,1],[50,2],[99,2],[100,3],[149,3],[150,4],[200,4]]){
  for(let l=1;l<15;l++){
   Object.assign(s,{k,l,zone:0,home:0,e:null,x:1e4,h:100,oldStep64:0})
   const count=Math.min(15-l,cap)
   const fee=Array.from({length:count},(_,i)=>i?Math.ceil(needLevel113(l+i)*.8):needLevel113(l)).reduce((a,b)=>a+b)
   s.x=fee-1;openPage('yard');assert(!exam(count))
   s.x++;render()
   if(count===1){assert(!exam(1));assert(commands79().has('actions/duel/0'));continue}
   s.x+=4;render()
   const old=exam(count);assert(old)
   render();old.onclick();assert(!s.e)
   const begin=exam(count)
   begin.onclick();begin.onclick()
   assert.equal(s.x,fee+4);assert.equal(s.e.exam113,count)
   assert(s.e.h>18+s.l*8+rankIndex()*3)
   s.e.h=1;hit()
   assert.equal(s.l,l+count);assert.equal(s.x,4)
  }
 }
 Object.assign(s,{k:150,l:1,x:300,h:100,zone:1,home:0})
 openPage('yard');assert(!exam(4))
 s.zone=0;render();exam(4).onclick()
 commands79().get('actions/flee/0').onclick()
 assert.equal(s.x,300);assert.equal(s.l,1)
 s.h=1;render();exam(4).onclick();hit()
 assert.equal(s.x,300);assert.equal(s.l,1);assert(!s.e)
 console.log('PASS mentor exams, thresholds, XP accounting, level cap, retreat, failure and stale taps')
})
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const tap=(frame,cmd)=>step(structuredClone(frame),{cmd:'actions/'+cmd+'/0',confirmed:true})
let frame=step(null,{cmd:''})
Object.assign(frame.state,{identityPending129:false,k:150,l:1,x:178,h:450,zone:0,home:0,place:'yard',e:null})
assert.throws(()=>tap(frame,'exam113_3'),/invalid action/)
frame=tap(frame,'exam113_4')
assert.equal(frame.state.e.exam113,4)
assert.throws(()=>tap(frame,'exam113_4'),/invalid action/)
while(frame.state.e)frame=tap(frame,'attack')
assert.deepEqual([frame.state.l,frame.state.x],[5,1])
console.log('PASS server mentor promotions and repeated action rejection')
