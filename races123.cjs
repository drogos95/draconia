// node races123.cjs [path/to/game.html] — local checks only, no network or user data.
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
 const primary=()=>walk(box).find(el=>el.className?.split(' ').includes('races123')).children
 const selected=()=>primary().filter(el=>el['aria-pressed']==='true').map(el=>el.textContent)
 const choice=id=>{
  const row=lineages121[id-6]
  if(id===9||id===18){
   const btn=primary().find(el=>[...row.names,row.female].includes(el.textContent))
   assert(btn&&!btn.disabled);btn.onclick()
   assert.deepEqual(selected(),[btn.textContent]);assert.equal(list().value,'')
  }else{
   const el=list();el.value=String(id);el.onchange()
   assert.deepEqual(selected(),[]);assert.equal(el.dataset.active,'yes')
  }
 }
 const expected=[[4,3],[3,4],[0,6],[1,7],[2,8],[0,10],[1,12],[4,14],[5,16],[5,20],[3,26],[3,35],[0,3]]
 assert.equal(races.length,6)
 assert.deepEqual(lineages121.map(x=>[x.base,x.need]),expected)
 assert.deepEqual(lineages121.filter(row=>row.primary).map(row=>row.id),[9,18])
 const {look71,chatFace176}=online67()
 art=true;L.value=1
 Object.assign(s,{k:0,l:1,sex70:0,r:0,c:0,place:'hero',e:null,dead:false})
 character70(true);assert(!list())
 assert(!find(t('orc'))&&!find(t('devil'))&&!find(t('vampire')))
 press(text70('later'))
 const topics=guideTopics119().flatMap(([,rows])=>rows)
 for(const term of ['темні ельфи','Елір','Еліра','янголи','німбом','світла']){
  assert(guideFind119(topics,term).some(([id])=>id==='origins123'),term)
 }
 for(const [k,n,other] of [[0,3,0],[1,4,0],[2,4,0],[3,6,1],[4,6,2],[5,7,2],[6,7,3],[7,8,3],[35,8,11]]){
  s.k=k;character70()
  assert.equal(primary().length,n)
  assert.equal((list()?.children.length??1)-1,other)
  const labels=primary().map(el=>el.textContent)
  assert.equal(labels.includes('Елір'),k>=3)
  assert.equal(labels.includes('Темний ельф'),k>=7)
  if(list()){
   const options=list().children.slice(1).map(el=>el.textContent)
   assert.equal(new Set([...options,...labels]).size,n+other)
   assert(!list().children.some(el=>['9','18'].includes(el.value)))
  }
  press(t('close'))
 }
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
  assert(!primary().some(el=>[names[1],female].includes(el.textContent)))
  press(t('close'))
  s.k=need;s.h=max()-6
  assert(rewards75(need).includes(names[1]))
  character70(false,true);assert(box.open)
  assert.equal(list().children.length,1+lineages121.filter(v=>v.need<=need&&!v.primary).length)
  const prev=activeRace121()
  choice(id);assert.equal(activeRace121(),prev)
  press(text70('f'))
  assert(find(description71(base,s.c,1,id)))
  if(row.primary){
   assert.deepEqual(selected(),[female])
   assert(find(row.lore[1]))
  }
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
  character70();assert.equal(list().value,row.primary?'':String(id))
  assert.deepEqual(selected(),row.primary?[female]:[])
  press(t(races[base]));press(text70('save'))
  assert.equal(activeRace121(),base);assert(!('lineage121' in s))
  assert(!('lineage121' in look71()));assert.equal(max()-s.h,6)
 }
 s.k=35;s.h=max()
 character70()
 choice(9);choice(8);assert.equal(walk(box).find(el=>el.className==='lore123').textContent,'')
 choice(18);assert.deepEqual(selected(),['Еліра'])
 press(text70('m'));assert.deepEqual(selected(),['Елір'])
 press(t('close'));assert(!('lineage121' in s))
 const old=s.r
 for(const id of ['17','18',-1,0,18,19,{},true,NaN]){switchRace(3,id);assert(!('lineage121' in s))}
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
 choice(9);press(text70('save'))
 assert.equal(sent.identity.r,1);assert.equal(sent.identity.lineage121,9)
 choice(18);press(text70('save'))
 assert.equal(sent.identity.r,0);assert.equal(sent.identity.lineage121,18)
 assert.equal(s.lineage121,17)
 press(t('orc'));press(text70('save'));assert(!('lineage121' in sent.identity))
 box.close()
 s.r=0;s.lineage121=18
 character70();press(t('human'));press(text70('save'));assert.equal(sent.identity.lineage121,null)
 box.close();guard79=false;s.r=3;s.lineage121=17
 art=false;actions.replaceChildren();optionsRace()
 assert.equal(actions.children.filter(el=>el.dataset.id?.startsWith('lineage121_')).length,13)
 assert.equal(actions.children.find(el=>el.dataset.id==='lineage121_17').className,'on')
 console.log('PASS 19 races (8 primary, 11 additional), unlocks, preview, offline save, profiles, chat, online identity, fallback controls')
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
 delta(18,0,8);assert.equal(max(),hp)
 for(const id of [4,18]){
  prepare(id);s.l=7
  assert.equal(max()%2,0)
  const baseline=strikeBase(true)-lineageDamage121(true)
  for(const offset of [-1,0,1]){
   s.h=max()/2+offset
   const expected=(id===18)===(offset>0)?8:3
   assert.equal(strikeBase(true),baseline+expected)
   assert.equal(lineageDamage121(false),0)
  }
 }
 for(const [id,heal] of [[5,3],[7,1],[12,2],[14,0],[15,0]]){
  prepare(id);const before=s.h
  const prediction=forecast115(false,false)
  assert.equal(s.h,before)
  hit();assert.equal(s.h,before+heal-prediction.hi)
 }
 function kill(id){prepare(id,{h:1,ambush:true});hit();assert.equal(s.e,null);return [s.g,s.x]}
 const [gold,xp]=kill(1)
 assert.deepEqual(kill(10),[gold+5,xp+1])
 for(const id of [8,11,18])assert.deepEqual(kill(id),[gold,xp])
 console.log('PASS passive effects, hit forecasts, HP, XP, gold and replacement of base bonuses')
})
for(const r of [0,1,2,3,4,5])run(function legacy(){
 assert.equal(activeRace121(),initial.r);assert(!('lineage121' in s))
},{r,k:35,l:1})
for(const [r,k,lineage121] of [[1,7,9],[3,35,17],[0,3,18]]){
 run(function restored(){assert.equal(activeRace121(),initial.lineage121)},{r,k,l:1,lineage121})
}
for(const initial of [{r:0,k:2,lineage121:18},{r:4,k:3,lineage121:18},{r:0,k:4,lineage121:19},{r:3,k:34,lineage121:17},{r:4,k:40,lineage121:17},{r:2,k:15,lineage121:'10'}]){
 run(function invalid(){assert.equal(activeRace121(),initial.r);assert(!('lineage121' in s))},initial)
}
console.log('PASS six legacy saves, valid lineage save, mismatched, locked and malformed saves')

