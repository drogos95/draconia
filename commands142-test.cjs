// node commands142-test.cjs — only local copies of the game and packaged Guard.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const game=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const routes=[['hero',''],['market',''],['bag',''],['forge',''],['tavern',''],['forge','starShop']]
const wire=(s,op,id,name)=>['jewel140',op,id,s.jewels140?.rev||0,s.day,...(name===undefined?[]:[name])].join('/')
const initial={k:5,l:15,peak:15,h:64,smith:20,orders:0,g:405,shards:21,scales:2,place:'bag',room:'',zone:0,
 e:null,dead:false,made:0,runes:0,sex70:0,identityPending129:false}
function local(wire,initial,routes){
 const empty=JSON.stringify(s)
 function reset(changes={}){
  s=Object.assign(JSON.parse(empty),initial,changes)
  initJewels140()
 }
 const issue=(op,id,name)=>actJewel140(wire(s,op,id,name))
 for(const [place,room] of routes){
  reset({place,room})
  assert(canOpen140())
  const first=wire(s,'forge',96),hp=max(),now=s.h
  assert(canStar142('forge',96)&&!canStar142('forge',97))
  assert(actJewel140(first))
  assert.equal(max(),hp+8);assert.equal(s.h,now+8)
  assert.equal(equipped140(0),96);assert.equal(level140(96),0)
  assert(!actJewel140(first))
  assert(canStar142('rune',96)&&canStar142('name',96))
  const heal=potionHP()
  assert(issue('rune',96));assert.equal(potionHP(),heal+10)
  assert(!issue('rune',96))
  assert(issue('name',96,'Хмара 🌦'))
  assert.equal(s.craft0,'Хмара 🌦')
  assert(issue('off',96));assert.equal(max(),hp);assert.equal(potionHP(),heal)
  assert(issue('wear',96));assert.equal(max(),hp+8);assert.equal(potionHP(),heal+10)
  assert.equal(s.h,now+8,'equipping an existing piece must not grant another heal')
 }
 reset({jewels140:{owned:[0],worn:[0]}})
 const hp=max(),life=s.h
 assert(issue('forge',96))
 assert(own140(96)&&!forged140(0))
 assert.equal(s.h,life);assert.equal(max(),hp);assert.equal(equipped140(0),0)
 assert(issue('rune',96));assert(issue('wear',96));assert(forged140(0));assert.equal(s.h,life)
 const before=s.g
 assert(issue('raise',96));assert.equal(kitLevel180(0),1);assert.equal(s.g,before-180)
 assert.equal(s.h,life+3)
 for(const [i,loot] of [6,5,2,3,1,7].entries()){
  reset({g:490,scales:1,shards:12})
  const id=96+i
  assert(!own140(id)&&!canRefine142(id))
  s.loot[loot]=1
  const oldHp=s.h
  for(let q=1;q<=3;q++){
   assert(canRefine142(id));assert.deepEqual(refineCost142(id),[0,2*q,Number(q===3),35*q*q])
   const key=wire(s,'refine',id)
   assert(actJewel140(key));assert(!actJewel140(key));assert.equal(boost(loot),q+1)
  }
  assert(!canRefine142(id));assert(!issue('refine',id))
  assert.equal(s.g,0);assert.equal(s.shards,0);assert.equal(s.scales,0)
  assert(!own140(id));assert.equal(s.h,oldHp)
 }
 reset({vaultWins:[1,2,3,5,6],amulet:-1,jewels140:{owned:[3],recent:3,worn:[-1,-1,-1,3]}})
 const wear=s.jewels140.worn.slice()
 for(let i=0;i<5;i++){
  const old=s.amulet
  assert(issue('amuon',i));assert(!issue('amuon',i));assert.equal(s.amulet,i)
  assert(amuBonus(i)>0)
  if(i){assert.equal(amuBonus(old),0);assert(!issue('amuoff',old))}
 }
 assert(issue('amuoff',4));assert.equal(s.amulet,-1);assert(!issue('amuoff',4))
 assert.deepEqual(s.jewels140.worn,wear);assert.deepEqual(s.jewels140.owned,[3]);assert.equal(s.jewels140.recent,3)
 reset()
 for(const invalid of [null,{},new String(wire(s,'forge',96)),wire(s,'forge',96)+'/',wire(s,'forge',96)+'\n'])assert(!actJewel140(invalid))
 for(const bad of [{g:'405'},{shards:1.5},{scales:-1},{smith:NaN},{orders:-1},{runes:1},{k:'5'},{zone:-1},{dead:true},{e:{b:true}},{night126:1}]){
  reset(bad);assert(!issue('forge',96))
 }
 reset();moving=true;assert(!issue('forge',96));moving=false
 console.log('PASS local workshop, effects, slots, trophy tiers, independent dungeon charms and malformed commands')
}
new Function('require','wire','initial','routes',stub+'\n'+game+'\n;('+local.toString()+')(wire,initial,routes)')(require,wire,initial,routes)

