// Run with node test.cjs (Node 24). No network or actual player data.
const fs=require('node:fs')
const game=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub="const assert=require('assert')\nclass E{\nsetAttribute(){}\nconstructor(){this.dataset={};this.style={setProperty(){}};this.children=[]}\nappend(...a){this.children.push(...a)}\nreplaceChildren(){this.parts=[];this.children=[]}\nset innerHTML(h){this.html=h;this.children=[];if(h.startsWith('<div><h3>'))this.children=[new E,new E]}\nget innerHTML(){return this.html||''}\nget firstChild(){return this.children[0]}\nget lastChild(){return this.children.at(-1)}\ninsertAdjacentHTML(pos,h){(this.parts??=[]).push(h);if(h.includes('undefined'))throw Error(h)}\n}\nconst store={},localStorage={setItem(){}},document={getElementById:id=>store[id]??=new E,createElement:()=>new E,documentElement:{dataset:{}},querySelector:k=>store[k]??=new E},scrollTo=()=>{},setInterval=()=>{}\nconst window={confirm:()=>true,matchMedia:()=>({matches:true})}\n"
function test(scenario,chosen=-1){new Function('require','CHOSEN',stub+'\n'+game+'\n;('+scenario.toString()+')()')(require,chosen)}
test(function trophies(){
;L.value=1;motion=false;Math.random=()=>.5
const btn=id=>actions.children.find(e=>e.dataset.id===id)
const tap=id=>{let e=btn(id);assert(e&&!e.disabled,id);e.onclick()}
Object.assign(s,{q:11,k:0,x:0,l:1,r:0,e:{h:1,type:'wolf',full:10}})
hit();assert.equal(s.x,14);assert.equal(s.loot[0],1);assert(s.detail.includes(target184(0)))
let before=s.g;openPage('tasks');tap(chapterReady()?'claimLight':'quest');assert.equal(s.g,before+100);assert.equal(s.q,2)
openPage('bag');assert(!btn('relic0'));assert.equal(boost(0),1)
s.e={type:'wolf',h:100};let hp=s.h;hit();assert.equal(s.familiar,0);assert.equal(s.e.h,85);s.e=null
for(let i=0;i<5;i++)takeLoot('wolf',false)
assert.equal(s.loot[1],1)
for(let i=0;i<5;i++)takeLoot('wolf',false)
assert.equal(s.shards,1)
s.loot.fill(1);s.g=1000;s.shards=12;openPage('forge');assert(!btn('refine7'))
const refine=['jewel140','refine',101,s.jewels140?.rev||0,s.day].join('/')
assert(!actJewel140(refine));s.k=2
for(let lang=0;lang<5;lang++){
 L.value=lang;openPage('bag');openPage('forge')
 assert(!btn('refine7'));assert(btn('refine0')&&btn('refine4'))
}
s.k=0;L.value=1;openPage('bag');assert.equal(max(),44);assert.equal(boost(1),1)
s.h=max();assert.equal(boost(5),1);assert.equal(boost(6),1)
s.k=2;openPage('forge');s.jobs=4;s.smith=0;tap('work');assert.equal(s.g,1007)
tap('refine0');tap('refine0');assert(btn('refine0').disabled)
s.k=0;s.e={b:true,h:200,type:'ogre',phase:2,full:200};render();assert($('notice').textContent.includes('Полум’я'))
tap('shield');tap('attack');assert.equal(s.guard,1);assert(!danger())
s.e.h=1;tap('attack');assert.equal(s.scales,1);assert.equal(s.q,2);assert(freeRace());assert(s.loot.every((q,i)=>q===boost(i)))
s.c=1;s.identityPending129=false;assert(!freeRace()) // confirmed selection fixture
s.k=2;s.g=500;openPage('forge');tap('refine0');assert.equal(boost(0),4);assert.equal(s.scales,0);assert.equal(s.shards,0);assert.equal(s.g,185)
assert(!btn('refine0'));s.tav=1;s.rate=5;let chance=visitChance();s.rate=15;assert(visitChance()<chance)
console.log('PASS loot, duplicates, automatic enhancements, health, forge, scale, breath, quest, class, tavern')
})
// The seeded campaign also depends on hourly weather and town rotations.
const wallClock79=Date.now
Date.now=()=>new Date(2026,11,24,0,30).getTime()
for(const chosenClass of [-1,0,1,2])test(function campaign(){
s.c=Math.max(0,CHOSEN);let uses=0
;let state=1783;Math.random=()=>((state=state*16807%2147483647)/2147483647)
let now=Date.now();Date.now=()=>now;motion=false;L.value=1
let spent=0,healed=0,days=0,duels=0,walks=0,hits=0,gearcount=0,minHP=1,banked=0
function tap(k){const el=actions.children.find(a=>a.dataset.id===k);if(!el||el.disabled)throw Error([k,s.place,s.k,s.l,s.h,s.g,s.turns]);el.onclick()}
function rest(){if(s.h<max()||s.m<3){openPage('tavern');tap('royal');healed++}}
function combat(){let i=0;while(s.e){
 if(modern141()&&!s.e.b&&!s.guard&&s.m&&s.e.h>strikeBase(false)&&
   (windup141()||s.e.deep||validKind(s.e.rare)>=0||forecast115(false).hi>=s.h*.17))tap('shield')
 if(s.e.b){
  if(danger()&&actions.children.some(a=>a.dataset.id==='cover78'))tap('cover78')
  if(s.h<max()*.7&&!potionBlocked130()&&s.h+25<=max())tap('potion')
  if(!s.guard&&s.m&&!s.e.cover78&&!dragonFinish112()&&(adapted113()||danger()||s.h<max()*.6))tap('shield')
  if(s.e.crown78&&s.e.lastMagic&&s.m){tap('attack');hits++;assert(!s.dead);continue}
 }
 if(CHOSEN>=0&&artReady()){tap('art'+s.c);uses++}else tap(s.m&&(s.e.style78!==0||s.e.struck)&&!(adapted113()&&s.e.lastMagic)?'fire':'attack');hits++;if(s.dead)throw Error('dead '+[CHOSEN,s.k,s.l,s.w,s.a,s.q]);if(s.e)minHP=Math.min(s.h/max(),minHP);assert(++i<50)}}
function nextDay(){if(s.turns===0){now+=period;days++;render()}}
openPage('tavern');assert(!actions.children.some(el=>el.dataset.id==='own'))
for(let k=0;k<200;k++){
 assert(s.k===k)
 if(k===gate64.own){s.g+=openingCost();openPage('estate');tap('own')}
 openPage('market');tap('armor'); if(s.g>=25)tap('shop')
 while(s.l<15){
 if(CHOSEN>=0&&pendingTalent()){
 openPage('hero');const next=optionsAt(s.c,s.talentPaths[s.c])
 tap('talent'+next[(s.c+s.talentPaths[s.c].length)%2])
 }
 nextDay()
 if(s.q>=5){openPage('tasks');tap(chapterReady()?'claimLight':'quest')}
 if(s.g<20){openPage('forge');if(s.jobs>0)tap('work');if(s.cash>=10){openPage('estate');tap('collect')}}
 if(s.g>=65&&!s.w){openPage('market');tap('shop')}
 rest()
 if(ready()){openPage('yard');tap('duel');duels++}
 else{openPage('wild');tap('forest');walks++}
 combat()
 }
 nextDay();rest();openPage('market')
 while(s.w<allowedTier()&&s.g>=25*(s.w+1))tap('shop')
 while(s.a<allowedTier()&&s.g>=20*(s.a+1))tap('armor')
 openPage('travel');actions.children[0].children[0].children[4].onclick();actions.children[0].children[1].children[0].onclick();openPage('wild')
 const charm=actions.children.flatMap(el=>el.children).find(el=>el.dataset.id==='charm78')
 if(charm)charm.onclick()
 tap('dragon');combat()
}
if(CHOSEN>=0)assert(uses>0);console.log({classId:CHOSEN,uses,k:s.k,rank:ranks[1][rankIndex()],walks,healed,duels,hits,days,minHP,cash:s.cash,renown:s.renown})

assert.equal(s.k,200)
},chosenClass)
Date.now=wallClock79

test(function fiveBeacons(){
 L.value=1;motion=false;Math.random=()=>.5
 const btn=id=>actions.children.find(e=>e.dataset.id===id)
 function tap(id){const el=btn(id);assert(el&&!el.disabled,id);el.onclick()}
 function travel(to){
  openPage('travel');actions.children[0].children[0].children[to].onclick()
  actions.children[0].children[1].children[0].onclick();assert.equal(s.zone,to)
 }
 function claim(){
  openPage('tasks');const prev=s.beacons;tap('claimLight')
  assert.equal(s.beacons,prev+1);claimLight();assert.equal(s.beacons,prev+1)
 }
 openPage('square');$('path62').children.find(e=>e.dataset.id==='saga').onclick();assert.equal(s.place,'tasks')
 function fight(id){
  openPage('wild');tap(id);assert(s.e)
  while(s.e){
   if(btn('cover78'))tap('cover78')
   if(s.m&&!s.guard&&!s.e.cover78&&!finisher115()&&(windup141()||s.e.b))tap('shield')
   tap(artReady()?'art'+s.c:s.m?'fire':'attack')
  }
  assert(!s.dead)
 }
 s.h=1;openPage('tavern');tap('cheap');assert.equal(s.h,35)
 fight('forest');claim();assert.equal(s.familiar,0)
 openPage('forge');tap('work');assert(!s.litReady)
 travel(1);let g=s.g;openPage('forge');tap('work');assert.equal(s.g-g,8)
 claim();assert.equal(s.shards,4)
 travel(2);g=s.g;openPage('wild');tap('hunt');assert.equal(s.g-g,14)
 claim();openPage('crew');tap('pet1');assert.equal(s.familiar,1)
 travel(3);s.l=10;s.h=max();s.m=3;s.x=0
 fight('dungeon');assert.equal(s.x,Math.round((2+8+40+6+10)*1.36*1.04*1.25))
 claim();assert.equal(s.scales,2)
 travel(4);s.l=15;s.h=max();s.m=3;s.w=1;s.a=1;s.famXP[1]=14
 fight('dragon');assert.equal(s.beacons,5);assert.equal(s.zone,0)
 assert.equal(s.scales,3);assert.equal(petLv(1),2)
 openPage('crew');tap('pet2');assert.equal(s.familiar,2)
 for(let lang=0;lang<5;lang++){
  L.value=lang
  for(let n=0;n<=5;n++){s.beacons=n;openPage('tasks');openPage('crew')}
 }
 function counter(k,guard,magic){
  Object.assign(s,{k,guard,m:3,h:100,r:0,c:0,familiar:-1,e:{b:true,h:200,full:300,phase:2,type:'ogre'}})
  render()
  const warning=$('notice').textContent
  if(guard){
   assert(!warning.includes(t('warn'+k)))
   assert(warning.includes(t('shield'))&&warning.includes('✓'))
   assert(warning.includes(k===0?'+55%':t('drKind1')))
  }else assert(warning.includes(t('warn'+k)))
  tap(magic?'fire':'attack');assert(!danger());return s.e.h
 }
 counter(0,0,false);const burned=s.h;counter(0,1,false);assert(s.h>burned)
 counter(1,0,false);assert.equal(s.m,2);counter(1,1,false);assert.equal(s.m,3)
 const healed=counter(2,0,false);assert.equal(healed-counter(2,0,true),25)
 console.log('PASS all five chapters, travel, one-time rewards, pets, level-up, rebirth, three dragon counters')
})

test(function household(){
 s.k=16 // unlocked for this scenario
 L.value=1;motion=false;Math.random=()=>.1
 let now=Date.now();Date.now=()=>now
 const get=id=>actions.children.find(e=>e.dataset.id===id)
 function tap(id){const el=get(id);assert(el&&!el.disabled,id);el.onclick()}
 s.g=5400;s.h=2;s.m=1;openPage('estate');tap('build');tap('atHome')
 assert.equal(s.h,max());assert.equal(s.m,3);assert.equal(s.restDay,s.day);assert(!get('atHome'))
 tap('land');tap('gardenUp');$('back').onclick();tap('harvest');assert.equal(s.herbs,3);assert(get('harvest').disabled)
 const old=s.p;tap('distill');assert.equal(s.p,old+1);assert(get('distill').disabled)
 tap('build');assert(get('harvest').disabled);tap('build');assert.equal(s.property,3)
 now+=period;render();tap('harvest');assert.equal(s.grain,7)
 tap('tradeCart');assert(get('tradeCart').disabled);tap('kitchen');assert.equal(s.dishes,4)
 assert.equal(s.grain,0);assert(get('kitchen').disabled)
 openPage('estate');tap('own');s.rate=6;now+=6*600000;render()
 assert.equal(s.guests,6);assert.equal(s.cash,40);assert.equal(s.dishes,0);assert.equal(s.served,4)
 render();assert.equal(s.cash,40);const purse=s.g;tap('collect');assert.equal(s.g,purse+40)
 assert.equal(s.served+s.stays+s.cash,0);assert(get('collect').disabled)
 s.renown=100;render();for(let i=0;i<4;i++)tap('upgrade')
 assert.equal(capacity(),2);now+=600000;render();assert.equal(s.stays,2)
 now+=48*3600000;render();assert.equal(s.stays,290);assert.equal(s.inTips,128);assert.equal(s.cash,1160+128)
 s.herbs=18;s.grain=12;openPage('estate')
 for(let i=0;i<6;i++){tap('distill');tap('kitchen')}
 assert.equal(s.brewXP,7);assert.equal(s.dishes,26);assert.equal(s.p,old+9)
 for(let lang=0;lang<5;lang++){
 L.value=lang;openPage('estate');openPage('tavern');openPage('hero')
 for(let i=0;i<4;i++){
 s.roadEvent=i;s.h=2;s.grain=2;s.turns=8;openPage('square')
 const card=document.getElementById('roadCard');assert(!card.hidden)
 const choice=card.children[lang%2];assert(!choice.disabled);choice.onclick()
 assert.equal(s.roadEvent,-1);const after=JSON.stringify(s);choice.onclick();assert.equal(JSON.stringify(s),after)
 }}
 s.roadCount=0;for(let i=0;i<3;i++){const prior=s.lastRoad78;rollRoad();assert.notEqual(s.roadEvent,prior);assert(s.roadEvent>=0&&s.roadEvent<4);s.roadEvent=-1}
 rollRoad();assert.equal(s.roadEvent,-1)
 s.roadEvent=2;s.turns=13;s.grain=0;render();assert(!document.getElementById('roadCard').children[1].disabled)
 const keep=[s.grain,s.herbs,s.dishes,s.smith,s.cookXP,s.brewXP,s.cash,s.tav,s.property,s.garden]
 s.e={b:true,h:1,full:200,type:'ogre'};hit();render()
 assert.deepEqual(keep,[s.grain,s.herbs,s.dishes,s.smith,s.cookXP,s.brewXP,s.cash,s.tav,s.property,s.garden])
 console.log('PASS estate, recipes, caravan, offline income, guest capacity, five languages, all road choices and rebirth')
})

test(function progression(){
 L.value=1;motion=false;Math.random=()=>.5
 let now=Date.now();Date.now=()=>now
 const ids=node=>Array.from(node.children).filter(e=>e.dataset.id&&!e.hidden).map(e=>e.dataset.id)
 const footer=document.querySelector('footer')
 const tap=k=>{const e=actions.children.find(e=>e.dataset.id===k);assert(e&&!e.disabled&&!e.hidden,k);e.onclick()}
 const fight=()=>{while(s.e)tap(s.m?'fire':'attack')}
 openPage('square')
 assert.deepEqual(ids(footer),['hero','square'])
 assert.deepEqual(ids($('path62')),['saga']);const groups=()=>$('hub64').children.find(e=>e.id==='menu').children
 assert.deepEqual(ids(groups()[0]),['wild','yard'])
 assert.deepEqual(ids(groups()[1]),['tavern','trade','leisure','pastime'])
 assert.deepEqual(ids(groups()[2]),['estate','work153','stock153'])
 openPage('wild');assert.deepEqual(ids(actions),['forest']);tap('forest');assert(footer.hidden);fight()
 assert(ids(footer).includes('bag'));assert(ids(actions).includes('claimLight'))
 tap('claimLight');assert(ids(footer).includes('crew')&&ids(footer).includes('travel'))
 openPage('crew');assert(!ids(actions).includes('pet1'))
 openPage('leisure');assert(!ids(actions).includes('ring'))
 s.l=2;s.h=max();s.x=need();openPage('yard');tap('duel');fight()
 assert.equal(s.l,3);assert(!s.detail.includes(t('ring')))
 openPage('leisure');assert(!ids(actions).includes('ring'));s.k=2
 openPage('leisure');assert(ids(actions).includes('seals'));tap('ring');assert(!ids(actions).includes('cup'))
 const q=s.q;const oldGold=s.g
 for(let n=0;n<3;n++){s.h=max();s.m=3;tap('spar');fight()}
 assert.equal(s.ringWins,3);assert.equal(s.q,q);assert(!ids(actions).includes('spar'));assert(ids(actions).includes('cup'))
 for(let n=0;n<3;n++){s.h=max();s.m=3;tap('cup');fight()}
 assert.equal(s.cups,1);assert.equal(s.g,oldGold+111);assert(!ids(actions).includes('cup'))
 assert.equal(s.cityScore[0],19);assert.equal(standing(),1)
 now+=period;render();tap('cup');tap('flee');assert(!ids(actions).includes('cup'))
 tap('spar');s.h=1;tap('attack');assert.equal(s.h,1);assert(!s.dead);assert.equal(s.g,oldGold+111)
 $('back').onclick();assert(ids(actions).includes('ring'))
 s.l=5;render();assert(ids(actions).includes('seals'));s.k=6;render();tap('seals');tap('club1');assert(!ids(actions).includes('club2'))
 s.h=max();openPage('wild');tap('forest');fight();assert.equal(s.clubXP[1],1)
 s.zone=1;assert.equal(standing(),0)
 now+=period;openPage('leisure');tap('seals');tap('club2');assert.equal(s.club,2)
 s.g=100;s.h=1;s.m=0;s.e={type:'ogre',h:200,full:200};render();tap('attack')
 assert(s.dead);assert.equal(s.g,50);tap('coinsPath');assert.equal(s.g,75);assert(!ids(actions).includes('springPath'))
 tap('ferry');tap('revive');assert(!s.dead&&s.h===max())
 s.dead=true;s.sp=0;s.lostPurse=0;const p=s.p;render();assert.deepEqual(ids(actions),['springPath'])
 tap('springPath');tap('ferry');tap('revive');assert.equal(s.p,p+1);assert.equal(s.m,3)
 for(let lang=0;lang<5;lang++){
 L.value=lang;openPage('leisure');tap('ring');$('back').onclick();tap('seals')
 }
 s.e={b:true,h:1,full:200,type:'ogre'};s.zone=4;openPage('square');hit();render()
 openPage('leisure');assert(ids(actions).includes('seals')&&ids(actions).includes('ring'))
 console.log('PASS beginner menu, unlocks, arena, daily cup, defeat, guilds, local fame, underworld and rebirth')
})

test(function guidedJourney(){
 L.value=1;motion=false;Math.random=()=>.5
 let now=Date.now();Date.now=()=>now
 const controls=()=>[...actions.children,...$('path62').children,...($('hub64').children.find(e=>e.id==='menu')?.children||[]).flatMap(el=>el.children)]
 const button=k=>controls().find(e=>e.dataset.id===k&&!e.disabled&&!e.hidden)
 function tap(k){assert(button(k),k);button(k).onclick()}
 function hint(k){assert.deepEqual(controls().filter(e=>e.dataset.suggest==='yes').map(e=>e.dataset.id),k?[k]:[])}
 openPage('square');hint('wild');tap('wild');hint('forest')
 $('tips').onclick();hint(null);assert($('trailTip').hidden)
 $('tips').onclick();hint('forest');tap('forest');hint('fire');tap('fire');hint('claimLight')
 tap('claimLight');hint('travel')
 let tickets=s.tickets;tap('travel');assert.equal(target,1);assert.equal(s.tickets,tickets)
 $('back').onclick();assert.equal(s.place,'tasks');$('back').onclick();assert.equal(s.place,'wild')
 $('back').onclick();assert.equal(s.place,'square')
 tap('saga');tap('travel');actions.children[0].children[1].children[0].onclick()
 assert.equal(s.zone,1);assert.equal(s.tickets,tickets-1);assert.equal(trail.length,0)
 tap('saga');tap('forge');hint('work');tap('work');hint('claimLight')
 s.q=12;s.litReady=false;openPage('square')
 hint('quest');assert(button('quest').textContent.includes('100'));const g=s.g;tap('quest');assert.equal(s.q,2);assert.equal(s.g,g+100)
 s.x=need();openPage('square');hint('yard');tap('yard');tap('travel');assert.equal(target,0);assert.equal(s.zone,1)
 s.x=0;s.turns=0;s.tickets=0;s.g=0;s.h=max();s.m=3;s.tav=0
 openPage('square');hint('tavern');tap('tavern');hint('supper');tap('supper');assert.equal(s.turns,3);assert(!button('supper'))
 s.turns=0;render();assert(!button('supper'))
 s.turnAt164=now;now+=period;render();assert.equal(s.turns,30);s.turns=0;render();assert(button('supper'))
 s.turns=4;s.g=20;s.h=1;s.l=6;s.zone=0;openPage('wild');hint('tavern');tap('tavern');hint('royal');tap('royal');$('back').onclick();assert.equal(s.place,'wild')
 s.k=2;openPage('leisure');tap('ring');s.h=1;render();tap('tavern');$('back').onclick();assert.equal(s.room,'ring')
 for(let l=0;l<5;l++){L.value=l;s.turns=0;openPage('wild');tap('tavern');assert($('trailTip').textContent.length)}
 console.log('PASS guide, disabled hints, return navigation, preselected route, payout, free recovery and daily reset')
})

test(function livingWorld(){
 L.value=1;motion=false;Math.random=()=>.5
 let now=new Date(2026,11,23,12,30).getTime();Date.now=()=>now
 const get=k=>actions.children.find(a=>a.dataset.id===k)
 const tap=k=>{let btn=get(k);assert(btn&&!btn.disabled&&!btn.hidden,k);btn.onclick()}
 const place=$('secretCard')
 for(let h=0;h<24;h++){
 now=new Date(2026,11,23,h,0).getTime();openPage('square')
 assert.equal($('banner').dataset.light,String(h<5||h>=22?3:h<11?0:h<18?1:2))
 }
 for(let z=0;z<5;z++)assert.equal(new Set(Array.from({length:44},(_,i)=>climate(z,i))).size,z===2?3:4)
 art=false;render();assert($('weather').hidden);art=true
 s.l=1;s.rareGap=8;s.turns=13;openPage('wild');tap('forest');assert.equal(s.e.rare,undefined);tap('fire')
 s.l=5;s.h=max();s.m=3
 for(let i=0;i<8;i++){
 s.rareGap=i;tap('forest');assert.equal(s.e.rare,undefined);assert.equal(s.rareGap,i+1);tap('flee');s.h=max()
 }
 tap('forest');assert(validKind(s.e.rare)>=0);assert.equal(s.rareGap,0)
 assert.equal($('banner').dataset.rare,'yes');assert.equal($('title').textContent,t('rare'+s.e.rare))
 tap('flee');assert.equal(s.secret,-1)
 function enemy(id){
 s.e={type:'wolf',h:160,full:160,rare:id,strikes:0};s.guard=0;s.m=3;s.h=max();render()
 }
 enemy(0);tap('attack');let damage=max()-s.h;tap('attack');assert.equal(max()-s.h,2*damage+5)
 enemy(1);tap('attack');assert.equal(s.m,2)
 enemy(1);tap('shield');tap('attack');assert.equal(s.m,2)
 enemy(2);tap('fire');const impact=160-s.e.h;enemy(-1);tap('fire');assert.equal(impact-(160-s.e.h),8)
 for(let i=0;i<3;i++){
 for(const delayed of [false,true]){
 enemy(i);s.e.h=1;s.turns=0;tap('attack')
 assert.equal(s.secret,i);assert(!place.hidden);assert.equal($('banner').dataset.rare,'yes')
 openPage('square');assert(place.hidden);openPage('wild')
 const el=place.children[+delayed],key=treasure(i,delayed)[1],old=s[key]
 el.onclick();el.onclick();assert.equal(s.secret,-1)
 if(!delayed)assert.equal(s[key],old+treasure(i,false)[0])
 else{
 assert.equal(s.promiseLeft,3)
 enemy(-1);tap('flee');assert.equal(s.promiseLeft,3)
 for(let n=0;n<3;n++){
 enemy(-1);s.e.h=1;tap('attack');assert.equal(s.promiseLeft,2-n)
 }
 assert(s.detail.includes(t('after'+i)));assert(s.detail.includes(prize(i,true)))
 assert.equal(s.promiseKind,-1);assert(place.hidden)
 }
 }}
 assert.equal(s.rareCount,6)
 for(let lang=0;lang<5;lang++){L.value=lang;s.secret=lang%3;openPage('wild');assert(!place.hidden);openPage('travel')}
 console.log('PASS 24 hours, weather in five cities, rare encounters and skills, hidden trails and delayed rewards')
})

test(function classAbilities(){
 L.value=1;motion=false;Math.random=()=>.5
 const btn=k=>actions.children.find(el=>el.dataset.id===k&&!el.hidden&&!el.disabled)
 const tap=k=>{assert(btn(k),k);btn(k).onclick()}
 function encounterFor(c,foe={}){
 Object.assign(s,{c,guard:0,m:3,h:max(),place:'wild',e:{type:'wolf',full:900,h:900,...foe}})
 render()
 }
 for(let c=0;c<3;c++){encounterFor(c);assert(!artReady());assert(!btn('art'+c))}
 s.l=7;s.a=2;s.w=1
 encounterFor(0)
 tap('attack');const harm=max()-s.h
 assert(btn('art0'));const base=strikeBase(false),before=s.e.h
 tap('art0');assert.equal(before-s.e.h,base+2+4+4+4);assert.equal(max()-s.h,harm+Math.ceil(harm/2))
 assert(!btn('art0'));tap('fire');assert(btn('art0'));tap('shield');assert(btn('art0'));tap('art0');assert.equal(s.guard,1)
 encounterFor(1);s.m=1;render();tap('fire');assert.equal(s.m,0);assert(!btn('fire'))
 assert(btn('art1'));let saved=btn('art1');tap('art1');assert.equal(s.m,0);assert(!btn('art1'))
 let snapshot=JSON.stringify(s);saved.onclick();assert.equal(snapshot,JSON.stringify(s))
 encounterFor(1,{b:true,phase:1});s.k=2;tap('fire');let hp=s.e.h;tap('art1');assert.equal(hp-s.e.h,strikeBase(true)+2);assert.equal(s.m,2)
 encounterFor(2,{b:true,phase:2});s.k=1;hp=s.h;tap('art2');assert.equal(s.h,hp);assert.equal(s.m,3);assert.equal(s.e.phase,3)
 assert(!btn('art2'));tap('fire');tap('attack');assert(!btn('art2'));tap('attack');assert(btn('art2'))
 encounterFor(2,{rare:1,strikes:0});tap('shield');tap('art2');assert.equal(s.guard,2);assert.equal(s.e.strikes,1);assert.equal(s.m,2)
 for(let c=0;c<3;c++){
 encounterFor(c,{match:true,stage:2,type:'ember'})
 if(c===0)tap('attack');if(c===1)tap('fire')
 assert(btn('art'+c));s.e.h=1;let wins=s.ringWins;tap('art'+c);assert.equal(s.ringWins,wins+1);assert(!s.e)
 for(let lang=0;lang<5;lang++){
 L.value=lang;openPage('hero');assert(actions.parts.join('').includes(t('art'+c)))
 }
 for(let r=0;r<6;r++)for(const magic of [true,false])for(const roll of [0,.999]){
 Math.random=()=>roll;s.r=r;encounterFor(c,{rare:2,strikes:0});let expected=strikeBase(magic)+Math.floor(roll*5)+(c===2&&roll<.25?9:0)
 tap(magic?'fire':'attack');assert.equal(900-s.e.h,expected)
 }
 }
 console.log('PASS class unlock, cooldown, free echo, dodge, guard, arena, dragon phases, 72 damage checks')
})

