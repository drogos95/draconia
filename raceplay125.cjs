// node raceplay125.cjs [path/to/game.html] — local checks only, no network or user data.
const fs = require('node:fs')
const html = fs.readFileSync(process.argv[2] || __dirname + '/game.html', 'utf8')
const game = html.split('<script>')[1].split('</script>')[0]
  .replace('function online67(){', 'function online67(){return {look71,chatFace176}')
const stub = `
const assert = require('node:assert/strict')
class E {
 constructor(){this.dataset={};this.style={setProperty(){}};this.children=[]}
 setAttribute(k,v){this[k]=v}
 append(...items){this.children.push(...items)}
 replaceChildren(){this.parts=[];this.children=[]}
 set innerHTML(h){this.html=h;this.children=[];if(h.startsWith('<div><h3>'))this.children=[new E,new E]}
 get innerHTML(){return this.html||''}
 get firstChild(){return this.children[0]}
 get lastChild(){return this.children.at(-1)}
 insertAdjacentHTML(pos,h){(this.parts??=[]).push(h);assert(!h.includes('undefined'),h)}
}
const store={},localStorage={setItem(){},road13:JSON.stringify(initial)}
const document={getElementById:id=>store[id]??=new E,createElement:tag=>Object.assign(new E,{tag}),documentElement:{dataset:{}},querySelector:k=>store[k]??=new E}
const scrollTo=()=>{},setInterval=()=>{}
const window={confirm:()=>true,matchMedia:()=>({matches:true})}
`
function run(scenario,initial){
  const invoke = new Function('require','initial','Math',stub+'\n'+game+'\n;('+scenario.toString()+')()')
  invoke(require,initial,Object.create(Math))
}

run(function raceCombat125(){
 const initialHero=JSON.stringify(s),races125=[0,1,2,3,4,5,9,18]
 const wolf=()=>({type:'wolf',h:500,full:500,round115:0})
 function start(id,k=7,level=7){
  s=JSON.parse(initialHero)
  Object.assign(s,{k,l:1,r:0,c:0,w:0,a:0,x:0,g:0,h:35,m:3,e:null,zone:0,sex70:0,dead:false,guard:0})
  s.identityPending129=true // synthetic race choice fixture
  if(id<6)switchRace(id)
  else switchRace(id===9?1:0,id)
  assert.equal(activeRace121(),id)
  s.l=level;s.h=max();s.e=wolf()
 }
 function forecast(magic){
  const before=JSON.stringify(s)
  Math.random=()=>assert.fail('combat forecast consumed a roll')
  const predicted=forecast115(magic,false)
  assert.equal(JSON.stringify(s),before,'forecast changed the encounter')
  assert(predicted)
  return predicted
 }
 // All checks use an ordinary wolf and an untrained warrior without gear.
 // Roll both extremes. Separate the vampire's heal from the incoming damage.
 function strike(magic,damage,lo=9,hi=12,heal=0,high=true){
  const expectedHp=Math.min(max(),s.h+heal)-(high?hi:lo),foeHp=s.e.h
  const context=[activeRace121(),s.h,s.e.h,magic,s.e.round115].join('/')
  const predicted=forecast(magic)
  assert.deepEqual([predicted.lo,predicted.hi],[lo,hi],'counter range '+context)
  assert.equal(strikeBase(magic),damage,'base damage '+context)
  Math.random=()=>high ? .99 : 0
  hit(magic)
  assert.equal(s.e.h,foeHp-damage-(high?4:0),'actual damage '+context)
  assert.equal(s.h,expectedHp,'actual counter '+context)
 }
 for(const high of [false,true]){
  for(const id of races125){
   start(id)
   assert.equal(max(),id===2?96:86)
  }
  start(2);strike(false,29,9,12,0,high)
  start(2);s.guard=1;strike(false,37,3,4,0,high);assert.equal(s.guard,0)
  start(2);s.guard=1;strike(true,39,3,4,0,high)
  for(const offset of [-1,0,1]){
   const low=offset<=0
   start(3);s.e.h=250+offset;strike(false,low?39:33,9,12,0,high)
   start(3);s.e.h=250+offset;strike(true,39,9,12,0,high)
   for(const magic of [true,false]){
    start(4);s.h=max()/2+offset;strike(magic,magic?(low?47:42):(low?35:29),9,12,0,high)
    start(5);s.h=max()/2+offset;strike(magic,magic?39:29,9,12,low?6:3,high)
    start(18);s.h=max()/2+offset;strike(magic,magic?(low?42:47):29,low?9:7,low?12:10,0,high)
   }
  }
  start(5);s.h=max()-1;strike(false,29,9,12,3,high)
  start(9);strike(true,46,5,6,0,high);strike(true,42,9,12,0,high)
  start(9);strike(false,29,9,12,0,high);strike(true,42,9,12,0,high)
  for(const id of [9,18]){
   start(id);s.a=7;strike(true,id===9?46:47,1,1,0,high)
  }
 }
 console.log('PASS damage, shields, HP thresholds, healing cap, opening fire, forecast versus both counter extremes')

 start(1);s.m=2
 strike(false,29);assert.equal(s.m,2)
 start(1)
 strike(true,44);assert.equal(s.m,2)
 strike(false,29);assert.equal(s.m,3)
 strike(true,44);assert.equal(s.m,2)
 strike(false,29);assert.equal(s.m,2,'refund limited to once per encounter')
 s.e=wolf()
 strike(true,44);strike(false,29);assert.equal(s.m,2,'a fresh encounter allows a new refund')
 start(1);strike(true,44);s.m=3;strike(false,29);assert.equal(s.m,3,'MP cap')
 start(9);strike(true,46,5,6);strike(false,29);assert.equal(s.m,2,'dark elf must not inherit the elf refund')
 console.log('PASS elf MP trigger, cap, once per encounter, reset and no inherited dark elf bonus')

 function reward(id,level,attacks,k=0){
  start(id,k,level)
  for(const [index,magic] of attacks.entries()){
   if(index===attacks.length-1){
    s.e.h=1
    assert.equal(forecast(magic).kill,true)
   }
   Math.random=()=>.99
   hit(magic)
  }
  assert.equal(s.e,null)
  return [s.g,s.x]
 }
 for(const level of [1,6,7,10]){
  const [gold,xp]=reward(1,level,[false])
  assert.equal(gold,5+3*level)
  assert.equal(xp,8+4*level)
  const extra=Math.max(1,Math.round(.10*gold))
  for(const attacks of [[false],[false,false],[true],[true,false],[false,true]]){
   assert.deepEqual(reward(0,level,attacks),[gold+(attacks.includes(true)?0:extra),xp+2])
  }
 }
 for(const id of [9,18])assert.deepEqual(reward(id,7,[false],7),reward(1,7,[false],7))
 console.log('PASS ordinary monster XP, rounded gold, fire at any point cancels extra gold, no inherited Elir bonus')

 for(let lang=0;lang<5;lang++){
  L.value=lang
  for(const read of [raceLore125,skillOf]){
   const descriptions=races125.map(id=>read(id))
   for(const description of descriptions){
    assert.equal(typeof description,'string')
    assert(description.trim()&&!/undefined|NaN/.test(description))
   }
   assert.equal(new Set(descriptions).size,races125.length,read.name+' locale '+lang)
  }
 }
 console.log('PASS distinct lore and skill descriptions for each of eight races in five locales')
})

