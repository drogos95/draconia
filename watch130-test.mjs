// Run from the project root with node watch130-test.mjs ./game.html
// Reads the candidate game and the project's real guard wrapper. No network.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const local=path.dirname(fileURLToPath(import.meta.url))
const file=path.resolve(process.argv[2]||path.join(local,'game.html'))
const guard=[path.dirname(file),local,path.join(local,'..')].map(p=>path.join(p,'online','guard')).find(p=>fs.existsSync(path.join(p,'head.js.txt')))
const wrap=file=>fs.readFileSync(path.join(guard,file),'utf8')
const js=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0]
const source=wrap('head.js.txt')+js.slice(0,js.indexOf('// Optional device session'))+
 js.slice(js.lastIndexOf('loadResidents();init66();'),js.lastIndexOf('render();setInterval(tick'))+'\n'+wrap('tail.js.txt')
const {step79}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
const roundtrip=h=>JSON.parse(JSON.stringify(h))
const step=(h,cmd='',extra={})=>step79(h&&roundtrip(h),{cmd,...extra})
const identity=h=>step(h,'identity',{identity:{r:0,c:0,sex:0,name:'Aster'}})
const btn=(h,id)=>step(h,'actions/'+id+'/0')
const refuse=(h,id)=>assert.throws(()=>btn(h,id),/invalid action/)
const seed=identity(step(null))
const hero=(k=1000,z=0,l=15)=>{
 const h=roundtrip(seed)
 Object.assign(h.state,{k,zone:z,place:'wild',l,peak:15,w:7,a:7,p:10,h:30+5*l+3*k,m:3,g:300,turns:15,beacons:5,q:30,talentPaths:[[0,3,7],[],[]]})
 return step(h)
}
const contract=h=>btn(h,'watch130_'+h.state.zone+'_'+h.state.k)
const switchTo=(h,place)=>{h.state.place=place;return step(h)}
const atCity=(h,z)=>{h.state.zone=z;h.state.m=3;h.state.h=30+5*h.state.l+3*h.state.k;return switchTo(h,'wild')}
const choose=(h,rank,n)=>btn(h,'vow130_'+rank+'_'+n)
const tactics=h=>{
 // A real interruption and class attack whenever possible.
 const e=h.state.e,c=h.state
 const mode=(e.style78+e.round115*(c.zone%2?2:1))%3
 if(e.edge115!==2&&mode===1&&c.m)return btn(h,'fire')
 if(e.technique===0)return btn(h,'art0')
 if(e.edge115!==2&&mode===2&&!c.guard&&c.m)return btn(h,'shield')
 return btn(h,'attack')
}
const win=h=>{
 const before=h.state.turns
 h=contract(h)
 assert.equal(h.state.turns,before-1)
 for(let i=0;h.state.e&&i<40;i++)h=tactics(h)
 assert(!h.state.dead&&!h.state.e)
 return step(h)
}
const savedNow=Date.now,savedRand=Math.random
try{
 let now=seed.state.day*14400000+10000
 Date.now=()=>now
 Math.random=()=>.51
 const literal=hero(199)
 refuse(literal,'watch130_0_199')
 let h=hero(200)
 const normal=btn(h,'forest')
 assert(!normal.state.e.watch130)
 const extra=contract(h)
 assert.equal(extra.state.e.watch130,1)
 assert(extra.state.e.h>normal.state.e.h)
 assert(extra.state.h-btn(extra,'attack').state.h>normal.state.h-btn(normal,'attack').state.h)
 // Compare identical enemies and opening stances. A different wind-up by
 // itself can outweigh the contract bonus. Also follow both fights to victory.
 let pairs=0
 const resolve=start=>{
  let fight=start,attacks=0
  for(let i=0;fight.state.e&&i<40;i++){
   const old=fight.state.e.h
   fight=tactics(fight)
   if(!fight.state.e||fight.state.e.h<old)attacks++
  }
  assert(!fight.state.dead&&!fight.state.e)
  assert.equal(fight.state.p,start.state.p)
  assert.equal(fight.state.turns,start.state.turns)
  return attacks
 }
 for(const k of [200,250,300,500,700,1000])for(const z of [0,2,4]){
  const regular=btn(hero(k,z),'forest'),start=hero(k,z)
  start.state.q+=(regular.state.e.style78-(k+start.state.q+z)%3+3)%3
  const watch=contract(start)
  assert.equal(regular.state.e.type,watch.state.e.type)
  assert.equal(regular.state.e.style78,watch.state.e.style78)
  assert(watch.state.e.h>regular.state.e.h)
  const response=h=>h.state.h-btn(h,'attack').state.h
  assert(response(watch)>response(regular),'counter '+[k,z])
  assert(resolve(watch)>resolve(regular),'attacks '+[k,z])
  pairs++
 }
 console.log('PASS',pairs,'matched watch encounters, stronger counter and longer tactical fight')
 assert.equal(step(extra).state.e.watch130,1)
 refuse(extra,'watch130_0_200')
 refuse(extra,'vow130_250_1')
 h=btn(extra,'flee')
 assert(!h.state.sky130)
 h.state.turns=0;h.state.turnAt164=Date.now()
 refuse(h,'watch130_0_200')
 refuse(hero(250,2,3),'watch130_2_250')
 const locked=win(hero(249))
 assert(!locked.state.sky130)
 let unlocked=win(hero(250))
 assert.equal(unlocked.state.sky130[0].mask,1)
 assert(!unlocked.state.sky130[1])
 console.log('PASS 200+ optional contracts, one turn, reload, flee, pressure, level gate and no early progress')

 h=hero()
 refuse(h,'watch130_1_1000')
 const view=btn(h,'watchJournal130')
 assert.equal(view.state.place,'tasks')
 refuse(view,'vow130_1000_1')
 h=win(h)
 assert.equal(h.state.sky130[8].mask,1)
 assert.equal(h.state.sky130[4]?.mask,1)
 assert.equal(h.state.sky130[5]?.mask,1)
 h=win(atCity(h,0))
 assert.equal(h.state.sky130[8].mask,1)
 for(let z=1;z<4;z++)h=win(atCity(h,z))
 assert.equal(h.state.sky130[8].mask,15)
 h=step(h,'footer/hero/0')
 refuse(h,'vow130_1000_1')
 refuse(h,'vow130_500_5')
 h=choose(h,500,2)
 refuse(h,'vow130_500_1')
 h=win(atCity(h,4))
 assert.equal(h.state.sky130[8].mask,31)
 assert.equal(h.state.sky130[3].choice,2)
 h=btn(h,'watchJournal130')
 const ranks=[250,300,400,500,600,680,750,850,1000]
 for(const rank of ranks)if(rank!==500){
  h=choose(h,rank,1);refuse(h,'vow130_'+rank+'_1');refuse(h,'vow130_'+rank+'_2')
 }
 assert.deepEqual(h.state.sky130.map(v=>v.choice),[1,1,1,2,1,1,1,1,1])
 const records=roundtrip(h.state.sky130)
 assert.deepEqual(step(h).state.sky130,records)
 console.log('PASS all nine goals, city masks, no double count, ally gate, one choice per title per cycle, save and reload')

 const before=contract(hero(1000,1)),chosen=contract(atCity(h,1))
 assert(chosen.state.e.full<before.state.e.full)
 assert.equal(chosen.state.guard,1)
 const baseHit=before.state.e.h-btn(before,'attack').state.e.h
 const newHit=chosen.state.e.h-btn(chosen,'attack').state.e.h
 assert(newHit>baseHit)
 const normal0=btn(hero(1000,1),'forest'),normal1=btn(atCity(h,1),'forest')
 const beforeFire=normal0.state.e.h-btn(normal0,'fire').state.e.h
 const afterFire=normal1.state.e.h-btn(normal1,'fire').state.e.h
 assert(afterFire>beforeFire)
 h=atCity(h,4)
 Object.assign(h.state,{e:{type:'ogre',b:true,h:1,full:1200},g:123456,b:230000,property:3})
 h=btn(h,'attack')
 assert.equal(h.state.k,1001);assert(h.create)
 refuse(h,'vow130_1000_2')
 h=identity(h)
 assert.deepEqual(h.state.sky130,records)
 assert.equal(h.state.b,230000);assert.equal(h.state.property,3)
 h=step(h,'footer/hero/0')
 for(const rank of ranks)h=choose(h,rank,rank===500?5:2)
 assert.deepEqual(h.state.sky130.map(v=>v.choice),[2,2,2,5,2,2,2,2,2])
 const thunder=contract(atCity(h,0))
 assert(thunder.state.e.full>contract(hero(1001,0,1)).state.e.full)
 assert.equal(thunder.state.guard,0)
 console.log('PASS inter-city effects, stronger opening, dragon verdict, new era, preservation at 1001, re-vote after rebirth')

 // Compare the same finishing hit with and without the contract flag.
 // Drop, strike, city, race, and fixed roll are held constant. The extra
 // reward is XP only, so the contract must never mint additional gold.
 function finish(h,watch=true,choices=null){
  const copy=roundtrip(h)
  copy.state.e.h=1
  if(!watch)delete copy.state.e.watch130
  if(choices)copy.state.sky130=choices
  return btn(copy,'attack')
 }
 const a=contract(hero(1000,1,9)),f=finish(a,false)
 const w=finish(a)
 assert.equal(w.state.x-f.state.x,30)
 assert.equal(w.state.g,f.state.g);assert.equal(w.state.b,f.state.b)
 assert.equal(w.state.q,f.state.q);assert.equal(w.state.q,a.state.q+1)
 const ally=finish(a,true,records)
 assert.equal(ally.state.x-w.state.x,18+10)
 assert.equal(ally.state.g,w.state.g)
 const allyForest=finish(a,false,records)
 assert.equal(allyForest.state.x-f.state.x,18+10)
 const distant=contract(hero(1000,0,9))
 assert.equal(finish(distant,true,records).state.x-finish(distant,true).state.x,10)
 const storm=contract(hero(1001,0,9))
 const wind=finish(storm,true,records),thunderWin=finish(storm,true,h.state.sky130)
 assert.equal(thunderWin.state.x-wind.state.x,20+30-10)
 assert.equal(thunderWin.state.g,wind.state.g)
 const liveXP=step(w)
 assert.equal(liveXP.state.x,w.state.x);assert.equal(liveXP.state.g,w.state.g)
 refuse(liveXP,'attack')
 const d=contract(hero(1000,1,12))
 d.state.h=2000
 const taken=btn(d,'potion')
 assert.equal(taken.state.e.usedItem16,true)
 assert(!finish(taken).state.sky130?.[7])
 assert(!finish(a).state.sky130?.[7])
 assert.equal(finish(d).state.sky130[7].mask,2)
 d.state.e.round115=7
 const slower=finish(d)
 assert(!slower.state.sky130?.[2])
 assert(!slower.state.sky130?.[4])
 assert(!slower.state.sky130?.[5])
 d.state.w=4;d.state.a=4
 assert(!finish(d).state.sky130?.[1])
 console.log('PASS exact contract, ally, epoch and fate XP, no gold bonus or duplicate credits, challenge criteria')
 for(const [i,rank] of ranks.entries()){
  const before=win(hero(rank-1,0))
  assert(!before.state.sky130?.[i], 'No premature goal '+rank)
  const after=win(hero(rank,0))
  assert.equal(after.state.sky130?.[i]?.mask,1,'Goal available '+rank)
  const boss=hero(rank-1,4)
  const count=before.state.sky130?.length||0
  Object.assign(boss.state,{e:{b:true,h:1,full:1150,type:'ogre',round115:0},b:200000,property:3})
  if(count)boss.state.sky130=before.state.sky130
  const victory=btn(boss,'attack')
  assert.equal(victory.state.k,rank)
  assert(victory.create)
  const next=identity(victory)
  assert.deepEqual(next.state.sky130,before.state.sky130)
  assert.equal(next.state.property,3)
  assert.equal(next.state.b,200000)
  assert.equal(next.state.g,boss.state.g+20)
  assert.equal(next.state.l,1)
  assert.equal(next.state.x,0)
 }
 console.log('PASS all nine exact threshold crossings, original dragon purse, prior choices and city progress')
 for(const k of [0,200,999]){
  h=hero(k,4);h.state.h=1
  const hp=btn(switchTo(h,'bag'),'potion').state.h
  assert.equal(hp,1+Math.max(25,Math.ceil((105+3*k)*.06))+(k>=250?5:0))
 }
 h=hero(999,4);h.state.h=1000
 h=btn(h,'dragon')
 for(let i=1;i<=3;i++){
  const hp=h.state.h,p=h.state.p
  h=btn(h,'potion')
  assert.equal(h.state.h-hp,192);assert.equal(h.state.p,p-1);assert.equal(h.state.e.doses130,i)
  refuse(h,'potion');h=btn(h,'attack')
 }
 refuse(h,'potion')
 const dead=hero(999)
 dead.state.dead=true;dead.state.h=0;dead.state.sp=0
 const p=dead.state.p
 h=btn(btn(btn(dead,'springPath'),'ferry'),'revive')
 assert.equal(h.state.p,p+1);assert.equal(h.state.h,3102)
 h.state.dead=true;h.state.h=0;h.state.m=0
 h=btn(btn(btn(h,'springPath'),'ferry'),'revive')
 assert.equal(h.state.p,p+1);assert.equal(h.state.m,3)
 now+=4*60*60*1000
 h.state.dead=true;h.state.h=0
 h=btn(h,'springPath');assert.equal(h.state.p,p+2)
 console.log('PASS 25 to 192 HP potion, one per attack and three per scaled fight, spring bonus once per game day')
} catch(e) {
 console.error(e.name,e.message,String(e.stack).split('\n').filter(l=>!l.includes('data:text/javascript')).slice(1,5).join('\n'))
 process.exitCode=1
} finally{Date.now=savedNow;Math.random=savedRand}