test(function talentPaths(){
 motion=false;Math.random=()=>.5;L.value=1
 const btn=id=>actions.children.find(e=>e.dataset.id===id&&!e.hidden&&!e.disabled)
 const tap=id=>{assert(btn(id),id);btn(id).onclick()}
 const choices=()=>actions.children.filter(e=>/^talent\d+$/.test(e.dataset.id)).map(e=>Number(e.dataset.id.slice(6)))
 const tab=()=>document.querySelector('footer').children.find(e=>e.dataset.id==='hero')
 openPage('hero');assert(!choices().length);assert(!tab().dataset.talent)
 let tested=0
 for(let c=0;c<3;c++)for(let root=0;root<2;root++)for(let branch=0;branch<2;branch++)for(let top=0;top<2;top++){
 s.c=c;s.talentPaths[c]=[];s.e=null;s.l=2;openPage('hero');assert(!choices().length)
 const base=8*c
 const pick=[base+root,base+2+2*root+branch,base+6+top]
 for(let stage=0;stage<3;stage++){
 s.l=[3,7,12][stage];render();assert.equal(tab().dataset.talent,'yes')
 const left=pick[stage]-[root,branch,top][stage];assert.deepEqual(choices(),[left,left+1])
 tap('talent'+pick[stage]);assert(learned(pick[stage]));assert.equal(choices().length,0)
 assert(!tab().dataset.talent)
 }
 assert.deepEqual(s.talentPaths[c],pick)
 for(let l=0;l<5;l++){L.value=l;render();for(const id of pick)assert(actions.parts.join('').includes(talentName(id)))}
 tap('relearn');tap('talent'+(base+1-root));tap('noEdit');assert.deepEqual(s.talentPaths[c],pick)
 tap('relearn');tap('talent'+(base+1-root));openPage('square');assert.deepEqual(s.talentPaths[c],pick)
 s.l=15;s.zone=4;s.h=max();s.m=3;s.w=3;s.a=3;s.turns=4;openPage('wild');tap('dragon')
 let count=0;while(s.e){if(btn('cover78'))tap('cover78');tap(artReady()?'art'+c:s.m?'fire':'attack');assert(++count<30)}
 assert(!s.dead);assert.equal(s.l,1);assert.deepEqual(s.talentPaths[c],pick);assert(!learned(pick[0]))
 assert(freeRace());s.c=c;s.identityPending129=false;s.l=7;render() // confirmed same class
 assert(learned(pick[0])&&learned(pick[1])&&!learned(pick[2]));tested++
 }
 assert.equal(tested,24)
 s.l=12;openPage('hero');tap('relearn');tap('talent16');tap('talent18');tap('talent23')
 assert.deepEqual(s.talentPaths[2],[16,18,23]);assert.equal(critRate(),40);assert.equal(critBoost(),19);assert.equal(stepDelay(),1)
 console.log('PASS 24 paths, 5 languages, staged picks, respec, cancel, class switches and rebirth')
})

test(function talentEffects(){
 motion=false;Math.random=()=>.5
 function setup(c,ids=[]){
 Object.assign(s,{l:12,k:0,r:0,c,w:0,a:0,guard:0,m:3,h:90,e:{type:'wolf',h:1000,full:1000},place:'wild'})
 s.talentPaths[c]=ids;render()
 }
 const gap=(magic=false,tech=false)=>{
 const path=s.talentPaths[s.c],withPath=strikeBase(magic,tech);s.talentPaths[s.c]=[]
 const delta=withPath-strikeBase(magic,tech);s.talentPaths[s.c]=path;return delta
 }
 setup(0,[0,2,6]);assert.equal(gap(),10);hit();assert.equal(gap(),3);s.h=42;assert.equal(gap(),13)
 setup(0,[0,3,7]);assert.equal(gap(false,true),11);s.e.b=true;hit();assert.equal(s.h,82)
 setup(0,[1,4,7]);assert.equal(guardLength(),3);hit();assert.equal(s.h,76)
 setup(0,[1,5,6]);s.guard=1;assert.equal(gap(),6)
 setup(1,[8,10,14]);s.e.b=true;assert.equal(gap(true,true),21)
 setup(1,[8,11,15]);s.m=1;s.h=35;assert.equal(gap(true),10);hit(true);assert.equal(s.m,0);assert.equal(gap(true,true),10);hit(true,true);assert.equal(s.h,9)
 setup(1,[9,12,15]);assert.equal(guardLength(),3);s.e.rare=1;hit();assert.equal(s.m,3)
 s.k=1;s.e.b=true;s.e.phase=2;hit();assert.equal(s.m,3)
 setup(1,[9,13,14]);s.guard=1;assert.equal(gap(true),6)
 setup(2,[16,18,22]);s.e.h=499;assert.equal(gap(),9);Math.random=()=>.35;hit();assert(s.e.crit);assert.equal(s.e.h,499-29-9-1-19)
 setup(2,[16,19,23]);assert.equal(gap(),8);hit(false,true);assert(!artReady());hit();assert(artReady())
 setup(2,[17,20,22]);assert.equal(gap(false,true),5);hit(false,true);assert.equal(s.guard,1)
 setup(2,[17,21,23]);hit();assert.equal(s.h,77)
 console.log('PASS combat effects of all 24 talents')
})

test(function vaultTests(){
 s.k=2
 L.value=1;motion=false;Math.random=()=>.5
 const btn=k=>actions.children.find(e=>e.dataset.id===k&&!e.hidden&&!e.disabled)
 function tap(k){assert(btn(k),k);btn(k).onclick()}
 function win(){s.e.h=1;tap('attack')}
 openPage('wild')
 for(let z=0;z<5;z++){
  Object.assign(s,{zone:z,l:vaultGate(z)-1,turns:10,h:50,rareGap:0})
  render();assert(!btn('dungeon'));s.l++;render()
  for(let run=1;run<=2;run++){
   for(let room=0;room<3;room++){
    assert.equal(s.halls[z],room)
    tap('dungeon');assert.equal(s.e.den,3*z+room)
    for(let lang=0;lang<5;lang++){
     L.value=lang;render();assert.equal($('title').textContent,t('den'+s.e.den));assert(t('vault'+z))
    }
    L.value=1
    if(room===2){tap('flee');assert.equal(s.halls[z],2);tap('dungeon');assert.equal(s.e.den,3*z+2)}
    win();assert.equal(s.halls[z],(room+1)%3)
    if(room===2)assert(s.detail.includes('+'+(run===1?5:2)+' '+t('dust')))
   }
   assert.equal(s.vaultWins[z],run)
  }
 }
 s.turns=1;s.rareGap=8;render();tap('dungeon');assert(s.e.ambush);win();assert.equal(s.turns,1);assert.equal(s.halls[4],0)
 s.turns=0;render();assert(!btn('dungeon'))
 function boss(den,beat=0){s.e={type:'ogre',deep:true,den,h:40,full:100,beat};s.guard=0}
 boss(2);assert.equal(denCounter(10,false),16);assert.equal(s.e.h,46);s.guard=1;assert.equal(denCounter(10,false),10)
 boss(5,1);assert.equal(denCounter(10,false),17);s.e.beat=1;assert.equal(denCounter(10,true),10)
 boss(8);s.m=2;denCounter(10,false);assert.equal(s.m,1)
 boss(11,1);assert.equal(denCounter(10,false),22)
 boss(14);assert(!weakSpot().magic);denCounter(10,false);assert(weakSpot().magic)
 s.halls[4]=2;s.h=1;s.e.h=999;hit();assert(s.dead);assert.equal(s.halls[4],2)
 console.log('PASS 5 vaults, 5 languages, retry, defeat, rewards, ambush, boss effects')
})

test(function guardianCharms(){
 L.value=1;motion=false;Math.random=()=>.5
 const find=id=>actions.children.find(e=>e.dataset.id===id)
 const charm=(op,id)=>['jewel140',op,id,s.jewels140?.rev||0,s.day].join('/')
 openPage('bag');assert(!find('amu0'));assert(!actJewel140(charm('amuon',0)))
 Object.assign(s,{k:2,zone:0,l:5,c:0,r:0,h:30,w:0,a:0})
 openPage('wild')
 for(let i=1;i<=6;i++){
  s.turns=5;s.halls[0]=2;enterDen();s.e.h=1;hit()
  assert.equal(s.amulet,0);assert.equal(amuBonus(0),i<3?4:i<6?7:10)
  assert.equal(s.detail.includes('✦'),[1,3,6].includes(i))
 }
 openPage('bag');assert(!find('amu0')&&!find('amu1'))
 assert(!actJewel140(charm('amuon',1)))
 const off=charm('amuoff',0)
 assert(actJewel140(off));assert(!actJewel140(off));assert.equal(s.amulet,-1)
 s.vaultWins=[6,3,1,6,3];s.worn=[0,1,2]
 for(let lang=0;lang<5;lang++){
  L.value=lang;art=!!(lang%2);render()
  for(let i=0;i<5;i++){
   assert(!find('amu'+i));assert(t('amu'+i)&&amuStat183(i).includes(t('aFx'+i)))
   const on=charm('amuon',i)
   assert(actJewel140(on));assert(!actJewel140(on))
   assert.equal(s.amulet,i);assert.deepEqual(s.worn,[0,1,2])
   assert(s.jewels140.worn.every(id=>id===-1))
  }
 }
 const enemy=()=>({type:'wolf',h:200,full:200})
 s.e=enemy();s.amulet=-1
 const base=strikeBase(false),fire=strikeBase(true)
 s.amulet=1;assert.equal(strikeBase(false),base+10);hit();assert.equal(strikeBase(false),base)
 s.amulet=4;assert.equal(strikeBase(true),fire+7);assert.equal(strikeBase(false),base)
 s.h=30;s.amulet=-1;hit();const lost=30-s.h
 s.amulet=3;s.h=30;hit();assert.equal(30-s.h,lost-3)
 function win(id){s.amulet=id;s.e=enemy();s.e.h=1;const gold=s.g;hit();return s.g-gold}
 s.cityScore[0]=50;s.rareGap=0;const gold=win(-1);assert.equal(win(0),gold+11) // +10 amulet, +1 from the human bonus on that gold
 s.h=5;win(2);assert.equal(s.h,8);s.h=max()-1;win(2);assert.equal(s.h,max())
 s.e={type:'boss',b:true,h:1};hit();assert.equal(amuBonus(2),3)
 console.log('PASS charm unlock, upgrades, five effects, five languages, swaps, healing cap and rebirth')
})

test(function squareStories(){
 const now=Date.now
 try{
 let stamp=s.day*period+1000
 Date.now=()=>stamp;Math.random=()=>.5;motion=false
 const node=$('roadCard'),btn=id=>node.children.find(e=>e.dataset.id===id)
 s.peak=1;findFable();assert(!s.fable)
 s.k=6;s.l=s.peak=2;s.mailGap=2;s.e={h:1,full:10,type:'wolf'};hit();assert(s.fable)
 for(let lang=0;lang<5;lang++)for(let choice=0;choice<2;choice++){
  L.value=lang;art=lang%2===1;s.fable=null;s.mailSeen=0;s.roadEvent=0
  for(let j=0;j<4;j++){
   findFable();findFable();findFable()
   const m=s.fable;assert(m&&!(s.mailSeen&(1<<m.id)))
   openPage('square');const pick=btn('mailPick'+choice),stale=btn('mailPick'+(1-choice))
   pick.onclick();stale.onclick();assert.equal(m.choice,choice)
   assert.equal(m.due,s.day+2+choice);assert(btn('roadherbs'));assert(!btn('mailClaim'))
   openPage('wild');stamp+=6*period;render();assert(node.hidden)
   s.zone=(s.zone+1)%5;openPage('square')
   const claim=btn('mailClaim'),[key,n]=mailPrizes[2*m.id+choice],old=s[key]
   claim.onclick();claim.onclick();assert.equal(s[key],old+n);assert(!s.fable);assert(btn('roadherbs'))
  }
  assert.equal(s.mailSeen,15);findFable();assert(!s.fable)
 }
 s.fable={id:9,choice:1,due:1};normalizeMail();assert(!s.fable)
 console.log('PASS 8 endings in 5 languages, road queue, travel, overdue mail and double taps')
 }finally{Date.now=now}
})

test(function tavernBusiness(){
 s.k=5 // unlocked for this scenario
 const original=Date.now
 try{
 let now=Date.now();Date.now=()=>now;Math.random=()=>.999;motion=false;L.value=1
 const find=id=>actions.children.find(e=>e.dataset.id===id&&!e.disabled&&!e.hidden)
 function tap(id){assert(find(id),id);find(id).onclick()}
 Object.assign(s,{tav:0,g:1500,rate:6,guests:0,renown:0})
 openPage('tavern');assert(!find('own')&&!find('innOffice'));openPage('estate');tap('own');tap('innOffice')
 assert(!find('hire0')&&!find('hire1')&&!find('hallUp')&&!find('dish2'))
 s.g=3000;s.dishes=8;s.property=2;render()
 assert(!find('hire1'));assert.equal(welcomeGuests(1),8)
 const stale=find('hire0');tap('hire0');stale.onclick();assert.equal(s.g,2930)
 tap('dish1');const rep=s.renown;assert.equal(welcomeGuests(1),8);assert.equal(s.renown,rep+2)
 tap('hallUp');assert(!find('hallUp'));s.tav=4;render()
 const chance=visitChance();tap('hire1');assert(visitChance()>chance)
 tap('hire2');tap('hallUp');assert.equal(capacity(),3)
 tap('dish2');assert.equal(welcomeGuests(4),56)
 assert.equal(s.inMeals,44);assert.equal(s.inCosts,8);assert.equal(s.cash,72);assert.equal(s.dishes,0)
 assert.equal(regulars(),0);welcomeGuests(2);assert.equal(regulars(),1)
 const old=s.cash;now+=3600000;render();assert.equal(s.cash-old,7);assert.equal(s.inTips,2)
 s.guests=80;now+=3600000;render();assert.equal(s.inTips,8)
 assert.equal(s.cash-old,28)
 for(let i=0;i<5;i++){L.value=i;art=!!(i%2);render();assert(!find('hire0')&&!find('dish0')&&!find('hallUp'))}
 s.rate=10;assert.notEqual(visitChance(0),visitChance(3))
 $('back').onclick();assert(!s.room&&s.place==='estate')
 const g=s.g,c=s.cash;tap('collect');assert.equal(s.g,g+c);assert.equal(s.cash+s.inCosts+s.inTips+s.inMeals+s.stays+s.served,0)
 assert.equal(s.inStaff,7);assert.equal(s.inHall,2);assert.equal(s.inMenu,2)
 console.log('PASS staged tavern, unique hires, menu stock, variable costs, tips, customer demand, navigation, payout')
 }finally{Date.now=original}
})

test(function underworldTrial(){
 const find=id=>actions.children.find(e=>e.dataset.id===id&&!e.disabled)
 function tap(id){const el=find(id);assert(el,id);el.onclick()}
 function answer(right){
  const {q,choices}=trialRiddle()
  tap('grimA'+choices.find(i=>(i===q)===right))
 }
 motion=false;Math.random=()=>.4
 const seen=new Set()
 for(let seed=0;seed<162;seed++)for(let step=0;step<3;step++){
  s.trial={seed,step,score:0};const {q,choices}=trialRiddle()
  assert.equal(new Set(choices).size,3);assert(choices.includes(q));seen.add(q)
 }
 assert.equal(seen.size,9)
 for(let lang=0;lang<5;lang++){
  L.value=lang;art=lang%2===0
  Object.assign(s,{place:'wild',h:0,dead:true,e:null,trial:null,sp:0,grimDay:-1,lostPurse:11})
  render();const coins=find('coinsPath'),spring=find('springPath'),old=s.g,p=s.p
  coins.onclick();coins.onclick();spring.onclick();assert.equal(s.g,old+6);assert.equal(s.p,p)
  tap('grimStart');const stale=find('ferry');answer(true);assert.equal(s.msg,'spirit');stale.onclick();assert.equal(s.sp,2)
  answer(false);answer(true);assert.equal(s.verdict,'won');tap('revive');assert(s.reprieve&&s.h===max());assert.equal(s.msg,'reward')
  openPage('hero');openPage('wild');s.h=1;s.e={type:'rook',mentor:true,h:999,full:999};hit();assert(s.reprieve&&!s.dead)
  s.e={type:'wolf',h:999,full:999};render();tap('attack');assert.equal(s.h,1);assert(!s.dead&&!s.reprieve&&s.e.savedHit)
  tap('attack');assert(s.dead);tap('springPath');assert(!find('grimStart'));tap('ferry');tap('revive');assert(!s.reprieve)
  s.dead=true;s.h=0;s.sp=1;s.grimDay--;render();tap('grimStart');answer(false);answer(false);assert.equal(s.verdict,'lost');tap('revive');assert(!s.dead&&!s.reprieve)
  s.dead=true;s.h=0;s.sp=1;s.grimDay--;render();tap('grimStart');answer(true);tap('ferry');tap('revive');assert(!s.dead&&!s.reprieve&&!s.trial)
 }
 s.dead=true;s.sp=2;s.trial={seed:-1};restoreTrial();assert.equal(s.sp,1);render();tap('ferry');tap('revive')
 console.log('PASS 162 trial layouts, five languages, stale clicks, ferry, loss, success, daily lock, mentor and fatal hit')
})

test(function dragonTrials(){
 motion=false;Math.random=()=>.5
 function fight(k){
  Object.assign(s,{e:null,dead:false,zone:4,place:'wild',l:15,k,h:1500,w:3,a:1,m:3,c:0,r:0,guard:0,turns:2})
  spawn(true);assert.equal(wyrm(),k%9);s.e.h=s.e.full=900
 }
 for(let lang=0;lang<5;lang++)for(let i=0;i<9;i++){
  L.value=lang;fight(i);render()
  assert.equal($('title').textContent,t('wyrm'+i))
  assert.equal($('banner').dataset.elder,i>=3?'yes':'')
  assert.equal(breathIn(),2);hit();hit();assert(danger())
  render();assert($('notice').textContent.includes(t('warn'+i)))
  const before=s.h,prev=s.e.h
  const damage=strikeBase(false)+2;hit()
  assert.equal(prev-s.e.h,damage-(i===2?45:i===5?12:0))
  assert(s.h<before&&!danger())
  s.e.h=1;render();actions.children.find(e=>e.dataset.id==='attack').onclick()
  assert.equal(s.lastWyrm,i);assert.equal($('title').textContent,t('wyrm'+i));assert.equal(s.k,i+1)
 }
 function special(k,magic,guard=0){
  fight(k);s.guard=guard;s.e.wait=0;s.e.lastMagic=false
  const before=s.h;hit(magic);return before-s.h
 }
 assert.equal(special(3,true)-special(3,false),12)
 fight(4);const normal=strikeBase(false);s.e.wait=0;assert.equal(strikeBase(false),normal-14)
 special(5,false,1);assert.equal(900-s.e.h,strikeBase(false)+2+12+rankIndex())
 special(6,false,3);assert.equal(s.guard,0);assert.equal(special(7,false)-special(7,true),12)
 fight(8);s.e.lastMagic=true;const fire=strikeBase(true);s.e.wait=0;assert.equal(strikeBase(true),fire-16)
 const pairs=new Set()
 for(let k=9;k<81;k++){
  fight(k);assert.equal(dragonStage(),1);s.e.h=600;assert.equal(dragonStage(),2)
  const second=element();assert.notEqual(second,wyrm());pairs.add(wyrm()+'/'+second)
  s.e.wait=0;hit();s.e.h=300;assert.equal(dragonStage(),3);assert.equal(element(),wyrm())
  s.e.wait=0;hit();assert.equal(breathIn(),1);assert.equal(element(),second)
  hit();assert(danger());hit();assert.equal(element(),wyrm())
 }
 assert.equal(pairs.size,72)
 fight(98);delete s.e.wyrmId;s.e.phase=2;s.e.h=110
 assert.equal(wyrm(),2);assert.equal(dragonStage(),1);hit();assert.equal(breathIn(),2)
 console.log('PASS 9 species, 5 languages, 72 element pairs, phase timing, damage, legacy fight and victory portraits')
})

test(function legendaryWorkshop(){
 motion=false;Math.random=()=>.5;L.value=1
 const btn=id=>actions.children.find(el=>!el.disabled&&!el.hidden&&el.dataset.id===id)
 function tap(id){assert(btn(id),id);btn(id).onclick()}
 Object.assign(s,{smith:4,jobs:1,g:500,shards:40,scales:2,k:0,c:0,l:8,zone:0,r:0})
 openPage('forge');assert(!btn('starShop'));tap('work')
 function smith(op,i,allowed=true){
  const cmd=['jewel140',op,96+i,s.jewels140?.rev||0,s.day].join('/')
  assert.equal(!!actJewel140(cmd),allowed,cmd)
  assert(!actJewel140(cmd),'stale '+cmd)
  render()
  assert(!btn('make'+i)&&!btn('rune'+i)&&!btn('nameStar'+i))
 }
 assert.equal(ingots(),1);assert(!btn('starShop'));smith('forge',0,false)
 s.k=1;render();tap('starShop')
 const hp=max(),before=s.g
 smith('forge',0);assert.equal(max(),hp+8);assert.equal(ingots(),0);assert.equal(s.g,before-30)
 s.smith=30;smith('forge',1,false);assert(!actions.parts.join('').includes(t('star1')))
 smith('rune',0);assert.equal(s.shards,38);assert.equal(potionHP(),35)
 s.k=2;s.smith=9;smith('forge',1,false);s.smith=10
 const damage=strikeBase(false),magic=strikeBase(true)
 smith('forge',1);assert.equal(strikeBase(false),damage+3)
 smith('rune',1);assert.equal(strikeBase(true),magic+8)
 s.k=4;s.smith=30;smith('forge',2,false)
 s.k=5;s.smith=19;smith('forge',2,false);s.smith=20;s.scales=0;smith('forge',2,false)
 s.scales=2;smith('forge',2);smith('rune',2)
 assert.equal(ingots(),0);assert(!btn('cityOrder'));assert.equal(s.scales,0);assert.equal(s.shards,19)
 s.smith=30;render();const order=btn('cityOrder'),gold=s.g,score=s.cityScore[0];order.onclick();order.onclick()
 assert.equal(s.g,gold+95);assert.equal(s.cityScore[0],score+5);assert.equal(ingots(),1);assert(!btn('cityOrder'))
 s.orderDay--;render();tap('cityOrder');assert.equal(ingots(),0)
 $('back').onclick();assert.equal(s.place,'forge');assert(!s.room);assert.equal(workPay(),17)
 for(let lang=0;lang<5;lang++){L.value=lang;art=!!(lang%2);openPage('forge');tap('starShop');openPage('hero');openPage('bag')
  assert(!actions.children.some(el=>el.className==='wide kit180 market170'))
  assert.equal(equipped140(2),98);assert.equal(kitName180(2),t('star2'))
  assert(effectJ140(98).includes(t('starFx2')))
 }
 s.p=1;s.h=1;render();tap('potion');assert.equal(s.h,36)
 s.e={h:500,full:500,type:'wolf'};s.h=50;hit();assert.equal(s.h,40)
 s.e={b:true,h:1,type:'ogre'};const dragon=strikeBase(false);s.runes=3;assert.equal(dragon-strikeBase(false),8);s.runes=7;hit()
 assert.equal(s.made,3);assert.equal(s.runes,7);assert.equal(ingots(),0);assert.equal(s.h,max())
 console.log('PASS forge XP and ranks, supplies, double taps, 3 enchantments, orders, defense, potion and rebirth')
})

test(function simpleEstate(){
 const oldClock=Date.now
 try{
  L.value=1;motion=false;Math.random=()=>.5
  let now=Date.now();Date.now=()=>now
  const btn=id=>[...actions.children,...$('path62').children,...($('hub64').children.find(e=>e.id==='menu')?.children||[]).flatMap(el=>el.children)].find(e=>e.dataset.id===id&&!e.disabled&&!e.hidden)
  function tap(id){assert(btn(id),id);btn(id).onclick()}
  openPage('square');const next=btn('wild');assert(next);next.onclick();assert.equal(s.place,'wild');$('back').onclick();assert.equal(s.place,'square')
  s.q=12;s.litReady=true;s.zone=0;s.beacons=0;openPage('wild')
  const gold=s.g,claim=btn('claimLight');assert(!btn('quest'));claim.onclick();claim.onclick()
  assert.equal(s.g,gold+100);assert.equal(s.q,2);assert.equal(s.beacons,1)
  s.q=5;openPage('square');tap('quest');assert.equal(s.place,'square');assert.equal(s.g,gold+150)
  s.k=16;openPage('estate');s.g=4000;render();tap('build');tap('land');assert(!btn('pitBuild')&&!btn('farmer'))
  $('back').onclick();tap('build');tap('harvest')
  const stock=s.grain;tap('mine132');assert(!btn('miner')&&!btn('farmer'))
  const build=btn('pitBuild');build.onclick();build.onclick();assert.equal(s.mineLv,1);assert(!btn('pitUp'))
  const initial=s.shards;tap('pitDig');assert(!btn('pitDig'));$('back').onclick();assert(!btn('pitDig'));tap('land');tap('farmer');assert(!btn('miner'));$('back').onclick();tap('mine132');tap('miner')
  assert.equal(s.grain,stock);assert.equal(s.shards,initial+1)
  $('back').onclick();tap('build');tap('mine132');tap('pitUp');assert.equal(s.mineLv,2)
  const purse=s.g;now+=10*period;render();render()
  assert.equal(s.grain,stock+36);assert.equal(s.g,purse+270);assert.equal(s.shards,initial+13)
  for(let lang=0;lang<5;lang++){
   L.value=lang;art=!!(lang%2);openPage('estate');assert(!btn('harvest')&&!btn('pitDig'));tap('land')
   assert(!btn('pitUp')&&!btn('miner')&&!btn('farmer'));$('back').onclick();tap('mine132')
   assert(!btn('pitUp')&&!btn('miner'));$('back').onclick();assert.equal(s.place,'estate')
  }
  s.e={b:true,type:'ogre',h:1};hit();assert(s.farmHand&&s.pitHand&&s.mineLv===2&&s.property===3)
  console.log('PASS focused hint, combined direct payout, unlocks, mine and farmer, 6-day cap and rebirth')
 }finally{Date.now=oldClock}
})

for(let seed=1;seed<=75;seed++)test(function guidedCampaign(){
 const original=Date.now
 try{
 // Preserve full-day waits as well as a player returning every 90 minutes.
 const onRefill=CHOSEN>15
 let now=period*1200+(CHOSEN%4)*3600000,state=CHOSEN*877
 let batches=0,marketLevel=0,purchases=0
 Object.assign(s,{day:1200,turnAt164:now})
 Math.random=()=>((state=state*16807%2147483647)/2147483647)
 Date.now=()=>now
 L.value=CHOSEN%5;motion=false;art=CHOSEN%2===0;s.c=CHOSEN%3
 function list(node){return node.children.flatMap(el=>[el,...list(el)])}
 openPage('square')
 for(let step=0;step<600&&!s.k;step++){
  const all=[...list($('path62')),...list($('hub64')),...list(actions),...list($('secretCard'))].filter(el=>el.dataset.id&&!el.hidden&&!el.disabled)
  const hints=all.filter(el=>el.dataset.suggest==='yes')
  const msg=JSON.stringify([CHOSEN,step,s.place,s.zone,s.l,s.beacons,s.turns,s.h,s.m,s.g,s.dead,s.msg,s.secret,all.map(e=>e.dataset.id)])
  assert(hints.length<=1,msg)
  if(s.place==='market'&&!marketLevel)marketLevel=s.l
  if(hints.length){
   if(['shop','armor'].includes(hints[0].dataset.id))purchases++
   hints[0].onclick();continue
  }
  if(s.place==='hero'){
   if(pendingTalent())all.filter(e=>/^talent[0-9]+$/.test(e.dataset.id))[CHOSEN%2].onclick()
   else $('back').onclick()
   continue
  }
  if(s.secret>=0&&s.place==='wild'&&!s.e&&!s.dead){all.find(el=>el.dataset.id===(CHOSEN%2?'take':'aid')).onclick();continue}
  if(!s.turns&&!s.e&&!s.dead&&s.lunchDay===s.day){now+=onRefill?turnPeriod164:period;batches++;render();continue}
  throw Error(msg)
 }
 assert.equal(s.k,1);assert.equal(s.beacons,5)
 if(onRefill){
  assert.equal(marketLevel,4)
  assert.equal(purchases,2)
  assert(batches>=4&&batches<=5,'guided wait intervals: '+batches)
 }
 }finally{Date.now=original}
},seed)
console.log('PASS 15 game-day and 60 refill first-dragon runs via suggested controls, 5 languages, 3 classes and 2 art modes')

