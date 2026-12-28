// Offline-only. Use real progression handlers, turn clocks, mentors and the online replay rules.
const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
function paths(){
 const assert=require('node:assert/strict'),base=structuredClone(s)
 let now=Date.UTC(2026,11,27,5)
 Date.now=()=>now
 Math.random=()=>.5
 window.confirm=()=>true
 L.value=1;motion=false
 function reset(extra={}){
  s=Object.assign(structuredClone(base),{
   identityPending129:false,sex70:0,name70:'Лада',k:8,l:1,peak:15,x:0,g:2000,r:0,c:0,zone:0,home:0,
   a:4,w:4,m:3,p:3,e:null,dead:false,beacons:5,day:Math.floor(now/period),
   turns:60,turnAt164:now,place:'hero',room:''
  },extra)
  initJewels140();s.h=max();render()
 }
 function get(id){return commands79('actions').get('actions/'+id+'/0')}
 function press(id){
  const el=get(id)
  assert(el&&!el.disabled,[id,s.place,s.l,s.k].join(' '))
  el.onclick()
  return el
 }
 function choose(path){openPage('hero');press('calling151_'+s.k+'_'+path);assert.equal(pathChoice151(),path)}
 reset({k:0,l:3});assert(!get('calling151_0_0'))
 s.l=4;render();window.confirm=()=>false;press('calling151_0_2');assert.equal(pathChoice151(),-1)
 window.confirm=()=>true
 const stale=get('calling151_0_1')
 assert(!get('calling151_0_0'));choose(2);stale.onclick();assert.equal(pathChoice151(),2)
 assert.equal(pathXP151(4),Math.ceil(need()*.24))
 s.k++;assert.equal(pathChoice151(),-1);assert.equal(pathUsed151(0),0)
 reset({l:10})
 assert.equal(pathXP151(2),48)
 choose(1);assert.equal(pathXP151(2),72)
 s.tickets=1;openPage('wild')
 const hunt=press('hunt')
 assert.equal(s.x,72);assert.equal(s.tickets,2)
 hunt.onclick();assert.equal(s.x,72)
 press('hunt');press('hunt');press('hunt');assert.equal(s.tickets,2)
 assert.equal(s.x,Math.ceil(need()*.81));assert.equal(pathXP151(2),0)
 const c={name:'Ада',lv:3,xp:0},q={done:true,win:true,mins:120}
 c.trip={...q,win:false};takeReport60(c,c.trip);assert.equal(pathUsed151(3),0)
 c.trip=q;takeReport60(c,q);assert.equal(s.x,need());assert(s.exReports[0].heroXP>0)
 assert.equal(takeReport60(c,q),0);assert.equal(s.x,need())
 s.x+=11;assert.equal(gameplayXP151(100,'story'),0);assert.equal(s.x,need()+11)
 reset({l:14});assert.equal(gameplayXP151(999,'story'),need())
 s.l=15;s.x=0;assert.equal(gameplayXP151(100,'story'),0);assert.equal(pathEarn151(4),0)
 reset({l:8});choose(0)
 const pot=s.p
 s.e={match:true,cup:false};ringResult(false);assert.equal(s.x,0)
 s.e={match:true,cup:false};ringResult(true);assert.equal(s.p,pot+1);assert.equal(s.x,Math.ceil(need()*.42))
 s.e={deep:true,den:denIndex()};finishDen();assert.equal(pathUsed151(0),Math.ceil(need()*.18));assert.equal(s.p,pot+1)
 reset({l:9});choose(2)
 s.favor={id:2,n:0};advanceJob(1);assert.equal(pathUsed151(5),Math.ceil(need()*.6))
 const first=s.x;advanceJob(1);assert.equal(first,s.x)
 assert.equal(pathUsed151(4),0);practice(1);assert.equal(pathUsed151(4),Math.ceil(need()*.18))
 const day=s.callingDay151,shards=s.shards
 s.k++;choose(2);pathEarn151(4);assert.equal(s.shards,shards);assert.equal(day,s.callingDay151)
 assert.equal(pathEarn151(4),0)
 function run(artisan){
  reset()
  const start=now
  if(artisan)choose(2)
  const total={forest:0,hunt:0,work:0,duel:0}
  function fight(){
   for(let n=0;s.e;n++){
    assert(n<40&&!s.dead)
    press(artReady()?'art'+s.c:s.m?'fire':'attack')
   }
   assert(!s.dead)
  }
  function rest(){
   if(s.h===max()&&s.m===3)return
   openPage('tavern');press('royal')
  }
  while(s.l<15){
   if(pendingTalent()){
    openPage('hero');press('talent'+optionsAt(s.c,s.talentPaths[s.c])[0])
   }
   if(artisan){
    openPage('forge')
    while(!ready()&&pathXP151(4)){
     if(!s.jobs){now+=period;render()}
     press('work');total.work++
    }
    openPage('wild')
    while(!ready()&&pathXP151(2)){press('hunt');total.hunt++}
   }else while(!ready()){
    if(!s.turns){now+=period;render()}
    rest();openPage('wild');press('forest');total.forest++;fight()
   }
   assert(ready())
   const level=s.l
   rest();openPage('yard');press('duel');total.duel++;fight()
   assert.equal(s.l,level+1)
  }
  return {...total,gameDays:(now-start)/period}
 }
 const forest=run(false),artisan=run(true)
 assert(forest.forest>1&&artisan.forest===0&&artisan.work>0&&artisan.hunt>0)
 assert.equal(forest.duel,14);assert.equal(artisan.duel,14)
 console.log('PASS no-forest route from 1 to 15 vs standard route',JSON.stringify({forest,artisan}))
}
class Clock extends Date{}
new Function('require','Math','Date',stub+'\n'+game+'\n;('+paths.toString()+')()')(require,Object.create(Math),Clock)
const assert=require('node:assert/strict')
const step=new Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
let f=step(null,{cmd:''})
Object.assign(f.state,{identityPending129:false,sex70:0,k:8,l:10,x:0,place:'hero',room:'',e:null,jobs:5,day:Math.floor(Date.now()/14400000)})
const cmd='actions/calling151_8_2/0'
assert.throws(()=>step(structuredClone(f),{cmd}),/confirm/)
f=step(f,{cmd,confirmed:true})
assert.equal(f.state.calling151.id,2)
assert.throws(()=>step(structuredClone(f),{cmd,confirmed:true}),/invalid/)
f.state.place='forge'
f=step(f,{cmd:'actions/work/0'})
assert.equal(f.state.x,58)
const snap=structuredClone(f)
f=step(f,{cmd:''})
assert.equal(f.state.x,58);assert.deepEqual(f.state.study151,snap.state.study151)
console.log('PASS path choice, stale actions, real expedition payout, ring, vault, errands, level caps, server replay')
