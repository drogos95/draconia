// Run with node test.cjs (Node 24). No network or actual player data.
const fs=require('node:fs')
const game=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub="const assert=require('assert')\nclass E{\nsetAttribute(){}\nconstructor(){this.dataset={};this.style={setProperty(){}};this.children=[]}\nappend(...a){this.children.push(...a)}\nreplaceChildren(){this.parts=[];this.children=[]}\nset innerHTML(h){this.html=h;this.children=[];if(h.startsWith('<div><h3>'))this.children=[new E,new E]}\nget innerHTML(){return this.html||''}\nget firstChild(){return this.children[0]}\nget lastChild(){return this.children.at(-1)}\ninsertAdjacentHTML(pos,h){(this.parts??=[]).push(h);if(h.includes('undefined'))throw Error(h)}\n}\nconst store={},localStorage={setItem(){}},document={getElementById:id=>store[id]??=new E,createElement:()=>new E,documentElement:{dataset:{}},querySelector:k=>store[k]??=new E},scrollTo=()=>{},setInterval=()=>{}\nconst window={matchMedia:()=>({matches:true})}\n"
function test(scenario){new Function('require',stub+'\n'+game+'\n;('+scenario.toString()+')()')(require)}
test(function trophies(){
;L.value=1;motion=false;Math.random=()=>.5
const btn=id=>actions.children.find(e=>e.dataset.id===id)
const tap=id=>{let e=btn(id);assert(e&&!e.disabled,id);e.onclick()}
Object.assign(s,{q:11,k:0,x:0,l:1,r:0,e:{h:1,type:'wolf',full:10}})
hit();assert.equal(s.x,14);assert.equal(s.loot[0],1);assert(s.detail.includes('Ікло'))
let before=s.g;openPage('tasks');tap('quest');assert.equal(s.g,before+100);assert.equal(s.q,2)
openPage('bag');tap('relic0');assert.equal(boost(0),1)
s.e={type:'wolf',h:100};let hp=s.h;hit();assert.equal(s.e.h,86);s.e=null
for(let i=0;i<5;i++)takeLoot('wolf',false)
assert.equal(s.loot[1],1)
for(let i=0;i<5;i++)takeLoot('wolf',false)
assert.equal(s.shards,1)
s.loot.fill(1);s.g=1000;s.shards=12
for(let lang=0;lang<5;lang++){L.value=lang;openPage('bag');openPage('forge');assert(btn('refine7'))}
L.value=1;openPage('bag');tap('relic2');tap('relic6');assert.equal(max(),44);assert(btn('relic1').disabled)
s.h=max();tap('relic6');assert.equal(s.h,40);tap('relic5')
openPage('forge');s.jobs=4;s.smith=0;tap('work');assert.equal(s.g,1007)
tap('refine0');tap('refine0');assert(btn('refine0').disabled)
s.e={b:true,h:200,type:'ogre',phase:2,full:200};render();assert($('notice').textContent.includes('повітря'))
tap('shield');tap('attack');assert.equal(s.guard,1);assert(!danger())
s.e.h=1;tap('attack');assert.equal(s.scales,1);assert.equal(s.q,2);assert(freeRace());assert.equal(s.worn.length,3)
openPage('hero');tap(classes[1]);assert.equal(s.c,1)
s.g=500;openPage('forge');tap('refine0');assert.equal(boost(0),4);assert.equal(s.scales,0);assert.equal(s.shards,0);assert.equal(s.g,185)
assert(btn('refine0').disabled);s.tav=1;s.rate=5;let chance=visitChance();s.rate=15;assert(visitChance()<chance)
console.log('PASS loot, duplicates, equip limit, health clamp, forge, scale, breath, quest, class, tavern')
})
test(function campaign(){
;let state=1783;Math.random=()=>((state=state*16807%2147483647)/2147483647)
let now=Date.now();Date.now=()=>now;motion=false;L.value=1
let spent=0,healed=0,days=0,duels=0,walks=0,hits=0,gearcount=0,minHP=1,banked=0
function tap(k){const el=actions.children.find(a=>a.dataset.id===k);if(!el||el.disabled)throw Error([k,s.place,s.k,s.l,s.h,s.g,s.turns]);el.onclick()}
function rest(){if(s.h<max()||s.m<3){openPage('tavern');tap('royal');healed++}}
function combat(){let i=0;while(s.e){tap(s.m?'fire':'attack');hits++;if(s.dead)throw Error("dead "+s.k);if(s.e)minHP=Math.min(s.h/max(),minHP);assert(++i<50)}}
function nextDay(){if(s.turns===0){now+=period;days++;render()}}
openPage('tavern');tap('own')
for(let k=0;k<200;k++){
 assert(s.k===k)
 openPage('market');tap('armor'); if(s.g>=25)tap('shop')
 while(s.l<15){
 nextDay()
 if(s.q>=5){openPage('tasks');tap('quest')}
 if(s.g<20){openPage('forge');if(s.jobs>0)tap('work');if(s.cash>=10){openPage('tavern');tap('collect')}}
 if(s.g>=65&&!s.w){openPage('market');tap('shop')}
 rest()
 if(ready()){openPage('yard');tap('duel');duels++}
 else{openPage('wild');tap('forest');walks++}
 combat()
 }
 nextDay();rest();openPage('market')
 while(s.w<allowedTier()&&s.g>=25*(s.w+1))tap('shop')
 while(s.a<allowedTier()&&s.g>=20*(s.a+1))tap('armor')
 openPage('travel');actions.children[0].children[0].children[4].onclick();actions.children[0].children[1].children[0].onclick();openPage('wild');tap('dragon');combat()
}
console.log({k:s.k,rank:ranks[1][rankIndex()],walks,healed,duels,hits,days,minHP,cash:s.cash,renown:s.renown})

assert.equal(s.k,200)
})