test(function livingTowns(){
 const saved=Date.now
 try{
 let now=new Date(2026,11,23,12).getTime()
 Date.now=()=>now
 s.day=Math.floor(now/period);motion=false;s.x=5;s.l=14;s.peak=14;s.zone=0
 const tap=k=>actions.children.find(b=>b.dataset.id===k&&!b.disabled).onclick()
 const ids=new Set()
 for(let lang=0;lang<5;lang++){
 L.value=lang;art=lang%2===0
 for(let z=0;z<5;z++){
 s.zone=z;openPage('square')
 for(const i of faces()){
 ids.add(i);interact(String(i))
 assert($('folk').innerHTML.includes(outfits[i][lang]))
 assert($('folk').innerHTML.includes(t(races[folkRace[i]])))
 assert(!$('folk').innerHTML.includes('undefined'))
 interact('talk');const xp=s.bonds[i].xp,prior=rumorIndex;interact('talk');assert.notEqual(prior,rumorIndex);assert.equal(s.bonds[i].xp,xp)
 assert($('folk').innerHTML.includes('data-social="accept"'))
 interact('close')
 }
 }
 }
 assert.equal(ids.size,15)
 s.visits=1;delete s.squareNews
 for(const h of [1,7,12,19])assert(describeTown(h).includes(t('buzz'+phaseAt(h))))
 for(const kind of [0,1,2]){
 now+=period;clock()
 for(let z=0;z<5;z++){s.zone=z;if(faces().some(i=>errands[i]===kind))break}
 openPage('square')
 const i=faces().find(i=>errands[i]===kind)
 interact(String(i));interact('accept');assert(!activeJob())
 interact('talk');interact('accept');interact('accept')
 assert.equal(activeJob().id,i)
 assert.equal(s.place,kind===1?'forge':'wild')
 advanceJob((kind+1)%3);assert.equal(activeJob().n,0)
 if(kind===0){
 const win=deep=>{s.e={type:'wolf',h:1,full:2,deep};hit(false)}
 win(true);assert.equal(activeJob().n,0)
 win(false);assert.equal(activeJob().n,1)
 now+=period;s.zone=(s.zone+1)%5;openPage('square')
 assert(jobLink().includes('1/2'));interact('resume');assert.equal(s.place,'wild')
 win(false);assert(s.detail.includes('+16 ⬡'))
 }else if(kind===1){
 const before=s.g,pay=workPay();tap('work');assert.equal(s.g,before+pay+8)
 }else{
 const before=s.p;tap('hunt');assert.equal(s.p,before+1)
 }
 assert(!activeJob());assert.equal(s.favorDone,s.day)
 const after=[s.g,s.p];advanceJob(kind);assert.deepEqual(after,[s.g,s.p])
 openPage('square');interact(String(faces()[0]));interact('talk');assert(!canOffer(visiting))
 }
 }finally{Date.now=saved}
})
console.log('PASS 15 profiles, 5 languages, time of day, daily trust, 3 errands, travel, rollover and single payouts')

test(function commerce(){
 s.k=0
 const saved=Date.now
 try{
 let now=period*100+1000;Date.now=()=>now;motion=false
 Object.assign(s,{day:100,g:1000,peak:1,l:1,visited:[0],zone:0,beacons:0})
 const find=id=>actions.children.find(e=>e.dataset.id===id&&!e.disabled)
 openPage('market');assert(!find('crateBuy'))
 s.k=3;s.peak=2;s.turns=s.tickets=0;render();assert(!find('crateBuy'))
 s.turns=1;s.g=1;render();assert(!find('crateBuy'))
 s.g=1000;render();const previous=find('crateBuy')
 now+=period;previous.onclick();assert.equal(s.g,1000);assert(!s.load)
 for(let i=0;i<25;i++){
 now+=period;const from=i%5;s.zone=from;L.value=Math.floor(i/5);art=!!(i%2)
 openPage('market')
 const start=s.g,cost=costOfLoad(from),best=topBuyer(from)
 assert.notEqual(best,from)
 for(let j=0;j<5;j++)if(j!==from){
 assert(offerAt(from,j)>cost)
 assert(offerAt(from,j)<=offerAt(from,best))
 }
 const buy=find('crateBuy');assert(!buy.innerHTML.includes('undefined'));buy.onclick();buy.onclick()
 assert.equal(s.g,start-cost);assert(!find('crateBuy'));assert(!find('crateSell'))
 find('cratePort').onclick();assert.equal(target,best)
 actions.children[0].children[1].children[0].onclick()
 assert.equal(s.zone,best);assert.equal(s.tickets,2)
 openPage('market')
 const price=offerAt(from,best),sell=find('crateSell'),before=s.g
 assert(sell.innerHTML.includes(String(price)));sell.onclick();sell.onclick()
 assert.equal(s.g,before+price);assert(!s.load);assert(!find('crateBuy'))
 }
 now+=period;render();find('crateBuy').onclick()
 const shipment=s.load;s.zone=topBuyer(shipment.from);render()
 const stale=find('crateSell');now+=period;stale.onclick();assert.equal(s.load,shipment)
 const sale=offerAt(shipment.from,s.zone)-loadCost(shipment)
 find('crateSell').onclick();assert(s.detail.includes('+'+sale+' ⬡'))
 s.k=5;s.g=1500;s.tav=0;openPage('estate');find('own').onclick();assert.equal(s.inCity,s.zone)
 s.rate=7;s.inCity=fairCity();const fair=visitChance()
 s.inCity=(s.inCity+1)%5;assert(visitChance()<fair)
 const home=s.inCity;s.zone=(home+1)%5;assert.equal(home,s.inCity)
 s.guests=0;s.inHall=0;s.tavAt=now;s.pool=[];s.rate=5
 for(const roll of [0,.75,.999]){Math.random=()=>roll;now+=600000;render()}
 assert(!find('innOffice'));assert.equal(s.tav,0);s.zone=home;render()
 assert.equal(s.pool.reduce((a,b)=>a+b),3);assert(s.pool[0]>0&&s.pool[0]<3)
 assert.equal(s.pool[0],s.guests);const pool=s.pool.slice()
 welcomeGuests(1);render();assert.deepEqual(s.pool,pool)
 now+=period*9;render();assert.equal(s.poolDay,s.day);assert(s.pool.reduce((a,b)=>a+b)<=24)
 find('innOffice').onclick();assert.equal(s.room,'innOffice')
 console.log('PASS 25 journeys, city demand, locked trades, stale prices, profit, passing travellers, fair, offline day reset')
 }finally{Date.now=saved}
})

test(function guardians(){
 motion=false;Math.random=()=>.5
 const card=$('secretCard'),enter=()=>card.lastChild.lastChild
 const button=id=>actions.children.find(el=>el.dataset.id===id)
 const tap=id=>{const a=button(id);assert(a&&!a.disabled,id);a.onclick()}
 s.l=2;s.secret=0;openPage('wild');assert.equal(card.children.length,2)
 s.l=s.peak=5;s.turns=0;render();assert.equal(card.children.length,2)
 s.turns=13;s.h=max();s.m=3;s.c=0;s.g=125
 const pay=workPay()
 for(let i=0;i<3;i++){
 s.secret=i;s.wind=i;s.h=max()-15;s.m=2;render()
 const stale=card.firstChild,attack=enter(),n=s.turns
 attack.onclick();attack.onclick();stale.onclick()
 assert.equal(s.turns,n-1);assert.equal(keeper(),i);assert.equal(s.secret,i)
 if(i===0)assert.equal(s.h,max()-5)
 if(i===1)assert.equal(s.m,3)
 if(i===2)assert.equal(s.guard,1)
 for(let lang=0;lang<5;lang++){
 L.value=lang;art=!!(lang%2);render()
 assert.equal($('title').textContent,t('gate'+i))
 assert($('notice').textContent.includes(gateRule(i,false)))
 }
 const old=s.h;s.guard=0
 tap('attack');const loss=old-s.h;assert.equal(s.e.beat,1)
 if(i===1)assert(weakSpot().magic)
 const hp=s.h;tap(i===2?'fire':'attack');assert.equal(hp-s.h,loss+[7,0,5][i])
 tap('flee');assert.equal(s.secret,i);assert(!gift(i))
 enter().onclick();s.guard=0;s.h=1;tap('attack');assert(!s.dead&&!s.e);assert.equal(s.msg,'gateLost');assert.equal(s.h,1);assert.equal(s.g,125)
 s.h=max();s.m=3;enter().onclick()
 const q=s.q
 while(s.e)actions.children.find(el=>el.dataset.suggest==='yes').onclick()
 assert(gift(i));assert.equal(s.q,q);assert.equal(s.secret,-1);assert.equal($('title').textContent,t('gate'+i))
 }
 assert.equal(s.gifts,7);assert.equal(workPay(),pay+1)
 s.secret=2;render();enter().onclick();s.e.h=1
 const shards=s.shards,win=button('attack');win.onclick();win.onclick();assert.equal(s.shards,shards+3)
 s.h=max()-10;const prev=s.x;s.e={h:1,full:2,type:'wolf'};hit()
 assert.equal(s.h,max()-9);assert.equal(s.x-prev,31)
 openPage('bag');s.e={type:'boss',b:true,h:1};hit();assert.equal(s.gifts,7)
 console.log('PASS 3 guardians, 5 languages, retreat, defeat, suggested tactics, stale clicks, gifts, duplicates, rebirth')
})

test(function pubBalance(){
 const saved=Date.now
 try{
 let now=110*period+1000;Date.now=()=>now;motion=false;Math.random=()=>.5
 Object.assign(s,{day:110,tavAt:now,tav:1,peak:5,l:5,inCity:0,g:5000,renown:100,rate:6})
 const box=$('personal')
 box.showModal=()=>box.open=true;box.close=()=>box.open=false
 const all=node=>node.children.flatMap(el=>[el,...all(el)])
 const get=(id,parent=actions)=>all(parent).find(el=>el.dataset.id===id&&!el.disabled)
 function tap(id){const el=get(id,box.open?box:actions);assert(el,id);el.onclick()}
 const set=(k,v)=>{const f=get(k,box);f.value=String(v);f.onchange?.()}
 openPage('estate');tap('innOffice');tap('pubStyle');set('house','  Місяць & <кіт> ');set('host','Мирон');set('bio','А'.repeat(210));set('logo',3);render();tap('savePersonal')
 assert.equal(s.house,'Місяць & кіт');assert.equal(s.bio.length,180);assert(houseName().includes('&amp;'))
 tap('pubMenu');assert.equal(get('recipe',box).children.length,2);set('label0','Жар');set('markup',3);tap('savePersonal')
 assert.equal(s.recipe,0);assert.equal(s.label0,'Жар')
 let cash=s.cash;const expected=welcomeGuests(100)
 assert.equal(expected,493);assert.equal(s.cash-cash,493);assert.equal(s.cupSold,31)
 assert.equal(s.cupGross,217);assert.equal(s.inCosts,324)
 openPage('estate');const before=s.g;tap('collect');assert.equal(s.g-before,493);assert.equal(s.cupGross+s.cupSold+s.inCosts+s.cash,0)
 openPage('tavern');const drink=get('drink2');const coins=s.g;drink.onclick();drink.onclick();assert.equal(s.g,coins-4);assert.equal(s.cash,0)
 assert.equal(s.sips,4);assert.equal(s.brewLevel,1);assert(!get('drink0'))
 openPage('estate');tap('upgrade');assert.equal(s.tav,2);assert.equal(s.brewLevel,1);openPage('tavern')
 s.m=1;render();tap('drink1');assert.equal(s.m,3);assert.equal(s.sips,4)
 assert.equal(drinksToday().length,2);assert(!get('drink2'))
 openPage('wild');s.e={mentor:true,type:'rook',h:1};render();tap('flee');assert.equal(s.sips,4)
 for(let n=4;n>0;n--){s.h=max();s.e={type:'wolf',h:500,full:500};render();tap('attack');assert.equal(s.sips,n);tap('flee');assert.equal(s.sips,n-1)}
 assert.equal(s.tonic,-1)
 now+=period;s.tav=20;s.turns=0;openPage('tavern');assert.equal(drinksToday().length,0)
 openPage('estate');tap('innOffice');tap('pubMenu');set('recipe',5);set('label0','Фенікс');set('markup',2);tap('savePersonal')
 assert.equal(s.label5,'Фенікс');assert.equal(s.label0,'Жар');assert.equal(s.recipe,5)
 openPage('tavern');s.turns=10;render();tap('drink2');assert.equal(s.turns,12);s.zone=2;s.turns=5;render();assert(!get('drink1'));assert(!get('drink2'))
 for(let lv=1;lv<=20;lv++){
 s.tav=lv;L.value=lv%5
 for(let i=0;i<6;i++){
 assert(!drinkInfo(i,lv).includes('undefined'))
 if(lv>1)assert.notEqual(drinkInfo(i,lv),drinkInfo(i,lv-1))
 if(i<4&&lv>1)assert(drinkPower(i,lv)>drinkPower(i,lv-1))
 }
 for(let m=1;m<=6;m++){
 s.recipe=0;s.markup=m;s.cupCredit=0
 const old=s.cupSold
 let paid=0
 for(let n=0;n<100;n++)paid+=pubSale(1)
 assert.equal(s.cupSold-old,buyers(m,lv));assert.equal(paid,m*buyers(m,lv))
 }
 }
 s.zone=0;render();s.tav=20;s.peak=s.l=5
 for(let i=0;i<4;i++){
 now+=period;s.recipe=i;s.sips=0;s.h=max();openPage('tavern');tap('drink2')
 assert.equal(s.sips,6);assert.equal(s.brewLevel,20)
 openPage('wild');s.e={type:'wolf',h:200,full:200};render()
 const dmg=strikeBase(false);s.sips=0;const normal=strikeBase(false);s.sips=6
 assert.equal(dmg,i===0?Math.round(normal*1.3):normal)
 // Unreborn level 5 in the central forest takes 9 − 1 damage before the tonic.
 const hp=s.h;tap('attack');assert.equal(hp-s.h,i===1?6:8)
 const g=s.g,x=s.x;s.e.h=1;tap('attack');assert.equal(s.sips,5)
 assert.equal(s.x-x,i===2?41:30);assert.equal(s.g-g,i===3?30:22) // human bonus after tonic, rounded
 }
 s.beacons=5;s.familiar=0;openPage('crew');tap('pubNick');set('nick0','Сірко');tap('savePersonal');assert.equal(s.nick0,'Сірко')
 s.k=3;s.property=2;openPage('estate');assert(!get('tavern'));tap('pubEstate');set('estateName','Дуби');set('motto','Шумимо');tap('savePersonal')
 s.k=5;s.smith=30;s.made=3;openPage('forge');s.room='starShop';render()
 const rename=['jewel140','name',98,s.jewels140?.rev||0,s.day,'Шлях'].join('/')
 assert(!get('nameStar2'));assert(actJewel140(rename));assert(!actJewel140(rename))
 assert(starTitle(2).includes('Шлях'))
 s.e={type:'boss',b:true,h:1};hit();assert.equal(s.motto,'Шумимо');assert.equal(s.house,'Місяць & кіт');assert.equal(s.label5,'Фенікс')
 console.log('PASS 20 inn levels, 6 recipes, 120 sales scenarios, ledger, combat, daily limit, names and rebirth')
 }finally{Date.now=saved}
})

test(function farming(){
 s.k=16 // unlocked for this scenario
 const saved=Date.now
 try{
 const hour=3600000,box=$('fields')
 let now=period*222+1000;Date.now=()=>now;motion=false;Math.random=()=>0
 box.showModal=()=>box.open=true;box.close=()=>box.open=false
 const find=id=>(box.open?box:actions).children.find(el=>el.dataset.id===id)
 const tap=id=>{const el=find(id);assert(el&&!el.disabled,id);el.onclick();return el}
 Object.assign(s,{property:0,g:8000,day:222,peak:5})
 openPage('estate');assert(!find('plots'))
 tap('build');tap('plots');assert(!find('bed1'));tap('bed0')
 assert(!find('sow2'));const coins=s.g;tap('richSeed');const buy=tap('sow0');buy.onclick();assert.equal(s.g,coins-7)
 assert.equal(s.beds[0].end,now+2*hour);assert(find('bed0').disabled)
 now+=2*hour-1;render();assert(find('bed0').disabled)
 now+=period*40;render();const once=tap('bed0');once.onclick();assert.equal(s.grain,3);assert.equal(s.firstGrain,3)
 tap('fieldsClose')
 openPage('bag')
 const stash=commands79().get('actions/estate/0')
 assert(stash);stash.onclick();assert.equal(s.place,'estate')
 assert.equal(backTo68(),'bag');assert.equal(s.firstGrain,3)
 tap('kitchen');assert.equal(s.dishes,5)
 tap('build');assert.equal(fieldCount(),2)
 tap('plots');tap('bed0');assert(!find('sow3'));tap('richSeed');tap('sow1')
 now+=3*hour;render();tap('bed0');tap('fieldsClose')
 const pots=s.p;tap('distill');assert.equal(s.p,pots+2)
 tap('build');assert.equal(fieldCount(),4)
 s.tav=1;s.recipe=0;s.tavAt=now
 for(let lang=0;lang<5;lang++){
 L.value=lang;art=!!(lang%2);tap('plots');tap('bed0')
 for(let i=0;i<6;i++){assert(find('sow'+i));assert(!fieldYield(i,true).includes('undefined'))}
 tap('fieldsClose')
 }
 s.dishes=0;tap('plots')
 for(let i=0;i<4;i++){tap('bed'+i);tap('richSeed');tap('sow'+(2+i))}
 now+=12*hour;render()
 for(let i=0;i<4;i++)tap('bed'+i)
 tap('fieldsClose')
 assert.equal(s.dishes,6);assert.equal(s.p,pots+5);assert.deepEqual(s.batches,[0,6,0,8,0,11])
 s.cupCredit=0;const cash=s.cash,quality=s.qualityPay
 const profit=welcomeGuests(100)
 assert.equal(s.qualityPay-quality,6*2+8*3+11*4)
 assert.equal(s.cash-cash,profit);assert(s.batches.every(n=>!n))
 openPage('estate');tap('collect');assert.equal(s.qualityPay,0)
 openPage('estate');tap('plots');tap('bed0');tap('sow0');tap('fieldsClose')
 now+=hour*48;render();tap('land')
 const stock=s.grain
 tap('farmer');assert.equal(s.grain,stock+crop()[1]+2)
 $('back').onclick();tap('plots');tap('bed0');assert(!s.beds[0].auto)
 now+=2*hour;render();tap('bed0');assert(!s.beds[0])
 tap('bed0');tap('richSeed');tap('sow0');tap('fieldsClose')
 const old=s.grain,balance=s.g
 now+=period*10;render();render();assert.equal(s.grain,old+6*6+3+11*2);assert.equal(s.g,balance+270)
 assert(s.beds[0].end>now&&!s.beds[0].rich)
 const end=s.beds[0].end;s.e={type:'boss',h:1,b:true};hit();assert.equal(s.beds[0].end,end)
 console.log('PASS fields, 6 crops, 5 languages, manual harvest, fertiliser, tier gates, quality, farmer rollover and rebirth')
 }finally{Date.now=saved}
})
test(function harvestOrder(){
 const saved=Date.now
 try{
 let now=period*123+1000;Date.now=()=>now;Math.random=()=>0
 Object.assign(s,{property:2,tav:1,tavAt:now,farmHand:true,recipe:0,inMenu:0,day:123,dishes:0})
 s.beds[0]={i:2,end:now+period,rich:true,auto:true}
 now+=period-1;clock();assert.equal(s.served,0);assert(!s.qualityPay)
 now++;clock();assert.equal(s.served,1);assert.equal(s.qualityPay,2);assert.equal(s.dishes,5)
 clock();assert.equal(s.served,1);assert.equal(s.qualityPay,2)
 console.log('PASS timed harvest before guest, no retroactive or duplicate sale')
 }finally{Date.now=saved}
})

test(function farmyard(){
 s.k=3
 const saved=Date.now
 try{
 const hour=3600000;let now=300*period+1000
 Date.now=()=>now;motion=false;Math.random=()=>0.99
 Object.assign(s,{day:300,turnAt164:now,property:1,peak:4,g:3000,grain:5,firstGrain:4,turns:10,tickets:3})
 const all=node=>node.children.flatMap(el=>[el,...all(el)])
 const get=k=>all(actions).find(e=>e.dataset.id===k&&!e.disabled)
 function tap(k){const el=get(k);assert(el,k);el.onclick();return el}
 openPage('estate');assert(!get('barn'));s.property=2;s.g=59;render();assert(!get('barn'))
 s.g=3000;render();assert(!get('penBuy5'))
 for(let i=0;i<5;i++){
 const before=s.g;const buy=tap('penBuy'+i);buy.onclick();assert.equal(s.g,before-penPrice[i]);assert(!get('penBuy'+i))
 }
 assert.equal(s.tickets,4);assert.equal(ticketCap(),4)
 for(let i=0;i<3;i++){const feed=tap('feed'+i);feed.onclick();assert(!get('feed'+i))}
 assert.equal(s.grain,0);assert.equal(s.firstGrain,0)
 now+=2*hour-1;render();assert(!get('serve0'))
 now++;render();assert.equal(s.larder[0],3);assert(!get('serve1'));assert(!get('feed0'))
 now+=4*hour;render();render();assert.deepEqual(s.larder,[3,3,2,2]);assert(!get('serve3'))
 s.tav=1;s.recipe=0;s.tavAt=now;render()
 for(let lang=0;lang<5;lang++){
 L.value=lang;art=lang%2===0;render()
 for(let i=0;i<4;i++)assert(!get('serve'+i).textContent.includes('undefined'))
 }
 for(let i=0;i<4;i++){const part=tap('serve'+i);part.onclick()}
 assert.deepEqual(s.larder,[2,2,1,1]);assert.deepEqual(s.barnBatches,[3,4,4]);assert.equal(s.dishes,9)
 s.markup=1;welcomeGuests(8)
 assert.equal(s.qualityPay,23);assert(s.barnBatches.every(v=>!v))
 openPage('market');const before=s.g
 for(let i=0;i<4;i++){const sale=tap('stockSale'+i);sale.onclick();assert(!get('stockSale'+i))}
 assert.equal(s.g-before,47)
 now+=period*10;render();render();assert.deepEqual(s.larder,[0,0,0,8]);assert.equal(s.tickets,4)
 openPage('estate');assert(!get('penBuy5'))
 const box=$('personal');box.showModal=()=>box.open=true;box.close=()=>box.open=false
 function nick(i,name){
 tap('horseName'+(4+i))
 all(box).find(el=>el.dataset.id==='mount'+i).value=name
 all(box).find(el=>el.dataset.id==='savePersonal').onclick()
 assert.equal(mountName(i),name)
 }
 nick(0,'Вітер')
 for(let j=0;j<5;j++){
 openPage('travel');actions.firstChild.firstChild.children[s.zone===0?1:0].onclick()
 const depart=get('depart');depart.onclick();depart.onclick();assert.equal(s.rides,j+1)
 }
 assert.equal(s.tickets,0);assert.equal(s.turns,59)
 openPage('estate');const quote0=offerAt(0,1);tap('penBuy5');nick(1,'Велет')
 assert.equal(offerAt(0,1),quote0+7);assert.equal(offerAt(1,1),0)
 openPage('market');tap('crateBuy');const from=s.zone;s.zone=0;render()
 const g=s.g,bidBefore=offerAt(from,0);tap('crateSell');assert.equal(s.g,g+bidBefore);assert(offerAt(from,0)<=bidBefore)
 s.e={b:true,h:1,type:'boss'};hit()
 assert.equal(s.pens,63);assert.equal(mountName(0),'Вітер');assert.equal(mountName(1),'Велет')
 console.log('PASS farmyard, one feed per cycle, apiary, kitchen, market, both horses, travel, freight and rebirth')
 }finally{Date.now=saved}
})

test(function balanceAndEvents(){
 s.k=7
 const old=Date.now
 try{
 let now=1200*period+1000
 Date.now=()=>now;Math.random=()=>.1;motion=false
 Object.assign(s,{peak:4,l:4,day:1200,g:2030,b:0,zone:0,turns:4})
 const all=node=>node.children.flatMap(el=>[el,...all(el)])
 const find=k=>all(actions).find(e=>e.dataset.id===k&&!e.disabled)
 const tap=k=>{const a=find(k);assert(a,k);a.onclick();return a}
 openPage('banking')
 const big=actions.children.find(e=>e.dataset.id==='bank'&&e.textContent.includes('1000'))
 big.onclick();big.onclick();assert.equal(s.b,1000);assert.equal(s.g,1030);assert.equal(depositYield(),50)
 s.turns=3;assert.equal(depositYield(),50)
 s.b=99999;now+=week130;render();render();assert.equal(s.b,104998)
 s.smith=99;const top=workPay();s.smith=10000;assert.equal(workPay(),top)
 s.k=7;openPage('crew');const hire=panel.children[0];hire.onclick();hire.onclick();assert.equal(s.crew.length,1)
 s.g=200;render();const send=panel.children[3].children[1];send.onclick();send.onclick()
 assert.equal(s.g,199);now+=300000;render()
 const claim=panel.children[3].children[1];claim.onclick();claim.onclick();assert.equal(s.g,201);assert.equal(s.crew[0].xp,1)
 assert.equal(expeditionPay(5,5000),3);assert.equal(expeditionPay(120,20),44)
 function defeat(deep=false){s.e={type:'wolf',full:20,h:1,deep};hit();render()}
 for(let lang=0;lang<5;lang++){
 L.value=lang;art=lang%2===0
 for(let k=0;k<4;k++){
 now+=(4+k-Math.floor(now/period)%4)%4*period
 s.zone=k===2?fairCity(Math.floor(now/period)):0
 s.dishes=2;s.turns=3;s.load={from:1,day:Math.floor(now/period)}
 openPage('square');assert(find('townEvent'))
 if(k===1||k===3){
 if(k===3){tap('liveInn');tap('liveListen')}
 else tap('liveWild')
 defeat(true);assert(!find('liveKeep'))
 defeat()
 if(k===1){
 assert(!find('liveKeep'));s.zone=1;openPage('wild');defeat()
 assert.equal(todayEvent().wins,1);s.zone=0;openPage('wild');defeat()
 }
 }
 const give=lang%2,coins=s.g,fame=s.cityScore[s.zone],walks=s.turns
 const btn=tap(give?'liveGive':'liveKeep');btn.onclick()
 assert.equal(s.g,coins+(give?0:liveCoin(k)));assert.equal(s.cityScore[s.zone],fame+(give?3:0))
 assert.equal(s.turns,walks-(k===0?1:0));assert.equal(s.dishes,k===2?0:2)
 assert(!find('townEvent'));assert(s.load)
 }
 }
 now+=period;openPage('square');const stale=find('liveKeep'),g=s.g;now+=period;stale.onclick();assert.equal(s.g,g)
 console.log('PASS deposit, smith, crew, stale reports, 4 daily events, choices, languages and rollover')
 }finally{Date.now=old}
})

test(function clans(){
 s.k=14 // unlocked for this scenario
 const old=Date.now
 try{
 let now=1200*period+1000
 Date.now=()=>now;Math.random=()=>.1;motion=false;L.value=1
 Object.assign(s,{peak:5,l:5,g:2000,orders:3,smith:20,day:1200,zone:0})
 const box=$('personal');box.showModal=()=>box.open=true;box.close=()=>box.open=false
 const all=node=>node.children.flatMap(el=>[el,...all(el)])
 const get=k=>all(box.open?box:actions).find(e=>e.dataset.id===k)
 const tap=k=>{const a=get(k);assert(a&&!a.disabled,k);a.onclick();return a}
 const guilds=()=>{openPage('leisure');tap('seals');assert(!get('clanHall')&&!get('editClan'))}
 const hall=()=>{openPage('square');commands79('hub64').get('hub64/legacy132/0').onclick();assert.equal(s.room,'legacy132')}
 const win=()=>{s.e={type:'wolf',full:20,h:1};hit();render()}
 guilds();tap('club0');assert(!get('editClan'));hall();tap('editClan')
 assert(get('savePersonal').disabled)
 const name=get('clanName');name.value='Рись & <Дуб>';name.oninput()
 get('sigil').value='3';get('sigil').onchange();get('tint').value='2';get('clanMotto').value='До зірок'
 tap('savePersonal');assert.equal(s.clanName,'Рись & Дуб');assert(get('clanHall').innerHTML.includes('&amp;'))
 assert.equal(s.clanOrders,0);assert.equal(s.sigil,3);assert.equal(s.tint,2)
 tap('clanGift').onclick();assert.equal(s.vault,25);assert.equal(s.g,1975)
 openPage('forge');tap('work');assert.equal(s.clanPoints,1)
 openPage('crew');panel.children[0].onclick();panel.children[3].children[1].onclick();now+=300000;render()
 const report=panel.children[3].children[1];report.onclick();report.onclick();assert.equal(s.clanPoints,3)
 openPage('wild');win();win();win();assert.equal(s.vault,75);assert.equal(s.clanOrders,1)
 hall();tap('clanBuild').onclick();assert.equal(s.fort,1);assert.equal(s.vault,0)
 openPage('wild');const n=siegeGoal(0)
 for(let i=0;i<n;i++)win()
 assert(held(0)&&!held(1))
 for(let i=0;i<5;i++){L.value=i;openPage('travel');hall();tap('editClan');tap('savePersonal');assert.equal(s.vault,0)}
 now+=period;render();assert(held(0));assert.equal(s.clanPoints,0)
 guilds();tap('club1');assert.equal(s.clanMotto,'До зірок')
 for(let i=2;i<=6;i++){
 if(i>2){now+=period;render();assert(!held(0))}
 for(let k=0;k<6;k++)clanCredit(1)
 hall();assert.equal(s.clanOrders,i)
 if(i===3||i===6){while(get('clanGift'))tap('clanGift');tap('clanBuild')}
 }
 assert.equal(s.orders,3);assert.equal(s.fort,3);assert(!get('clanBuild')&&!get('clanGift'))
 s.e={type:'boss',b:true,h:1};hit();render();assert.equal(s.fort,3);assert.equal(s.clanOrders,6)
 console.log('PASS clan editor, treasury, stale clicks, forge isolation, expedition credit, 3 fort upgrades, territory, languages, rebirth')
 }finally{Date.now=old}
})

