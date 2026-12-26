// Node 24. Run beside game.html and test.cjs. Uses in-memory storage only.
const fs=require('node:fs')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const source=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').split('\n').find(line=>line.startsWith('const stub=')).slice(11))
const run=new Function('require',stub+'\n'+source+'\n;('+checks.toString()+')()')
run(require)
function checks(){
 const original=Date.now
 try{
  let now=s.day*period+1000
  Date.now=()=>now;motion=false;L.value=1
  const command=id=>Array.from(commands79().entries()).find(([key])=>key.split('/')[1]===id)?.[1]
  const tap=id=>{
   const e=command(id);assert(e,'missing command '+id+' at '+s.place+' stage '+s.sp)
   e.onclick();return e
  }
  const saveLoad=()=>{s=JSON.parse(JSON.stringify(s));render()}
  const nextDay=()=>{now+=period;render()}
  const snap=()=>[s.g,s.herbs,s.p,s.tickets,s.shards,s.lessons170,s.turns,...s.cityScore]
  const secondTap=b=>{const state=JSON.stringify(s);b.onclick();assert.equal(JSON.stringify(s),state)}
  openPage('leisure');assert(!command('hall121_0'))
  for(let i=0;i<5;i++){
   L.value=i
   assert.equal(new Set([0,1,2,3,4].map(cityTitle121)).size,5)
   for(let z=0;z<5;z++)assert(cities[z][i].startsWith(cityTitle121(z)))
  }
  L.value=1
  Object.assign(s,{k:0,l:4,peak:4,beacons:1,g:30,tickets:0,herbs:0,shards:0,lessons170:0,turns:3})
  const start=s.turns
  for(let z=0;z<5;z++){
   s.zone=z;openPage('leisure')
   const old=command('hall121_'+z);assert(old)
   saveLoad();secondTap(old)
   secondTap(tap('hall121_'+z));saveLoad()
   assert(!command('hall121_'+z))
   assert.equal(s.halls121[z],s.day)
  }
  assert.deepEqual([s.g,s.tickets,s.herbs,s.lessons170,s.shards,s.turns],[27,1,2,2,1,start])
  nextDay();const past=command('hall121_4');assert(past)
  now+=period
  const gold=s.g;past.onclick();assert.equal(gold,s.g);assert(command('hall121_4'))
  s.g=0;render();assert(!command('hall121_4'))
  s.zone=0;s.tickets=ticketCap();render();assert(!command('hall121_0'))
  s.zone=3;s.g=100;s.lessons170=0;s.l=15;render();assert(!command('hall121_3'))
  console.log('PASS 5 named towns and services, replay, caps, affordability, clock rollover')
  s.l=3;s.k=0
  const seen=new Set()
  assert.equal(stories121.length,15)
  for(let z=0;z<5;z++)for(const pick of [0,1]){
   nextDay()
   s.zone=z;s.storySeen121=0;s.roadEvent=-1;s.fable=null
   for(let c=0;c<3;c++){
    openPage('wild')
    // The first win is never eligible. Then at most four eligible wins.
    if(!soul16().wins){after16({});assert(!currentStory121())}
    for(let i=0;i<4&&!currentStory121();i++)after16({})
    const q=currentStory121()
    assert(q);assert.equal(Math.floor(q.id/3),z)
    const id=q.id
    assert(!seen.has(id+'_'+pick));seen.add(id+'_'+pick)
    for(const lang of [1,2]){
     L.value=lang
     for(let i=0;i<6;i++)assert(storyLine121(id,i),id+'/'+i)
    }
    L.value=1
    openPage('square')
    const stale=command('story121_'+id+'_-1_'+(1-pick))
    secondTap(tap('story121_'+id+'_-1_'+pick));secondTap(stale)
    assert.equal(s.story121.left,2+pick)
    saveLoad();openPage('wild')
    for(let i=0;i<2+pick;i++){
     assert(!storyReady121(currentStory121()))
     after16({})
    }
    assert(storyReady121(currentStory121()))
    const a=snap();openPage('square')
    secondTap(tap('story121_'+id+'_'+pick+'_'+pick))
    assert(!s.story121);assert.notDeepEqual(a,snap())
   }
   for(let i=0;i<6;i++)after16({})
   assert(!s.story121,'daily cap')
  }
  s.story121={id:14,left:2,choice:0,day:s.day}
  s.zone=1;s.roadEvent=0;openPage('square')
  assert(command('roadherbs'))
  nextDay();assert(!command('roadherbs'))
  tap('story121_14_0_0');assert(command('roadherbs'))
  s.story121={id:1000,choice:0,left:-1,day:0};saveLoad();assert(command('roadherbs'))
  console.log('PASS 15 local tales, all 30 choices and endings, forest and time deadlines, legacy road queue, saves')
  function die(){
   Object.assign(s,{dead:true,h:0,sp:0,place:'wild',e:null,lostPurse:0,trial:null,verdict:''})
   render();tap('springPath')
  }
  for(let i=0;i<10;i++){
   s.zone=i%5;s.roadEvent=-1;L.value=i<5?1:2
   nextDay();die();const stale=command('grimStart');assert(stale)
   const resource=snap();secondTap(tap('cross121_start'));secondTap(stale)
   assert.equal(s.crossing121.id,i%5)
   tap('cross121_clue'+((i%5)%2));assert.equal(s.crossing121.light,5)
   saveLoad()
   for(let j=0;j<6&&s.crossing121.step===1;j++){
    const q=s.crossing121
    secondTap(tap('cross121_'+((q.round+q.id)%2===0?'cover':'flash')))
   }
   assert.equal(s.crossing121.step,2)
   saveLoad();secondTap(tap('cross121_farewell'+(i%2)))
   assert.equal(s.sp,3);assert(!s.crossing121)
   const after=snap();assert.notDeepEqual(after,resource)
   assert.equal(after[i%2?4:7+s.zone]-resource[i%2?4:7+s.zone],i%2?1:2)
   tap('revive');assert(!s.dead);assert.equal(s.h,max());assert.equal(s.turns,resource[6])
   die();assert(!command('cross121_start'));assert(!command('grimStart'));tap('ferry');tap('revive')
  }
  nextDay();die();tap('cross121_start');tap('cross121_clue1');assert.equal(s.crossing121.light,3)
  tap('cross121_flash');assert.equal(s.sp,3);assert(!s.crossing121);tap('revive')
  nextDay();die();tap('cross121_start');tap('cross121_clue0')
  for(let j=0;j<6;j++)tap('cross121_cover')
  assert.equal(s.sp,3);tap('revive')
  nextDay();die();tap('cross121_start');tap('ferry');assert(!s.crossing121);tap('revive')
  nextDay();die();s.crossing121={step:99};saveLoad();assert(command('grimStart'));tap('ferry');tap('revive')
  console.log('PASS 5 afterlife quests, 10 outcomes, light, failure, timeout, day limit, ferry, replay and invalid saves')
 }finally{Date.now=original}
}
// If the online replay builder is present, exercise exactly the same commands
// across separate server frames. No remote fetch, database or user profile.
if(fs.existsSync(__dirname+'/online/guard/build.cjs')){
 const assert=require('node:assert/strict')
 const step=new Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
 let f=step(null,{})
 const go=cmd=>{f=step(JSON.parse(JSON.stringify(f)),{cmd});return f.state}
 Object.assign(f.state,{place:'leisure',l:4,peak:4,zone:2,g:0,beacons:1,room:''})
 assert.equal(go('actions/hall121_2/0').g,12)
 assert.throws(()=>go('actions/hall121_2/0'),/invalid action/)
 Object.assign(f.state,{place:'square',story121:{day:f.state.day,id:7,choice:-1,left:0}})
 assert.equal(go('roadCard/story121_7_-1_1/0').story121.left,3)
 assert.throws(()=>go('roadCard/story121_7_1_1/0'),/invalid action/)
 f.state.story121.day--
 assert.equal(go('roadCard/story121_7_1_1/0').story121,undefined)
 Object.assign(f.state,{place:'wild',h:0,dead:true,sp:1,grimDay:-1})
 assert.equal(go('actions/cross121_start/0').crossing121.id,2)
 go('actions/cross121_clue0/0')
 for(let i=0;i<3;i++){go('actions/cross121_cover/0');go('actions/cross121_flash/0')}
 assert.equal(go('actions/cross121_farewell0/0').sp,3)
 assert.equal(go('actions/revive/0').dead,false)
 console.log('PASS supplied online replay builder, service, delayed claim and posthumous quest')
}