run(function portraits123(){
 L.value=1;art=true;motion=false
 const races123=[
  {id:9,r:1,starts:[7,8,10,12,14,16,19,23,26,29]},
  {id:18,r:0,starts:[3,5,8,10,13,16,19,23,26,29]}
 ]
 const frames=new Set(),crops=new Set(),homes=new Set()
 const {look71,chatFace176}=online67()
 const key=m=>m.sheet+'-'+m.frame
 function checkFace(el,m,where){
  assert.equal(el.style.backgroundImage,m.image,where)
  assert.equal(el.dataset.portrait76,'hd'+m.sheet+'_'+m.frame,where)
  const [x,y]=el.style.backgroundPosition.split(' ').map(parseFloat)
  assert.equal(Math.round(x*(m.W-m.d)/100),m.l,where)
  assert.equal(Math.round(y*(m.H-m.d)/100),m.t,where)
 }
 function checkScene(markup,[image,size,point],where){
  for(const token of ['--scene72:'+image,'--scale15:'+size,'--point72:'+point])assert(markup.includes(token),where+' '+token)
  assert(!/NaN|undefined|Infinity/.test(markup),where)
 }
 function setViewer(row,sex,job,rank){
  Object.assign(s,{r:row.r,lineage121:row.id,sex70:sex,c:job,k:milestones[rank],l:1,a:0,w:0,dead:false,e:null})
  s.h=max()
 }
 for(const row of races123){
  const {r,id,starts}=row,other=races123.find(peer=>peer.id!==id)
  setViewer(other,1,2,29)
  for(let tier=0;tier<30;tier++){
   const where='home '+id+' / '+tier
   const home=stage118(tier),shot=homeScene118(r,tier,id)
   assert.equal(shot.length,3,where)
   assert(shot.every(v=>typeof v==='string'&&v.length>0),where)
   assert.notDeepEqual(shot,homeScene118(r,tier),where)
   homes.add(shot.join('|'))
   const view=doll71(r,0,0,0,29,0,home,0,tier,milestones[29],id)
   checkScene(view,shot,where)
   const camp=new E(),vars={}
   camp.style.setProperty=(name,value)=>vars[name]=value
   campPic15(camp,r,home,29,tier,id)
   assert.deepEqual([camp.style.backgroundImage,vars['--scale15'],vars['--point72']],shot,where)
  }
  for(let job=0;job<3;job++)for(let sex=0;sex<2;sex++){
   const known=[]
   for(let rank=starts[0];rank<30;rank++){
    const where='lineage '+id+' / class '+job+' / sex '+sex+' / rank '+rank
    const stage=starts.filter(n=>rank>=n).length-1
    setViewer(other,1-sex,(job+1)%3,rank===29?8:29)
    const m=costume16(r,sex,rank,job,id)
    assert.notEqual(m.image,costume16(r,sex,rank,job).image,where+' uses a base portrait')
    assert(m.d>0&&m.l>=0&&m.t>=0&&m.l+m.d<=m.W&&m.t+m.d<=m.H,where+' face bounds')
    assert(m.w>0&&m.h>0&&m.x>=0&&m.y>=0&&m.x+m.w<=m.W&&m.y+m.h<=m.H,where+' figure bounds')
    if(rank===starts[stage])known.push(key(m))
    assert.equal(key(m),known[stage],where+' frame changed between milestones')
    frames.add(key(m));crops.add([m.image,m.x,m.y,m.w,m.h].join('|'))
    const face=new E()
    face70(face,r,sex,rank,job,0,0,id)
    checkFace(face,m,where+' visitor')
    const chat=new E()
    chatFace176(chat,{race:r,sex,wins:milestones[rank],job,lineage121:id},'Рута')
    checkFace(chat.firstChild,m,where+' chat')
    const outfit=sprite('a',0,r,sex,rank,job,id),item=sprite('w',0,r,sex,rank,job,id)
    assert(outfit.includes(m.image)&&outfit.includes('data-set="'+key(m)+'"'),where+' visitor outfit')
    assert(item.includes(m.image)&&!/(NaN|undefined|Infinity)/.test(item),where+' visitor item')
    const peer=doll71(r,sex,0,0,rank,job,stage118(rank),0,rank,milestones[rank],id)
    assert(peer.includes(outfit),where+' visitor figure')
    checkScene(peer,homeScene118(r,rank,id),where+' visitor home')
    if(rank!==starts[stage])continue
    setViewer(row,sex,job,rank)
    assert.equal(sprite('a',0),outfit,where+' own outfit')
    assert.equal(sprite('w',0),item,where+' own item')
    assert(productIcon('a',0).includes(outfit)&&productIcon('w',0).includes(item),where+' shop')
    openPage('hero')
    const card=actions.children.find(el=>el.dataset.id==='character70')
    checkFace(card.firstChild,m,where+' own card')
    const own=actions.parts.join('')
    assert(own.includes(outfit),where+' own figure')
    checkScene(own,homeScene118(r,homeTier118(),id),where+' own home')
    assert.equal(look71().lineage121,id,where)
    // A visitor with the same family and no lineage must keep the original art.
    const plain=doll71(r,sex,0,0,rank,job,stage118(rank),0,rank,milestones[rank])
    assert(!plain.includes(m.image),where+' viewer leaked into another profile')
    face70(face,r,sex,rank,job,0,0)
    checkFace(face,costume16(r,sex,rank,job),where+' base visitor')
    assert.equal(face.dataset.lineage121,undefined)
   }
   assert.equal(new Set(known).size,10,'ten looks per sex, class and race')
  }
 }
 assert.equal(frames.size,120)
 assert.equal(crops.size,120)
 assert.equal(homes.size,60)
 console.log('PASS Elir and dark elf, 120 distinct portrait frames, exact rank changes, 60 homes, equipment, own and visiting profiles')
})