test(function councilOrders(){
 const real=Date.now
 try{
 let now=1250*period+1000
 Date.now=()=>now;motion=false;Math.random=()=>.1
 Object.assign(s,{day:1250,k:14,peak:15,l:15,club:1,zone:0,clanName:'Вітер',fort:1,vault:39,holds:[0,1249,0,0,0]})
 normalizeClan();assert(hasBanner(1));assert(!held(1))
 const hall=()=>{openPage('leisure');s.room='legacy132';render()}
 const find=id=>actions.children.find(x=>x.dataset.id==='clanHall').children.find(x=>x.dataset.id===id)
 hall();assert(!find('scoutOrder'))
 s.vault=200;render();assert(!find('guardOrder'));assert(!find('marchOrder'))
 const g=s.g,scout=find('scoutOrder')
 scout.onclick();scout.onclick()
 assert.equal(s.g,g);assert.equal(s.vault,160);assert.equal(s.sieges[0],1);assert(!find('scoutOrder'))
 s.sieges[0]=siegeGoal(0)-1;clanCredit(1,true);assert(held(0)&&hasBanner(0))
 now+=period;s.fort=2;render()
 const patrol=find('guardOrder');patrol.onclick();patrol.onclick()
 assert.equal(s.holds[0],s.day+1);assert.equal(s.vault,120)
 now+=period;s.fort=3;s.turns=60;render();assert(!find('marchOrder'))
 s.turns=11;render();const other=find('guardOrder')
 find('marchOrder').onclick();other.onclick()
 assert.equal(s.holds[0],s.day);assert.equal(s.turns,13);assert.equal(s.vault,80)
 s.zone=2;render();assert(!find('scoutOrder'))
 now+=period;render();assert(!held(0)&&hasBanner(0))
 const stale=find('scoutOrder');now+=period;stale.onclick();assert.equal(s.vault,80);assert(!s.mandate)
 s.sieges[2]=siegeGoal(2)-2;render();find('scoutOrder').onclick()
 assert(!held(2));assert.equal(s.sieges[2],siegeGoal(2)-1)
 for(let z=2;z<5;z++){
 s.zone=z;s.sieges[z]=siegeGoal(z)-1;clanCredit(1,true);assert(hasBanner(z))
 }
 assert.equal(clanPay(),4)
 for(let i=0;i<5;i++){L.value=i;hall();assert(!find('scoutOrder'));openPage('travel')}
 now+=period*3;render();assert(!held(4));assert.equal(s.standards,31)
 s.e={type:'boss',b:true,h:1};hit();render();assert.equal(s.standards,31)
 console.log('PASS council, cost, clock boundary, stale clicks, city migration, banners, expiry, rebirth and 5 languages')
 }finally{Date.now=real}
})

test(function secretPassages(){
 motion=false;L.value=1;Math.random=()=>.5
 const btn=k=>actions.children.find(e=>e.dataset.id===k&&!e.hidden&&!e.disabled)
 const tap=k=>{const a=btn(k);assert(a,k);a.onclick();return a}
 openPage('wild')
 const oldPotion=potionHP()
 for(let z=0;z<5;z++){
 Object.assign(s,{k:2,zone:z,l:vaultGate(z),turns:8,guard:0,m:3,w:3,a:3})
 s.h=max();s.halls[z]=1;render();assert(!btn('hollow'))
 s.vaultWins[z]=1;s.l--;render();assert(!btn('hollow'))
 s.l++;render()
 const stale=tap('hollow');assert.equal(s.turns,7);assert(secretRoom());assert.equal(archon(),-1)
 while(s.e&&!s.dead)tap('attack')
 assert(!s.dead);assert.equal(s.passages[z],1);stale.onclick();assert(!s.e)
 tap('hollow');tap('flee');assert.equal(s.passages[z],1)
 s.h=max();s.m=3;tap('hollow');assert.equal(archon(),z)
 for(let lang=0;lang<5;lang++){
 L.value=lang;render();assert.equal($('title').textContent,passageName('archons',z));assert(denWarning());assert.equal($('banner').dataset.arch,'yes')
 }
 const save=JSON.stringify(s.e)
 if(z===0)assert.deepEqual(weakSpot(),{magic:true,amount:16})
 if(z===1){s.e.h-=10;assert.equal(denCounter(10,false),18);assert.equal(s.e.full-s.e.h,2);s.guard=1;assert.equal(denCounter(10,false),10)}
 if(z===2){assert.equal(denCounter(10,true),20);assert.equal(denCounter(10,false),10)}
 if(z===3){assert.equal(denCounter(10,false),10);assert.equal(denCounter(10,false),24);s.guard=1;s.e.beat=1;assert.equal(denCounter(10,false),10)}
 if(z===4){assert.equal(denCounter(10,false),10);assert(weakSpot().magic);assert.equal(denCounter(10,false),22);assert.equal(denCounter(10,true),10)}
 s.e=JSON.parse(save);s.guard=0;render()
 for(let n=0;n<20&&s.e;n++){
 const choice=actions.children.find(x=>x.dataset.suggest==='yes')
 tap(choice?.dataset.id||'attack')
 }
 assert(!s.dead&&!s.e);assert(s.detail.includes(passageName('heirlooms',z)))
 assert.equal(s.passages[z],2);assert(!btn('hollow'));assert.equal(s.halls[z],1);assert.equal(s.vaultWins[z],1)
 }
 openPage('bag');assert(btn('legacyBag'));assert.equal(potionHP(),oldPotion+5)
 const reward=state=>{
 s.passages[0]=state;s.zone=0;s.e={deep:true,type:'ogre',den:0,full:10,h:1};s.cityScore[0]=0
 const g=s.g;hit();return s.g-g
 }
 assert.equal(reward(2)-reward(0),3);s.passages[0]=2
 s.e={type:'ogre',deep:true,den:2,full:30,h:1};s.halls[0]=2;s.m=1;hit();assert.equal(s.m,2)
 s.h=max();s.a=0;s.e={type:'wolf',full:500,h:500};let h=s.h;hit();const first=h-s.h;h=s.h;hit();assert.equal(h-s.h,first+3)
 s.e={type:'boss',b:true,h:1,full:100};s.passages[4]=0;const old=strikeBase(false);s.passages[4]=2;assert.equal(strikeBase(false),old+6)
 hit();render();assert.deepEqual(s.passages,[2,2,2,2,2])
 console.log('PASS 5 hidden passages, 10 fights, hints, retreat, 5 trophy effects, normal vault isolation, languages, rebirth')
})

test(function sixProfessions(){
 s.k=3
 const real=Date.now
 try{
 let now=420*period+100
 Date.now=()=>now;Math.random=()=>.2;motion=false;L.value=1
 const get=k=>actions.children.find(e=>e.dataset.id===k&&!e.hidden&&!e.disabled)
 const tap=k=>{const el=get(k);assert(el,k);el.onclick();return el}
 Object.assign(s,{day:420,peak:6,l:6,property:2,g:1000,herbs:40,grain:40,turns:13,m:3,tickets:3})
 openPage('hero');assert.equal(get('professions').parts.length,6)
 openPage('forge')
 for(let i=0;i<5;i++){assert(!get('skill0'));tap('work').onclick()}
 assert.equal(s.smith,5);assert(get('skill0'))
 openPage('wild')
 for(let i=0;i<5;i++)tap('hunt').onclick()
 assert.equal(s.huntXP,5);assert.equal(s.turns,8)
 const pot=s.p;tap('skill3').onclick();assert.equal(s.p,pot+1);assert.equal(s.turns,7);assert.equal(s.huntXP,5)
 openPage('estate')
 for(let i=0;i<5;i++){tap('distill').onclick();tap('kitchen').onclick()}
 assert.equal(s.brewXP,5);assert.equal(s.cookXP,5)
 assert(!get('skill1'));s.m=2;render();const herbs=s.herbs;tap('skill1').onclick()
 assert.equal(s.m,3);assert.equal(s.herbs,herbs-3);s.m=0;render();assert(!get('skill1'))
 tap('harvest').onclick();assert.equal(s.farmXP,1)
 s.batches=[2,2,0,0,0,0];s.dishes=4;render();tap('skill2').onclick()
 assert.equal(s.turns,8);assert.equal(s.dishes,0);assert.equal(s.batches[0]+s.batches[1],0)
 s.farmHand=true;now+=period;render();assert.equal(s.farmXP,1);s.farmHand=false
 for(let i=0;i<4;i++){now+=period;render();tap('harvest')}
 assert.equal(s.farmXP,5);const grain=s.grain,green=s.herbs
 tap('skill5').onclick();assert.equal(s.grain,grain-1);assert.equal(s.herbs,green+2)
 for(let i=0;i<3;i++){
 now+=period;openPage('market');tap('crateBuy');s.zone=(s.zone+1)%5;render();tap('crateSell').onclick()
 assert.equal(s.tradeXP,(i+1)*2)
 }
 assert(!get('skill4'));s.tickets=2;render();const money=s.g;tap('skill4').onclick()
 assert.equal(s.tickets,3);assert.equal(s.g,money-10)
 openPage('forge');const stale=get('skill0'),dust=s.shards;now+=period;stale.onclick();assert.equal(s.shards,dust)
 tap('skill0').onclick();assert.equal(s.shards,dust+1)
 for(let lang=0;lang<5;lang++){
 L.value=lang;openPage('hero');assert.equal(get('professions').parts.length,6)
 for(const [i,[name,k,place]] of careers.entries()){
 for(const xp of [5,10,15,20]){
 s[k]=xp;s.skillDays[i]=-1;Object.assign(s,{m:0,turns:5,tickets:0,herbs:12,grain:12,dishes:12})
 openPage(place);const plan=craftPlan(i);assert(plan.ready);assert(get('skill'+i).innerHTML.includes(t(name)))
 s[plan.input]=plan.cost-1;render();assert(!get('skill'+i));s[plan.input]=100
 }
 }
 }
 s.e={type:'boss',b:true,h:1};hit();render()
 for(const [,key] of careers)assert.equal(s[key],20)
 console.log('PASS 6 professions, 120 recipe previews, XP from actions, caps, daily limits, stale clicks, worker isolation, quality and rebirth')
 }finally{Date.now=real}
})

test(function separatePastime131(){
 const modal=$('tabletop')
 modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 const list=n=>n.children.flatMap(x=>[x,...list(x)])
 const get=k=>(modal.open?list(modal):[...list(actions),...list($('hub64'))]).find(x=>x.dataset.id===k&&!x.disabled&&!x.hidden)
 const tap=k=>{const el=get(k);assert(el,k);el.onclick()}
 motion=false
 for(let lang=0;lang<5;lang++){
  L.value=lang
  for(const k of [0,3,10]){
   Object.assign(s,{turns:0,peak:k?15:1,k,property:k?1:0,road15:k?{...newHome127(),chapter:k===10?6:2,before:0,page:'camp'}:null})
   for(const place of ['square','wild','tavern']){
    openPage(place)
    const label=get('pastime').innerHTML
    assert(label.includes(t('cardPairs'))&&label.includes(t('lightRunes')))
    const before=JSON.stringify(s.road15)
    tap('pastime')
    assert.equal(modal.dataset.screen,'menu')
    assert(get('cardPairs')&&get('lightRunes'))
    assert(!get('road15')&&!get('freeestate')&&!get('camp162')&&!get('journeyrecognize'))
    assert.equal(JSON.stringify(s.road15),before)
    tap('tableClose')
   }
  }
 }
 L.value=1
 Object.assign(s,{k:0,peak:1,property:0,road15:null,turns:0})
 openPage('estate');assert(!get('camp162'));openPage('tasks');tap('camp162')
 assert.equal(modal.dataset.screen,'road15')
 assert(!get('pastime')&&!get('tableMenu')&&!get('cardPairs'))
 tap('journeyplot');tap('journeywheel')
 assert.equal(s.road15.chapter,1)
 tap('journeyexit');assert.equal(s.place,'tasks');assert(!modal.open)
 openPage('square');tap('pastime');tap('cardPairs');tap('tile0')
 const deck=JSON.stringify(s.pairsGame)
 tap('tableClose')
 openPage('estate');assert(!get('camp162'));openPage('tasks');tap('camp162');tap('journeyplot')
 assert.equal(s.road15.chapter,1)
 assert.equal(JSON.stringify(s.pairsGame),deck)
 console.log('PASS journal-only story, no pastime duplicates in 5 languages and 3 venues, separate story and game progress')
})

test(function pastime(){
 const real=Date.now
 try{
 let now=500*period+1000;Date.now=()=>now;motion=false;L.value=1
 const modal=$('tabletop')
 modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 const list=n=>n.children.flatMap(x=>[x,...list(x)])
 const get=k=>(modal.open?list(modal):[...list(actions),...list($('path62')),...list($('hub64'))]).find(x=>x.dataset.id===k&&!x.disabled&&!x.hidden)
 const tap=k=>{const a=get(k);assert(a,k);a.onclick();return a}
 Object.assign(s,{day:500,lunchDay:500,turns:0,tickets:0,g:0,peak:1,jobs:0})
 openPage('wild');tap('pastime')
 assert(get('freeforge')&&get('freemarket')&&!get('freeleisure')&&!get('freetavern')&&!get('freeestate'))
 tap('freeforge');assert.equal(s.place,'forge');assert(get('labour113_0'));assert(!modal.open)
 openPage('wild');tap('pastime')
 for(let i=0;i<512;i++)assert.equal(runeBoard(i)===511,i===0)
 tap('cardPairs')
 const deck=s.pairsGame.deck
 const first=tap('tile0');first.onclick();assert.equal(s.pairsGame.steps,0)
 tap('tile'+deck.findIndex(x=>x!==deck[0]));assert.equal(s.pairsGame.steps,1)
 tap('tableClose');openPage('square');tap('pastime');tap('cardPairs')
 assert.deepEqual(s.pairsGame.deck,deck)
 for(let i=0;i<6;i++){tap('tile'+deck.indexOf(i));const last=tap('tile'+deck.lastIndexOf(i));last.onclick()}
 assert.equal(s.g,5);assert.equal(s.tableBest[0],7);assert(!s.pairsGame)
 tap('tableMenu');tap('lightRunes');tap('tableHint')
 assert(list(modal).some(el=>el.className?.includes('choice')))
 function solve(){
 let steps=0
 while(s.runesGame&&steps++<10){
 const mask=s.runesGame.solution
 const prev=tap('tile'+Math.log2(mask&-mask));prev.onclick()
 }
 assert(!s.runesGame)
 }
 solve();assert.equal(s.g,10);assert.equal(s.tableBest[1],0)
 for(let i=0;i<5;i++){L.value=i;tap('again');solve();assert.equal(s.g,15)}
 assert.equal(s.tableWins[1],6);assert(s.tableBest[1]>=3);assert.equal(s.turns,0);assert.equal(s.tickets,0)
 tap('again');s.turnAt164=now;now+=period;solve();assert.equal(s.g,20);assert.equal(tablePaid(),1);assert.equal(s.turns,30)
 tap('tableClose');assert(get('pastime'));openPage('tavern');tap('pastime');tap('tableClose')
 s.k=2;s.peak=4;s.turns=0;openPage('square');tap('pastime');assert(get('freeforge'));tap('freeleisure')
 assert.equal(s.room,'ring');assert(!modal.open)
 openPage('wild');s.e={type:'wolf',h:10,full:10};render();assert(!get('pastime'))
 console.log('PASS unlimited zero-resource play, all 512 rune masks, pairs, stale taps, 5 languages, prize cap and new day')
 }finally{Date.now=real}
})

test(function cityInns(){
 s.k=20 // unlocked for this scenario
 const real=Date.now
 try{
 let now=700*period+2000;Date.now=()=>now;Math.random=()=>0;L.value=1;motion=false
 const find=id=>actions.children.find(e=>e.dataset.id===id&&!e.disabled&&!e.hidden)
 const tap=k=>{const el=find(k);assert(el,k);el.onclick();return el}
 Object.assign(s,{day:700,tav:0,zone:0,peak:15,g:1499,jobs:0,dishes:1})
 openPage('estate');assert(!find('own'));s.g=60000;render()
 window.confirm=()=>false;tap('own');assert.equal(s.g,60000);assert(!s.tav)
 window.confirm=()=>true
 for(let z=0;z<5;z++){
 s.zone=z;openPage('estate');assert(!s.tav&&!find('collect')&&!find('innOffice'))
 const g=s.g;tap('own').onclick()
 assert.equal(s.g,g-openingPrices[z]);assert.equal(innCount(),z+1);assert(!find('own'))
 assert(!s.inStaff&&!s.house&&!s.cash&&s.recipe===-1)
 s.house='Дім '+z;s.bio='Місто '+z;s.tav=1+z;s.recipe=0;s.label0='Напій '+z;s.inStaff=z;s.rate=z+5
 }
 now+=600000;openPage('travel')
 assert.equal(s.dishes,0);assert.equal(innAt(0).served,1)
 let cash=0
 for(let z=0;z<5;z++){
 const inn=innAt(z);assert.equal(inn.guests,capacityFor(z));assert(inn.cash>0)
 assert.equal(inn.inStaff,z);assert.equal(inn.house,'Дім '+z);assert.equal(inn.label0,'Напій '+z)
 if(z)assert.equal(inn.served,0)
 cash+=inn.cash
 }
 function capacityFor(z){return z===4?2:1}
 openPage('estate');const old=find('collect');s.zone=1;openPage('estate');const g=s.g;old.onclick();assert.equal(g,s.g)
 for(let z=0;z<5;z++){
 s.zone=z;openPage('estate');assert.equal(pubOffer(2).label,'Напій '+z)
 tap('collect').onclick();assert.equal(s.cash,0);assert(!find('own'))
 }
 assert.equal(s.g,g+cash);assert.equal(innCount(),5)
 s.e={type:'boss',b:true,h:1};hit();render();assert.equal(innCount(),5)
 console.log('PASS 5 independent inns, purchase confirmation, shared meals, offline ticks, stale till, local names, prices and rebirth')
 }finally{Date.now=real}
})
test(function hobbyTables(){
 L.value=1;motion=false
 const modal=$('tabletop')
 modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 const list=n=>n.children.flatMap(x=>[x,...list(x)])
 const get=k=>list(modal.open?modal:actions).find(e=>e.dataset.id===k&&!e.disabled&&!e.hidden)
 const tap=k=>{const el=get(k);assert(el,k);el.onclick();return el}
 Object.assign(s,{g:0,turns:0,tickets:0,peak:1,jobs:0,lunchDay:s.day})
 openPage('wild');tap('pastime');assert(!get('outdoors')&&!get('sideTrips'))
 s.tableWins[0]=1;tableMenu()
 for(let i=2;i<=7;i++){
 for(let j=i+1;j<=7;j++)assert(!get(tableKeys[j]))
 tap(tableKeys[i]);const r=s.hobbyRounds[i]
 assert(validHobby(i,r));tap('tableMenu');tap(tableKeys[i]);assert.equal(s.hobbyRounds[i],r)
 if(i===2){for(let j=0;j<5;j++){if(r.line+r.pull>6)tap('ease');tap('reel')}}
 if(i===3){const h=hands15.find(ns=>ns.every(n=>r.cards.includes(n)));for(const n of h)tap('cell'+r.cards.indexOf(n))}
 if(i===4){tap('cell'+((r.hidden+1)%16));tap('cell'+r.hidden)}
 if(i===5){tap('cover');for(let j=0;j<16;j++)if(r.flowers&(1<<j))tap('cell'+j)}
 if(i===6){Math.random=()=>.5;tap('roll');tap('cell0');Math.random=()=>.99;tap('roll');assert.equal(r.dice[0],4)}
 if(i===7)for(let j=0;j<9;j++)if(r.pieces[j]!==j){tap('cell'+j);tap('cell'+r.pieces.indexOf(j))}
 assert.equal(s.tableWins[i],1);assert(!s.hobbyRounds[i]);assert.equal(albumSize(i),1)
 tap('tableMenu')
 }
 assert.equal(s.g,15);assert.equal(s.turns,0);assert.equal(s.tickets,0)
 for(let lang=0;lang<5;lang++){
 L.value=lang;tableMenu()
 for(let i=0;i<8;i++){assert.equal(t('set'+i).split(',').length,5);assert(get(tableKeys[i]))}
 }
 Math.random=()=>0;tap('diceGame');tap('roll');tap('roll');tap('roll');assert.equal(s.tableWins[6],1);tap('again')
 tap('tableMenu');Math.random=()=>.99;tap('pondGame');tap('reel');tap('reel');tap('reel');assert.equal(s.tableWins[2],1);assert(get('again'))
 console.log('PASS 6 new hobbies, 3 progressive groups, 5 languages, resume, failure, collections and shared reward cap')
})

test(function venuePictures(){
 s.k=16 // unlocked for this scenario
 L.value=1;motion=false;art=true
 const banner=$('banner'),properties={}
 banner.style.setProperty=(k,v)=>{properties[k]=v}
 const get=id=>actions.children.find(x=>x.dataset.id===id&&!x.disabled)
 Object.assign(s,{g:50000,peak:6,zone:0})
 openPage('tavern');assert.equal(banner.dataset.inn,'')
 openPage('estate');get('own').onclick();s.renown=100;s.house='Три дуби';openPage('tavern')
 const before=s.g
 for(let n=1;n<=20;n++){
 const idx=[5,10,15,20].filter(m=>m<=n).length
 assert.equal(s.tav,n);assert.equal(banner.dataset.inn,'owned')
 const top=parseFloat(properties['--innY'])*4.14
 assert(top>idx*102.8&&top+100<(idx+1)*102.8)
 for(let lang=0;lang<5;lang++){
 L.value=lang;render();assert.equal($('title').textContent,t('innLook'+idx));assert($('over').textContent.includes(String(n)))
 assert($('over').textContent.includes(s.house))
 }
 openPage('estate');if(n<20){get('upgrade').onclick();openPage('tavern')}
 }
 assert(!get('upgrade'));assert.equal(before-s.g,28500)
 get('innOffice').onclick();assert.equal(banner.dataset.inn,'owned');assert.equal($('title').textContent,t('innOffice'))
 openPage('forge');assert.equal(banner.dataset.inn,'')
 s.zone=2;openPage('tavern');assert.equal(banner.dataset.inn,'')
 openPage('estate');get('own').onclick();openPage('tavern');assert.equal($('title').textContent,t('innLook0'))
 art=false;s.zone=0;render();assert.equal($('title').textContent,t('innLook4'));assert.equal(banner.className,'')
 assert.equal(s.house,'Три дуби');assert.equal(innAt(2).tav,1)
 console.log('PASS all 20 tavern levels, 5 image bands, 5 languages, city isolation, office, original cost and text mode')
})

test(function holdingViews(){
 motion=false;art=true;L.value=1
 const banner=$('banner'),vars={}
 banner.style.setProperty=(k,v)=>vars[k]=v
 const find=(id,parent=actions)=>parent.children.find(x=>x.dataset.id===id&&!x.disabled)
 const tap=(id,parent)=>{const el=find(id,parent);assert(el,id);el.onclick()}
 function check(key,level){
 assert.equal(banner.dataset.view,key);assert.equal(banner.dataset.tier,String(level))
 const land=['estate','farm'].includes(key),w=land?358:206,h=land?412:466
 const l=(w-100)*parseFloat(vars['--viewX'])/100,top=(h-100)*parseFloat(vars['--viewY'])/100
 const col=Number(['farm','fort'].includes(key))
 assert(l>col*w/2&&l+100<(col+1)*w/2)
 assert(top>level*h/4&&top+100<(level+1)*h/4)
 }
 Object.assign(s,{peak:15,property:0,g:50000,smith:40,shards:50,scales:6,k:16})
 openPage('estate');check('estate',0)
 for(let i=1;i<=3;i++){tap('build');check('estate',i)}
 tap('land');check('farm',0)
 for(let i=1;i<=3;i++){tap('gardenUp');check('farm',i)}
 $('back').onclick();check('estate',3)
 const modal=$('fields');modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 tap('plots');assert(modal.children.some(el=>el.dataset.view==='farm'&&el.dataset.tier==='3'));tap('fieldsClose',modal)
 openPage('forge');check('forge',0);tap('starShop')
 for(let i=0;i<3;i++){
  const cmd=['jewel140','forge',96+i,s.jewels140?.rev||0,s.day].join('/')
  assert(actJewel140(cmd));render();check('forge',i+1)
 }
 $('back').onclick();check('forge',3)
 s.club=0;openPage('leisure');tap('seals');assert.equal(banner.dataset.view,'')
 s.clanName='Грім';normalizeClan();s.clanOrders=6;s.vault=555;render();assert(!find('clanHall'));s.room='legacy132';render();check('fort',0)
 for(let i=1;i<=3;i++){tap('clanBuild',find('clanHall'));check('fort',i)}
 assert.equal(s.vault,0)
 for(let lang=0;lang<5;lang++){
 L.value=lang;art=!!(lang%2);render();assert.equal($('title').textContent,t('clanForts').split(',')[3]);check('fort',3)
 }
 openPage('leisure');tap('ring');assert.equal(banner.dataset.view,'')
 openPage('tavern');assert.equal(banner.dataset.view,'')
 openPage('wild');assert.equal(banner.dataset.view,'')
 console.log('PASS 16 holding views via actual upgrades, sprite bounds, field dialog, text mode, 5 languages and view reset')
})

test(function review052(){
 motion=false
 const modal=$('tabletop')
 modal.showModal=()=>modal.open=true;modal.close=()=>modal.open=false
 const list=n=>n.children.flatMap(x=>[x,...list(x)])
 const rows=k=>(modal.open?list(modal):[...list(actions),...list($('path62')),...list($('hub64'))]).filter(x=>x.dataset.id===k&&!x.disabled&&!x.hidden)
 const tap=k=>{assert.equal(rows(k).length,1,k);const el=rows(k)[0];el.onclick();return el}
 for(let lang=0;lang<5;lang++){
 L.value=lang
 for(let z=0;z<5;z++){
 Object.assign(s,{peak:15,l:15,zone:z,g:14,m:3,turns:0,lunchDay:s.day,sips:0,cupsToday:[],cupDay:s.day})
 s.h=max();openPage('square')
 assert.equal(rows('tavern').length,1);assert.equal(rows('pastime').length,1)
 assert.equal(!!refillHint(),[2,4].includes(z))
 if(refillHint()){
 openPage('wild');tap('tavern');assert(rows('pubBoard')[0].open)
 const old=tap('drink1');assert.equal(s.g,0);assert(s.turns>0)
 old.onclick();tap('guideContinue');assert.equal(s.place,'wild')
 s.turns=0;s.g=14;assert(!refillHint())
 }
 }
 }
 Object.assign(s,{turns:0,lunchDay:s.day,g:0,jobs:0})
 openPage('wild');tap('pastime');assert(!rows('resumeWild').length)
 const realNow=Date.now,next=(s.day+1)*period+1000
 s.turnAt164=next-turnPeriod164;try{Date.now=()=>next;tick()}finally{Date.now=realNow}
 assert.equal(s.turns,15);tap('resumeWild');assert(!modal.open)
 s.g=100;openPage('market');const buy=tap('buyPotion');buy.onclick();assert.equal(s.g,88)
 tap('buyPotion');assert.equal(s.g,76)
 console.log('PASS 25 city/language combinations, local refill, single links, daily rollover and stale purchase')
})

test(function festivals(){
 s.k=0
 const real=Date.now
 try{
 let now=400000*period+2000;Date.now=()=>now
 motion=false
 const root=$('festival')
 const find=id=>root.firstChild?.children.find(e=>e.dataset.id===id)
 const tap=id=>{const el=find(id);assert(el,id);el.onclick();return el}
 Object.assign(s,{day:400000,peak:1,l:1,turns:0,g:0,roadEvent:-1,fable:null})
 openPage('square');assert(root.hidden)
 s.k=8;s.l=2
 for(const [name,vals] of Object.entries(D))if(/^(fest|spot\d|hint\d|seek\d|echo\d)/.test(name)){
 assert.equal(vals.length,5,name);assert(vals.every(x=>x.trim()),name)
 }
 for(let lang=0;lang<5;lang++){
 L.value=lang
 for(let z=0;z<5;z++){
 const kinds=new Set()
 for(let n=0;n<24;n++){
 now+=period;clock()
 Object.assign(s,{zone:z,turns:0,g:0,lunchDay:s.day,tickets:0})
 openPage('square');assert(!root.hidden)
 const {answer,story}=festState(),rep=s.cityScore[z]
 kinds.add(story+':'+answer)
 assert.equal(Math.floor(answer/2),z);assert.equal(Math.floor(story/2),z)
 const old=find('festSpot'+answer)
 tap('festListen');assert.equal(s.place,'tavern');assert(root.firstChild.open)
 assert(root.firstChild.children.some(a=>a.textContent.includes(t('hint'+answer))))
 tap('festBack');assert.equal(s.place,'square');assert(root.firstChild.open)
 assert(!find('festListen'));old.onclick();assert.equal(s.g,0)
 if(n%2){
 const wrong=tap('festSpot'+(answer^1));wrong.onclick()
 assert(!find('festSpot'+(answer^1)));assert.equal(s.g,0)
 s.zone=(z+1)%5;render();assert(root.hidden)
 s.zone=z;render();assert(festState().miss)
 }
 const win=tap('festSpot'+answer);win.onclick()
 assert.equal(s.g,n%2?5:8);assert.equal(s.cityScore[z],rep+2)
 assert(root.hidden);assert.equal(s.turns,0)
 s.zone=(z+1)%5;render();assert(root.hidden)
 s.zone=z;now+=period;render()
 assert.equal($('desc').textContent,t('echo'+z))
 }
 assert.equal(kinds.size,4)
 }
 }
 const stale=find('festSpot'+festState().answer),gold=s.g
 now+=period;stale.onclick();assert.equal(s.g,gold);assert(festState())
 s.roadEvent=2;render();assert(root.hidden)
 s.roadEvent=-1;openPage('tavern');s.room='innOffice';render();assert(root.hidden)
 console.log('PASS 600 festival searches, all stories, clues, payouts, travel, local echoes, 5 languages and stale taps')
 }finally{Date.now=real}
})

