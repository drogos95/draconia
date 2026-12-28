// node combat-balance169.cjs [path/to/original/game.html]
// A/B the shipped combat functions with deterministic synthetic states. No writes,
// network or player data. This measures scripted policies, not real player behavior.
const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const stub=read(__dirname+'/test.cjs').split('\n').find(line=>line.startsWith('const stub='))
const mock=new Function(stub+';return stub')()
process.env.TZ='UTC'
Date.now=()=>Date.UTC(2026,11,24,2,5)
const compare=process.argv[2]
if(compare)run(compare,false)
run(__dirname+'/game.html',true)
function run(file,check){
 const game=read(file).split('<script>')[1].split('</script>')[0]
 const execute=new Function('require','check',mock+'\n'+game+'\n;('+simulate.toString()+')(check)')
 console.log(check?'Current build':'Reference build')
 execute(require,check)
}
function simulate(check){
 const start=structuredClone(s),samples=100
 motion=false;L.value=1
 function reset(seed,k,c,r,l=1){
  let v=seed+217
  Math.random=()=>((v=Math.imul(1664525,v)+1013904223>>>0)/4294967296)
  s=structuredClone(start)
  Object.assign(s,{k,c,r,l,peak:k?15:l,place:'wild',turns:15})
  s.h=max()
 }
 if(check){
  // Isolate the forest damage curve at a fixed roll with no armour or buffs.
  for(let level=1;level<=6;level++){
   reset(1,0,1,0,level);Math.random=()=>.5
   s.e={h:100,full:100,type:'wolf'}
   const prev=s.h,enemy=s.e.h
   hit()
   assert.equal(prev-s.h,4+level-(level<4?2:level<=5?1:0))
   assert.equal(enemy-s.e.h,7+2*level+Number(level<=5))
  }
  reset(1,0,1,0,3);s.m=0
  challenge()
  assert(artReady()&&starterFight169())
  hit(true,true)
  assert(!artReady()&&s.m===0)
  for(const extra of [{b:true},{deep:true},{match:true},{ambush:true},{keeper:0}]){
   s.e={h:60,type:'wolf',...extra}
   assert(!starterFight169())
  }
  s.e={h:60,type:'wolf'}
  assert(starterFight169())
  s.zone=1;assert(!starterFight169())
  s.zone=0;s.l=6;challenge();assert(!artReady()&&!starterFight169())
  reset(1,1,1,0,2);s.m=0;challenge();assert(!artReady()&&!starterFight169())
  function recoil(echo){
   reset(1,25,1,0,15);s.zone=4;spawn(true);s.e.technique=1
   const h=s.h;hit(true,echo)
   return h-s.h
  }
  assert.equal(recoil(true),Math.ceil(recoil(false)*.6))
  console.log('PASS training limits, no free MP, echo recoil')
 }
 function fight(skills){
  for(let round=0;s.e&&!s.dead;round++){
   assert(round<80)
   const special=skills&&artReady()
   const fire=special?s.c===1:skills&&s.m>0&&(s.e.style78!==0||s.e.struck)
   hit(Boolean(fire),special)
  }
 }
 // Follow the visible intent until the interruption. Spending a shield costs
 // one MP and no attack, just like the combat button. Do not refill mid-fight.
 function tacticalFight(){
  for(let round=0;s.e&&!s.dead;round++){
   assert(round<80)
   const mode=intent115(),building=s.e.edge115!==2
   if(mode===2&&s.m&&!s.guard&&!s.e.cover78){s.m--;s.guard=guardLength()}
   const wantFire=mode===1&&building
   const skill=artReady()&&(!building||(s.c===1)===wantFire)
   hit(skill?s.c===1:!!s.m&&wantFire,skill)
  }
 }
 const ids=['warrior','mage','rogue']
 // New saves with no purchases. Challenge the mentor whenever ready. Only use
 // a paid rest after losing a lesson. Stop at the first death or at 15 moves.
 for(const skills of [false,true])for(let c=0;c<3;c++){
  let levels=0,loss=0
  const deaths=[0,0,0]
  for(let r=0;r<3;r++)for(let seed=0;seed<samples;seed++){
   reset(seed,0,c,r)
   for(let step=0;step<15&&!s.dead;step++){
    spawn(false);fight(skills)
    if(!s.dead&&ready()){
     const old=s.l;challenge();fight(skills)
     if(old===s.l){loss++;assert(s.g>=5);s.g-=5;s.h=max();s.m=3}
     else s.peak=s.l
    }
   }
   deaths[r]+=Number(!!s.dead);levels+=s.l
  }
  console.log('15 moves',skills?'skills':'basic',ids[c],{deaths,runs:3*samples,level:+(levels/(3*samples)).toFixed(2),failedLessons:loss})
 }
 // Compare the original brute-force policy with a tactical route. Tier I
 // throughout, no potions, quests, talents or side activities. Both policies
 // rest between encounters. Only completed runs contribute to XP pacing.
 // Record the actual losses from the same 100 seeds on 1.42.2 as ceilings.
 // The tactical route must still finish all 100 runs per class without dying.
 const priorLosses={0:[0,0,0],1:[0,0,0],10:[0,32,0],50:[0,62,28],100:[0,56,5],199:[0,29,0]}
 for(const tactical of [false,true])for(const k of [0,1,10,50,100,199]){
  const counts=[],deaths=[]
  for(let c=0;c<3;c++){
   let moves=0,losses=0
   for(let seed=0;seed<samples;seed++){
    reset(seed,k,c,0);s.w=1;s.a=1
    let taken=0
    for(let step=0;s.l<15;step++){
     assert(step<180&&!s.dead,'progress stalled '+[k,c,seed,step])
     s.h=max();s.m=3
     if(ready())challenge()
     else {s.turns=15;spawn(false);taken++}
     if(tactical)tacticalFight()
     else fight(true)
     if(s.dead){losses++;break}
     s.peak=Math.max(s.l,s.peak)
    }
    if(!s.dead){assert.equal(s.l,15);moves+=taken}
   }
   if(check)assert(losses<=(tactical?0:priorLosses[k][c]),'increased losses '+[tactical,k,c,losses])
   counts.push(+(moves/(samples-losses)).toFixed(1));deaths.push(losses)
  }
  console.log('Central forest to 15',tactical?'tactical':'brute',k,{moves:counts,deaths,runsPerClass:samples})
 }
 // Full health, maximum allowed equipment, cover and ordinary class skills.
 // No potions, talents, gifts, relics or companions. Also test the final fight
 // with preparation. HP measured immediately before the final hit on wins.
 for(const k of [0,1,5,10,25,50,100,150,199,200])for(const prep of k===199?[false,true]:[false]){
  const row={}
  for(let c=0;c<3;c++){
   let wins=0,hp=0,n=0
   for(let r=0;r<6;r++){
    if(k<unlocks[r])continue
    for(let seed=0;seed<samples;seed++){
     reset(seed,k,c,r,15);s.zone=4;s.w=s.a=allowedTier()
     if(prep)s.charm78=k
     spawn(true);n++
     for(let round=0;s.e;round++){
      assert(round<80)
      const old=s.h/max()
      if(danger()&&!s.guard&&s.e.lastCover78!==dragonStage()){s.e.cover78=true;s.e.lastCover78=dragonStage()}
      const preferSteel=s.e.crown78&&s.e.lastMagic
      const special=artReady()&&!(s.c===1&&preferSteel)
      const magic=special?s.c===1:!!s.m&&!preferSteel
      hit(magic,special)
      if(s.k>k){wins++;hp+=old}
     }
    }
   }
   row[ids[c]]=wins+'/'+n+' '+(wins?Math.round(100*hp/wins)+'% HP':'–')
  }
  console.log('Dragon',k+1,prep?'prepared':'unprepared',row)
 }
}