run(function shadow131(){
 const base=JSON.stringify(s)
 function start(talents=[],job=2,k=7){
  s=JSON.parse(base)
  Object.assign(s,{r:1,lineage121:9,c:job,l:12,peak:15,k,w:2,a:2,m:3,guard:0,zone:0,dead:false,
   talentPaths:[[],[],talents],e:{type:'wolf',full:1000,h:1000,round115:0}})
  s.h=max()
 }
 // Forecast and the real strike must agree, including the non-magical opener on a Step.
 start()
 const before=JSON.stringify(s)
 const basic=strikeBase(false),step=strikeBase(false,true)
 assert.equal(step,basic+5)
 assert.deepEqual(forecast115(false,true),{stops:false,lo:0,hi:0})
 assert.match(strikeHint(false,true),/35% \+9/)
 assert.match(strikeHint(true),/25% \+9/)
 assert.match(raceCue125(false,true),/\+13$/)
 assert.match(raceCue125(false,false),/\+8$/)
 assert.equal(raceCue125(true,false),'')
 assert.equal(JSON.stringify(s),before)
 const hp=s.h
 Math.random=()=>.30
 hit(false,true)
 assert.equal(s.e.h,1000-step-9-1)
 assert.equal(s.h,hp)
 assert.equal(s.m,3)
 assert.equal(s.e.shadowWait,2)
 assert.equal(strikeBase(false),basic-8)
 assert.equal(strikeBase(false,true),step-8)
 hit();hit();assert(artReady())
 assert.match(raceCue125(false,true),/\+5$/)
 assert.equal(lineageDamage121(false),0)
 // Magic consumes the opener even if no physical attack has happened.
 start()
 assert.equal(raceTurn125(true).veil,false)
 hit(true)
 assert(!s.e.crit)
 assert.equal(lineageDamage121(false,true),5)
 hit(false,true)
 assert.equal(s.m,2)
 for(const [talents,phys,fire] of [[[],35,25],[[16,18,23],50,40],[[17,20,23],35,25]]){
  for(const [magic,tech,rate] of [[false,false,phys],[false,true,phys],[true,false,fire]]){
   for(const shift of [-.001,0]){
    start(talents)
    assert.equal(critRate(magic),rate)
    assert.equal(critBoost(),talents.includes(18)?19:9)
    Math.random=()=>rate/100+shift
    hit(magic,tech)
    assert.equal(s.e.crit,shift<0)
   }
  }
 }
 for(const c of [0,1]){
  start([],c)
  assert.equal(lineageDamage121(false),0)
  assert.equal(lineageDamage121(true),7)
  assert.equal(raceTurn125(true).veil,true)
  s.e.struck=true
  assert.equal(lineageDamage121(true),3)
  assert(!raceTurn125(true).veil)
 }
 start([],2,6)
 assert.equal(activeRace121(),1)
 assert.equal(lineageDamage121(false,true),0)
 assert.equal(critRate(),25)
 start([16,18,22])
 for(let lang=0;lang<5;lang++){
  L.value=lang
  assert.match(skillOf(9),/\+8.*\+5.*35.*50/)
  assert.match(skillOf(9,1),/\+7.*\+3/)
  assert.match(classHint131(2,9,true),/50%.*40%.*\+19/)
  assert.match(talentEffect(16),/35% → 50%.*25% → 40%/)
 }
 console.log('PASS dark elf opener, repeated Shadow step, magic, crit thresholds, unlock, talents and five locales')
})