test(function residents(){
 s.k=4
 const real=Date.now
 try{
 let now=403000*period+40;Date.now=()=>now;motion=false
 Object.assign(s,{day:403000,peak:2,l:2,g:500,p:50,roadEvent:-1,fable:null})
 const root=$('residents'),find=id=>root.firstChild?.children.find(e=>e.dataset.id==='local'+id)
 function tap(id){const el=find(id);assert(el&&!el.disabled,'local '+id);el.onclick();return el}
 assert.equal(new Set(locals54.map(a=>a[0])).size,25)
 for(const a of locals54)assert(a.length===7&&a.every(Boolean))
 for(const a of Object.values(residentText))assert(a.length===5&&a.every(Boolean))
 for(let lang=0;lang<5;lang++){
 L.value=lang;s.residents=[];loadResidents()
 for(let i=0;i<25;i++){
 s.zone=Math.floor(i/5);openPage('square');tap(i);tap('Talk');tap('Start')
 assert.equal(s.place,'tavern');assert.equal(localState(i).step,1)
 tap('Spot'+(i%5+1)%5);assert.equal(localState(i).step,1)
 tap('Spot'+i%5);loadResidents();render()
 const g=s.g
 if(lang%2){
 const old=tap('Sell');old.onclick();assert.equal(s.g,g+10);assert.equal(localRank(localState(i)),'enemy')
 assert(!find('Gift'));tap('Fix');assert.equal(s.g,g-2);assert.equal(localState(i).step,5)
 }else{
 tap('Return');assert.equal(localRank(localState(i)),'friend')
 }
 tap('List')
 }
 assert.equal(s.residents.filter(r=>r.step>=4).length,25)
 }
 s.zone=0;openPage('tavern');s.dishes=3;s.herbs=2;s.h=1;render()
 const j=s.day%5;tap(j);tap('Gift');const serve=tap('Serve');serve.onclick()
 assert.equal(s.dishes,2);assert.equal(localRank(localState(j)),'close')
 tap('Brew');assert.equal(s.herbs,1);tap('Buy');assert(!find('Buy'))
 tap('List');tap((j+1)%5);assert(!find('Buy'));const old=find('Gift'),p=s.p
 now+=period;old.onclick();assert.equal(s.p,p);assert(find('Buy'));assert(find('Serve'))
 s.e={type:'wolf',h:1};render();assert(root.hidden)
 console.log('PASS 125 resident quests, 5 languages, both endings, buyback, daily limits, double taps, combat')
 }finally{Date.now=real}
})

test(function romance(){
 s.k=4
 const original=Date.now
 try{
 let now=410000*period+10;Date.now=()=>now;motion=false
 Object.assign(s,{day:410000,peak:2,l:2,roadEvent:-1,fable:null,g:0,turns:0})
 const root=$('residents'),find=id=>root.firstChild?.children.flatMap(e=>e.className==="loveBox"?e.children:[e]).find(e=>e.dataset.id==='local'+id)
 function tap(id){const b=find(id);assert(b&&!b.disabled,'local '+id);b.onclick();return b}
 function tomorrow(){now+=period;render()}
 function reload(){s.romance=JSON.parse(JSON.stringify(s.romance));loadResidents();loadLove();render()}
 for(const a of Object.values(loveWords))assert(a.length===5&&a.every(Boolean))
 for(let i=0;i<25;i++){
 L.value=i%5;s.zone=Math.floor(i/5);s.residents[i]={xp:4,step:4}
 openPage('square');tap(i);assert(!find('Ask'));s.residents[i].xp=5;render()
 tap('Ask');reload();const stale=tap('Pick'+i%2);stale.onclick()
 assert.deepEqual(s.romance.picks,[i%2]);assert(!find('Meet'))
 openPage('hero');openPage('tavern');tap(i);tomorrow();tap('Meet')
 reload();tap('Pick'+(1-i%2));tomorrow();tap('Meet');reload()
 tap('Stop');tap('Cancel');tap('Yes');reload();assert(s.romance.pair);assert(!find('Meet'))
 const other=s.zone*5+(i+1)%5;s.residents[other]={xp:5,step:4}
 tap('List');tap(other);assert(!find('Ask'));tap('List');tap(i)
 tomorrow();tap('Meet');const old=find('Pick0');now+=period;old.onclick();assert.equal(s.romance.extra,0)
 tap('Pick1');reload();assert.equal(s.romance.extra,1)
 tap('Stop');tap('End');assert(!s.romance);assert(find('Ask').disabled)
 assert.equal(localRank(localState(i)),'close');tomorrow();tap('List')
 }
 for(const r of [{id:30,picks:[]},{id:0,picks:[7]},{id:1,picks:'x'}]){s.romance=r;loadLove();assert(!s.romance)}
 console.log('PASS 25 romances, choices, reloads, couple status, exclusivity, breakup, rollover and damaged data')
 }finally{Date.now=original}
})

test(function family(){
 s.k=4
 const real=Date.now
 try{
 let now=420000*period+50;Date.now=()=>now;motion=false
 const root=$('family56'),get=id=>root.firstChild?.children.find(e=>e.dataset.id==='fam'+id)
 const local=id=>$('residents').firstChild?.children.flatMap(e=>e.className==='loveBox'?e.children:[e]).find(e=>e.dataset.id==='local'+id)
 function tap(b){assert(b&&!b.disabled);b.onclick();return b}
 const next=()=>{now+=period;render()}
 function reload(){loadResidents();loadLove();loadFamily();render()}
 for(const a of Object.values(familyStrings))assert(a.length===5&&a.every(Boolean))
 for(let i=0;i<25;i++){
 L.value=i%5
 Object.assign(s,{day:Math.floor(now/period),peak:2,l:2,roadEvent:-1,fable:null,zone:Math.floor(i/5),g:0,wedding:null,children:[],romance:{id:i,picks:[0,1],pair:true,extra:0,last:0}})
 s.residents[i]={xp:5,step:4};openPage('square');tap(local(i));assert(!local('Propose'))
 s.romance.extra=1;render();tap(local('Propose'));reload();assert(local('Wedding30').disabled)
 s.g=30;render();const old=tap(local('Wedding'+(i%2?30:0)));old.onclick();assert.equal(s.g,i%2?0:30)
 tap(local('Family'));assert.equal(s.place,'hero');assert(root.firstChild.open);assert(!get('New'))
 next()
 for(let k=0;k<2;k++){
 tap(get('New'));const input=root.firstChild.children.find(e=>e.placeholder===ft('name'))
 const set=v=>{input.value=v;input.oninput()}
 set(k?'Олеся':'<!!>');assert(get('Add').disabled)
 set(k?'Марко':'Олеся');const add=tap(get('Add'));add.onclick()
 assert.equal(s.children.length,k+1);assert(!get('New'))
 const play=tap(get('Play'+k+'1'));play.onclick();assert.equal(s.children[k].skills[1],1)
 next()
 }
 assert(!get('New'));tap(get('Play01'));next();tap(get('Play01'));reload()
 assert.equal(s.children[0].skills[1],3);assert.equal(age56(s.children[0]),1)
 s.property=1;s.dishes=2;s.h=1;s.m=1;openPage('estate');const eat=tap(get('Dinner'));eat.onclick()
 assert.equal(s.dishes,1);assert(get('Dinner').disabled)
 now+=18*period;render();assert.equal(age56(s.children[1]),3)
 s.e={b:true,h:1,full:200,type:'ogre'};hit();reload();assert(isMarried());assert.equal(s.children.length,2)
 s.zone=Math.floor(i/5);s.roadEvent=-1;openPage('tavern');tap(local(i));tap(local('Stop'));tap(local('Cancel'));assert(isMarried())
 tap(local('Stop'));tap(local('End'));openPage('hero');reload();assert(!s.wedding&&!s.romance);assert(!root.hidden);assert.equal(s.children.length,2)
 }
 s.children=[null,{}, {born:s.day+1,name:'Oops'}];s.wedding={id:0,stage:3};loadFamily();assert(!s.children.length&&!s.wedding)
 console.log('PASS 25 families, 5 languages, ceremonies, children, names, age, talents, estate dinner, rebirth and separation')
 }finally{Date.now=real}
})

test(function companions(){
 s.k=30 // all six hires unlocked
 const real=Date.now,rng=Math.random
 try{
 let now=430000*period+50;Date.now=()=>now;Math.random=()=>.45;motion=false
 const get=id=>panel.children.flatMap(e=>[e,...e.children]).find(e=>e.dataset.id===id)
 const family=id=>$('family56').firstChild.children.find(e=>e.dataset.id==='fam'+id)
 const tap=b=>{assert(b&&!b.disabled);b.onclick();return b}
 const pick=i=>tap(get('escort57'+i))
 const foe=()=>{s.e={type:'wolf',h:1,full:20}}
 const checkDamage=(i,magic,amount)=>{
 s.escort57=-1;const base=strikeBase(magic);s.escort57=i;assert.equal(strikeBase(magic)-base,amount)
 }
 for(const a of Object.values(partyText))assert(a.length===5&&a.every(Boolean))
 Object.assign(s,{day:430000,peak:4,l:3,g:500,crew:[],children:[{name:'Ліна',born:429983,skills:[3,3,3]},{name:'Остап',born:429980,skills:[0,2,0]}]})
 loadFamily();loadParty();openPage('hero');assert(!family('Join03'));assert(!family('Join14'))
 tap(family('Play11'));tap(family('Join14'));assert.equal(s.kin57[1].role,4)
 now+=period;render();tap(family('Join03'));assert.equal(s.kin57[0].role,3)
 openPage('crew')
 for(let j=0;j<6;j++){const hire=tap(get('hire57'+j%3));hire.onclick()}
 assert.equal(s.g,320);assert.equal(team57().length,8);assert(!get('hire570'))
 for(let j=0;j<5;j++){L.value=j;render();assert(get('escort577').textContent.includes('HP'))}
 const stale=get('send570_5');pick(0);stale.onclick();assert(!s.crew[0].trip);assert(!get('send570_5'))
 pick(1);assert.equal(companion57(),s.crew[1]);assert(get('send570_5'))
 pick(7);assert.equal(companion57(),s.kin57[1]);pick(7)
 const send=tap(get('send577_5'));send.onclick();assert(!get('escort577'));loadParty();render();assert(s.kin57[1].trip)
 s.children[1].skills[2]=3;openPage('hero');assert(!family('Join15'));now+=300001;openPage('crew')
 const gold=s.g,report=tap(get('report577'));report.onclick();assert.equal(s.g,gold+expeditionPay(5,1));assert.equal(s.kin57[1].xp,1)
 pick(6);loadParty();assert.equal(companion57().name,'Ліна')
 foe();checkDamage(0,false,2);checkDamage(0,true,0);checkDamage(2,true,3)
 for(const extra of [{b:true},{mentor:true},{match:true},{keeper:0}]){foe();Object.assign(s.e,extra);checkDamage(0,false,0)}
 function victory(id){
 s.x=0;s.h=2;s.escort57=id;const before=s.g;foe();hit();return [s.g-before,s.x,s.h]
 }
 const baseline=victory(-1)
 // 14 gold rounds to 15 with the human perk. With a companion, 15 rounds to 17.
 assert.equal(baseline[0],15);assert.equal(victory(1)[0],17);assert.equal(victory(6)[1],baseline[1]+2);assert.equal(victory(7)[2],baseline[2]+3)
 openPage('hero');tap(family('Join05'));assert.equal(s.kin57[0].xp,1)
 foe();checkDamage(6,false,4);s.e.struck=true;checkDamage(6,false,0)
 s.kin57[0].xp=29;hit();assert.equal(s.kin57[0].lv,2);assert.equal(s.kin57[0].xp,0)
 s.e={b:true,h:1,full:200,type:'ogre'};hit();loadFamily();loadParty();assert.equal(companion57().lv,2);assert.equal(team57().length,8)
 s.kin57[0].role=99;loadParty();assert(!companion57());assert.equal(s.escort57,-1)
 console.log('PASS 6 roles, 8 slots, family recruitment, talent changes, battle exclusions, trips, XP, stale taps, rebirth and 5 languages')
 }finally{Date.now=real;Math.random=rng}
})

test(function caravans(){
 s.k=8 // unlocked for this scenario
 const real=Date.now,rng=Math.random
 try{
 let now=450000*period+100;Date.now=()=>now;motion=false
 const root=$('wagon58'),find=id=>root.firstChild?.children.find(b=>b.dataset.id==='wagon'+id)
 function tap(id){const b=find(id);assert(b&&!b.disabled,'wagon'+id);b.onclick();return b}
 const hire=role=>({name:'Test'+role,role,xp:0,lv:1,trip:null})
 Object.assign(s,{day:450000,peak:5,l:5,zone:0,g:34,crew:[hire(1),hire(2)],escort57:1,children:[{name:'Ліна',born:449900,skills:[4,4,4]}],kin57:[hire(3),null]})
 s.kin57[0].name='Ліна';loadFamily();loadParty();loadWagon()
 for(const a of Object.values(wagonText))assert(a.length===5&&a.every(Boolean))
 openPage('caravans135');assert(find('Buy').disabled);s.g=1000;render()
 const buy=tap('Buy');buy.onclick();assert.equal(s.wagonLevel,1);assert.equal(s.g,965)
 tap('Buy');tap('Buy');assert.equal(s.g,735);assert.equal(s.wagonLevel,3)
 s.load={from:0,day:s.day};s.cartDay=s.day
 tap('Qty');assert.equal(wagonQty,1);tap('To1');tap('Back')
 let count=0,net=0;const events=new Set()
 for(let lang=0;lang<5;lang++)for(let from=0;from<5;from++)for(let to=0;to<5;to++){
 if(from===to)continue
 L.value=lang;now=(450001+count)*period+period-60000;s.zone=from;openPage('caravans135')
 const choice=count%3;Math.random=()=>[.05,.45,.99][choice]
 while(wagonQty!==1+choice)tap('Qty')
 tap('To'+to)
 if(choice>0)tap('Guard')
 if(choice===2)tap('Guard')
 const start=s.g,qty=wagonQty,cost=qty*costOfLoad(from),pay=qty*offerAt(from,to)
 const guard=choice===0?-1:choice===1?0:6
 assert.equal(guard,wagonGuard)
 const send=tap('Send');send.onclick();assert.equal(s.g,start-cost);assert(!find('Safe'))
 const q=s.wagonTrip;assert(wagonValid(q));events.add(q.event)
 assert.equal(q.end-now,wagonMinutes(from,to)*60000);assert.equal(q.guard,guard)
 if(guard>=0){
 openPage('crew');assert(!panel.children.flatMap(e=>e.children).some(e=>e.dataset.id==='escort57'+guard))
 if(guard===6){openPage('hero');assert(!$('family56').firstChild.children.some(e=>e.dataset.id==='famJoin04'))}
 }
 const before=guard<0?0:wagonMember(guard).xp
 s.wagonTrip=JSON.parse(JSON.stringify(q));loadWagon();assert(s.wagonTrip)
 now=q.end;s.zone=to;openPage('square');tap('Market');assert.equal(s.place,'caravans135')
 const late=find('Safe'),delta=[0,8,-5][choice]
 const settled=tap(choice===0?'Safe':'Risk');settled.onclick();late.onclick()
 assert.equal(s.g,start+pay+delta-cost);assert(!s.wagonTrip);assert.equal(s.load.from,0);assert.equal(s.cartDay,450000)
 if(guard>=0){assert.equal(wagonMember(guard).xp,(before+2)%30);assert(freeGuard(guard))}
 count++;net+=pay+delta-cost;assert.equal(s.wagonRuns,count);assert.equal(s.wagonProfit,net)
 }
 assert.equal(events.size,3)
 tap('To'+((s.zone+1)%5));const old=find('Send');now+=period;old.onclick();assert(!s.wagonTrip)
 tap('Send');now=s.wagonTrip.end;tick();tap('Safe');assert(!find('Send')&&!find('To0'));assert.equal(s.wagonRuns,101)
 now-=9*period;s.wagonDay=-1;render();tap('To'+((s.zone+1)%5));tap('Send');loadWagon();assert(s.wagonTrip);assert.equal(s.wagonTrip.day,s.day)
 s.wagonTrip={...s.wagonLast,pay:9999999};loadWagon();assert(!s.wagonTrip)
 console.log('PASS 100 caravan routes across 5 languages, 3 events, 3 capacities, guard locking, clock rollover, stale buttons and single settlement')
 }finally{Date.now=real;Math.random=rng}
})

test(function marketEconomy(){
 s.k=3
 const real=Date.now
 try{
 let now=460000*period+100;Date.now=()=>now;motion=false
 Object.assign(s,{day:460000,peak:5,l:5,zone:0,g:1000,grain:9,herbs:6,firstGrain:9,firstHerbs:6,turns:9,flows59:[]})
 const root=$('market59'),find=id=>root.firstChild?.children.find(e=>e.dataset.id==='price'+id)
 const tap=id=>{const b=find(id);assert(b&&!b.disabled,id);b.onclick();return b}
 const houses=new Set(),crops=new Set(),gaps=new Set(),bids=new Set()
 let runs=0,low=Infinity,high=-Infinity
 for(const row of Object.values(prices59))assert(row.length===5&&row.every(Boolean))
 for(let d=s.day;d<s.day+365;d++)for(let f=0;f<5;f++){
 const r=rivals59(f,d);houses.add(r.house);crops.add(harvest59(f,d));assert.notEqual(r.to,f)
 assert.equal(bid59(f,r.to,d,0).other,r.qty)
 assert(stock59(f,d,3).cost>=stock59(f,d,0).cost)
 for(let z=0;z<5;z++)if(f!==z){
 const b=bid59(f,z,d,0),price=offerAt(f,z,d)
 assert(bid59(f,z,d,3).price<=b.price);assert(price>costOfLoad(f,d))
 assert(price<=offerAt(f,topBuyer(f,d),d));bids.add(price);gaps.add(Math.sign(b.gap))
 const margin=price-costOfLoad(f,d);low=Math.min(low,margin);high=Math.max(high,margin);runs++
 }
 }
 assert.equal(runs,7300);assert.equal(houses.size,3);assert.equal(crops.size,5);assert.equal(gaps.size,3);assert(bids.size>8)
 for(let lang=0;lang<5;lang++){
 L.value=lang;openPage('market')
 for(let j=0;j<5;j++){assert.equal(priceOrigin,j);tap('Next');assert(!root.firstChild.children.some(e=>String(e.textContent).includes('undefined')))}
 }
 const gold=s.g,price=produce59(0,s.day,0),stale=find('herbs'),sale=tap('grain')
 sale.onclick();stale.onclick();assert.equal(s.grain,6);assert.equal(s.firstGrain,6);assert.equal(s.herbs,6);assert.equal(s.g,gold+price)
 s.zone=1;render();assert(!find('herbs'));now+=period;render();tap('herbs');assert.equal(s.herbs,3)
 now+=period;render();const late=find('grain');now+=period;late.onclick();assert.equal(s.grain,6)
 const d=s.day,f=1,z=topBuyer(f),initial=offerAt(f,z),before=costOfLoad(f)
 const buy=actions.children.find(e=>e.dataset.id==='crateBuy');buy.onclick()
 assert.equal(loadCost(s.load),before);assert.equal(flow59(f,f,d),1)
 record59(f,z,3);assert(offerAt(f,z)<=initial);assert.equal(flow59(f,z,d+1),2);assert.equal(flow59(f,z,d+2),0)
 const data=JSON.stringify(s.flows59);loadMarket59();assert.equal(JSON.stringify(s.flows59),data)
 s.load={from:f,day:d};loadMarket59();assert.equal(loadCost(s.load),oldCost59(f,d))
 s.wagonLevel=3
 const q={day:d,from:f,to:z,qty:3,cost:3*oldCost59(f,d),pay:3*(oldOffer59(f,z,d)+7),odds:40,guard:-1,event:1,win:false,end:now+60000*wagonMinutes(f,z)}
 assert(wagonValid(q));q.pay++;assert(!wagonValid(q))
 console.log('PASS market',runs,'routes, margin',low,high,'before risk and cart costs, 3 merchants, seasonal supply, stale actions, 0.58 contracts')
 }finally{Date.now=real}
})

