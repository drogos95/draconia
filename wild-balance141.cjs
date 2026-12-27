// Offline balance probe. Usage: node wild-balance141.cjs [--file=game.html] [--samples=160] [--late] [--rebirth] [--json]
// Keep the same seed for paired opening encounters. No network or player saves.
// Each row starts fully healed. Forest columns also test a five-fight outing at
// the stated level, with no training, no extra purchases, and the drops you earn.
// Dens use the actual room gate. A rolled ambush counts as that room's encounter.
const fs=require('node:fs'),path=require('node:path')
const option=(key,def)=>process.argv.find(a=>a.startsWith('--'+key+'='))?.slice(key.length+3)??def
const filename=option('file',path.join(__dirname,'game.html'))
const samples=Number(option('samples','160'))
if(!Number.isInteger(samples)||samples<1||samples>5000)throw Error('Use 1 to 5000 samples')
const raw=fs.readFileSync(filename,'utf8')
const source=raw.split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(path.join(__dirname,'test.cjs'),'utf8').match(/^const stub=(.*)$/m)[1])
process.env.TZ='UTC'
class Clock extends Date{
 constructor(...args){super(...(args.length?args:[Clock.now()]))}
 static now(){return Date.UTC(2026,11,24,12,15)}
}
const rng=Object.create(Math)
let seed=1,loot=7
function restart(i){
 seed=Math.imul(1000003,i+829)>>>0
 loot=(seed^0xa53f6613)>>>0
}
rng.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const environment={crypto:{getRandomValues(a){
 for(let i=0;i<a.length;i++)a[i]=loot=(Math.imul(loot,1664525)+1013904223)>>>0
 return a
}}}
function simulate(){
 L.value='1';motion=false
 const fresh=structuredClone(s)
 const profiles=[
 // name, dragons, level, zone, room (-1 forest, -2 rare, -3 Sky Watch), equipment variant, race, class
 ['new, unarmed',0,1,0,-1,'bare'],
 ['new, tier I',0,1,0,-1],
 ['early trail',0,4,0,-1],
 ['first rare',0,4,0,-2],
 ['first northern trip',0,10,3,-1],
 ['northern beacon',0,10,3,0],
 ['east, first ascent',0,15,4,-1],
 ['west guardian',2,5,1,2],
 ['new life at 8',8,1,0,-1,'bare'],
 ['southern trail',8,9,2,-1],
 ['south, watch set',8,9,2,-1,'watch'],
 ['southern rare',8,9,2,-2,'watch'],
 ['south, vampire',8,9,2,-1,'watch',5],
 ['south, elf mage',8,9,2,-1,'watch',1,1],
 ['south, rogue',8,9,2,-1,'watch',0,2],
 ['southern guardian',8,9,2,2],
 ['east, basic',20,15,4,-1],
 ['east, watch set',20,15,4,-1,'watch'],
 ['eastern rare',20,15,4,-2,'watch'],
 ['eastern guardian',20,15,4,2,'watch'],
 ['new life at 50',50,1,0,-1,'bare'],
 ['north, heirlooms',50,12,3,-1,'heirlooms'],
 ['deep room, north',50,12,3,1,'heirlooms'],
 ['northern guardian',50,12,3,2,'heirlooms']
 ]
 if(late)for(const k of [200,600,1000]){
  profiles.push(['east '+k,k,15,4,-1,'divine'],['east '+k+' stacked',k,15,4,-1,'stacked'])
  for(const [enemy,room] of [['rare',-2],['guardian',2],['Sky Watch',-3]]){
   for(const [gear,r,c] of [['divine',0,0],['ice',1,1],['phoenix',5,2],['stacked',0,0]]){
    profiles.push([k+' '+enemy+' '+gear,k,15,4,room,gear,r,c])
   }
  }
 }
 // The dragon resets weapon, armour and levels. Compare that exact start
 // against buying replacement gear or playing a few levels unequipped.
 if(rebirth)for(const k of [1,5,8,20,50,90,150,200,600,1000]){
  for(const l of [1,3,6]){
   for(const gear of ['bare','equipped']){
    profiles.push(['reset '+k+' lvl '+l+' '+gear,k,l,0,-1,gear])
   }
  }
  if(k===8||k===50||k===200){
   profiles.push(['reset '+k+' elf mage',k,1,0,-1,'bare',1,1])
   profiles.push(['reset '+k+' rogue',k,1,0,-1,'bare',0,2])
  }
 }
 function build([label,k,l,zone,room,gear,r=0,c=0]){
  s=structuredClone(fresh)
  Object.assign(s,{k,l,zone,r,c,m:3,sex70:0,identityPending129:false,place:'wild',peak:k?15:l,
   e:null,guard:0,turns:60,p:l===1?0:3,q:0,beacons:k?5:zone>=3?3:0,litReady:false})
  s.w=s.a=gear==='bare'?0:allowedTier()
  s.talentPaths=[[],[],[]]
  const branch=[[0,2,6],[8,10,15],[16,18,22]][c]
  s.talentPaths[c]=branch.slice(0,unlockedDepth())
  if(['watch','divine','ice','phoenix','stacked'].includes(gear)){
   const offset={watch:0,divine:88,ice:56,phoenix:64,stacked:88}[gear]
   const owned=Array.from({length:8},(_,i)=>i+offset)
   s.jewels140={owned,worn:[...owned],levels:Object.fromEntries(owned.map(i=>[i,gear==='watch'?3:7]))}
  }
  if(gear==='stacked'){
   // Same warrior as divine, carrying trained permanent rewards.
   s.loot.fill(4);s.club=0;s.clubXP[0]=40;s.amulet=1;s.vaultWins[1]=6
   s.familiar=0;s.famXP[0]=60
   s.crew=[{name:'Scout',role:0,lv:15,xp:0}];s.escort57=0
   s.domain113={owned:63,maps:31,influence:[3,3,3,3,3]}
   assert(domainPower113()===13&&amuBonus(1)===15&&guildBonus(0)===5&&bond(0)===5)
  }
  if(gear==='heirlooms')s.kit180=[5,5,5,5,5,5]
  initJewels140();s.h=max()
  if(room>=0){
   assert(canDelve64()&&s.l>=vaultGate(zone),label)
   s.halls[zone]=room
  }else assert(s.l>=1+3*zone,label)
  assert(activeRace121()===r&&s.w<=allowedTier(),label)
  return structuredClone(s)
 }
 // The player sees attack ranges and predicted retaliation. Prioritise certain
 // kills, a stagger or a safe dodge, then efficiency. Heal only when needed.
 function tactical(defend){
  const ready=artReady(),m=s.m
  const moves=[[false,false]]
  if(m)moves.push([true,false])
  if(ready)moves.push([s.c===1,true])
  const ranked=moves.map(([magic,tech])=>{
   const damage=strikeBase(magic,tech),forecast=forecast115(magic,tech)
   const incoming=forecast?.hi||0
   const finish=damage>=s.e.h
   const score=finish?10000-Number(magic&&!tech):
    damage-1.4*incoming+(!incoming?8:0)+(willBreak115(magic,tech)?10:0)
   return {magic,tech,incoming,finish,score}
  }).sort((a,b)=>b.score-a.score)
  let move=ranked[0]
  if(!move.finish&&move.incoming>0&&m>0&&!s.guard&&
   (defend||move.incoming>=s.h||move.incoming>max()*.18||s.e.h>2*strikeBase(false)&&intent115()===2)){
   s.m--;s.guard=guardLength();return 'shield'
  }
  if(!move.finish&&move.incoming>0&&s.p&&!potionBlocked130()&&
    (s.h<=move.incoming||s.h<=max()*.35&&max()-s.h>=potionHP())){
   drink130();return 'potion'
  }
  hit(move.magic,move.tech);return 'hit'
 }
 const round=x=>Math.round(x*10)/10
 function measure(profile,plan){
  const begin=build(profile),room=profile[4],length=room===-1?5:1
  if(plan==='guard')begin.talentPaths[begin.c]=[[1,4,7],[9,13,15],[17,20,23]][begin.c].slice(0,unlockedDepth())
  let deaths=0,firstDeaths=0,firstHits=0,firstLoss=0,foeHP=0,ones=0,firstNoLoss=0
  let fights=0,doses=0,rests=0,gold=0,revivals=0
  for(let sample=0;sample<N;sample++){
   restart(sample)
   s=structuredClone(begin)
   // The global victory count survives a rebirth and influences opening style.
   if(s.l>1||s.k){s.q=sample%12;s.rareGap=sample%8}
   for(let encounter=0;encounter<length;encounter++){
    if(plan==='rest'&&encounter&&(s.h<max()||s.m<3)){
     s.place='tavern';const cash=s.g;fullRest130();s.place='wild'
     if(s.g<cash)rests++
    }
    if(room===-3)watchStart130(s.zone,s.k)
    else if(room<0){
     if(room===-2)s.rareGap=8
     let visits=0
     do{spawn(false);assert(++visits<30,'too many peaceful visits')}while(!s.e)
     if(room===-2)assert(validKind(s.e.rare)>=0)
    }else enterDen()
    assert(s.e,profile[0])
    const initialHP=s.h,full=s.e.h
    let hits=0
    for(let action=0;s.e;action++){
     assert(action<75,'combat did not finish')
     const result=plan==='skill'||plan==='guard'?tactical(plan==='guard'):(hit(false),'hit')
     if(result==='hit')hits++
     if(result==='potion')doses++
    }
    fights++
    if(!encounter){
     firstHits+=hits
     firstLoss+=100*(initialHP-s.h)/initialHP
     firstDeaths+=Number(s.dead)
     firstNoLoss+=Number(initialHP===s.h)
     foeHP+=full;ones+=Number(hits===1&&!s.dead)
    }
    if(s.dead){deaths++;break}
   }
   gold+=s.g-begin.g;revivals+=Number(s.jewels140?.phoenix===s.day)
  }
  return {sample:profile[0],plan,k:begin.k,l:begin.l,tier:begin.w,hero:begin.h,
   foe:round(foeHP/N),hits:round(firstHits/N),'1hit%':round(100*ones/N),'clean%':round(100*firstNoLoss/N),
   'loss%':round(firstLoss/N),'death1%':round(100*firstDeaths/N),'death5%':length>1?round(100*deaths/N):null,
   'revived%':round(100*revivals/N),
   fights:round(fights/N),pots:round(doses/N),rests:round(rests/N),net:round(gold/N)}
 }
 return profiles.flatMap(row=>(row[4]===-1?['attack','skill','rest']:['attack','skill','guard']).map(plan=>measure(row,plan)))
}
const run=new Function('require','Math','Date','globalThis','restart','N','late','rebirth',stub+'\n'+source+'\nreturn ('+simulate.toString()+')()')
const rows=run(require,rng,Clock,environment,restart,samples,process.argv.includes('--late'),process.argv.includes('--rebirth'))
if(process.argv.includes('--json'))console.log(JSON.stringify({samples,rows}))
else{
 console.log('Fresh encounters per row:',samples,'| attack: no healing, skill: forecast + potions, rest: attack + tavern between fights')
 console.log('guard: defensive talents + preemptive shield. Late profiles use full VII jewellery on warrior, elf mage and vampire rogue.')
 if(process.argv.includes('--late'))console.log('stacked: warrior with max relics, guild, attack pet, escort, opening charm and full domain.')
 console.log('1hit, clean, loss and death1 describe only fight one. Death5, potions, rests and net gold cover the outing.')
 console.table(rows)
}
