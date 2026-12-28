// Run with node reliquary140-test.cjs. No network, accounts, or saved heroes.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const raw=fs.readFileSync(__dirname+'/test.cjs','utf8')
const stub=JSON.parse(raw.match(/^const stub=(.*)$/m)[1])
const game=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
function check(){
 motion=false
 const base=structuredClone(s)
 function reset(k=200){
  s=Object.assign(structuredClone(base),{sex70:0,identityPending129:false,place:'forge',room:'',zone:0,day:Math.floor(Date.now()/period),k,l:12,h:30,g:50000000,made:0,runes:0,e:null,dead:false})
  delete s.kit180;delete s.jewels140
 }
 const cmd=(op,id)=>['jewel140',op,id,s.jewels140?.rev||0,s.day].join('/')
 const play=(op,id)=>{
  const key=cmd(op,id)
  assert(actJewel140(key),key)
  assert(!actJewel140(key),'replay '+key)
 }
 const equip=id=>{if(equipped140(id%8)!==id)play('wear',id)}
 const suit=(set,n=8)=>{
  for(let i=0;i<n;i++)if(!own140(8*set+i))award140(8*set+i)
  play('outfit',8*set)
 }
 for(let lang=0;lang<5;lang++){
  L.value=String(lang)
  for(const [get,n] of [[name140,130],[lore140,130],[setName140,12]]){
   const entries=Array.from({length:n},(_,i)=>get(i))
   assert(entries.every(v=>typeof v==='string'&&v.trim()===v&&v.length>1&&!/[<>]/.test(v)))
   assert.equal(new Set(entries).size,n)
  }
 }
 L.value='1'
 assert.equal(name140(106),'Перо сера Клюва де Кря')
 assert.equal(name140(95),'Вузол вічності')
 assert.equal(name140(129),'Медальйон Забутого бога')
 for(let i=0;i<130;i++){
  assert.equal(gate140(i),i<120?[0,0,1,2,4,8,12,20,35,50,90,150,0,0,10][i>>3]:[1,4,8,12,20,35,50,90,150,200][i-120])
  assert.equal(rarity140(i),i<120?[1,1,2,2,3,3,4,4,4,5,5,6,0,2,4][i>>3]:6)
 }
 // Existing investment remains effective, without copying its level or taking gold.
 reset()
 const hp=max(),work=workPay(),cargo=offerAt(0,1),heal=potionHP(),gold=s.g
 s.kit180=[1,2,3,4,5,6]
 initJewels140()
 assert.equal(s.g,gold)
 assert.equal(max(),hp+7);assert.equal(workPay(),work+4);assert.equal(offerAt(0,1),cargo+9);assert.equal(potionHP(),heal+18)
 for(let i=0;i<6;i++){
  assert.equal(equipped140(i),96+i)
  assert.equal(activeKit140(i),i+1)
  play('off',96+i)
  assert.equal(kitLevel180(i),i+1);assert.equal(activeKit140(i),0)
 }
 assert.equal(max(),hp);assert.equal(workPay(),work);assert.equal(offerAt(0,1),cargo);assert.equal(potionHP(),heal)
 initJewels140()
 for(let i=0;i<6;i++){assert.equal(equipped140(i),-1);equip(96+i)}
 assert.equal(oldSet140(),1);assert.equal(max(),hp+7);assert.equal(s.g,gold)
 reset()
 Object.assign(s,{made:3,craft0:'Роса',craft1:'Світанок',craft2:'Ріка'})
 initJewels140()
 assert([0,1,2].every(i=>own140(96+i)&&forged140(i)))
 assert.equal(level140(96),0);assert.deepEqual(traitsFor140(96,1),[['hp',3]])
 const initial=s.g
 play('raise',96);assert.equal(level140(96),1);assert.equal(initial-s.g,180)
 award140(0);equip(0);assert(!forged140(0));assert(own140(96));equip(96);assert(forged140(0));assert.equal(s.craft0,'Роса')
 reset()
 s.jewels140={owned:[0,0,9,96,119,120,129,130,null,'5',false,-1,2.5],levels:{0:9,9:-2,119:2.5,7:5},worn:[0,9,119,3,4,5,6,7],copies:{0:1010,7:8},dust:-20,rev:2.5}
 initJewels140()
 assert.deepEqual(s.jewels140.owned,[0,9,119]);assert.deepEqual(s.jewels140.worn,[0,9,-1,-1,-1,-1,-1,-1])
 assert.deepEqual(s.jewels140.levels,{0:7});assert.deepEqual(s.jewels140.copies,{0:999})
 assert.equal(s.jewels140.dust,0);assert.equal(s.jewels140.rev,0)
 // Buy the old six and two new pieces, collect every set and standalone special.
 reset()
 for(let id=0;id<120;id++){
  const slot=id%8,initial=s.g
  if(id>=96&&id<104){
   const price=[180,180,180,270,270,216,210,240][id-96]
   play('buy',id);assert.equal(s.g,initial-price)
  }else award140(id)
  assert(own140(id));assert.equal(level140(id),1)
  equip(id);assert.equal(equipped140(slot),id)
  assert(!actJewel140(cmd('wear',id)))
  for(let n=1;n<7;n++){
   const cost=Math.ceil([180,450,1100,2600,5500,11000,21500][n]*(starter140(id)?[10,10,10,15,15,12][slot]:10+rarity140(id))/10)
   const before=s.g
   assert.equal(price140(id),cost);play('raise',id)
   assert.equal(s.g,before-cost);assert.equal(level140(id),n+1)
  }
  assert(!actJewel140(cmd('raise',id)))
  play('off',id);assert.equal(equipped140(slot),-1);assert.equal(level140(id),7)
  assert(!actJewel140(cmd('off',id)))
 }
 assert.deepEqual(s.kit180,[7,7,7,7,7,7])
 assert.equal(s.jewels140.owned.length,114);assert.equal(Object.keys(s.jewels140.levels).length,114)
 const loaded=JSON.parse(JSON.stringify(s.jewels140))
 s.jewels140=loaded;initJewels140()
 assert(ids140.every(id=>level140(id)===7))
 for(let id=120;id<130;id++){
  award140(id);assert(!own140(id))
  for(const op of ['wear','buy','make','raise','off','dust','outfit','deal'])assert(!actJewel140(cmd(op,id)))
 }
 // Uneven and partial sets. Only complete pairs grant another set trait.
 for(let set=0;set<12;set++){
  reset()
  const expected={}
  function add([stat,value]){expected[stat]=(expected[stat]||0)+value}
  for(let i=0;i<8;i++){
   const id=8*set+i
   award140(id);equip(id);traitsFor140(id).forEach(add)
   if(i%2)add(traits140[set][i>>1])
   assert.equal(setLevels140()[set],i+1)
   for(const [stat,n] of Object.entries(expected))assert.equal(power140(stat),n,set+' / '+i+' / '+stat)
  }
  play('off',set*8);assert.equal(setLevels140()[set],7)
  play('outfit',set*8);assert.equal(setLevels140()[set],8)
 }
 reset(0)
 award140(88);assert(!actJewel140(cmd('wear',88)));assert(!actJewel140(cmd('raise',88)));assert(!actJewel140(cmd('outfit',88)))
 s.k=150;equip(88);assert(power140('hp')>0)
 s.k=0;assert.equal(power140('hp'),0);assert.equal(equipped140(0),-1)
 // Equipping or swapping repeatedly must never generate free healing or gold.
 reset()
 suit(0);s.h=max()
 play('off',0);assert.equal(s.h,max())
 const clipped=s.h
 for(let i=0;i<10;i++){equip(0);play('off',0)}
 assert.equal(s.h,clipped);assert.equal(s.g,gold)
 reset()
 suit(0);assert.equal(power140('hp'),20);assert.equal(power140('guard'),3);assert.equal(power140('first'),3)
 s.e={type:'wolf',h:100};assert.equal(counter140(21),18);assert.equal(counter140(2),1)
 s.e.match=true;assert.equal(counter140(21),21);assert.equal(damage140(false),0)
 reset()
 suit(5);s.e={type:'wolf',h:999,full:999};s.m=1;s.h=max()
 hit(true);assert(s.e.echo140);assert.equal(s.m,1,'first spell costs no mana')
 hit(true);assert.equal(s.m,0,'second spell costs one mana')
 reset()
 suit(6);s.e={type:'wolf',h:30};s.h=1
 firstTurn140(false,false,true,100);assert.equal(s.h,3,'leech capped at remaining enemy HP')
 reset()
 suit(8);s.e={type:'wolf',h:100};s.h=0;revive140()
 assert.equal(s.h,Math.ceil(max()/5))
 s.h=0;revive140();assert.equal(s.h,0,'revival only once per day')
 s.day++;revive140();assert(s.h>0)
 reset()
 award140(106);equip(106);s.e={type:'wolf',h:100}
 const rnd=Math.random
 try{
  Math.random=()=>0
  assert.equal(firstTurn140(false,false,true,1),4+2*s.l)
  assert.equal(firstTurn140(false,false,false,1),0)
 }finally{Math.random=rnd}
 // Duplicates buy one new piece, never a server relic or the special feather.
 reset()
 for(let i=0;i<5;i++)award140(0)
 assert.equal(s.jewels140.copies[0],4)
 for(let i=0;i<4;i++)play('dust',0)
 assert(own140(0));assert.equal(s.jewels140.dust,4);assert(!actJewel140(cmd('dust',0)))
 s.place='wild';assert(!actJewel140(cmd('make',1)))
 s.place='hero';play('make',1);assert.equal(s.jewels140.dust,0);assert(own140(1))
 s.jewels140.dust=100
 for(const id of [1,96,102,103,106,120])assert(!actJewel140(cmd('make',id)))
 const sale=merchant140(),cash=s.g
 s.place='square';assert(!actJewel140(cmd('deal',sale)));s.place='bag'
 play('deal',sale);assert.equal(s.g,cash-merchantCost140());assert(own140(sale))
 assert(!actJewel140(cmd('deal',sale)))
 // Even with every optional roll missing, the third clear and the pity drop pay out.
 reset(0)
 s.place='wild';s.e={type:'wolf',h:0,full:8}
 const randomPick=roll140
 try{
  roll140=n=>n-1
  wildFind140();wildFind140();assert.equal(jewels140().owned.length,0)
  wildFind140();assert.equal(jewels140().owned.length,1)
  const drop=jewels140().recent
  assert.equal(gate140(drop),0)
  for(let fight=4;fight<=17;fight++)wildFind140()
  assert.equal(jewels140().copies[drop],undefined)
  wildFind140();assert.equal(jewels140().copies[drop],1)
  const snapshot=JSON.stringify(s.jewels140)
  s.e.ambush=true;wildFind140()
  assert.equal(JSON.stringify(s.jewels140),snapshot)
 }finally{roll140=randomPick}
 // A party report and an island discovery pay out only once per source.
 reset()
 const trip={done:true,mins:30,win:true},member={name:'Борин',role:0,lv:1,xp:0,trip}
 takeReport60(member,trip)
 const reportRev=s.jewels140.rev
 assert.equal(reportRev,1)
 assert.equal(takeReport60(member,trip),0);assert.equal(s.jewels140.rev,reportRev)
 reset();s.place='travel'
 const sail=op=>localSail138(op,{rev:fleet138().rev,day:fleet138().day,pick:0,answer:answers138[0]})
 sail('sail');sail('land')
 const found=s.jewels140.rev
 assert.equal(found,1);assert.equal(s.jewels140.recent>>3,2)
 sail('return');sail('sail');sail('land')
 assert.equal(s.jewels140.rev,found)
 console.log('PASS 5 catalog languages, 120 items to VII, 48 cumulative set traits, legacy saves, specials, crafting and merchant')
}
new Function('require',stub+'\n'+game+'\n;('+check.toString()+')()')(require)
// Guard tests. Exercise the packaged rules using only a temporary in-memory save.
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const start=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Астер'}})
const run=(f,cmd,extra={})=>step(structuredClone(f),{cmd,confirmed:true,...extra})
const make=(f,op,id)=>['jewel140',op,id,f.state.jewels140?.rev||0,f.state.day].join('/')
const reject=(f,cmd,extra)=>assert.throws(()=>run(f,cmd,extra),/invalid action/,cmd)
Object.assign(start.state,{place:'bag',room:'',l:12,k:0,g:210,zone:0})
const buy=make(start,'buy',102)
reject(start,make(start,'buy',103))
reject(start,make(start,'buy',104))
reject(start,make(start,'wear',0))
reject(start,make(start,'buy',120))
reject(start,make(start,'buy','0102'))
reject(start,make(start,'make',130))
reject(start,make(start,'trade',102))
reject(start,make(start,'buy',102)+'//')
reject(start,make(start,'buy',-1))
reject(start,make(start,'buy',2.5))
reject(start,buy.replace(/\/\d+$/,'/'+(start.state.day-1)))
reject(start,buy.replace('/102/0/','/102/2/'))
reject(start,'navigate129',{via:[buy]})
for(const changes of [{place:'square'},{g:209},{dead:true},{e:{type:'wolf',h:30,full:30}},{place:'forge',smith:4,k:50,room:'starShop'}]){
 const f=structuredClone(start)
 Object.assign(f.state,changes)
 reject(f,buy)
}
const owned=run(start,buy)
assert.equal(owned.state.g,0);assert.deepEqual(owned.state.jewels140.owned,[102]);assert.equal(owned.state.jewels140.worn[6],102)
reject(owned,buy)
reject(owned,make(owned,'buy',102))
reject(owned,make(owned,'wear',102))
const off=run(owned,make(owned,'off',102))
assert.equal(off.state.jewels140.worn[6],-1)
const again=run(off,make(off,'wear',102))
assert.equal(again.state.jewels140.worn[6],102)
again.state.g=5000
reject(again,make(again,'raise',102))
again.state.k=1
const raise=make(again,'raise',102),raised=run(again,raise)
assert.equal(raised.state.g,4550)
assert.equal(raised.state.jewels140.levels[102],2)
reject(raised,raise)
const forge=structuredClone(raised)
forge.state.place='forge';forge.state.jewels140.dust=20
for(const id of [96,102,106,119,120])reject(forge,make(forge,'make',id))
const crafted=run(forge,make(forge,'make',0))
assert.equal(crafted.state.jewels140.dust,16)
reject(crafted,make(crafted,'make',0))
reject(crafted,make(crafted,'dust',0))
const set=run(crafted,make(crafted,'outfit',0))
assert.equal(set.state.jewels140.worn[0],0)
assert.equal(set.state.jewels140.worn[6],102)
reject(set,make(set,'outfit',1))
set.state.jewels140.copies[0]=1
const melted=run(set,make(set,'dust',0))
assert.equal(melted.state.jewels140.dust,17);assert.equal(melted.state.jewels140.worn[0],0)
const old=structuredClone(start)
old.state.kit180=[1,2,3,4,5,6]
const oldOff=run(old,make(old,'off',96))
assert.deepEqual(oldOff.state.kit180,old.state.kit180)
assert.equal(oldOff.state.jewels140.worn[0],-1)
assert.equal(oldOff.state.jewels140.worn[5],101)
console.log('PASS Guard: gold, locks, legacy, crafting, partial outfits, stale day, revision replay and malformed commands')
// Check effects via the same server turn that changes monster HP and pays the reward.
const priorRandom=Math.random
try{
 Math.random=()=>.5
 function strike(items=[],life=500,struck=false){
  const f=structuredClone(start)
  const worn=Array(8).fill(-1),levels={}
  for(const id of items){worn[id%8]=id;levels[id]=7}
  Object.assign(f.state,{place:'wild',g:0,x:0,k:150,h:80,
   e:{h:life,full:life,type:'wolf',struck,usedMagic16:true},
   jewels140:{worn,owned:items,levels,copies:{},rev:1}})
  return run(f,'actions/attack/0').state
 }
 const baseHit=strike(),boostedHit=strike([1])
 assert.equal(baseHit.e.h-boostedHit.e.h,7)
 assert.equal(strike([],500,true).e.h,strike([1],500,true).e.h)
 const baseWin=strike([],1),boostedWin=strike([2,3],1)
 assert.equal(boostedWin.g-baseWin.g,7)
 assert.equal(boostedWin.x,baseWin.x+Math.round(.07*baseWin.x))
 assert.equal(boostedWin.jewels140.wins,1)
}finally{Math.random=priorRandom}
console.log('PASS Guard: first strike, victory gold, experience and loot roll')
