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
function chatPortrait(row){
 const face=row.children.flatMap(el=>el.className==='presence136'?el.children:[el]).find(el=>el.className==='avatar70')
 assert(face,'missing chat portrait')
 return face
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
  const btn=primary().find(el=>[...row.names,row.female].includes(el.textContent))
  assert(btn&&!btn.disabled);btn.onclick()
  assert.deepEqual(selected(),[btn.textContent]);assert(!list())
 }
 const expected=[[4,3],[3,4],[0,6],[1,7],[2,8],[0,10],[1,12],[4,14],[5,16],[5,20],[3,26],[3,35],[0,3]]
 assert.equal(races.length,6)
 assert.deepEqual(lineages121.map(x=>[x.base,x.need]),expected)
 assert.deepEqual(lineages121.filter(row=>row.primary).map(row=>row.id),[9,18])
 const {look71,chatFace176}=online67()
 art=true;L.value=1
 Object.assign(s,{k:0,l:1,sex70:0,r:0,c:0,place:'hero',e:null,dead:false,identityPending129:true})
 character70(true);assert(!list())
 assert(!find(t('orc'))&&!find(t('devil'))&&!find(t('vampire')))
 assert(find(t('close')).disabled);box.close() // synthetic preview fixture
 const topics=guideTopics119().flatMap(([,rows])=>rows)
 for(const term of ['темні ельфи','Елір','Еліра','янголи','німбом','світла']){
  assert(guideFind119(topics,term).some(([id])=>id==='origins123'),term)
 }
 const paused=lineages121.filter(row=>!row.primary)
 assert.equal(paused.length,11)
 const guide=topics.filter(([key])=>['race','origins123'].includes(key)).flat().join(' ')
 assert(!guide.includes('Інші раси'))
 for(const row of paused){
  assert(!guide.includes(row.names[1]),row.names[1]+' in handbook')
  assert(!guide.includes(row.female),row.female+' in handbook')
 }
 for(const [k,n] of [[0,3],[1,4],[2,4],[3,6],[4,6],[5,7],[6,7],[7,8],[35,8],[200,8],[350,8]]){
  s.k=k;s.identityPending129=true;character70()
  assert(!list(),'No additional race selector')
  const labels=primary().map(el=>el.textContent)
  const normal=races.filter((_,i)=>k>=unlocks[i]).map(t)
  if(k>=3)normal.push('Елір')
  if(k>=7)normal.push('Темний ельф')
  assert.equal(labels.length,n)
  assert.deepEqual(labels.sort(),normal.sort())
  const hints=walk(box).filter(el=>el.tag==='small').map(el=>el.textContent).join(' ')
  for(const row of paused)assert(!hints.includes(row.names[1]),row.names[1]+' in next unlock')
  box.close() // reset synthetic choice fixture
 }
 for(const [i,row] of lineages121.entries()){
  const {base,id,need,names,female}=row
  assert.equal(id,i+6)
  assert(!validLineage121(base,id,need-1))
  assert(!validLineage121((base+1)%6,id,need))
  if(!row.primary){
   assert(!validLineage121(base,id,need))
   assert(!validLineage121(base,id,350))
   s.k=350;s.h=max()
   const before=JSON.stringify(s)
   switchRace(base,id)
   assert.equal(JSON.stringify(s),before,'Paused race selected '+id)
   assert(!rewards75(need).includes(t('race')+' · '+names[1]),'Paused race in rewards '+id)
   continue
  }
  assert(validLineage121(base,id,need))
  s.k=need-1;s.identityPending129=true;s.h=max()-6
  switchRace(base,id);assert.notEqual(activeRace121(),id)
  character70()
  assert(!list())
  assert(!primary().some(el=>[names[1],female].includes(el.textContent)))
  box.close() // reset synthetic choice fixture
  s.k=need;s.identityPending129=true;s.h=max()-6
  assert(rewards75(need).includes(names[1]))
  character70(false,true);assert(box.open)
  assert(!list())
  const prev=activeRace121()
  choice(id);assert.equal(activeRace121(),prev)
  press(text70('f'))
  assert(find(description71(base,s.c,1,id)))
  assert.deepEqual(selected(),[female])
  assert(find(row.lore[1]))
  assert(find(skillOf(id)));assert.equal(walk(box).find(e=>e.className==='avatar70').dataset.lineage121,String(id))
  if(id===9){
   const old=s.c
   press(t(classes[2]))
   assert(find(skillOf(9,2))&&find(classHint131(2,9)))
   assert.equal(s.c,old,'draft class must not change the hero before save')
   press(t(classes[1]));assert(find(skillOf(9,1)))
   press(t(classes[old]))
  }
  press(text70('save'));assert(!box.open)
  assert.equal(activeRace121(),id);assert.equal(s.r,base);assert.equal(max()-s.h,6)
  assert.equal(JSON.parse(storage.road13).lineage121,id)
  assert.equal(look71().lineage121,id);assert.equal(look71().race,base)
  const chat=new E()
  chatFace176(chat,look71(),'Рута');assert.equal(chatPortrait(chat).dataset.lineage121,String(id))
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
  character70();assert(!list())
  assert.deepEqual(selected(),[female])
  assert(find(female).disabled);box.close();s.identityPending129=true;character70()
  press(t(races[base]));press(text70('save'))
  assert.equal(activeRace121(),base);assert(!('lineage121' in s))
  assert(!('lineage121' in look71()));assert.equal(max()-s.h,6)
 }
 s.k=35;s.h=max();s.identityPending129=true
 character70()
 choice(9);press(t('elf'));assert.equal(walk(box).find(el=>el.className==='lore123').textContent,raceLore125(1))
 choice(18);assert.deepEqual(selected(),['Еліра'])
 press(text70('m'));assert.deepEqual(selected(),['Елір'])
 assert(find(t('close')).disabled);box.close();assert(!('lineage121' in s))
 const old=s.r
 for(const id of ['17','18',-1,0,18,19,{},true,NaN]){switchRace(3,id);assert(!('lineage121' in s))}
 for(const r of [-1,6,'3',null]){switchRace(r);assert.equal(s.r,old)}
 s.l=5;s.identityPending129=false;switchRace(1,9);assert(!('lineage121' in s));s.l=1;s.identityPending129=true;switchRace(1,9);assert.equal(s.lineage121,9);s.identityPending129=false
 s.l=6;switchRace(0,18);assert.equal(s.lineage121,9)
 character70();assert(!list());assert.equal(primary().length,1);assert(find(raceName121(s.r,s.lineage121,s.sex70)).disabled);press(t('close'))
 s.l=1;s.dead=true;switchRace(1);assert.equal(s.lineage121,9)
 s.dead=false;s.e={};switchRace(1);assert.equal(s.lineage121,9);s.e=null
 let sent
 s.identityPending129=true;guard79=true;send79=(cmd,payload)=>sent={cmd,...payload}
 character70();choice(9);press(text70('save'))
 assert.equal(sent.cmd,'identity');assert.equal(sent.identity.r,1);assert.equal(sent.identity.lineage121,9)
 choice(18);press(text70('save'))
 assert.equal(sent.identity.r,0);assert.equal(sent.identity.lineage121,18)
 assert.equal(s.lineage121,9)
 press(t('orc'));press(text70('save'));assert.equal(sent.identity.lineage121,null)
 box.close()
 s.r=0;s.lineage121=18
 character70();press(t('human'));press(text70('save'));assert.equal(sent.identity.lineage121,null)
 box.close();guard79=false
 art=false
 for(const k of [0,2,3,5,7,35,200]){
  s.k=k;actions.replaceChildren();optionsRace()
  const ids=actions.children.map(el=>el.dataset.id).filter(id=>races.includes(id)||id?.startsWith('lineage121_'))
  assert.deepEqual(ids,[]) // no direct race/class actions outside the modal
  assert(!walk(actions).some(el=>el.tag==='select'))
 }
 assert(!actions.children.some(el=>el.dataset.id==='lineage121_18'))
 console.log('PASS 8 races only, no selector, thresholds, preview, save, profiles, chat, online identity and text controls')
})
run(function victoryMessages124(){
 Math.random=()=>.99;L.value=1
 const seed=JSON.stringify(s)
 for(const row of lineages121){
  s=JSON.parse(seed)
  Object.assign(s,{k:row.need-1,l:15,x:120,h:80,zone:4,beacons:4,place:'wild',sex70:0,turns:4,e:{b:true,h:1,type:'ogre'}})
  hit()
  assert.equal(s.k,row.need)
  const unlock=t('birth')+' — '+row.names[1]
  assert.equal(s.detail.includes(unlock),!!row.primary,unlock)
 }
 console.log('PASS dragon victories announce only active race unlocks')
})
run(function abilities(){
 Math.random=()=>.99
 const seed=JSON.stringify(s)
 function prepare(id,foe={}){
  s=JSON.parse(seed)
  Object.assign(s,{k:35,l:1,r:0,c:0,w:0,a:0,h:35,x:0,g:0,e:null,zone:0,dead:false,guard:0})
  s.identityPending129=true // synthetic race-choice fixture
  if(id<6)switchRace(id)
  else switchRace(lineages121[id-6].base,id)
  s.l=8;s.h=max()-10;s.e={type:'wolf',h:500,full:500,round115:0,...foe}
  assert.equal(activeRace121(),id)
 }
 prepare(0)
 const hp=max(),plain=strikeBase(false),fire=strikeBase(true)
 const delta=(i,basic,magic)=>{prepare(i);assert.equal(strikeBase(false)-plain,basic);assert.equal(strikeBase(true)-fire,magic)}
 delta(1,0,5);delta(2,0,0);assert.equal(max(),hp+10)
 delta(3,4,0);delta(4,0,3);s.h=2;assert.equal(lineageDamage121(true),8)
 delta(5,0,0)
 delta(9,0,7);s.e.struck=true;assert.equal(strikeBase(true),fire+3)
 delta(18,0,8);assert.equal(max(),hp)
 for(const id of [4,18]){
  prepare(id);s.l=7
  assert.equal(max()%2,0)
  const baseline=strikeBase(true)-lineageDamage121(true)
  for(const offset of [-1,0,1]){
   s.h=max()/2+offset
   const expected=(id===18)===(offset>0)?8:3
   assert.equal(strikeBase(true),baseline+expected)
   assert.equal(lineageDamage121(false),id===4&&offset<=0?6:0)
  }
 }
 for(const [id,heal] of [[5,3],[9,0],[18,0]]){
  prepare(id);const before=s.h
  const prediction=forecast115(false,false)
  assert.equal(s.h,before)
  hit();assert.equal(s.h,before+heal-prediction.hi)
 }
 function kill(id){prepare(id,{h:1,ambush:true});hit();assert.equal(s.e,null);return [s.g,s.x]}
 const [gold,xp]=kill(1)
 assert(kill(0)[1]>xp)
 for(const id of [9,18])assert.deepEqual(kill(id),[gold,xp])
 console.log('PASS passive effects, hit forecasts, HP, XP, gold and replacement of base bonuses')
})
for(const r of [0,1,2,3,4,5])run(function legacy(){
 assert.equal(activeRace121(),initial.r);assert(!('lineage121' in s))
},{r,k:35,l:1})
for(const [r,k,lineage121] of [[1,7,9],[0,3,18]]){
 run(function restored(){assert.equal(activeRace121(),initial.lineage121)},{r,k,l:1,lineage121})
}
for(const initial of [{r:0,k:2,lineage121:18},{r:4,k:3,lineage121:18},{r:0,k:4,lineage121:19},{r:3,k:34,lineage121:17},{r:4,k:40,lineage121:17},{r:2,k:15,lineage121:'10'}]){
 run(function invalid(){assert.equal(activeRace121(),initial.r);assert(!('lineage121' in s));assert(!('pausedLineage124' in s))},initial)
}
console.log('PASS six legacy saves, valid lineage save, mismatched, locked and malformed saves')

