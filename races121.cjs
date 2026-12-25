// node races121.cjs [path/to/game.html] — local checks only, no network or user data.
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
run(function picker(){
 const box=$('create70')
 box.showModal=()=>box.open=true
 box.close=()=>box.open=false
 const walk=node=>node.children.flatMap(e=>[e,...walk(e)])
 const find=(v,root=box)=>walk(root).find(el=>el.textContent===v)
 const press=v=>{const el=find(v);assert(el&&!el.disabled&&el.onclick,v);el.onclick()}
 const list=()=>walk(box).find(el=>el.tag==='select')
 const choice=id=>{const el=list();el.value=String(id);el.onchange()}
 const expected=[[4,3],[3,4],[0,6],[1,7],[2,8],[0,10],[1,12],[4,14],[5,16],[5,20],[3,26],[3,35]]
 assert.equal(races.length,6)
 assert.deepEqual(lineages121.map(x=>[x.base,x.need]),expected)
 const {look71,chatFace176}=online67()
 art=true;L.value=1
 Object.assign(s,{k:0,l:1,sex70:0,r:0,c:0,place:'hero',e:null,dead:false})
 character70(true);assert(!list())
 assert(!find(t('orc'))&&!find(t('devil'))&&!find(t('vampire')))
 press(text70('later'))
 for(const [i,row] of lineages121.entries()){
  const {base,id,need,names,female}=row
  assert.equal(id,i+6)
  assert(!validLineage121(base,id,need-1))
  assert(!validLineage121((base+1)%6,id,need))
  assert(validLineage121(base,id,need))
  s.k=need-1;s.h=max()-6
  switchRace(base,id);assert.notEqual(activeRace121(),id)
  character70()
  assert(!list()?.children.some(el=>el.value===String(id)))
  press(t('close'))
  s.k=need;s.h=max()-6
  assert(rewards75(need).includes(names[1]))
  character70(false,true);assert(box.open)
  assert.equal(list().children.length,i+2)
  const prev=activeRace121()
  choice(id);assert.equal(activeRace121(),prev)
  press(text70('f'))
  assert(find(description71(base,s.c,1,id)))
  assert(find(skillOf(id)));assert.equal(walk(box).find(e=>e.className==='avatar70').dataset.lineage121,String(id))
  press(text70('save'));assert(!box.open)
  assert.equal(activeRace121(),id);assert.equal(s.r,base);assert.equal(max()-s.h,6)
  assert.equal(JSON.parse(storage.road13).lineage121,id)
  assert.equal(look71().lineage121,id);assert.equal(look71().race,base)
  const chat=new E()
  chatFace176(chat,look71(),'Рута');assert.equal(chat.firstChild.dataset.lineage121,String(id))
  assert(find(skillOf(id),actions))
  for(let lang=0;lang<5;lang++){
   L.value=lang
   assert.equal(raceName121(base,id,0),names[lang])
   assert.equal(raceName121(base,id,1),lang===1?female:names[lang])
   assert(skillOf(id)&&description71(base,0,0,id).includes(names[lang]))
   for(const sex of [0,1])for(const job of [0,1,2]){
    const panel=doll71(base,sex,1,1,rankIndex(),job,1,0,1,need,id)
    assert(panel.includes('data-lineage121="'+id+'"'))
    assert(panel.includes(raceName121(base,id,sex))&&!panel.includes('undefined'))
   }
  }
  L.value=1
  character70();assert.equal(list().value,String(id))
  press(t(races[base]));press(text70('save'))
  assert.equal(activeRace121(),base);assert(!('lineage121' in s))
  assert(!('lineage121' in look71()));assert.equal(max()-s.h,6)
 }
 const old=s.r
 for(const id of ['17',-1,0,18,{},true,NaN]){switchRace(3,id);assert(!('lineage121' in s))}
 for(const r of [-1,6,'3',null]){switchRace(r);assert.equal(s.r,old)}
 s.l=5;switchRace(3,17);assert.equal(s.lineage121,17)
 s.l=6;switchRace(3,16);assert.equal(s.lineage121,17)
 character70();assert(!list());assert(find(raceName121(s.r,s.lineage121,s.sex70)).disabled);press(t('close'))
 s.l=1;s.dead=true;switchRace(3);assert.equal(s.lineage121,17)
 s.dead=false;s.e={};switchRace(3);assert.equal(s.lineage121,17);s.e=null
 let sent
 guard79=true;send79=(cmd,payload)=>sent={cmd,...payload}
 character70();choice(8);press(text70('save'))
 assert.equal(sent.cmd,'identity');assert.equal(sent.identity.r,0);assert.equal(sent.identity.lineage121,8)
 assert.equal(s.lineage121,17)
 press(t('orc'));press(text70('save'));assert(!('lineage121' in sent.identity))
 box.close();guard79=false
 art=false;actions.replaceChildren();optionsRace()
 assert.equal(actions.children.filter(el=>el.dataset.id?.startsWith('lineage121_')).length,12)
 assert.equal(actions.children.find(el=>el.dataset.id==='lineage121_17').className,'on')
 console.log('PASS 18 races, unlocks, preview, offline save, profiles, chat, online identity, fallback controls')
})
run(function abilities(){
 Math.random=()=>.99
 const seed=JSON.stringify(s)
 function prepare(id,foe={}){
  s=JSON.parse(seed)
  Object.assign(s,{k:35,l:1,r:0,c:0,w:0,a:0,h:35,x:0,g:0,e:null,zone:0,dead:false,guard:0})
  if(id<6)switchRace(id)
  else switchRace(lineages121[id-6].base,id)
  s.l=8;s.h=max()-10;s.e={type:'wolf',h:500,full:500,round115:0,...foe}
  assert.equal(activeRace121(),id)
 }
 prepare(0)
 const hp=max(),plain=strikeBase(false),fire=strikeBase(true),counter=counterRoll115(null,false,false,3)
 const delta=(i,basic,magic)=>{prepare(i);assert.equal(strikeBase(false)-plain,basic);assert.equal(strikeBase(true)-fire,magic)}
 delta(1,0,5);delta(2,0,0);assert.equal(max(),hp+10)
 delta(3,4,0);delta(4,0,3);s.h=2;assert.equal(lineageDamage121(true),8)
 delta(5,0,0);delta(6,8,8);s.e.struck=true;assert.equal(strikeBase(false),plain)
 delta(7,0,0);assert.equal(max(),hp+8)
 delta(8,0,0);assert.equal(max(),hp+5);s.guard=1;assert.equal(strikeBase(false),plain+6)
 delta(9,0,7);s.e.struck=true;assert.equal(strikeBase(true),fire+3)
 delta(10,0,0);assert.equal(max(),hp)
 delta(11,2,0);s.h=2;assert.equal(strikeBase(false),plain+8)
 delta(12,0,4);delta(13,2,0);assert.equal(counterRoll115(null,false,false,3),counter-1)
 delta(14,2,2);s.e.h=250;assert.equal(strikeBase(false),plain+6)
 delta(15,3,0);s.e.deep=true;assert.equal(lineageDamage121(false),5);assert.equal(lineageDamage121(true),5)
 delta(16,1,1);assert.equal(max(),hp+18)
 delta(17,3,3);s.e.b=true;assert.equal(lineageDamage121(false),8)
 for(const [id,heal] of [[5,3],[7,1],[12,2],[14,0],[15,0]]){
  prepare(id);const before=s.h
  const prediction=forecast115(false,false)
  assert.equal(s.h,before)
  hit();assert.equal(s.h,before+heal-prediction.hi)
 }
 function kill(id){prepare(id,{h:1,ambush:true});hit();assert.equal(s.e,null);return [s.g,s.x]}
 const [gold,xp]=kill(1)
 assert.deepEqual(kill(10),[gold+5,xp+1])
 assert.deepEqual(kill(8),[gold,xp]);assert.deepEqual(kill(11),[gold,xp])
 console.log('PASS passive effects, hit forecasts, HP, XP, gold and replacement of base bonuses')
})
for(const r of [0,1,2,3,4,5])run(function legacy(){
 assert.equal(activeRace121(),initial.r);assert(!('lineage121' in s))
},{r,k:35,l:1})
run(function restored(){assert.equal(activeRace121(),17)},{r:3,k:35,l:1,lineage121:17})
for(const initial of [{r:3,k:34,lineage121:17},{r:4,k:40,lineage121:17},{r:2,k:15,lineage121:'10'}]){
 run(function invalid(){assert.equal(activeRace121(),initial.r);assert(!('lineage121' in s))},initial)
}
console.log('PASS six legacy saves, valid lineage save, mismatched, locked and malformed saves')
