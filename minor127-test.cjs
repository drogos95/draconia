// node minor127-test.cjs [game.html] — pure UI and server replay tests.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):read('game.html')
const game=html.split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const source=read('online/guard/head.js.txt')+game.slice(0,game.indexOf('// Optional device session'))+
 game.slice(game.lastIndexOf('loadResidents();init66();'),game.lastIndexOf('render();setInterval(tick'))+'\n'+read('online/guard/tail.js.txt')
const step=new Function(source.replace('export function','function')+';return step79')()
const initial=step(null,{cmd:''})
assert.equal(initial.create,true)
assert.throws(()=>step(structuredClone(initial),{cmd:'footer/bag/0'}),/invalid action/)
const frame=step(initial,{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Астер'}})
assert.equal(frame.create,false)
Object.assign(frame.state,{place:'market',room:'',r:0,k:2,l:1,e:null,dead:false,p:1,h:3,g:500})
const action=(old,cmd)=>step(structuredClone(old),{cmd,confirmed:true})
assert.throws(()=>action(frame,'actions/toAccessories127/0'),/invalid action/)
const hero=action(frame,'footer/hero/0')
const menu=action(hero,'actions/toAccessories127/0')
assert.equal(menu.state.place,'bag')
assert.equal(menu.view.bagPage77,'gear')
assert.equal(menu.view.trail.at(-1).place,'hero')
assert.throws(()=>action(menu,'actions/toAccessories127/0'),/invalid action/)
const key=new Function('require','serverMenu',stub+'\n'+game+'\n;return ('+local.toString()+')()')(require,structuredClone(menu))
for(const source of [frame,menu]){
 assert.throws(()=>action(source,'actions/kit180_'+source.state.place+'_0_0_180/0'),/invalid action/)
 const purchase=action(source,key)
 assert.equal(purchase.state.place,source.state.place)
 assert.equal(purchase.state.kit180[0],1)
 assert.equal(purchase.state.g,source.state.g-180)
 assert.throws(()=>action(purchase,key),/invalid action/)
}
console.log('PASS guard replay, direct market and bag purchases, stale and retired commands rejected')
function local(){
 L.value=1;motion=art=false;E.prototype.isConnected=true
 const child=id=>nodes79('actions').find(el=>el.dataset.id===id)
 const gear=()=>actions.children.find(el=>el.className==='wide kit180 market170')
 const list=()=>[...commands79().keys()].filter(k=>k.startsWith('actions/kit180_'))
 // Only the link itself is handled in the browser. The guard handles all purchases.
 document.createElementNS=()=>new E
 E.prototype.addEventListener=function(name,fn){if(name==='click')this.click=fn}
 const vault=()=>actions.children.find(el=>el.className?.split(' ').includes('linkJ140'))
 const opened=[]
 openReliquary140=(...args)=>opened.push(args)
 const labels=['Полное восстановление','Повне відновлення','Full recovery','Pełna regeneracja','Volle Erholung']
 for(const [index,label] of labels.entries()){
  L.value=index
  Object.assign(s,{r:0,room:'',k:2,l:1,p:1,g:500,h:3,m:1,property:1,e:null,dead:false,grain:6,firstGrain:2,herbs:3,dishes:1})
  openPage('tavern')
  assert.equal(ui74('sleep'),label)
  assert.equal(t('royal'),label)
  const full=child('royal')
  assert(full&&!full.disabled);full.onclick();full.onclick()
  assert.deepEqual([s.g,s.h,s.m],[495,max(),3])
  s.h=3
  openPage('market')
  assert(!gear()&&!list().length)
  assert(!child('toAccessories127'))
  const link=vault()
  assert(link&&link.dataset.city114&&!link.dataset.id)
  assert(link.children.some(x=>x.firstChild?.textContent===titleJ140()+' · '+storeTag142()))
  assert(![...commands79().values()].includes(link))
  const count=opened.length
  link.click();assert.equal(opened.length,count+1)
  assert.deepEqual(opened.at(-1),[-1,-3])
  assert.equal(s.place,'market')
  openPage('hero')
  const armoury=child('toAccessories127')
  armoury.onclick();armoury.onclick()
  assert.equal(s.place,'bag')
  assert.equal(vault().dataset.fold74,'no')
  assert.equal(bagPage77,'gear')
  assert(!gear()&&!list().length)
  assert(!actions.parts.some(text=>text.includes('class="wide stores"')))
  assert.equal(child('estate').dataset.bag77,'stock')
  assert(!actions.parts.join('').includes('✦ 2'))
  child('estate').onclick();assert.equal(s.place,'estate')
  assert(actions.parts.join('').includes('✦ 2'))
  previousPage();assert.equal(s.place,'bag');previousPage();assert.equal(s.place,'hero')
  armoury.onclick();assert.equal(s.place,'hero')
 }
 console.log('PASS recovery, accessories shortcut, storage link and return path across 5 languages')
 L.value=1
 opened116.clear()
 unpack79(serverMenu)
 assert(!gear()&&vault()&&bagPage77==='gear')
 const buy=['jewel140','buy',96,s.jewels140?.rev||0,s.day].join('/')
 const amount=kitQuote180(0),old=s.g
 assert(actJewel140(buy));assert(!actJewel140(buy))
 assert.equal(s.g,old-amount);assert.equal(kitLevel180(0),1)
 const inline=()=>{
  const host=new E
  book64(host,(root,tag)=>{const el=new E;el.kind=tag;root.append(el);return el})
  return host.firstChild?.kind
 }
 assert.equal(inline(),'details')
 globalThis.HTMLDialogElement=class{}
 try{
  $('ask119').onclick=()=>openGuide119()
  $('handbook119').showModal=()=>{}
  assert.equal(inline(),undefined)
  $('ask119').hidden=true;assert.equal(inline(),'details');$('ask119').hidden=false
  L.value=2;assert.equal(inline(),'details')
  L.value=1;delete $('handbook119').showModal;assert.equal(inline(),'details')
 }finally{delete globalThis.HTMLDialogElement}
 console.log('PASS one working Ukrainian guide entry, old browser and non-Ukrainian fallback')
 return buy
}
assert(game.includes('Загін → Вихованці'))
assert(!game.includes('візьми супутника в «Загоні»'))
assert(!game.includes('«Ночівля» за 5'))
assert(game.includes("else if(tab==='raid'&&!s.dead&&!s.e){\n   const spar=fold("))
assert(game.includes("if(!s.k)spar.open=true"))