// Old saves retain the original numeric choice privately. Public profiles show the family.
for(const [id,r,k] of [[6,4,3],[7,3,4],[8,0,6],[10,2,8],[11,0,10],[12,1,12],[13,4,14],[14,5,16],[15,5,20],[16,3,26],[17,3,35]]){
 run(function paused124(){
  L.value=1;art=true;motion=false
  const {look71,chatFace176}=online67()
  const {lineage121:id,r,k,sex70:sex,c:job}=initial,rank=rankFromWins77(k)
  const checkState=state=>{
   assert.equal(state.pausedLineage124,id)
   assert(!('lineage121' in state))
   for(const key of ['r','k','l','x','g','sex70','name70','c'])assert.equal(state[key],initial[key],key)
  }
  checkState(s)
  // The old giant had +18 HP. Preserve ordinary health and clamp excess to the family cap.
  assert.equal(s.h,Math.min(initial.h,max()))
  assert.equal(activeRace121(),r)
  assert.equal(skillOf(activeRace121()),skillOf(r))
  normalizeLineage121();checkState(s)
  openPage('hero');saveRoads();checkState(JSON.parse(storage.road13))
  const own=look71()
  assert.equal(own.race,r)
  assert(!('lineage121' in own)&&!('pausedLineage124' in own))
  const hero=actions.children.find(el=>el.dataset.id==='character70')
  assert.equal(hero.firstChild.dataset.lineage121,undefined)
  assert(!actions.parts.join('').includes('data-lineage121="'+id+'"'))
  const plain=description71(r,job,sex)
  assert.equal(description71(r,job,sex,id),plain)
  assert.equal(raceName121(r,id,sex),raceName121(r,undefined,sex))
  const base=costume16(r,sex,rank,job)
  assert.equal(hero.firstChild.style.backgroundImage,base.image)
  // Simulate another viewer receiving a pre-update profile or chat record.
  Object.assign(s,{l:1,k:35,sex70:1-sex,c:(job+1)%3,identityPending129:true})
  switchRace(0,18)
  assert.equal(activeRace121(),18);assert(!('pausedLineage124' in s))
  const chat=new E()
  chatFace176(chat,{...own,lineage121:id},'Рута')
  assert.equal(chatPortrait(chat).dataset.lineage121,undefined)
  assert.equal(chatPortrait(chat).style.backgroundImage,base.image)
  assert.equal(description71(r,job,sex,id),plain)
  const portrait=lineage=>doll71(r,sex,0,0,rank,job,1,0,1,k,lineage)
  assert.equal(portrait(id),portrait(undefined))
  assert(!portrait(id).includes('data-lineage121='))
 },{lineage121:id,r,k,l:6,x:7,h:id===16?156:20,g:701,c:id%3,sex70:id%2,name70:'Рута'})
}
console.log('PASS all 11 paused save migrations, retained progress and base appearance for own and legacy visitor profiles')

run(function portraits123(){
 L.value=1;art=true;motion=false
 const races123=[
  {id:9,r:1,starts:[7,8,10,12,14,17,18,19,20,23,26,29]},
  {id:18,r:0,starts:[3,5,8,10,14,17,18,19,20,23,26,29]}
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
   const sky=tier===29?'':String(climate())
   assert.equal(String(camp.dataset.sky),sky,where+' visit weather')
   assert(view.includes('data-sky="'+sky+'"'),where+' portrait weather')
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
    checkFace(chatPortrait(chat),m,where+' chat')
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
   assert.equal(new Set(known).size,12,'twelve looks per sex, class and race')
  }
 }
 assert.equal(frames.size,144)
 assert.equal(crops.size,144)
 assert.equal(homes.size,60)
 console.log('PASS Elir and dark elf, 144 distinct portrait frames, exact rank changes, 60 homes, equipment, own and visiting profiles')
})