const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const first=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Астер'}})
function fresh(changes={}){
 const frame=structuredClone(first)
 Object.assign(frame.state,initial,changes)
 return frame
}
const run=(f,cmd)=>step(structuredClone(f),{cmd})
const reject=(f,cmd)=>assert.throws(()=>run(f,cmd),/invalid action/,cmd)
const deny=(f,op,id,label)=>reject(f,wire(f.state,op,id,label))
function use(f,op,id,label){
 const cmd=wire(f.state,op,id,label)
 const next=run(f,cmd)
 assert.equal(next.state.jewels140.rev,(f.state.jewels140?.rev||0)+1,cmd)
 reject(next,cmd)
 return next
}
// Use all six legal entry points. Check the same inventory and sequence across pages.
for(const [place,room] of routes){
 const frame=fresh({place,room,jewels140:{dust:4},g:5000})
 let f=use(frame,'make',0)
 assert.equal(f.state.jewels140.dust,0)
 assert.deepEqual(f.state.jewels140.owned,[0])
 deny(f,'make',0)
 const sale=state=>[104,105,107,108,109,110,111][(state.day+3*state.zone)%7]
 const item=sale(f.state)
 deny(f,'deal',item===104?105:104)
 f=use(f,'deal',item)
 assert.equal(f.state.g,4680);assert.equal(f.state.jewels140.merchant,f.state.day)
 assert.deepEqual(f.state.jewels140.owned,[0,item])
 Object.assign(f.state,{place:'hero',room:'',zone:3})
 deny(f,'deal',sale(f.state))
 f=use(frame,'forge',96)
 assert.equal(f.state.made,1);assert.equal(f.state.g,4970)
}
let f=fresh({kit180:[1,2,3,0,0,0]})
for(let i=0;i<3;i++){
 const id=96+i
 deny(f,'rune',id);deny(f,'name',id,'Світанок');deny(f,'forge',id+1)
 f=use(f,'forge',id)
 assert.equal(f.state.made,i+1)
 assert.equal(f.state.jewels140.worn[i],id)
 Object.assign(f.state,{place:'hero',room:''})
 deny(f,'forge',id)
 f=use(f,'rune',id);deny(f,'rune',id)
 assert.equal(f.state.runes,(1<<(i+1))-1)
 f=use(f,'name',id,'Січ / '+i+' ✦')
 assert.equal(f.state['craft'+i],'Січ / '+i+' ✦')
 deny(f,'name',id,'Січ / '+i+' ✦')
}
assert.equal(f.state.g,0);assert.equal(f.state.shards,0);assert.equal(f.state.scales,0)
assert.equal(f.state.smith,20);assert.equal(f.state.orders,0)
assert.deepEqual(f.state.kit180,[1,2,3,0,0,0])
for(const value of [undefined,'<tag>',' leading','trailing ','a  b','a\u0000','a\n','a\u202e','a\udfff','💎'.repeat(29)])deny(f,'name',96,value)
f=use(f,'name',96,'💎'.repeat(28));assert.equal(f.state.craft0,'💎'.repeat(28))
f=use(f,'name',96,'');assert(!f.state.craft0)
assert.equal(f.state.craft1,'Січ / 1 ✦')
for(const id of [0,95,99,101,102,119,120]){
 for(const op of ['forge','rune','name'])deny(f,op,id,op==='name'?'Вітер':undefined)
}
for(const state of [{k:0},{smith:4},{smith:5,orders:1},{runes:1},{g:29},{place:'market',room:'starShop'},{place:'forge',room:'mine132',property:1},
 {place:'forge',room:'starShop',smith:4},{place:'square'},{dead:true},{night126:2},{e:{h:9,type:'wolf'}}]){
 deny(fresh(state),'forge',96)
}
for(const state of [{k:1},{smith:9},{g:74},{shards:2},{orders:3}])deny(fresh({made:1,...state}),'forge',97)
for(const state of [{k:4},{smith:19},{g:149},{scales:0},{shards:5},{orders:1}])deny(fresh({made:2,...state}),'forge',98)
for(const state of [{g:74},{scales:0},{shards:5}])deny(fresh({made:3,...state}),'rune',98)
// A legacy second piece was valid at rank 1. Its rune remains available there.
assert.equal(use(fresh({made:2,k:1}),'rune',97).state.runes,2)
const locked=fresh()
const key=wire(locked.state,'forge',96)
for(const bad of [key+'/',key+'/50',key.replace('/96/','/096/'),key.replace('/0/','/00/'),key.replace(/\/\d+$/,'/'+(locked.state.day-1))])reject(locked,bad)
const trophy=fresh({loot:[1,2,3,1,1,3,2,1]})
const enhanced=use(trophy,'refine',97)
assert.deepEqual(enhanced.state.loot,[1,2,3,1,1,4,2,1])
assert.equal(enhanced.state.g,90);assert.equal(enhanced.state.shards,15);assert.equal(enhanced.state.scales,1)
assert.deepEqual(enhanced.state.jewels140.owned,[])
for(const changes of [{k:1},{g:314},{scales:0},{shards:5}])deny(fresh({loot:trophy.state.loot,...changes}),'refine',97)
for(const id of [95,102,103,106,119,120])deny(trophy,'refine',id)
const charm=fresh({vaultWins:[1,0,3,0,6],amulet:-1,jewels140:{owned:[2],recent:2,worn:[-1,-1,2]}})
deny(charm,'amuon',1);deny(charm,'amuon',5);deny(charm,'amuoff',0)
const active=use(charm,'amuon',0)
deny(active,'amuon',0);deny(active,'amuoff',2)
const swap=use(active,'amuon',2)
assert.equal(swap.state.amulet,2);assert.equal(swap.state.jewels140.recent,2)
assert.deepEqual(swap.state.jewels140.worn,[-1,-1,2,-1,-1,-1,-1,-1])
assert.equal(use(swap,'amuoff',2).state.amulet,-1)
assert.equal(swap.state.g,initial.g);assert.equal(swap.state.made,0)
console.log('PASS Guard routes, exact costs and gates, name limits, replays, stale days, trades, trophy and amulet isolation')