run(function raceHints125(){
 L.value=1
 const guide=guideTopics119().flatMap(([,rows])=>rows).find(([key])=>key==='origins123')[2]
 assert.equal(guide.split('\n\n').length,8)
 function setup(id){
  Object.assign(s,{l:1,k:7,e:null,guard:0,dead:false,sex70:0,r:0,c:0,zone:0})
  s.identityPending129=true // synthetic race choice fixture
  if(id<6)switchRace(id)
  else switchRace(id===9?1:0,id)
  s.h=max();s.m=3;s.e={type:'wolf',full:500,h:500,round115:0}
  assert(guide.includes(skillOf(id)))
 }
 function cue(magic=false){
  const btn=new E,before=JSON.stringify(s)
  response115(btn,magic)
  assert.equal(JSON.stringify(s),before)
  const tags=btn.children.filter(item=>item.className==='raceNow125')
  assert(tags.length<=1)
  return tags[0]?.textContent||''
 }
 setup(0);assert.match(cue(),/10%/);s.e.usedMagic16=true;assert.equal(cue(),'')
 setup(1);assert.match(cue(true),/\+5/);s.e.usedMagic16=true;s.m=2
 assert.match(cue(),/\+1 MP/);s.e.refund125=true;assert.equal(cue(),'')
 setup(2);assert.equal(cue(),'');s.guard=2;assert.match(cue(),/\+8/)
 setup(3);assert.match(cue(),/\+4/);s.e.h=250;assert.match(cue(),/\+10/)
 setup(4);assert.match(cue(true),/\+3/);s.h=1
 assert.match(cue(),/\+6/);assert.match(cue(true),/\+8/)
 setup(5);assert.equal(cue(),'');s.h--;assert.match(cue(),/\+1 HP/)
 s.h=1;assert.match(cue(),/\+6 HP/)
 setup(9);assert.match(cue(true),/\+7.*÷2/);s.e.h=1;assert(!cue(true).includes('÷2'))
 s.e.struck=true;assert.match(cue(true),/\+3/)
 setup(18);assert.match(cue(true),/\+8.*−2/);s.h=1;assert.equal(cue(),'')
 console.log('PASS contextual hints for all eight races, capped healing, lethal hit, readable guide and no state changes')
})

{
 const assert=require('node:assert/strict')
 // Highest measured alpha in the unwanted top haze of each sheet.
 for(const [sheet,id,ceiling] of [[74,'moon125',139],[75,'moon125',127],[78,'wing125',52],[83,'feather125',73]]){
  const selectors=html.split('{filter:url(#'+id+')}')[0].split('}').at(-1)
  assert(selectors.includes('.person16[data-set^="'+sheet+'-"]>.body190'))
  assert(selectors.includes('.icon173[data-art^="'+sheet+'-"]>.detail182'))
  const filter=html.split('<filter id="'+id+'"')[1].split('</filter>')[0]
  const [,slope,bias]=filter.match(/feFuncA type="linear" slope="([^"]+)" intercept="([^"]+)"/)
  assert(ceiling*slope/255+Number(bias)<=0)
  assert(250*slope/255+Number(bias)>=1)
 }
 const portrait=html.split('.doll.stage72[data-lineage121] .bearer166 .figure73.person16{')[1].split('}')[0]
 assert(!portrait.includes('drop-shadow'))
 console.log('PASS translucent margins removed on four atlas sheets, solid pixels preserved and no halo on the hero')
}
