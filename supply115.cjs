// Synthetic field battles and guard frames. No game account or network access.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
Date.now=()=>Date.UTC(2026,11,24,8,25)
Math.random=()=>.5
function local(){
 motion=false;L.value=1
 const command=id=>commands79().get('actions/'+id+'/0')
 const twice=id=>{const el=command(id);assert(el,id);el.onclick();el.onclick()}
 const text=el=>[el.textContent,...el.children.map(text)].join(' ')
 const empty=()=>Array(7).fill(0)
 const first=structuredClone(s)
 Object.assign(s,{k:0,peak:1,l:1,q:0,place:'wild',room:'',zone:0,turns:15,g:300,grain:0})
 render()
 assert(!command('supply115_pack_1_61'))
 s.q=1
 for(let lang=0;lang<5;lang++){
  L.value=lang;render()
  assert(!/undefined|NaN/.test(text(actions)))
  assert(text(actions).includes(packName115(1))&&text(actions).includes(packName115(2)))
 }
 L.value=1
 assert.deepEqual(recipes115.map(value114),[66,61,114])
 window.confirm=()=>false
 twice('supply115_pack_1_61')
 assert.equal(s.g,300);assert(!pack115())
 window.confirm=()=>true
 s.stock114=recipes115[1].slice();render()
 const stale=command('supply115_pack_1_0')
 s.grain=1 // Grain is consolidated into the household pantry at render.
 stale.onclick()
 assert(!pack115());assert.equal(s.g,300)
 assert(command('supply115_pack_1_20'))
 twice('project114_keep_1')
 assert(command('supply115_pack_1_61'))
 twice('project114_keep_0')
 twice('supply115_pack_1_20')
 assert.deepEqual(s.stock114,empty());assert.equal(s.g,280)
 assert.equal(pack115().left,6)
 assert(!command('supply115_pack_2_114'))
 Math.random=()=>0;spawn(false)
 assert.equal(s.msg,'shrine');assert(!s.e);assert.equal(pack115().left,6)
 let roll=0;Math.random=()=>roll++?.01:.5;spawn(false)
 assert.equal(s.msg,'event');assert(!s.e);assert.equal(pack115().left,6)
 Math.random=()=>.5
 challenge();assert(!s.e.pack115);s.e=null
 spawn(true);assert(!s.e.pack115);assert.equal(pack115().left,6);s.e=null
 s.h=max()-15
 spawn(false)
 assert.equal(s.e.pack115,1);assert.equal(pack115().left,5)
 render();s=structuredClone(s);render()
 assert.equal(pack115().left,5);assert.equal(s.e.pack115,1)
 const hp=s.h
 s.e.h=1;hit()
 assert.equal(s.h,hp+10);assert(s.detail.includes(packName115(1)))
 for(let i=0;i<5;i++){spawn(false);assert.equal(s.e.pack115,1);render();twice('flee')}
 assert(!s.pack115&&!s.e)
 spawn(false);assert(!s.e.pack115)
 function win(kind,dungeon,rare,level){
  s=structuredClone(first)
  Object.assign(s,{k:3,turns:10,place:'wild',l:level,peak:15,zone:0,x:0,h:45,rareGap:rare?8:0})
  if(kind)s.pack115={kind,left:6}
  if(dungeon)enterDen();else spawn(false)
  assert(s.e);assert.equal(s.e.pack115,kind||undefined)
  assert.equal(validKind(s.e.rare)>=0,rare)
  s.e.h=1;hit()
  assert(!s.e)
  return {xp:s.x,shards:s.shards}
 }
 for(const den of [false,true])for(const rare of [false,true])for(const level of [4,15]){
  const base=win(0,den,rare,level),scout=win(2,den,rare,level)
  assert.equal(scout.xp,base.xp+(level===15?0:Math.round(base.xp*.15)))
  assert.equal(scout.shards,base.shards+(den||rare?1:0))
 }
 s.vaultWins[0]=1;s.passages[0]=0;render();twice('hollow')
 assert(s.e&&secretRoom()&&!s.e.pack115);assert.equal(pack115().left,5)
 s=structuredClone(first)
 Object.assign(s,{k:0,zone:4,place:'wild',l:15,turns:3,g:1000,stock114:recipes115[0].slice()})
 render()
 assert(command('supply115_charm_0_14'))
 assert(command('supply115_gold_0_80').dataset.id==='charm78')
 const old=command('supply115_gold_0_80')
 twice('supply115_charm_0_14');old.onclick()
 assert.equal(s.g,986);assert.deepEqual(s.stock114,empty());assert(!command('supply115_charm_0_14'))
 spawn(true);assert.equal(s.e.charm78,true);assert(!('charm78' in s))
 console.log('PASS 5 languages, 6 eligible fights, no supplies on events or secret rooms, recovery, XP, shards and optional charm materials')
}
new Function('require',stub+'\n'+source+'\n;('+local.toString()+')()')(require)
let f=step(null,{cmd:''})
f=step(f,{cmd:'identity',identity:{sex:0,r:0,c:0,name:'Іван'}})
const set=v=>Object.assign(f.state,v)
const run=(id,confirmed=true)=>step(structuredClone(f),{cmd:'actions/'+id+'/0',confirmed})
const tap=id=>{f=run(id)}
const reject=id=>assert.throws(()=>run(id),/invalid action/)
const ask=id=>assert.throws(()=>run(id,false),e=>!!e.question)
set({k:0,l:1,q:1,place:'wild',room:'',zone:0,g:114,stock114:[0,0,1,0,1,2,0],grain:0,turns:15})
reject('supply115_pack_2_114')
ask('supply115_pack_2_0');tap('supply115_pack_2_0')
assert.equal(f.state.g,114);assert.equal(f.state.pack115.left,6)
reject('supply115_pack_2_0');reject('supply115_pack_1_61')
tap('forest');assert.equal(f.state.e.pack115,2);assert.equal(f.state.pack115.left,5)
tap('flee');assert.equal(f.state.pack115.left,5)
set({zone:4,l:15,k:0,g:80,stock114:[0,0,1,1,0,0,0],reserve114:true})
reject('supply115_charm_0_14')
ask('supply115_gold_0_80')
tap('supply115_gold_0_80');assert.equal(f.state.g,0);assert.equal(f.state.stock114[2],1)
reject('supply115_gold_0_80');tap('dragon')
assert.equal(f.state.e.charm78,true);assert(!f.state.e.pack115);assert.equal(f.state.pack115.left,5)
tap('flee');set({g:14,reserve114:false})
ask('supply115_charm_0_14');tap('supply115_charm_0_14')
assert.equal(f.state.g,0);assert.deepEqual(f.state.stock114,Array(7).fill(0))
reject('supply115_charm_0_14')
console.log('PASS guard quotes, reserve policy, one pack at a time, one-time charm, retreat and stale prices')