test(function review60(){
 const real=Date.now
 try{
 let now=490000*period+150;Date.now=()=>now;motion=false
 Object.assign(s,{day:490000,k:8,peak:5,g:500,zone:0,tav:1,tavAt:now,cash:80,guests:6,renown:2,rate:6})
 const find=id=>actions.children.find(e=>e.dataset.id===id)
 const group=id=>panel.children.flatMap(e=>[e,...e.children]).find(e=>e.dataset.id===id)
 for(let j=0;j<5;j++){
 L.value=j;openPage('estate');assert(find('nextInn60'));assert(!find('ledger60').open)
 const card=find('ledger60');card.isConnected=true;card.open=true;card.ontoggle();render()
 assert(find('ledger60').open)
 openPage('market')
 const m=$('market59').firstChild
 m.open=true;m.ontoggle();assert($('wagon58').hidden)
 openPage('caravans135')
 assert($('wagon58').firstChild.open);assert($('market59').hidden)
 }
 const inns=()=>Array.from({length:5},(_,i)=>innAt(i))
 s.tav=20;s.inHall=2;assert.equal(network60().factor,1)
 for(let i=1;i<5;i++)s.branches[i]=innSnapshot({tav:20,inHall:2,tavAt:now,guests:30,cash:i*10})
 assert.equal(network60().seats,35);assert.equal(network60().factor,40/68)
 const tills=inns().map(h=>h.cash)
 openPage('estate');const old=find('collect');render();old.onclick()
 assert.deepEqual(inns().map(h=>h.cash),tills)
 const purse=s.g;find('collect').onclick();assert.equal(s.g,purse+80);assert.equal(innAt(3).cash,30)
 openPage('banking');const stale=find('bank');render();const before=s.g;stale.onclick();assert.equal(s.g,before)
 const rollover=find('bank');now+=period;rollover.onclick();assert.equal(s.g,before)
 const merc=i=>({role:i%3,name:'F'+i,xp:29,lv:1,trip:{end:now,roll:i===1?.999:.1,mins:5,done:false}})
 s.crew=[0,1,2].map(merc);s.exReports=[];s.clanName='Oak';s.clanPoints=0
 openPage('crew');const staleOne=group('report570'),all=group('allReports'),total=s.g
 all.onclick();all.onclick();staleOne.onclick()
 assert.equal(s.exReports.length,3);assert.equal(s.g,total+2*expeditionPay(5,1));assert.equal(s.clanPoints,4)
 assert(s.crew.every(h=>!h.trip&&h.lv===2&&h.xp===0))
 assert(!group('allReports'));assert.equal(panel.children.find(e=>e.children.includes(group('trips600'))).dataset.trips,'closed')
 group('trips600').onclick();assert.equal(panel.children.find(e=>e.children.includes(group('trips600'))).dataset.trips,'open')
 group('trips602').onclick();assert.equal(panel.children.find(e=>e.children.includes(group('trips600'))).dataset.trips,'closed')
 assert.equal(panel.children.find(e=>e.children.includes(group('trips602'))).dataset.trips,'open');group('send572_5').onclick();assert(s.crew[2].trip)
 console.log('PASS network demand, local tills, stale bank actions, combined reports, clan credit and accessible menu states')
 }finally{Date.now=real}
})
test(function harmony61(){
 s.k=30 // all six hires unlocked
 const real=Date.now
 try{
 Date.now=()=>430000*period+50
 Object.assign(s,{day:430000,peak:4,l:3,g:500,roadEvent:-1,fable:null,crew:[],children:[]})
 loadResidents();loadFamily();loadParty()
 const faces=el=>el.children.filter(x=>x.dataset.sheet).map(x=>+x.dataset.portrait)
 for(let j=0;j<5;j++){
 L.value=j;s.zone=j;openPage('square')
 const list=$('residents').firstChild
 assert.deepEqual(faces(list),[0,1,2,3,4].map(i=>5*j+i))
 list.children[1].onclick();assert.deepEqual(faces($('residents').firstChild),[5*j])
 }
 s.children=['Ліна','Остап'].map(name=>({name,born:s.day,skills:[3,3,3]}))
 const family=()=>$('family56').firstChild
 loadFamily();openPage('hero')
 for(const [stage,days] of [0,3,9,18].entries()){
 for(const c of s.children)c.born=s.day-days
 render();assert.deepEqual(faces(family()),[stage,4+stage])
 }
 const tap=id=>family().children.find(x=>x.dataset.id==='fam'+id).onclick()
 tap('Look0');tap('Look1');loadFamily();render();assert.deepEqual(faces(family()),[7,3])
 tap('Join03');tap('Join14');openPage('crew')
 for(let i=0;i<6;i++)panel.children.find(x=>x.dataset.id==='hire570').onclick()
 assert.deepEqual(panel.children.flatMap(faces),[8,9,10,11,12,13,7,3])
 art=false;render();assert.deepEqual(panel.children.flatMap(faces),[])
 art=true;motion=true;window.matchMedia=()=>({matches:false})
 const bar=$('banner'),layers=new Set()
 bar.prepend=x=>layers.add(x);bar.animate=()=>{}
 bar.cloneNode=deep=>{assert(!deep);return {classList:{add(){}},removeAttribute(){},setAttribute(){},remove(){layers.delete(this)},animate(){return {cancel(){this.oncancel()}}}}}
 blend61();assert(!layers.size);bar.dataset.scene='forest';blend61();assert.equal(layers.size,1)
 const anim=fade61;blend61();assert.strictEqual(fade61,anim)
 bar.dataset.scene='field';blend61();assert.equal(layers.size,1);fade61.onfinish();assert(!layers.size)
 bar.dataset.scene='town';blend61();motion=false;blend61();assert(!layers.size&&!snapshot61)
 console.log('PASS portraits, child progression and saved choice, recruitment, reduced motion and interrupted fades')
 }finally{Date.now=real}
})
test(function livingCities62(){
 const real=Date.now
 try{
 let now=period*480000+100
 Date.now=()=>now
 Object.assign(s,{day:480000,l:5,peak:5,zone:0,beacons:0,herbs:20,roadEvent:-1,fable:null,crew:[],g:10})
 const link=id=>actions.children.find(e=>e.dataset.id===id),path=$('path62')
 const choose=id=>{const el=link(id);assert(el&&!el.disabled,id);el.onclick()}
 const cityMenu=()=>$('hub64').children.find(e=>e.id==='menu').children.find(el=>el.dataset.group153==='city').children.map(e=>e.dataset.id)
 art=true;motion=false
 for(const [k,labels] of Object.entries(labels62))assert(labels.length===5&&labels.every(Boolean),k)
 for(let i=0;i<5;i++){
 L.value=i;s.zone=i;s.beacons=i;s.litReady=false
 openPage('square')
 assert(!path.hidden&&!cityMenu().includes('saga')&&cityMenu().includes('trade'))
 assert.equal((path.firstChild.innerHTML.match(/class="lit62"/g)||[]).length,i)
 assert.equal($('banner').dataset.glow,'dim')
 openPage('market');assert(!link('buyer62'))
 openPage('tavern');assert(link('saga'));choose('saga');assert.equal(s.place,'tasks')
 if(i<4){
 s.litReady=true;openPage('square')
 assert(path.lastChild.textContent.startsWith(t('claimLight')))
 const reward=path.lastChild;reward.onclick();reward.onclick()
 }else trackLight('dragon')
 assert.equal(s.beacons,i+1)
 openPage('square');assert.equal($('banner').dataset.glow,'lit')
 path.firstChild.onclick();assert.equal(s.place,'tasks');assert.equal(t('tasks'),text62('log'))
 $('back').onclick();assert.equal(s.place,'square')
 openPage('travel');assert.equal(actions.firstChild.firstChild.children[i].dataset.light62,'lit')
 openPage('tavern');assert(actions.children.some(el=>el.className==='wide news62'&&+el.firstChild.dataset.portrait>=14));choose('market')
 const purse=s.g,stock=s.herbs,sale=link('buyer62')
 sale.onclick();sale.onclick();assert.equal(s.g,purse+4);assert.equal(s.herbs,stock-1);assert(!link('buyer62'))
 openPage('market');assert(!link('buyer62'))
 }
 assert.equal(s.beaconTrade.length,5)
 s.zone=0;openPage('market');assert(!link('buyer62'));now+=period;render()
 const stale=link('buyer62');assert(stale);const gold=s.g
 now+=period;stale.onclick();assert.equal(s.g,gold)
 s.herbs=0;render();assert(link('buyer62').disabled)
 s.k=4;s.residents[0]={xp:1,step:1}
 openPage('tasks');choose('errand620')
 assert.equal(s.place,'tavern');assert.equal(residentIndex,0);assert($('residents').firstChild.open)
 s.residents[0].step=2;openPage('tasks');choose('errand620')
 assert.equal(s.place,'square');assert.equal(residentIndex,0)
 s.zone=2;openPage('tasks');choose('errand620');assert.equal(target,0);assert.equal(s.place,'travel')
 art=false;openPage('square');assert(!path.firstChild.innerHTML.includes('<svg'));assert(path.firstChild.innerHTML.includes(rankGoal75().title)&&!path.firstChild.innerHTML.includes(t('saga')))
 s.e={type:'wolf',h:5,full:5};render();assert(path.hidden&&!path.children.length)
 console.log('PASS 5 beacon states, trade limits, clock rollover, journal links, map, combat, finale and 5 languages')
 }finally{Date.now=real}
})
test(function audioControls62(){
 let contexts=0,played=0,updates=0,beat
 const old=window.setInterval
 window.setInterval=fn=>{beat=fn}
 const param=()=>({setTargetAtTime(){updates++},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
 window.AudioContext=class {
 constructor(){contexts++;this.currentTime=0;this.sampleRate=100;this.state='running'}
 createGain(){return {gain:param(),connect(){}}}
 createBuffer(){return {getChannelData:()=>new Float32Array(300)}}
 createBufferSource(){return {connect(){},start(){}}}
 createBiquadFilter(){return {frequency:param(),connect(){}}}
 createOscillator(){return {frequency:{},connect(){},start(){played++},stop(){}}}
 }
 try{
 const toggle=$('sound62')
 assert(!audio62);toggle.onclick();assert(sound62);beat();assert(played)
 const n=played
 document.hidden=true;beat();assert.equal(played,n)
 document.hidden=false;toggle.onclick();beat();assert.equal(played,n)
 toggle.onclick();openPage('tavern');beat();assert(played>n&&updates>3);assert.equal(contexts,1)
 toggle.onclick();assert.equal(storage.music62,'off')
 console.log('PASS opt-in audio, fades, hidden tab, mute and shared audio context with Web Audio mocks')
 }finally{window.setInterval=old}
})
test(function forgeAndProfile63(){
 const real=Date.now
 try{
 let now=period*600000+period-2600
 Date.now=()=>now
 Object.assign(s,{l:8,peak:8,beacons:2,zone:1,day:600000,g:250,smith:11,jobs:5})
 const work=()=>actions.children.find(el=>el.dataset.id==='work')
 const foot=document.querySelector('footer')
 for(let i=0;i<5;i++){
 L.value=i;art=i%2===0;openPage('forge')
 const el=work(),pay=workPay(),before=s.g
 assert(!el.hidden&&!el.disabled&&el.dataset.state==='ready')
 assert(el.lastChild.textContent.includes(t('gold')+' +'+pay))
 if(i===1)assert(el.lastChild.textContent.startsWith('Можна кувати'))
 el.onclick();el.onclick()
 assert.equal(s.g,before+pay);assert.equal(s.jobs,4-i)
 }
 const spent=work(),gold=s.g
 assert(spent.disabled&&!spent.hidden&&spent.dataset.state==='spent')
 spent.onclick();assert.equal(s.g,gold)
 const counter=spent.lastChild.lastChild,home=foot.firstChild
 assert.equal(counter.textContent,'00:00:03')
 now+=1000;tick();assert.equal(counter.textContent,'00:00:02')
 assert.strictEqual(work(),spent);assert.strictEqual(foot.firstChild,home)
 document.hidden=true;now+=1800;tick();assert.equal(s.jobs,0)
 document.hidden=false;tick();assert.equal(s.jobs,5);assert(!work().disabled)
 spent.onclick();assert.equal(s.jobs,5)
 const current=work();openPage('hero');current.onclick();assert.equal(s.jobs,5)
 for(let i=0;i<5;i++){
 L.value=i;s.l=[1,3,8,14,15][i];art=i%2===0;render()
 assert(actions.children.find(el=>el.className?.includes('overview112')).parts.some(a=>a.includes('class="heroLevel">'+t('level')+' '+s.l+'</span>')))
 assert($('hud').innerHTML.includes('>'+s.l+'</span>'))
 const tab=foot.firstChild
 render();assert.strictEqual(foot.firstChild,tab)
 }
 console.log('PASS forge availability, pay, stale presses, idle timer, new day, profile levels and footer reuse')
 }finally{Date.now=real}
})
test(function titlesAndHub64(){
 const list=el=>el.children.flatMap(c=>[c,...list(c)])
 const hub=$('hub64'),get=(root,id)=>list(root).find(x=>x.dataset.id===id&&!x.hidden&&!x.disabled)
 const click=(root,id)=>{const el=get(root,id);assert(el,id);el.onclick();return el}
 Object.assign(s,{k:0,l:12,peak:12,x:90,g:90000,beacons:2,zone:0,roadEvent:-1,fable:null})
 L.value=1
 openPage('square')
 assert.equal(ranks[1][rankIndex()],'Селянин')
 assert.equal($('main64').dataset.plaza,'yes');assert(!get(hub,'hubMode'))
 for(let i=0;i<5;i++){
 L.value=i;render()
 const groups=hub.children.find(n=>n.id==='menu').children
 assert.deepEqual(groups.filter(g=>g.dataset.group153).map(g=>g.dataset.group153),['adventure','city','estate','society'])
 assert(groups[3].hidden&&!get(hub,'farm153'))
 assert(get(hub,'work153')&&get(hub,'stock153')&&get(hub,'estate'))
 assert.equal(groups.filter(g=>g.className==='next153').length,1)
 assert(get(hub,'trade')&&get(hub,'wild')&&get(hub,'tavern'))
 assert(!get(hub,'hubGroup0'))
 assert.equal(list(hub).filter(e=>e.dataset.suggest==='yes').length,1)
 assert(!list(hub).some(e=>String(e.textContent||'').includes('undefined')))
 const book=hub.lastChild
 book.open=true;book.isConnected=true;book.ontoggle()
 assert(book.children.length===7)
 assert(list(book).some(n=>n.textContent.includes(ranks[i][1])))
 }
 assert(!get(hub,'banking')&&!get(hub,'fair')&&$('festival').hidden&&$('residents').hidden)
 s.tipsOff=true;render();assert(!get(hub,'hero'));s.tipsOff=false;render()
 click(hub,'hero');assert.equal(s.place,'hero')
 for(const level of [1,12,15]){
 Object.assign(s,{k:0,l:level,peak:15})
 for(const id of Object.keys(gate64))assert.equal(access64(id),id==='seals',id)
 openPage('estate');assert(!get(actions,'camp162')&&!get(actions,'build'));openPage('tasks');assert(get(actions,'camp162'))
 openPage('leisure');assert(!get(actions,'ring')&&get(actions,'seals'))
 openPage('crew');assert(!get(panel,'hire570'))
 openPage('market');assert($('wagon58').hidden&&$('market59').hidden&&!get(actions,'crateBuy'))
 openPage('tavern');assert(!get(actions,'own'))
 openPage('wild');assert(!get(actions,'dungeon'))
 }
 s.zone=3;s.beacons=3;render();assert(get(actions,'dungeon'))
 s.zone=0;s.l=1
 for(const [id,n] of Object.entries(gate64)){
 if(n>0){s.k=n-1;assert(!access64(id),id)}
 s.k=n;assert(access64(id),id)
 }
 s.k=1;openPage('estate');click(actions,'build');assert.equal(s.property,1);assert(!get(actions,'build'))
 s.k=3;render();click(actions,'build');assert.equal(s.property,2);assert(!get(actions,'build'))
 s.k=15;render();assert(!get(actions,'build'));s.k=16;render();click(actions,'build');assert.equal(s.property,3)
 Object.assign(s,{k:0,b:800,smith:5,made:1,load:{from:0},crew:[{name:'Ліна',role:0,lv:1,xp:0,trip:null}],tav:1,inCity:0,wagonLevel:1})
 ranks110();ranks110();render()
 assert.equal(s.property,0);assert(!s.tav&&!s.b&&!s.wagonLevel&&!s.crew.length&&!s.made&&!s.load)
 openPage('forge');assert(!get(actions,'starShop'))
 openPage('market');assert($('wagon58').hidden)
 openPage('tavern');assert(!get(actions,'innOffice'))
 s.k=1;ranks110();assert.equal(s.property,1);assert.equal(s.b,800);assert(!s.tav)
 s.k=3;ranks110();assert.equal(s.property,2);assert(s.load)
 s.k=4;ranks110();assert.equal(s.crew.length,1)
 s.k=5;ranks110();assert.equal(s.tav,1)
 s.k=8;ranks110();assert.equal(s.wagonLevel,1)
 s.k=16;ranks110();assert.equal(s.property,3);assert(!s.held110)
 console.log('PASS peasant at levels 1, 12 and 15, independent rank gates, deferred legacy property, visible adventure, city and estate sections, one tip and handbook')
})
test(function townChoices64(){
 L.value=1;motion=false;Math.random=()=>.5
 Object.assign(s,{k:0,l:12,peak:12,zone:0,x:0,beacons:1,jobs:5,turns:13,roadEvent:-1})
 const all=el=>el.children.flatMap(c=>[c,...all(c)])
 const get=id=>all(actions).find(n=>n.dataset.id===id)
 const press=id=>{const e=get(id);assert(e&&!e.disabled,id);e.onclick();return e}
 const target=need();assert(target>240)
 openPage('forge');press('work');const first=s.x;assert(first>0);press('work');assert.equal(s.x,first)
 openPage('wild');press('hunt');assert.equal(s.x,first*2)
 openPage('tasks');const pay=workPay();window.confirm=()=>false
 press('build641');assert.equal(site64(),0)
 const stale=get('build642');window.confirm=()=>true;press('build641');stale.onclick()
 assert.equal(site64(),1);assert.equal(workPay(),pay+3)
 s.zone=1;s.beacons=2;s.k=1;s.l=12;openPage('forge');press('work')
 openPage('wild');s.e={type:'wolf',h:1,full:25};hit()
 openPage('tasks');press('build642');assert.equal(site64(),2)
 s.zone=0;assert.equal(site64(),1)
 s.zone=2;s.beacons=3;assert(!district64())
 s.k=3;assert(district64())
 console.log('PASS non-combat XP once per level, district objectives, permanent choices, cancellation, double taps and local bonuses')
})
test(function world65(){
 motion=false;Math.random=()=>.5;L.value=1
 const deep=root=>root.children.flatMap(e=>[e,...deep(e)])
 const get=(root,id)=>deep(root).find(e=>e.dataset.id===id&&!e.hidden&&!e.disabled)
 const hub=$('hub64')
 assert(!now65());assert.equal(effects65().price,12)
 Object.assign(s,{k:0,l:15,zone:4,place:'wild',e:{b:true,h:1,type:'ogre'},h:90,turns:4})
 render();get(actions,'attack').onclick()
 assert.equal(s.k,1);assert.equal(s.g,320);assert.equal(s.scales,1)
 assert(hub.firstChild.className.includes('crown65'));assert(hub.firstChild.children.some(c=>c.textContent.includes('Мандрівник')))
 const before=workPay(),one=get(hub,'decree651'),two=get(hub,'decree652')
 one.onclick();two.onclick();one.onclick()
 assert.equal(workPay(),before+3);assert.equal(s.logs65[0].plan,1)
 openPage('market');const buy=get(actions,'buyPotion')
 buy.onclick();buy.onclick();assert.equal(s.g,306)
 const seen=new Set()
 for(let k=2;k<=201;k++){
 const prev=now65()
 s.k=k;turn65();const a=now65();assert.notEqual(a.z,prev.z)
 assert.notEqual(a.i,prev.i)
 seen.add(a.i+'-'+a.z)
 assert(effects65(a.z).price>=6&&effects65(a.z).price<=20)
 if(k===6)assert.equal(s.logs65.at(-1).old,1)
 if(k<12||k===35||k===201){
 L.value=k%5;openPage('tasks')
 const sign=get(actions,'decree652');assert(sign);sign.onclick()
 assert.equal(policy65(a.z),2);assert.equal(effects65(a.z).xp,a.xp+4)
 assert(!deep(actions).some(c=>String(c.textContent||'').includes('undefined')))
 }
 }
 assert.equal(seen.size,25);assert.equal(s.logs65.length,200)
 assert.equal(s.logs65.at(-1).k,201)
 openPage('square');assert(!get(hub,'decree651'))
 Object.assign(s,{h:1,g:0,property:1,restDay:s.day-1})
 assert.equal(tips64().key,'estate');s.restDay=s.day;s.p=1
 assert.equal(tips64().key,'bag');s.p=0;s.b=10;assert.equal(tips64().key,'banking')
 s.b=0;s.jobs=2;assert.equal(tips64().key,'forge')
 console.log('PASS 201 world transitions, 25 city events, ceremony, policies, prices, log cap, five languages, advice')
})
test(function townLife66(){
 const original=Date.now
 try{
 let now=period*450000+50;Date.now=()=>now;motion=false
 Object.assign(s,{day:450000,k:0,l:12,peak:12,g:200,zone:0,roadEvent:-1})
 const list=node=>node.children.flatMap(e=>[e,...list(e)])
 const get=id=>list(actions).find(e=>e.dataset.id===id&&!e.hidden&&!e.disabled)
 openPage('tavern');assert(!get('affair660'))
 s.k=4
 for(let z=0;z<5;z++)for(let lang=0;lang<5;lang++)for(let pick=0;pick<4;pick++){
 L.value=lang;s.zone=z;s.g=200;s.cities66=[];s.fame66=[];s.mem66=[];init66()
 s.cities66[z].n=(lang+5-z)%5
 openPage('tavern')
 const btn=get('affair66'+pick),stale=get('affair66'+(pick+1)%4)
 assert(btn&&stale);btn.onclick();btn.onclick();stale.onclick()
 assert.equal(s.g,200-[4,7,0,0][pick]);assert.equal(s.cities66[z].pick,pick)
 assert(!get('affair660'))
 now+=period;render();assert.equal(name66(),-1)
 init66();now+=period*(1+pick%2);render();render()
 assert.equal(s.g,200-[4,7,0,0][pick]+coin66[pick]);assert.equal(name66(),pick)
 assert.equal(s.mem66[z*5+lang],pick);assert(!news66(z).includes('undefined'))
 assert.equal(stage66(z),pick===3?-1:1)
 const gold=s.g;init66();render();assert.equal(s.g,gold)
 openPage('market');assert.equal(!!get('herbs'),pick!==3)
 if(pick===3){
 openPage('forge');get('work').onclick();get('work').onclick()
 assert.equal(s.cities66[z].pop,-1)
 now+=period;render();get('work').onclick();assert.equal(stage66(z),0)
 }
 now+=period;openPage('tavern')
 if(pick>=2){assert(get('fast66'));assert(!get('affair66'+pick))}
 }
 console.log('PASS 100 tavern choices, memory, 5 towns and languages, prices, cooldown, single resolution and recovery')
 }finally{Date.now=original}
})
test(function screens66(){
 const ids=['square','hero','bag','crew','travel','wild','yard','forge','market','estate','banking','tavern','tasks','leisure','trade','fair']
 const list=n=>n.children.flatMap(e=>[e,...list(e)])
 let screens=0,links=0
 for(const k of [0,1,4,8,20,200])for(let l=0;l<5;l++)for(let z=0;z<5;z++){
 L.value=l;Object.assign(s,{zone:z,k,l:12,peak:12,g:5000,property:k>=10?3:k?1:0,beacons:5})
 for(const p of ids){
 openPage(p);assert.equal(s.place,p);screens++
 for(const el of [actions,$('hub64'),$('residents'),$('path62'),panel,$('market59'),$('wagon58'),$('family56'),document.querySelector('footer')].filter(el=>!el.hidden).flatMap(list)){
 if(el.hidden||el.disabled||!el.dataset.id||typeof el.onclick!=='function')continue
 links++;assert(!/undefined|NaN/.test(String(el.textContent||'')),p+' '+el.dataset.id)
 }
 }
 }
 console.log('PASS screen rendering',screens,'enabled controls inspected',links)
})
test(function classicSquare67(){
 motion=false
 Object.assign(s,{zone:0,k:0,l:13,peak:13,x:0,h:48,turns:0,lunchDay:s.day,jobs:0,tav:1,inCity:0,beacons:4,property:1,cash:0,roadEvent:-1})
 s.talentPaths[s.c]=[0,2,4]
 const menu=()=>$('hub64').children.find(e=>e.id==='menu')
 const rows=()=>menu().children.flatMap(col=>col.children).filter(el=>el.dataset.id)
 const item=k=>rows().find(el=>el.dataset.id===k)
 const label=el=>[el.textContent||'',...el.children.map(label)].join(' ')
 for(let i=0;i<5;i++){
 L.value=i
 for(const cash of [0,112]){
 s.cash=cash;openPage('square')
 assert(item('pastime')&&item('estate')&&item('trade')&&item('wild')?.dataset.empty148==='yes')
 assert(!item('travel'))
 assert.equal(rows().filter(el=>el.dataset.suggest==='yes').length,1)
 assert.equal(rows().filter(el=>el.dataset.id==='tavern').length,1)
 assert(!label(item('tavern')).includes(t('heal')))
 assert(label(item('tavern')).includes('HP'))
 if(cash)assert(label(item('estate')).includes('112'))
 for(const el of rows()){
 assert(el.className.includes('row')&&el.innerHTML.includes('<svg'))
 assert(el.lastChild?.textContent==='›'||el.innerHTML.endsWith('<i>›</i>'))
 }
 const stale=item('trade');render();stale.onclick();assert.equal(s.place,'square')
 item('trade').onclick();assert.equal(s.place,'trade')
 assert(actions.children.some(el=>el.dataset.id==='forge'))
 assert(!actions.children.some(el=>el.dataset.id==='banking'))
 $('back').onclick();assert.equal(s.place,'square')
 item('tavern').onclick();assert.equal(s.place,'tavern')
 }
 }
 console.log('PASS classic square, level 13, no turns, 5 languages, one tip, owner income and navigation')
})
test(function routes68(){
 motion=false
 const list=n=>n.children.flatMap(e=>[e,...list(e)])
 const get=(root,key)=>list(root).find(e=>e.dataset.id===key&&!e.hidden&&!e.disabled)
 const hub=$('hub64')
 let count=0
 const tap=(root,key)=>{const btn=get(root,key);assert(btn,s.place+' / '+key);btn.onclick();count++}
 const back=(place,room='')=>{assert.equal(backTo68(),place);$('back').onclick();assert.equal(s.place,place);assert.equal(s.room,room);count++}
 for(let lang=0;lang<5;lang++){
 L.value=lang
 Object.assign(s,{zone:0,k:20,l:13,peak:15,beacons:5,property:3,tav:3,inCity:0,smith:12,wedding:{stage:2,id:0,day:s.day},g:400,turns:13,jobs:4,cash:112})
 s.talentPaths[s.c]=[0,2,4];s.h=max()
 openPage('square')
 tap(hub,'hero');assert($('family56').firstChild.open);back('square')
 assert(!get(hub,'wagon'));tap(hub,'trade');tap(actions,'caravans135');assert($('wagon58').firstChild.open);back('trade');back('square')
 tap(hub,'trade')
 const stale=get(actions,'market')
 tap(actions,'forge');stale.onclick();assert.equal(s.place,'forge')
 tap(actions,'starShop');assert.equal(s.room,'starShop')
 back('forge');back('trade')
 tap(actions,'market');back('trade');tap(actions,'banking');back('trade');back('square')
 for(const [p,r] of [['leisure','ring'],['leisure','seals'],['estate','land'],['estate','innOffice']]){
 tap(hub,p);tap(actions,r);assert.equal(s.room,r)
 back(p);back('square')
 }
 Object.assign(s,{h:1,g:1,b:2,p:0,restDay:s.day,cash:0,sips:0})
 openPage('square');tap(hub,'trade');tap(actions,'banking')
 assert.equal(get(actions,'withdraw').dataset.suggest,'yes')
 tap(actions,'withdraw');assert.equal(s.g,3);back('trade');back('square')
 Object.assign(s,{turns:0,jobs:0,lunchDay:s.day,tav:0,g:0,k:0,property:0,wedding:null})
 s.h=max();openPage('square')
 assert(!get(hub,'project'))
 assert.equal(get(hub,'pastime').dataset.suggest,'yes')
 assert(!list(get(hub,'tavern')).some(e=>e.textContent===t('freePlay')))
 tap($('path62'),'saga');assert(!get(actions,'goal64work')&&!get(actions,'goal64hunt'))
 s.jobs=1;s.turns=1;render();assert(get(actions,'goal64work')&&get(actions,'goal64hunt'))
 back('square')
 }
 console.log('PASS routes, rooms, disabled project goals, old buttons and recovery in five languages, taps',count)
})
test(function idle68(){
 const real=Date.now
 try{
 let now=period*600000+200
 Date.now=()=>now
 Object.assign(s,{day:600000,turnAt164:now,zone:0,inCity:0,l:8,peak:8,beacons:2,jobs:4,smith:11,g:160})
 openPage('square')
 const epoch=hubEpoch64
 for(let j=0;j<1200;j++){now+=1000;tick()}
 assert.equal(hubEpoch64,epoch)
 s.tav=1;s.tavAt=now-597000
 s.crew=[{name:'Ліна',role:0,lv:1,xp:0,trip:{end:now+2000,mins:5,roll:0,done:false}}]
 s.property=1;s.duePen[0]=now+4000;s.beds[0]={i:0,end:now+5000,auto:true};s.farmHand=true
 const stock=s.larder[0],stamp=s.tavAt
 render()
 now+=2000;tick();assert(s.crew[0].trip.done)
 now+=1000;tick();assert.equal(s.tavAt,stamp+600000)
 now+=1000;tick();assert(s.larder[0]>stock)
 now+=1000;tick();assert(s.beds[0].end>now)
 document.hidden=true;now=(s.day+1)*period;tick();assert.equal(s.jobs,4)
 document.hidden=false;tick();assert.equal(s.jobs,5);assert.equal(s.day,600001)
 console.log('PASS 1200 idle ticks, expedition, inn, farm, crop, hidden tab and day change')
 }finally{Date.now=real}
})
test(function create70(){
 const box=$('create70')
 box.showModal=()=>box.open=true;box.close=()=>box.open=false
 const walk=n=>n.children.flatMap(e=>[e,...walk(e)])
 const button=value=>walk(box).find(el=>el.textContent===value&&el.onclick)
 const choose=value=>{const el=button(value);assert(el&&!el.disabled,value);el.onclick()}
 const positions=new Set()
 for(let lang=0;lang<5;lang++){
  L.value=lang
  Object.assign(s,{l:1,k:0,r:0,c:0,x:0,w:0,lookw:0,sex70:undefined,identityPending129:true})
  openPage('square')
  character70(true);assert(box.open)
  assert(!button(t('devil'))&&!button(t('vampire')))
  choose(text70('f'));choose(t('dwarf'));choose(t('mage'))
  assert(button(t('close')).disabled);box.oncancel({preventDefault(){}});assert(box.open);box.close() // reset synthetic fixture, real dialog cannot dismiss
  for(let r=0;r<6;r++)for(let sex=0;sex<2;sex++){
   s.k=5;s.identityPending129=true;s.h=max();character70()
   choose(text70(sex?'f':'m'));choose(t(races[r]));choose(t(classes[r%3]))
   const thumb=walk(box).find(e=>e.className==='avatar70');positions.add([thumb.style.backgroundImage,thumb.style.backgroundPosition,thumb.style.backgroundSize,thumb.dataset.portrait76].join('|'))
   const field=walk(box).find(e=>e.maxLength===18)
   field.value='<b>bad</b>';choose(text70('save'));assert(box.open)
   field.value='Зоря';choose(text70('save'))
   assert.equal(s.sex70,sex);assert.equal(s.name70,'Зоря');assert.equal(s.r,r);assert.equal(s.c,r%3);assert.equal(s.h,max());assert(!freeRace())
   assert.equal(JSON.parse(storage.road13).sex70,sex)
  }
  Object.assign(s,{l:13,k:0,r:1,c:2,x:45,h:48,g:76,w:1,sex70:undefined})
  openPage('hero')
  actions.children.find(e=>e.dataset.id==='character70').onclick()
  assert(!button(t('dwarf'))&&button(t('elf')).disabled&&button(t('rogue')).disabled)
  choose(text70('f'));choose(text70('save'))
  assert.deepEqual([s.l,s.k,s.r,s.c,s.x,s.h,s.g,s.w,s.sex70],[13,0,1,2,45,48,76,1,1])
 }
 assert.equal(positions.size,12)
 console.log('PASS creator, 12 portraits, 5 languages, unlocks, mandatory confirmation, validation, level 13 and saved appearance')
})

test(function outfits71(){
 L.value=1;art=true
 const seen=new Set()
 for(let r=0;r<6;r++)for(let i=0;i<6;i++){
  const k=[0,3,5,10,26,29][i]
  const lady=sprite('a',i,r,1,k,0,i),man=sprite('a',i,r,0,k,0,i)
  assert.notEqual(lady,man)
  assert(doll71(r,1,i,i,k,0).includes(lady))
  assert(doll71(r,0,i,i,k,0).includes(man))
  seen.add(lady);seen.add(man)
 }
 assert.equal(seen.size,72)
 for(let lang=0;lang<5;lang++){
  L.value=lang
  assert.equal(titles71(1).length,30)
  assert.deepEqual(titles71(0),ranks[lang])
 }
 L.value=1
 Object.assign(s,{sex70:1,r:1,c:1,name70:'Астра',l:1,k:0,w:0,a:0})
 openPage('hero')
 assert.equal(titles71()[0],'Селянка')
 assert.equal(titles71()[29],'Богиня')
 assert.equal(description71(1,1,1),'Ельфійка · Магиня')
 assert.equal(description71(4,1,1),'Асурка · Магиня');assert.equal(t(races[4]),'Асур')
 assert(actions.parts.join('').includes('data-set="30-0"'))
 art=false;assert.equal(doll71(1,1,0,0),'')
 console.log('PASS 72 race and outfit combinations, 150 rank labels, Astra and text mode')
})

test(function scenery72(){
 L.value=1;art=true
 const cells=new Set()
 for(let rank=0;rank<30;rank++){
  const title=titles71(1)[rank]
  Object.assign(s,{sex70:1,k:milestones[rank],l:1})
  const frame=doll71(1,1,0,0)
  assert(frame.includes('data-rank="'+rank+'"')&&frame.includes(title+' · ')&&!frame.includes('seal72')&&dragonFlag115(milestones[rank],1).includes('>'+roman115(milestones[rank])+'</text>'))
  cells.add(frame.match(/data-race="1"/)[0]+frame.match(/--point72:[^;]+/)[0])
  s.l=15
  assert.equal(doll71(1,1,0,0),frame)
  s.k=0
  assert.equal(doll71(1,1,0,0,rank),frame)
  for(let race=0;race<6;race++)for(let sex=0;sex<2;sex++)for(let tier=0;tier<6;tier++){
   const markup=doll71(race,sex,tier,tier,rank)
   assert(!/undefined|NaN/.test(markup))
   assert(markup.includes('data-rank="'+rank+'"'))
  }
 }
 assert.equal(cells.size,30)
 art=false;openPage('square')
 assert.equal(document.documentElement.dataset.art72,'no')
 assert.equal(doll71(0,0,0,0,1),'')
 console.log('PASS 30 illustrated ranks, 2160 combinations, local vs peer rank, illustration toggle')
})

test(function rankWardrobe73(){
 art=true;L.value=1
 const seen=new Set()
 for(let lang=0;lang<5;lang++){
  L.value=lang
  const finale=new Set()
  for(let r=0;r<6;r++){
   const names=Array.from({length:8},(_,a)=>gearName("a",a,r,29))
   assert(names.every(Boolean));assert.equal(new Set(names).size,8)
   for(const name of names.slice(3))finale.add(name)
  }
  assert.equal(finale.size,30)
 }
 L.value=1
 for(const [,W,H,frames] of portraits111.flat())for(const [x,y,w,h] of frames){
  assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=W&&y+h<=H)
 }
 for(let r=0;r<6;r++)for(let sex=0;sex<2;sex++)for(let rank=0;rank<30;rank++){
  Object.assign(s,{r,sex70:sex,k:milestones[rank],l:1,a:0,w:0})
  const outfit=sprite('a',1),name=gearName('a',1)
  seen.add(outfit)
  assert(outfit.includes('data-grade="'+rank+'"'))
  const look=costume16(r,sex,rank,s.c)
  assert(outfit.includes('data-set="'+look.sheet+'-'+look.frame+'"'))
  assert(productIcon('a',1).includes(outfit))
  s.l=15;s.a=8
  assert.equal(gearName('a',1),name)
  assert.equal(sprite('a',1),outfit)
  s.k=0
  const peer=doll71(r,sex,1,0,rank)
  assert(peer.includes(outfit)&&peer.includes(name))
 }
 assert.equal(seen.size,360)
 Object.assign(s,{r:0,sex70:0,k:0,l:13,a:0,g:76})
 const before=sprite('a',0)
 openPage('market')
 const offer=actions.children.find(el=>el.dataset.id==='armor').innerHTML.replace(/<[^>]+>/g,'')
 assert(offer.includes('Плащ Бурштинового лева')&&offer.includes('Щабель 0 → I')&&offer.includes('Захист +0 → +2'))
 equip('a',1)
 assert.equal(s.a,1);assert.equal(s.g,56)
 assert(s.detail.includes('Плащ Бурштинового лева · Захист +2'))
 assert.equal(sprite('a',1),before) // Stat purchases no longer change rank artwork.
 openPage('hero')
 assert(actions.parts.join('').includes('Плащ Бурштинового лева'))
 openPage('bag');assert(actions.parts.join('').includes('Плащ Бурштинового лева'))
 console.log('PASS 360 rank outfits, shop, peer, defense upgrade and level 13 peasant')
})

{
 const assert=require('node:assert/strict')
 const pages=['warriors111','mages111','rogues110'].map(key=>JSON.parse(game.match(new RegExp('const '+key+'=(.*)'))[1]))
 assert.deepEqual(pages.map(set=>set.length),[24,24,24])
 const files=new Set()
 for(const [index,[image,W,H,frames]] of pages.flat().entries()){
  const name=image.split('@@')[1]
  files.add(name)
  const data=fs.readFileSync(__dirname+'/assets/'+name)
  assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex')+'.webp',name)
  assert(frames.every(([x,y,w,h,cx,eye,d,ix,iy,iw,ih])=>
   w>0&&h>0&&x>=0&&y>=0&&x+w<=W&&y+h<=H&&cx>x&&cx<x+w&&eye>y&&eye<y+h&&d>0&&
   iw>0&&ih>0&&ix>=x&&iy>=y&&ix+iw<=x+w&&iy+ih<=y+h))
  for(let j=0;j<frames.length;j++)for(let k=0;k<j;k++){
   const [x,y,w,h]=frames[j],[a,b,c,d]=frames[k]
   assert(x+w<=a||a+c<=x||y+h<=b||b+d<=y,'Overlapping frames in '+name)
  }
  assert.equal(frames.length,index%2?4:6)
  assert.equal(data.toString('ascii',8,12),'WEBP')
  // The alpha flag is in the extended container or the lossless bitstream.
  const format=data.toString('ascii',12,16)
  if(format==='VP8X'){
   assert(data[20]&16,'Missing alpha in '+name)
   assert.equal(data.readUIntLE(24,3)+1,W)
   assert.equal(data.readUIntLE(27,3)+1,H)
  }else{
   assert.equal(format,'VP8L','Expected transparent WebP in '+name)
   const fields=data.readUInt32LE(21)
   assert(fields&(1<<28),'Missing alpha in '+name)
   assert.equal((fields&16383)+1,W)
   assert.equal(((fields>>>14)&16383)+1,H)
  }
 }
 assert.equal(files.size,72)
}

test(function menus74(){
 const all=n=>n.children.flatMap(e=>[e,...all(e)])
 const action=k=>actions.children.find(e=>e.dataset.id===k)
 const tab=k=>$('innTabs74').children.find(e=>e.dataset.tab74===k)
 const pane=()=>$('main64').dataset.pane74
 const hub=k=>all($('hub64')).find(e=>e.dataset.id===k)
 for(let i=0;i<5;i++){
  L.value=i
  Object.assign(s,{l:14,peak:15,k:20,tav:3,inCity:0,zone:0,g:23,h:1,turns:0,cash:112,beacons:4,load:{from:0,day:s.day},tipsOff:true})
  openPage('square')
  assert(!hub('market'))
  assert(hub('trade').children[0].lastChild.textContent.includes(t('crate0')))
  assert(!hub('wagon'))
  hub('trade').onclick()
  assert(action('caravans135'))
  assert(action('cargo74').innerHTML.includes(t('cratePort')))
  action('cargo74').onclick()
  assert.equal(s.place,'market')
  assert(!action('crateSell'))
  s.zone=1;openPage('trade')
  assert(action('cargo74').innerHTML.includes(t('crateSell')))
  action('cargo74').onclick()
  assert(action('crateSell'))
  s.zone=0;openPage('tavern')
  assert.equal(pane(),'rest')
  assert(!action('innOffice')&&!action('collect')&&!tab('owner'))
  assert.equal(action('cheap').dataset.fold74,'no')
  tab('stories').onclick()
  assert.equal(actions.children.find(e=>e.className==='wide news62').dataset.fold74,'no')
  openPage('square');visitTill74()
  assert.equal(s.place,'estate');assert(action('collect')&&!action('cheap'))
  action('innOffice').onclick()
  assert.equal(pane(),'setup')
  tab('hall').onclick();assert.equal(action('less').dataset.fold74,'yes')
  tab('prices').onclick();assert.equal(action('less').dataset.fold74,'no')
  $('back').onclick();assert.equal(s.place,'estate');assert(action('collect'))
  openPage('tavern')
  const stale=tab('stories')
  action('cheap').onclick();assert.equal(s.g,20);assert.equal(s.h,36)
  stale.onclick();assert.equal(pane(),'rest')
  openPage('hero');assert($('innTabs74').hidden)
  s.tav=0;openPage('tavern');assert(!tab('owner')&&tab('stories'))
 }
 console.log('PASS 5 languages, cargo route, inn tabs, owner and guest separation, return and stale controls')
})

test(function rebirth75(){
 L.value=1;motion=false;Math.random=()=>.5
 const box=$('create70'),list=n=>n.children.flatMap(e=>[e,...list(e)])
 let opened=0
 box.showModal=()=>{box.open=true;opened++};box.close=()=>{box.open=false}
 const find=title=>list(box).find(el=>el.textContent===title&&el.onclick)
 const choose=title=>{const el=find(title);assert(el&&!el.disabled,title);el.onclick()}
 Object.assign(s,{k:0,l:15,x:120,h:80,zone:4,beacons:4,place:'wild',sex70:0,name70:'Адемар',turns:4,e:{b:true,h:1,type:'ogre'}})
 render();actions.children.find(el=>el.dataset.id==='attack').onclick()
 assert.equal(s.k,1);assert(box.open);assert.equal(opened,1)
 assert(find(t('orc'))&&!find(t('devil')))
 assert(find(t('close')).disabled)
 const gold=s.g,turns=s.turns,deficit=max()-s.h
 choose(t('orc'));choose(t('mage'));choose(text70('save'))
 assert.deepEqual([s.r,s.c,s.l,s.g,s.turns,s.k],[3,1,1,gold,turns,1])
 assert.equal(max()-s.h,deficit);assert(!freeRace())
 assert.equal(JSON.parse(storage.road13).r,3)
 for(const l of [1,2,5,6]){s.l=l;assert(!freeRace());switchRace(2);assert.equal(s.r,3)}
 character70();assert(!find(t('dwarf')));choose(t('close'))
 s.l=2;s.k=0;assert(!freeRace())
 for(let lang=0;lang<5;lang++)for(const k of [1,3,5,9,199,200,204]){
  L.value=lang;s.k=k;turn65();s.beacons=5
  openPage('square')
  const a=$('path62').firstChild
  assert(!a.innerHTML.includes(t('saga'))&&!a.innerHTML.includes('undefined'))
  a.onclick();assert.equal(s.place,'tasks')
  const labels=list(actions).filter(el=>el.className==='label75').map(el=>el.textContent)
  assert.deepEqual(labels,['gains','world','council','goal'].map(l75))
  assert(!/undefined|NaN/.test(rewards75(k)))
 }
 console.log('PASS dragon dialog once, unlocked orc on level 1, HP deficit, persistent lock, complete quest, max rank and chronicle')
})

test(function portraits76(){
 const seen=new Set(),el=document.createElement('i')
 for(let race=0;race<6;race++)for(let sex=0;sex<2;sex++)for(let rank=0;rank<30;rank++){
  for(let job=0;job<3;job++){
   const armor=rank%8,{image,W,H,l,t,d,sheet,frame}=costume16(race,sex,rank,job,armor,1)
   if(rank===18||rank===19){
    assert.equal(sheet,84+race)
    assert.equal(frame,job*4+sex*2+rank-18)
    assert(!portraits111.flat().some(([original])=>original===image))
   }else{
    const category=[0,3,8,10,14,17,20,23,26,29].filter(n=>rank>=n).length-1
    const index=4*race+2*sex+Number(category>=6)
    assert.equal(sheet,job*24+index)
    assert.equal(frame,category%6)
    assert.deepEqual([image,W,H],portraits111[job][index].slice(0,3))
   }
   assert(d>0&&l>=0&&t>=0&&l+d<=W&&t+d<=H)
   face70(el,race,sex,rank,job,armor,1)
   assert(!el.dataset.helm&&!el.dataset.masked)
   assert.equal(el.style.backgroundImage,image)
   assert.equal(el.dataset.portrait76,'hd'+sheet+'_'+frame)
   assert(doll71(race,sex,armor,1,rank,job).includes(sprite('a',armor,race,sex,rank,job,1)))
   const [u,v]=el.style.backgroundPosition.split(' ').map(parseFloat)
   assert.equal(Math.round(u*(W-d)/100),l)
   assert.equal(Math.round(v*(H-d)/100),t)
   seen.add(sheet+'_'+frame)
  }
 }
 assert.equal(seen.size,432)
 Object.assign(s,{k:1,sex70:0,r:1,c:1,l:2,name70:'Ademar'})
 art=true;openPage('hero')
 const card=actions.children.find(e=>e.dataset.id==='character70')
 assert.equal(card.firstChild.dataset.portrait76,'hd28_0')
 assert(actions.parts.join('').includes('data-set="28-0"'))
 face70(el,1,0,29);assert.equal(el.dataset.portrait76,'hd29_3')
 face70(el,1,0,29,1,7,7);assert.equal(el.dataset.portrait76,'hd29_3')
 console.log('PASS portrait and body agree in 1080 combinations, Ademar and independent peer rank')
})

test(function wardrobes111(){
 L.value=1;art=true;motion=false
 const wins=[0,3,8,12,20,30,45,70,100,200,35,40] // Indexed by persistent artwork ID.
 const figures=new Set(),weapons=new Set()
 for(let job=0;job<3;job++)for(let r=0;r<6;r++)for(let sex=0;sex<2;sex++)for(const [category,k] of wins.entries()){
  Object.assign(s,{k,r,c:job,sex70:sex,l:1,a:0,w:0})
  const rank=rankIndex()
  const model=costume16(r,sex,rank,job)
  const figure=sprite('a',0),weapon=sprite('w',0)
  figures.add(model.image+' '+[model.x,model.y,model.w,model.h])
  weapons.add(model.image+' '+model.detail)
  assert(figure.includes('data-outfit="'+category+'"'))
  assert(productIcon('w',0).includes(weapon)&&productIcon('a',0).includes(figure))
  openPage('hero')
  assert(actions.parts.join('').includes(figure))
  const card=actions.children.find(e=>e.dataset.id==='character70')
  assert.equal(card.firstChild.dataset.portrait76,'hd'+model.sheet+'_'+model.frame)
  openPage('bag')
  const contents=actions.parts.join('')
  assert(contents.includes(weapon)&&contents.includes(figure))
  assert.equal(s.k,k)
 }
 assert.equal(figures.size,432);assert.equal(weapons.size,432)
 art=false
 assert.equal(productIcon('w',0),'')
 for(const page of ['hero','bag']){
  openPage(page)
  assert(!/data-outfit=|data-art=/.test(actions.parts.join('')))
 }
 console.log('PASS 432 distinct outfits and weapon crops in profile, inventory, product icons and text mode')
})

test(function menuAndTurns77(){
 assert.equal(s.turns,15)
 for(const n of [0,5,13]){
  const hero={turns:n,day:s.day}
  normalizeTurns77(hero);normalizeTurns77(hero)
  assert.equal(hero.turns,n)
 }
 for(let i=0;i<30;i++)assert.equal(rankFromWins77(milestones[i]),i)
 assert.equal(rankFromWins77(undefined),0)
 Object.assign(s,{k:0,l:1,r:0,x:5,turns:7,h:14,g:80,identityPending129:true})
 switchRace(1);assert.equal(s.r,1);assert.equal(s.x,5);assert.equal(s.turns,7)
 switchRace(3);assert.equal(s.r,1)
 s.l=2;switchRace(0);assert.equal(s.r,1)
 Object.assign(s,{k:1,l:1,property:1,h:1,p:2,beacons:5,g:800,identityPending129:true})
 switchRace(3);assert.equal(s.r,3)
 for(let lang=0;lang<5;lang++){
  L.value=lang
  openPage('estate')
  assert(!actions.children.some(el=>el.dataset.id==='build'||String(el.textContent).includes(u64('need'))))
  openPage('crew')
  assert(!panel.children.some(el=>el.className?.includes('partyGuide')||String(el.textContent).includes(u64('need'))))
  openPage('bag')
  const tabs=$('innTabs74').children
  assert.deepEqual(tabs.map(t=>t.dataset.bag77),['gear','stock'])
  const potion=actions.children.find(el=>el.dataset.id==='potion')
  assert.equal(potion.dataset.fold74,'no')
  tabs[0].onclick();assert.equal(potion.dataset.fold74,'yes')
  tabs[1].onclick();assert.equal(potion.dataset.fold74,'no')
 }
 s.loot[0]=1;s.gifts=1;render()
 const tabs=$('innTabs74').children
 assert.deepEqual(tabs.map(t=>t.dataset.bag77),['gear','stock','gifts'])
 tabs[0].onclick()
 assert(!actions.children.some(el=>el.dataset.id==='relic0'))
 assert.equal(boost(0),1);assert.equal(bagPage77,'gear')
 console.log('PASS 15 starting turns, preserved saves, first level with XP, 30 chat ranks, estate, crew and bag tabs')
})

test(function legends78(){
 const deep=n=>n.children.flatMap(el=>[el,...deep(el)])
 const find=id=>deep(actions).find(el=>el.dataset.id===id)
 function tap(id){const el=find(id);assert(el&&!el.disabled,id);el.onclick();return el}
 const all=()=>deep(actions).map(el=>el.textContent||'').join(' ')
 L.value=1;motion=false;Math.random=()=>.5
 Object.assign(s,{k:1,beacons:5,sex70:1,name70:'Астра',r:1,c:1,turns:25,zone:0,g:800})
 openPage('hero')
 const old=find('gift781')
 tap('gift782');old.onclick();assert.equal(s.bless78,2);assert(!find('gift783'))
 for(let i=0;i<5;i++){
  L.value=i
  for(let r=1;r<30;r++){
   s.k=milestones[r];s.bless78=0;turn65();openPage('hero')
   assert(!all().includes('undefined'));assert(newRank78(r))
   assert.equal(!!find('gift784'),s.k>=5)
   assert.equal(!!find('gift785'),s.k>=50)
   assert.equal(!!find('gift786'),s.k>=100)
   assert.equal(!!find('seat7842'),s.k>=30)
   assert.equal(!!find('edict781'),s.k>=35)
   assert.equal(!!find('law781'),s.k>=200)
   if(age78())assert.equal(new Set(cities.map((_,j)=>district78(j))).size,5)
  }
  openPage('tasks');assert(all().includes(txt78('final'))&&all().includes('Астра'))
  assert(!rankGoal75().progress.includes('201'))
 }
 L.value=1;s.k=35;turn65();openPage('hero')
 const prev=effects65(4).xp
 tap('seat7842');assert.equal(effects65(4).xp,prev+6)
 tap('edict781');assert(freeRoad78())
 const passes=s.tickets;openPage('travel')
 actions.children[0].children[0].children[4].onclick();actions.children[0].children[1].children[0].onclick()
 assert.equal(s.zone,4);assert.equal(s.tickets,passes);assert(!freeRoad78())
 Object.assign(s,{k:199,l:15,x:0,h:500,zone:4,g:1200,m:3,w:5,a:5,bless78:5})
 openPage('wild')
 const cost=s.g;tap('charm78');assert(s.g<cost)
 const inheritance=s.g+Math.min(250,Math.floor(s.g/5))
 tap('dragon');assert(s.e.charm78&&s.e.crown78&&!s.charm78)
 const oldPower=strikeBase(true);s.e.lastMagic=true;assert(strikeBase(true)<oldPower)
 s.e.wait=0;render();tap('cover78');assert(s.e.cover78);assert(!find('cover78'))
 s.e.h=1;tap('attack')
 assert.equal(s.k,200);assert.equal(s.g,20+inheritance);assert.equal(s.bless78,0)
 assert(freeRace());assert.equal(s.place,'square')
 const picker=$('create70'),nodes=n=>n.children.flatMap(e=>[e,...nodes(e)])
 picker.showModal=()=>picker.open=true;picker.close=()=>picker.open=false
 character70(false,true);nodes(picker).find(e=>e.textContent===text70('save')&&e.onclick).onclick()
 assert.equal(s.place,'tasks');assert(all().includes(txt78('final')));assert(law78(2))
 tap('law781');assert(law78(1));assert.equal(JSON.parse(storage.road13).law78,1)
 tap('continue78');assert.equal(s.place,'wild')
 s.l=4;render();tap('forest');const hp=s.e.full
 tap('flee');openPage('hero');tap('law782');openPage('wild');tap('forest')
 assert.equal(hp-s.e.full,20)
 console.log('PASS 30 titles, 5 languages, realm, free trip, charm, mirror, inheritance, constellation and laws')
})
test(function revision120(){
 const gates={cottage:1,banking:1,starShop:1,ring:2,dungeon:2,temper:2,farm:3,crateBuy:3,hire:4,locals:4,own:5,fair:5,seals:0,meet:6,events:7,wagon:8,festivals:8,castle:16,clan:14}
 assert.deepEqual(gate64,gates)
 for(let i=0;i<30;i++)for(const k of [milestones[i],(milestones[i+1]||202)-1])for(const l of [1,5,15]){
  Object.assign(s,{k,l,peak:15,zone:0,beacons:5,property:3,crew:[{}],tav:1,inCity:0,wagonLevel:3,b:77,w:7,a:7,club:1,clanName:'Рід'})
  delete s.held110;ranks110()
  assert.equal(rankIndex(),i)
  for(const [id,n] of Object.entries(gates))assert.equal(access64(id),k>=(id==='own'&&s.tav?8:n),id)
  assert.equal(s.property,k>=16?3:k>=3?2:k>=1?1:0)
  assert.equal(!!s.crew.length,k>=4);assert.equal(!!s.tav,k>=5);assert.equal(!!s.wagonLevel,k>=8)
  assert.equal(s.w,allowedTier());assert.equal(s.a,allowedTier())
  assert.equal(canDelve64(),k>=2)
 }
 console.log('PASS 30 titles × 2 boundaries × 3 levels, 19 gates and old assets')
})
test(function simpleCups13(){
 Object.assign(s,{place:'tavern',k:0,l:7,peak:7,zone:0,inCity:0,room:'',turns:0,g:1033,sips:0,cupsToday:[],tav:0})
 L.value=1;render()
 const board=actions.children.find(e=>e.dataset.id==='pubBoard')
 assert(board.className.includes('cups13'))
 const cup=board.firstChild
 assert(cup.innerHTML.includes('<details><summary>')&&cup.innerHTML.startsWith('<strong>'))
 assert(!cup.innerHTML.includes('8 ⬡'))
 assert(!cup.innerHTML.includes('★')&&!cup.innerHTML.includes('Рудий кіт')&&!cup.innerHTML.includes('Два дуби'))
 const buy=cup.firstChild
 assert.equal(buy.textContent,'Випити 8 ⬡')
 buy.onclick();buy.onclick();assert.equal(s.g,1025);assert.equal(s.sips,4)
 console.log('PASS compact drink list, one price and safe repeat tap')
})

test(function lands14Test(){
 art=true;L.value=1
 const scenes=new Set()
 for(let r=0;r<6;r++)for(let k=0;k<30;k++){
  for(let sex=0;sex<2;sex++){
   Object.assign(s,{r,k:milestones[k],sex70:sex})
   const frame=doll71(r,sex,0,0)
   assert(frame.includes(look15(r,k))&&frame.includes(titles71(sex)[k]+' · '))
   if(k===29){
    const point=['1% 1.5%','50% 1.5%','99% 1.5%','1% 98.5%','50% 98.5%','99% 98.5%'][r]
    assert(frame.includes('--scale15:309% 206%;--point72:'+point+';--scene72:url('))
    assert(!frame.includes(scenes15[r][1]))
    for(let h=0;h<=7;h++){
     assert.equal(look15(r,k,h,29),look15(r,k));assert(look15(r,k,h).includes(homeScene118(r,oldHomes118[h])[0]))
     assert(look15(r,k-1,h).includes(homeScene118(r,oldHomes118[h])[0]))
    }
   }else assert(frame.includes(scenes15[r][+(k>=2)]))
   scenes.add(look15(r,k))
   for(const p of ['hero','estate']){
    s.place=p;s.room='';personalLand14()
    assert.equal($('banner').dataset.land14,p==='hero'?'':'yes');assert.equal($('banner').dataset.profile15,p==='hero'?'yes':'')
   }
  }
 }
 assert.equal(scenes.size,180)
 for(const page of ['square','market','tavern']){
  s.place=page;personalLand14();assert.equal($('banner').dataset.land14,'')
 }
 console.log('PASS lands for 360 characters, separate common locations')
})

test(function classStyles140(){
 art=true
 for(let lang=0;lang<5;lang++){
  L.value=lang
  const names=new Set(),icons=new Set()
  for(let job=0;job<3;job++)for(let i=0;i<6;i++){
   Object.assign(s,{c:(job+1)%3,k:200,w:7})
   const icon=sprite('w',i,4,1,29,job),name=gearName('w',i,4,29,job)
   const owner=doll71(4,1,3,i,29,job)
   assert(name&&owner.includes(name)&&owner.includes(sprite('a',3,4,1,29,job,i))&&!owner.includes('undefined'))
   names.add(name);icons.add(icon)
   s.c=job
   assert.equal(sprite('w',i,4,1),icon)
   assert.equal(gearName('w',i,4),name)
   assert.equal(s.w,7)
  }
  assert.equal(names.size,18);assert.equal(icons.size,18)
 }
 for(let r=0;r<6;r++){s.r=r;render();assert.equal(+document.documentElement.dataset.race140,r)}
 console.log('PASS 18 class looks, own and peer profiles, 5 languages and 6 themes')
})

test(function companions162(){
 L.value=1;art=true
 Object.assign(s,{beacons:1,familiar:0,famXP:[14,20,50],k:1})
 restorePets162()
 assert.deepEqual(s.famXP,[14,20,50,0,0,0,0])
 openPage('crew')
 const pet=i=>actions.children.find(b=>b.dataset.id==='pet'+i)
 assert(pet(0)&&pet(3)&&!pet(1)&&!pet(2))
 const wolf=strikeBase(false)
 pet(3).onclick()
 assert.equal(s.familiar,3)
 assert.equal(strikeBase(false),wolf)
 assert.equal(bond(1)+bond(2),0)
 s.famXP[3]=60;restorePets162()
 assert.equal(bond(0),5);assert.equal(s.famXP[0],14)
 assert.equal(s.familiar,3)
 assert(dragonGoal162(2).includes('1 дракона'))
 for(let r=0;r<6;r++){
  const scenes=new Set()
  for(let h=0;h<=7;h++){
   const frame=doll71(r,0,0,0,oldHomes118[h],1,h,4)
   assert(frame.includes('companion162 pal163" data-pal="4')&&frame.includes(homeScene118(r,oldHomes118[h])[0]))
   assert(!/NaN|undefined/.test(frame))
   scenes.add(look15(r,oldHomes118[h],h))
  }
  assert.equal(scenes.size,8)
 }
 console.log('PASS cat, legacy pet XP, first beacon, no stacking, 48 residence views')
})

test(function selectedPets163(){
 L.value=1;art=true
 const old=[12,18,33,50]
 for(let egg=0;egg<4;egg++){
  Object.assign(s,{road15:{pet:egg,chapter:6,home:3,care:2,trials:1},beacons:0,familiar:-1,famXP:old,party163:false})
  restorePets162()
  const story=[4,6,5,2][egg]
  assert.equal(activePet163(),story)
  assert.deepEqual([0,1,2].map(bond),[0,0,0])
  assert.deepEqual(s.famXP.slice(0,4),old)
  s.beacons=5
  for(const id of new Set([0,1,2,3,story])){
   s.familiar=-1;openPage('crew')
   const button=actions.children.find(el=>el.dataset.id==='pet'+id)
   assert(button);button.onclick()
   const vis=[5,6,3,4,0,2,1][id]
   assert.equal(s.familiar,id)
   const effects=[0,1,2].map(bond)
   assert.equal(effects.filter(Boolean).length,1)
   assert.equal(effects[[0,1,2,0,1,2,0][id]],petLv(id))
   openPage('hero')
   assert(actions.parts.join('').includes('data-pal="'+vis+'"'))
   openPage('crew')
   actions.children.find(el=>el.dataset.id==='pet'+id).onclick()
   restorePets162();assert.equal(s.familiar,-1)
   openPage('hero');assert(!actions.parts.join('').includes('companion162'))
   assert.equal(s.road15.pet,egg);assert.equal(s.road15.care,2)
  }
 }
 console.log('PASS active companion, seven visuals, all egg routes, unlocks, removal, care, exclusive bonuses')
})

test(function poses166(){
 art=true
 const used=new Set()
 const categories=milestones.map(wins=>wins===35?10:wins===40?11:[0,3,8,12,20,30,45,70,100,200].filter(n=>wins>=n).length-1)
 let count=0
 for(let r=0;r<6;r++)for(let sex=0;sex<2;sex++)for(let job=0;job<3;job++){
  s.c=(job+1)%3
  for(let rank=0;rank<30;rank++)for(let w=0;w<8;w++)for(let a=0;a<8;a++){
   const pet=(w+a+rank)%7
   const html=doll71(r,sex,a,w,rank,job,3,pet)
   const m=costume16(r,sex,rank,job,a,w)
   const set=m.sheet+'-'+m.frame
   used.add(set)
   const category=categories[rank]
   if(category>=10){
    assert.equal(m.sheet,84+r)
    assert.equal(m.frame,4*job+2*sex+category-10)
   }else{
    assert.equal(m.sheet,24*job+4*r+2*sex+Number(category>=6))
    assert.equal(m.frame,category%6)
    assert.equal(m.image,portraits111[job][m.sheet%24][0])
   }
   assert(html.includes('data-role="'+job+'"')&&html.includes('data-outfit="'+category+'"'))
   assert(!/wings190|cape191|data-mantle|data-lining|metal190|mount196|scarf195|strap195|plates190|harness199|sun199/.test(html))
   const [ix,iy,iw,ih]=m.detail
   if(category>=10)assert(iw>0&&ih>0&&ix>=0&&iy>=0&&ix+iw<=m.W&&iy+ih<=m.H)
   else assert(iw>0&&ih>0&&ix>=m.x&&iy>=m.y&&ix+iw<=m.x+m.w&&iy+ih<=m.y+m.h)
   if(job===1)assert(!html.includes('drop-shadow('))
   assert(html.includes('data-pal="'+pet+'"')&&html.includes('data-class="'+job+'" data-weapon="'+w+'"'))
   assert(html.includes(sprite('a',a,r,sex,rank,job,w)))
   assert(html.includes(gearName('w',w,r,rank,job))&&!/NaN|Infinity|undefined/.test(html))
   assert(!/held166|grip167|glove166|bracer166|sprite w/.test(html))
   assert.equal((html.match(/person16/g)||[]).length,1)
   assert(html.includes(m.image)&&m.x>=0&&m.y>=0&&m.x+m.w<=m.W&&m.y+m.h<=m.H)
   assert(m.eye>m.y&&m.eye<m.y+m.h)
   const detail=sprite('w',w,r,sex,rank,job,0,a)
   assert(detail.includes('data-item="'+job+'-'+r+'-'+w+'"')&&detail.includes('data-art="'+set+'"'))
   assert(!/undefined|NaN|Infinity|<svg/.test(detail)&&detail.includes(m.image))
   assert(detail.includes('detail182')&&detail.includes('clip-path:polygon(')&&detail.split('background-image:').length===2)
   if(category<10&&job!==2){
    const [cx,cy,half,span]=m.trim
    assert(half>0&&span>=half&&cx>=ix&&cx<=ix+iw&&cy>=iy&&cy<=iy+ih)
   }
   count++
  }
 }
 for(const job of [0,1,2]){
  const looks=new Set()
  for(let r=0;r<6;r++)for(let i=0;i<6;i++){
   s.r=r;s.c=job;s.sex70=0;s.k=200;s.a=0;s.w=tier(i);s.lookw=i
   const icon=sprite('w',i,r,0,29,job)
   assert(sprite('w',i,r,1,0,job).includes(costume16(r,1,0,job,0,i).image))
   assert(productIcon('w',tier(i)).includes(icon))
   assert(gearTitle('w',tier(i)).includes(gearName('w',i,r,29,job)))
   looks.add(icon)
  }
  assert.equal(looks.size,36)
  for(let lang=0;lang<5;lang++){
   L.value=lang
   assert.equal(new Set(races.map((_,r)=>gearName('w',5,r,29,job))).size,6)
  }
 }
 assert.equal(used.size,432);assert.equal(count,69120)
 assert(!doll71(1,0,1,1,1,1,3).includes('data-pal='))
 console.log('PASS',count,'poses, 432 rank paintings in all three classes, pet and weapon matched independently of viewer')
})

test(function residence167(){
 L.value=1;art=true
 const vars={}
 $('banner').style.setProperty=(k,v)=>vars[k]=v
 for(let r=0;r<6;r++)for(let home=0;home<8;home++)for(let property=0;property<4;property++){
  Object.assign(s,{k:200,r,road15:{home},property,room:'',place:'estate'})
  personalLand14()
  assert.equal(home167(),home)
  assert.equal(profileHome116(),Math.max(home,[0,2,3,4][property],stage118(unlocks[r])))
  assert.deepEqual([vars['--land14'],vars['--scale15'],vars['--point72']],homeScene118(r,Math.max(oldHomes118[home],[0,4,5,12][property],unlocks[r])))
  assert.equal(s.property,property)
 }
 s.road15=null;assert.equal(home167(),0)
 console.log('PASS 192 residence and property combinations')
})

test(function finalLevel112(){
 L.value=1;motion=false;Math.random=()=>.5
 Object.assign(s,{l:13,k:0,oldStep64:0,r:0,zone:0,turns:4})
 const promote=()=>{s.e={mentor:true,type:'rook',h:1,full:1};hit()}
 const win=()=>{s.e={type:'wolf',h:1,full:1};hit()}
 s.x=need()+31;promote()
 assert.deepEqual([s.l,s.x],[14,31])
 openPage('hero');assert(actions.children.find(el=>el.className?.includes('overview112')).parts.join('').includes('31 / '+need()))
 s.x=900;promote()
 assert.deepEqual([s.l,s.x,ready()],[15,300,false])
 win();assert.equal(s.x,300);assert(!/\+[-0]\d* XP/.test(s.detail))
 s.x=378;ranks110();assert.equal(s.x,300)
 s.x=20;s.lessons170=3;win()
 assert(s.x>20&&s.x<=300);assert.equal(s.lessons170,3)
 soul16().choices=Array(15).fill(0)
 for(let lang=0;lang<5;lang++){
  L.value=lang;s.zone=0
  assert(bookHint16().includes(marketName(4)))
  s.zone=4;assert.equal(bookHint16(),t('goDragon'))
  for(const page of ['hero','yard']){
   openPage(page)
   const info=page==='hero'?actions.children.find(el=>el.className?.includes('overview112')):actions
   assert(info.parts.join('').includes('<span>XP</span><b>MAX</b>'))
  }
 }
 openPage('wild');assert(!actions.parts.join('').includes('+50% XP'))
 console.log('PASS level 15, mentor overflow, saved XP, reward labels and guidance')
})

test(function legacyBelt112(){
 L.value=1;motion=false
 Object.assign(s,{l:1,k:0,r:0,made:1,runes:1,smith:5,p:1})
 const hp=s.h=max()
 ranks110();ranks110();openPage('bag')
 assert.equal(s.h,hp-8);assert.equal(s.h,max())
 assert.equal(s.made,0);assert.equal(s.runes,0)
 assert(!commands79().has('actions/potion/0'));assert.equal(s.p,1)
 s.h-=6;ranks110();assert.equal(s.h,hp-14)
 s.k=1;ranks110()
 assert.equal(s.made,1);assert.equal(s.runes,1)
 assert.equal(max(),hp+3);assert.equal(potionHP(),35)
 render();commands79().get('actions/potion/0').onclick()
 assert.equal(s.h,max());assert.equal(s.p,0)
 console.log('PASS legacy belt and rune parking, HP limits and potion use')
})

test(function unifiedGear112(){
 motion=false;L.value=1
 Object.assign(s,{k:5,l:11,smith:30,g:245,made:3,runes:1,kit180:[2,1,1,1,1,1],craft1:'A & B',amulet:0,shards:0,scales:0})
 s.vaultWins.fill(3);s.loot.fill(2)
 const stats=()=>[s.g,s.b,s.h,max(),potionHP(),workPay(),strikeBase(false),strikeBase(true),kitSet180(),s.amulet,s.runes,s.made]
 const before=stats()
 const inspect=node=>[node.textContent||'',...node.children.map(inspect)].join(' ')
 // Use the browser-only vault with the same lightweight node fixture as the game.
 document.createElementNS=()=>new E
 document.body=new E
 E.prototype.isConnected=true
 E.prototype.addEventListener=function(event,fn){if(event==='click')this.click=fn}
 E.prototype.remove=function(){}
 E.prototype.showModal=function(){this.open=true}
 const link=()=>actions.children.find(el=>el.className?.split(' ').includes('linkJ140'))
 const detail=id=>{
  document.body.replaceChildren();openReliquary140(-1,id)
  const box=document.body.lastChild
  assert(box.open&&box.id==='vault140')
  if(id<0){
   const nodes=el=>[el,...el.children.flatMap(nodes)]
   nodes(box).find(el=>el.dataset.filter==='amulets').click()
  }
  return inspect(box)
 }
 const tabs=()=>$('innTabs74').children.map(el=>el.dataset.bag77)
 for(const pics of [false,true])for(let lang=0;lang<5;lang++){
  art=pics;L.value=lang
  openPage('hero')
  assert(![...commands79().keys()].some(k=>/^actions\/(kit180_|amu\d|amulet190|rune\d|refine\d)/.test(k)))
  const view=actions.children.find(el=>el.className?.includes('overview112'))
  const current=view.parts.join('')
  assert(!current.includes('→')&&!current.includes('180 ⬡'))
  assert(current.includes(t('amu0')+' · II'))
  assert(current.includes(t('bonusHit')+' +'+(s.w*4+4))&&current.includes(t('defence')+' +'+(s.a*2+2)))
  assert(!current.includes('A & B')&&!current.includes(amuStat183(0)))
  commands79().get('actions/toAccessories127/0').onclick()
  assert.equal(s.place,'bag');assert.equal(backTo68(),'hero')
  assert(!commands79().has('actions/amu0/0'))
  assert.deepEqual(tabs(),['gear','stock'])
  assert.equal(link().dataset.bag77,'gear')
  assert(!actions.children.some(el=>el.className==='wide kit180 market170'))
  const charms=detail(-1)
  for(let i=0;i<5;i++){
   assert(charms.includes(t('amu'+i)+' · II'))
   assert(charms.includes(amuStat183(i)))
  }
  const listed=[96,97,98].map(detail).join(' ')
  assert(listed.includes(t('star0'))&&listed.includes('A & B')&&listed.includes(t('star2')))
  assert(effectJ140(96).includes(t('starFx0'))&&!effectJ140(97).includes(t('starFx1')))
  assert(listed.includes(t('bonusHit')+' +3')&&listed.includes(t('defence')+' +2'))
  assert.equal(kitEffect180(0,2),'HP +22');assert.equal(kitEffect180(0,3,true),'+25')
  assert(listed.includes(kitCaption112()+' · 6/6 · HP +4'))
  for(const i of [0,1,2]){
   assert.equal(listed.includes(t('starFx'+i)+' · '+starPrice(runeCost112(i),true)),i!==0)
  }
  previousPage();assert.equal(s.place,'hero')
  openPage('market')
  assert(!commands79().has('actions/toAccessories127/0'))
  assert(![...commands79().keys()].some(k=>k.startsWith('actions/kit180_')))
  assert(link()&&link().dataset.city114&&!link().dataset.id)
  assert.deepEqual(stats(),before)
 }
 openPage('bag')
 s.passages[2]=2;render();assert(tabs().includes('gifts'))
 s.passages[2]=0;s.gifts=1;render();assert(tabs().includes('gifts'))
 openPage('forge');commands79().get('actions/starShop/0').onclick()
 assert(link());assert(!commands79().has('actions/rune2/0'))
 assert(!actJewel140(['jewel140','rune',98,s.jewels140?.rev||0,s.day].join('/')))
 assert.deepEqual(stats(),before)
 console.log('PASS read-only profile, combined equipment, rune costs, amulet and separate bonus tab in 5 languages')
})

test(function dragonAdvice112(){
 motion=false;L.value=1
 Object.assign(s,{k:0,place:'wild',zone:4,l:15,h:85,m:2,guard:0,e:{b:true,trial78:true,wyrmId:0,wait:0,h:16,full:285,type:'ogre'}})
 const hint=()=>{render();return actions.children.find(el=>el.dataset.suggest==='yes')?.dataset.id}
 assert.equal(hint(),'attack');assert(breathHint().includes(t('attack')))
 s.e.h=strikeBase(false)+5;assert.equal(hint(),'fire')
 s.e.h=285;assert.equal(hint(),'shield')
 s.m=0;assert.equal(hint(),'cover78');assert(breathHint().includes(txt78('cover')))
 s.e.h=1;s.tipsOff=true;assert(!hint())
 console.log('PASS dragon finishing blows, shield and cover guidance')
})

test(function ownDragonFlag115(){
 L.value=1
 const checks=[[0,'0'],[4,'IV'],[6,'VI'],[9,'IX'],[40,'XL'],[90,'XC'],[188,'CLXXXVIII'],[199,'CXCIX'],[200,'CC'],[201,'CCI'],[444,'CDXLIV'],[3999,'MMMCMXCIX'],[4000,'4000']]
 for(const [k,label] of checks){
  assert.equal(roman115(k),label)
  for(const on of [true,false]){
   art=on
   Object.assign(s,{k,r:k%6,l:1})
   openPage('hero')
   const head=actions.parts.find(a=>a.includes('class="dragonTotal183"'))
   assert(head.includes('Здолано драконів · '+k+'</b>'))
   const numeral=k===4000?'I\u0305V\u0305':label
   assert(head.includes('>'+numeral+'</text>'))
   assert(head.includes('Без клану')&&head.includes('class="level133"'))
   assert(!head.includes('seal72'))
   assert.equal((head.match(/class="flag115"/g)||[]).length,1)
  }
 }
 console.log('PASS personal pennant counts dragons, text equivalent, post-200 victories')
})
test(function professions117(){
 L.value=1;motion=false;Math.random=()=>.5
 let now=Date.now();Date.now=()=>now
 const tap=(id,n=0)=>{const btn=actions.children.filter(e=>e.dataset.id===id)[n];assert(btn&&!btn.disabled,id);btn.onclick();return btn}
 for(let i=0;i<5;i++){
  now+=period;Object.assign(s,{g:100,k:0,l:1,place:'leisure',room:'seals',dead:false,e:null})
  render();tap('club'+i);tap('contract117')
  assert.equal(s.order117.id,i)
  s=JSON.parse(JSON.stringify(s));ranks110();render();assert.equal(s.club,i)
  if(!i){assert(!actions.children.some(e=>e.dataset.id==='contract117'));s.order117.wins=2;render()}
  const btn=tap('contract117',i===1||i===2?1:0)
  const balance=s.g;assert(balance>100);btn.onclick();assert.equal(s.g,balance)
  assert.equal(s.clubXP[i],2);assert.equal(s.guildPaid117,s.day)
 }
 console.log('PASS five professions, peasant access, persistence and single payout')
})

test(function gearRanks118(){
 L.value=1;motion=false;art=true
 const hires=()=>panel.children.filter(b=>/^hire57/.test(b.dataset.id))
 const finishes=new Set()
 const grades=new Set()
 for(const [rank,k] of milestones.entries()){
  Object.assign(s,{k,crew:[],kin57:[null,null],g:1000,beacons:5,familiar:3,road15:null})
  openPage('crew')
  const cap=[4,6,8,12,20,30].filter(n=>k>=n).length
  for(let i=0;i<cap;i++){
   const tap=hires()[0];assert(tap);tap.onclick();tap.onclick()
  }
  assert.equal(s.crew.length,cap)
  assert.equal(hires().length,0)
  assert.equal(s.g,1000-30*cap)
  assert.equal(petOpen163(6),k>=6)
  assert.equal(petOpen163(4),k>=12)
  assert.equal(petOpen163(5),k>=20)
  grades.add(petQuality118())
  finishes.add(sprite('w',1,5,0,rank,1))
  if(k===6)assert.equal(costume16(5,0,rank,1).tier,1)
 }
 assert.equal(grades.size,7);assert.equal(finishes.size,30)
 s.k=6;s.escort57=2;loadParty();ranks110();openPage('crew')
 assert.equal(s.crew.length,6)
 assert.equal(hires().length,0)
 assert.equal(s.escort57,2)
 assert.equal(s.familiar,3)
 console.log('PASS 30 gear finishes, 7 pet grades, 6 recruitment limits, older large parties')
})

test(function districtProgress118(){
 L.value=1;motion=false
 const box=$('tabletop')
 const btn=id=>box.children.find(e=>e.dataset.id==='journeyvillage'+id)
 const tap=id=>{const button=btn(id);assert(button,id);button.onclick();return button}
 box.open=true
 const now=Date.now();Date.now=()=>now
 Object.assign(s,{k:0,day:Math.floor(now/period),b:0,property:0,place:'square',room:'',g:100,stock114:[0],e:null,dead:false,road15:{page:'village118',tier118:0,home:0,chapter:6,build:2,log:[],trials:0}})
 const advance=()=>{s.day++;journey15()}
 const landmarks=new Set()
 for(let tier=0;tier<30;tier++){
  s.k=milestones[tier];s.road15.tier118=tier;delete s.road15.village118
  journey15()
  const initial=settlementView118()
  assert.equal(initial.tier,tier)
  landmarks.add(initial.landmark)
  assert.equal(initial.cap,districts118[tier][0])
  assert(!btn('Trade')&&!btn('Invite'))
  if(tier===29){tap('Dawn');assert.equal(settlementView118().world,1);assert(!btn('Stars'))}
  const fresh=tap('Gather'),after=JSON.stringify(s.road15)
  fresh.onclick();assert.equal(JSON.stringify(s.road15),after)
  assert(!btn('Gather')&&!btn('Trade')&&!btn('Invite'))
  s.road15=JSON.parse(after)
  advance()
  if(!tier){assert(!btn('Invite'));continue}
  if(!btn('Invite')){tap('Gather');advance()}
  tap('Invite');assert(settlementView118().active>0)
  if(tier>=10){tap('Council2');assert.equal(settlementView118().edict,3);assert(!btn('Council0'))}
  else assert(!btn('Council2'))
  advance()
  if(tier<3){assert(!btn('Trade'));continue}
  if(!btn('Trade')){tap('Gather');advance()}
  const {unit,load,stock}=settlementView118(),g=s.g,turns=s.turns,xp=s.x
  const sell=tap('Trade');sell.onclick()
  assert.equal(s.g,g+unit*load);assert.equal(s.turns,turns);assert.equal(s.x,xp);assert.equal(s.road15.build,0);assert.equal(stock114()[0],20)
  assert.equal(settlementView118().stock,stock-load)
  s.k=0;assert.equal(settlementView118().active,0)
  s.k=milestones[tier];assert(settlementView118().active>0)
  s.day+=3;assert.equal(settlementView118().edict,0)
 }
 assert.equal(landmarks.size,30)
 console.log('PASS all 30 settlement stages, delayed income, residents, policy expiry, reload and stale orders')
})

test(function homes118(){
 L.value=1;motion=false;art=true
 const fresh=()=>({page:'camp',chapter:6,origin:s.r,forms:1<<s.r,marks:0,trials:31,home:0,build:500,log:[],treks:80})
 const buildButton=()=>nodes79('actions').find(e=>e.dataset.id?.startsWith('homeBuild127_'))
 window.confirm=()=>true
 Object.assign(s,{place:'estate',room:'',dead:false,e:null,property:0,k:0,held110:{},sex70:0,l:1})
 const shots=new Set()
 for(let r=0;r<6;r++){
  s.r=r;s.road15=fresh();s.g=5000;s.stock114=[0]
  assert.equal(dwellingNames118[r].length,30)
  for(let i=0;i<30;i++){
   shots.add(homeScene118(r,i).join('|'))
   if(i<unlocks[r])continue
   s.k=milestones[i];normalizeGoods127();render()
   if(i===unlocks[r]){assert.equal(homeTier118(),i);assert.equal(stock114()[0],5000);assert.equal(s.road15.build,0)}
   else{
    const prev=stock114()[0],gold=s.g,btn=buildButton()
    assert(btn,[r,i]);btn.onclick();btn.onclick()
    assert.equal(stock114()[0],prev-10*planks118[i]);assert.equal(s.g,gold-5*planks118[i]);assert.equal(s.road15.build,0)
   }
   assert.equal(homeTier118(),i);assert(!buildButton())
   const shot=homeScene118(r,i)
   const portrait=doll71(r,0,1,1,i,1,profileHome116(),3,i,s.k)
   assert(portrait.includes(shot[0])&&!portrait.includes('seal72')&&dragonFlag115(s.k,r).includes('>'+roman115(s.k)+'</text>'))
   assert(!/NaN|undefined/.test(portrait))
  }
 }
 assert.equal(shots.size,180)
 Object.assign(s,{r:5,k:6,road15:{...fresh(),home:5},property:2,beacons:5,familiar:2})
 const stock=stock114()[0],gold=s.g
 assert.equal(homeTier118(),6);assert.equal(dwelling118(),'Готичний дім із двором')
 assert.equal(profileHome116(),3);assert.equal(activePet163(),2)
 normalizeGoods127();render();assert(!buildButton())
 s.l=1;s.identityPending129=true;switchRace(0);assert.equal(homeTier118(),6);assert.equal(dwelling118(),'Дім із подвір’ям')
 s.k=17;assert.equal(homeTier118(),12)
 s.k=18;assert.equal(homeTier118(),13);assert.equal(stock114()[0],stock);assert.equal(s.g,gold);assert.equal(s.road15.build,0)
 s.road15={...fresh(),home:0,tier118:8,build:0};s.k=8
 for(let i=0;i<6;i++){switchRace(i);assert.equal(homeTier118(),8);assert.equal(stock114()[0],stock);assert.equal(s.g,gold);assert.equal(s.road15.build,0)}
 console.log('PASS 180 scenes, six race starts, title-by-title construction, old fortress and race changes')
})


test(function playerTaverns119(){
 L.value=1
 Object.assign(s,{k:5,l:7,peak:7,h:3,m:1,zone:0,inCity:0,room:'',turns:1,g:3000,sips:0,cupsToday:[],tav:0})
 const item=id=>actions.children.find(e=>e.dataset.id===id)
 let calls=0
 innDirectory119=()=>calls++
 for(let zone=0;zone<5;zone++)for(let lang=0;lang<5;lang++){
  s.zone=zone;L.value=lang;openPage('tavern')
  assert.equal($('title').textContent,ui74('rest'))
  assert.equal(pubOffer(2),null)
  for(const j of [0,1])assert.deepEqual(Object.keys(pubOffer(j)).sort(),['i','label','lv','price'])
  assert(item('cheap').innerHTML.includes(ui74('heal')))
  assert(item('royal').innerHTML.includes(ui74('sleep')))
  assert(!item('pubBoard').children.some(el=>el.innerHTML.includes('★')))
  const list=item('innDirectory119')
  assert(list.textContent.includes(ui74('directory')))
  assert(![...commands79().values()].includes(list))
  list.onclick()
  render();list.onclick()
 }
 assert.equal(calls,25)
 L.value=1;s.zone=0;openPage('estate');item('own').onclick()
 Object.assign(s,{house:'Пристань & Копито',host:'Лада',recipe:0,logo:0,poolDay:s.day,pool:[3,2,1]})
 openPage('tavern')
 assert($('over').textContent.includes(s.house))
 assert(item('pubBoard').children.some(el=>el.innerHTML.includes('Пристань &amp; Копито')&&el.innerHTML.includes('Лада')))
 openPage('estate');item('innOffice').onclick()
 const chart=actions.parts.find(x=>x.includes('class="wide innRace"'))
 assert(chart.includes('Пристань &amp; Копито')&&chart.includes('3/6'))
 assert.equal(chart.match(/class="raceLine"/g).length,1)
 console.log('PASS all towns and languages, rest, generic drinks, only owned inn and no stale directory action')
})


test(function handbook119(){
 L.value=1
 for(const [r,k] of [[0,0],[5,6],[4,18],[3,200]]){
  s.r=r;s.k=k;s.zone=r%5
  const before=JSON.stringify(s)
  const sections=guideTopics119(),all=sections.flatMap(([,rows])=>rows)
  assert.equal(sections.length,7)
  assert(all.length>=35)
  assert.equal(new Set(all.map(([id])=>id)).size,all.length)
  assert(!/undefined|NaN|null/.test(JSON.stringify(all)))
  assert.equal(before,JSON.stringify(s))
  const matches=(q,id)=>assert(guideFind119(all,q).some(([key])=>key===id),q+' → '+id)
  matches('здоров\'я','rest');matches('ГІЛЬДІЇ','guild');matches('біржа','exchange')
  matches('королівство','rulers121');matches('власний світ','divine121')
  matches('бюро замовлень','bureau136')
  assert.equal(guideContext119('Бюро замовлень'),'bureau136')
  assert.equal(guideContext119('Бюро замовлень гравців'),'bureau136')
  matches('колоди','home');matches('заснувати таверну','owner');matches('ходи','turns');matches('фортеця','homeold')
  assert.equal(guideFind119(all,'абвяґпф').length,0)
 }
 s.place='square';s.turns=0;assert.equal(guideContext119(),'turns')
 s.place='travel';assert.equal(guideContext119(),'map')
 s.place='estate';assert.equal(guideContext119(),'home')
 s.place='leisure';s.room='seals';assert.equal(guideContext119(),'guild')
 s.e={};assert.equal(guideContext119(),'fight')
 s.dead=true;assert.equal(guideContext119(),'death')
 for(const [page,expected] of [['Карта володінь','rulers121'],['Світи богів','divine121'],['Таверни гравців','inn'],['Біржа п’яти міст','exchange'],['Що купити?','lots'],['Склад','transfer'],['Аукціон печаток','auction'],['Один герой для акаунта','choice']])assert.equal(guideContext119(page),expected)
 console.log('PASS handbook topics, context, search, read-only hero state')
})

test(function twoTavernsOneMap128(){
 const inn=innSnapshot({tav:2,house:'Друга'})
 Object.assign(s,{place:'square',zone:0,inCity:0,beacons:3,k:8,l:8,peak:15,tav:2,house:'Перша',branches:[null,inn,null,null,null],cash:4})
 for(let lang=0;lang<5;lang++){
  L.value=lang;openPage('square')
  assert.equal(innCount(),2)
  assert.equal(nodes79('hub64').filter(e=>e.dataset.id==='travel').length,0)
  const map=nodes79('footer').filter(e=>e.dataset.id==='travel')
  assert.equal(map.length,1);map[0].onclick();assert.equal(s.place,'travel')
 }
 console.log('PASS two taverns, one map in footer across all five languages')
})
test(function vialAndGear129(){
 L.value='1'
 art=true
 Object.assign(s,{r:1,c:1,sex70:0,l:6,peak:6,a:2,w:2,p:3,g:250,k:8,beacons:2,e:null,dead:false,room:'',h:max()})
 s.h=max()
 const vial=el=>(el?.parts||[]).some(markup=>markup.includes('class="vial129"'))
 openPage('bag')
 const equipment=actions.parts.filter(h=>h.includes('gear140'))
 assert.equal(equipment.length,2)
 for(const item of equipment){
  assert(!/view176|role="button"|tabindex/.test(item))
  assert(item.includes('sprite'))
 }
 assert(vial(actions))
 openPage('market')
 assert(actions.children.find(el=>el.dataset.id==='buyPotion').innerHTML.includes('vial129'))
 openPage('travel')
 const map=commands79()
 assert(!map.has('actions/depart/0'),'no second square button before choosing a route')
 assert([...map].filter(([key,el])=>link129(key,el)&&el.dataset.pin129!=null).length===5)
 const pin=[...map].find(([,el])=>el.dataset.pin129==='1')
 pin[1].onclick()
 assert.equal(target,1);assert.notEqual(s.zone,1)
 assert(commands79().has('actions/depart/0'))
 assert(!link129('actions/depart/0',commands79().get('actions/depart/0')))
 s.h=max()-10;s.e={type:'wolf',h:99,full:99,round115:0};render()
 assert(vial(actions.children.find(el=>el.dataset.id==='potion')))
 art=false;render()
 assert(!vial(actions.children.find(el=>el.dataset.id==='potion')))
 assert.equal(productIcon('p',0),'')
 console.log('PASS static gear, potion texture in inventory, market and battle, graphics off, map preview without travel')
})

test(function equipmentAndHud130(){
 art=true;L.value=1
 let tested=0
 for(const [r,lineage] of [...races.map((_,i)=>[i,undefined]),...playable124.map(row=>[row.base,row.id])]){
  for(let sex=0;sex<2;sex++)for(let job=0;job<3;job++)for(let rank=0;rank<milestones.length;rank++){
   const n=gearRanks.filter(x=>x<=rank).length
   const states=[[0,0],[0,n],[n,0],[n,n]].map(([a,w])=>{
    const html=bearer166(r,sex,rank,job,a,w,lineage)
    assert.equal(html.includes('class="edge130"'),w>0)
    assert.equal(html.includes('class="enamel130"'),a>0)
    assert(!/NaN|undefined|Infinity/.test(html))
    return html
   })
   assert.equal(new Set(states).size,4)
   tested++
  }
 }
 assert.equal(tested,1440)
 assert.equal(astral130(200,0),'')
 for(const [i,row] of sky122.entries()){
  const aura=astral130(row[0],0)
  assert.equal((aura.match(/lit130/g)||[]).length,i+1)
  assert(!/undefined|NaN|Infinity/.test(aura))
 }
 for(let lang=0;lang<5;lang++){
  L.value=lang
  for(const n of [0,999999,1000000,123456789,10**12,10**15]){
   const text=hudNumber130(n)
   assert(text.length<=12&&!/undefined|NaN|Infinity/.test(text))
   if(n<1000000)assert.equal(text,String(n))
  }
  s.g=10**15;updateHud63()
  assert($('hud').innerHTML.includes(String(s.g)))
  assert($('hud').innerHTML.includes(hudNumber130(s.g)))
 }
 console.log('PASS 1440 independent equipment sets, ascension, full and compact balances in five languages')
})

test(function profile131(){
 motion=false
 Object.assign(s,{r:0,k:13,l:11,x:803,oldStep64:0,c:2,sex70:0,w:3,a:3,zone:0,
  g:102,turns:15,kit180:[2,1,1,3,1,1],loot:[4,0,0,0,4,0,0,0],identityPending129:false})
 const stats=()=>[s.x,s.w,s.a,s.k,s.l,s.g,s.turns,strikeBase(false),strikeBase(true),max(),JSON.stringify(s.loot),JSON.stringify(s.kit180)]
 const initial=stats()
 for(const artMode of [false,true])for(let lang=0;lang<5;lang++){
  art=artMode;L.value=lang;openPage('hero')
  const card=actions.parts.find(h=>h.includes('class="wide profile"'))
  const box=actions.children.find(el=>el.className?.includes('overview112'))
  const info=box.parts.join('')
  assert(!box.open&&box.firstChild.className==='stats131')
  assert(!/flare130|jewel130|class="mark130"|class="gem184"|803|\+12/.test(card))
  assert(card.includes(gearName('w',3))&&card.includes(gearName('a',3)))
  assert(info.includes('<span>XP</span><b>803</b>')&&info.includes('264 XP'))
  assert(!info.includes('803 / 264'))
  assert(info.includes(t('bonusHit')+' +20')&&info.includes(t('defence')+' +10'))
  assert(!info.includes('Трофей IV'))
  commands79().get('actions/toAccessories127/0').onclick()
  const inventory=actions.parts.join('')
  if(lang===1)assert(inventory.includes('Трофей IV · Шкода +8')&&inventory.includes('Трофей IV · Захист +4'))
  assert.deepEqual(stats(),initial)
 }
 console.log('PASS Baron profile in five languages, compact equipment, mentor cost and separate trophy effects, unchanged stats')
})
