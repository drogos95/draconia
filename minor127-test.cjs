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
const menu=action(frame,'actions/toAccessories127/0')
assert.equal(menu.state.place,'bag')
assert.equal(menu.view.bagPage77,'gear')
assert.equal(menu.view.trail.at(-1).place,'market')
assert.throws(()=>action(menu,'actions/toAccessories127/0'),/invalid action/)
const key=new Function('require','serverMenu',stub+'\n'+game+'\n;return ('+local.toString()+')()')(require,structuredClone(menu))
assert.throws(()=>action(frame,key.replace('_bag_','_market_')),/invalid action/)
const purchase=action(menu,key)
assert.equal(purchase.state.kit180[0],1)
assert.equal(purchase.state.g,menu.state.g-Number(key.split('/')[1].split('_').at(-1)))
assert.throws(()=>action(purchase,key),/invalid action/)
console.log('PASS guard replay market → bag → single purchase and stale purchase rejection')
function local(){
 L.value=1;motion=art=false;E.prototype.isConnected=true
 const child=id=>nodes79('actions').find(el=>el.dataset.id===id)
 const gear=()=>actions.children.find(el=>el.className==='wide kit180 market170')
 const list=()=>[...commands79().keys()].filter(k=>k.startsWith('actions/kit180_'))
 const first=()=>list().find(k=>k.includes('_bag_0_'))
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
  const link=child('toAccessories127')
  assert(link&&link.innerHTML.includes(kitLabel112()))
  link.onclick();link.onclick()
  assert.equal(s.place,'bag')
  assert.equal(gear().dataset.fold74,'no')
  assert.equal(bagPage77,'gear');assert(gear().open)
  assert.equal(list().length,6)
  const pantry=actions.parts.find(text=>text.includes('class="wide stores"'))
  assert(pantry.includes(t('grain')+'<b>6</b>')&&pantry.includes(t('herbs')+'<b>3</b>'))
  assert(!actions.parts.join('').includes('✦ 2'))
  child('estate').onclick();assert.equal(s.place,'estate')
  assert(actions.parts.join('').includes('✦ 2'))
  previousPage();assert.equal(s.place,'bag');previousPage();assert.equal(s.place,'market')
  link.onclick();assert.equal(s.place,'market')
 }
 console.log('PASS recovery, accessories shortcut, condensed pantry and return path across 5 languages')
 L.value=1
 opened116.clear()
 unpack79(serverMenu)
 assert(gear().open&&bagPage77==='gear')
 const buy=first()
 const el=commands79().get(buy),amount=kitQuote180(0),old=s.g
 el.onclick();el.onclick()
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
