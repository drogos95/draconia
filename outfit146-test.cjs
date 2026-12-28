// node outfit146-test.cjs — in-memory heroes only, no account or browser needed.
const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
function test(){
 const assert=require('node:assert/strict'),base=structuredClone(s)
 const modes=['attack','defense','magic','gold','xp'],empty=Array(8).fill(-1)
 function reset(fields={}){
  s=Object.assign(structuredClone(base),{k:200,l:12,h:30,g:321,made:0,runes:0,e:null,place:'bag',
   zone:0,room:'',dead:false,day:Math.floor(Date.now()/period),kit180:undefined,jewels140:undefined},fields)
  initJewels140()
 }
 function choose(mode){
  const before=structuredClone(s),result=bestOutfit146(mode)
  assert.deepEqual(bestOutfit146(mode),result,mode+' reproducible')
  assert.deepEqual(s,before,mode+' preview must be read-only')
  const {ids,score,current}=result
  assert.equal(ids.length,8)
  assert(Number.isFinite(score)&&score>=current&&current>=0)
  ids.forEach((id,i)=>{
   const eligible=ids140.filter(n=>n%8===i&&own140(n)&&gate140(n)<=s.k)
   assert(eligible.length?eligible.includes(id):id===-1,mode+' invalid slot '+i)
  })
  return result
 }
 reset()
 for(const mode of modes)assert.deepEqual(choose(mode).ids,empty)
 reset({k:0,jewels140:{owned:[0,80,81,88,95],worn:[88,81]}})
 for(const mode of modes)assert.deepEqual(choose(mode).ids,[0,...empty.slice(1)])
 // Ring 99 alone grants 4%. Ring 83 only grants 3%, but paired with 80 it unlocks another 4%.
 reset({kit180:[0,0,0,2],jewels140:{owned:[80,83],worn:[80,-1,-1,99]}})
 const xp=choose('xp')
 assert.equal(xp.current,4);assert.equal(xp.score,7);assert.equal(xp.ids[3],83)
 reset({jewels140:{owned:[3,11],worn:[-1,-1,-1,11]}})
 assert.equal(choose('xp').ids[3],11,'keep the worn ring on ties')
 // A forged item with no paid upgrade still has its base stats and rune.
 reset({made:1,runes:1,jewels140:{owned:[0],levels:{0:4},worn:[0]}})
 assert.equal(choose('defense').ids[0],96)
 for(const mode of modes){
  reset({made:3,runes:7,kit180:[1,2,3,4,5,6],amulet:2,vaultWins:[0,0,6,0,0],
   jewels140:{owned:ids140.filter(id=>!starter140(id)),levels:{3:7,80:5,89:2},rev:31}})
  const {ids,score}=choose(mode)
  ids.forEach((id,i)=>{
   if(id!==equipped140(i))assert(actJewel140(['jewel140','wear',id,s.jewels140.rev,s.day].join('/')))
  })
  assert.deepEqual(s.jewels140.worn,ids)
  assert.equal(s.g,321);assert.equal(s.amulet,2)
  const next=choose(mode)
  assert.equal(next.current,score);assert.deepEqual(next.ids,ids)
  if(mode==='xp')assert.equal(score,power140('xp')+2*activeKit140(3))
 }
 console.log('PASS 146: five outfit priorities, rank gates, sets, ties, runes, pure previews and legal wear commands')
}
new Function('require',stub+'\n'+game+'\n;('+test.toString()+')()')(require)

// Compare a single atomic replacement with the optimal order of legacy single-slot
// commands. Both the local client and the deployed rules must derive the same plan.
const assert=require('node:assert/strict')
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const first=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Астер'}})
const local=Function('require',stub+'\n'+game+`
 return {
  reset(state){s=structuredClone(state);initJewels140()},
  state(){return s},
  cap(){return max()},
  choose(mode){const {ids}=bestOutfit146(mode);return {ids,...planWear146(ids)}},
  run(cmd){return actJewel140(cmd)}
 }`)(require)
for(const mode of ['attack','defense','magic','gold','xp']){
 const initial=structuredClone(first)
 Object.assign(initial.state,{k:200,l:12,h:30,g:321,place:'bag',room:'',zone:0,e:null,dead:false,
  made:3,runes:7,kit180:[1,2,3,4,5,6],amulet:2,vaultWins:[0,0,6,0,0],
  jewels140:{owned:Array.from({length:120},(_,n)=>n).filter(n=>n<96||n>=102),
   worn:Array(8).fill(-1),copies:{32:3},levels:{3:7,80:5,89:2},rev:31,dust:11}})
 const frame=step(initial,{cmd:''})
 const {state}=frame
 local.reset(state)
 const {ids,order,min}=local.choose(mode)
 assert.equal(order.length,8)
 const batch=['jewel140','best',mode,31,state.day,state.h,ids.join(',')]
 const cmd=batch.join('/')
 function deny(f,c){
  const prior=structuredClone(f.state.jewels140)
  local.reset(f.state)
  assert(!local.run(c),c)
  assert.deepEqual(local.state().jewels140,prior)
  assert.throws(()=>step(structuredClone(f),{cmd:c}),/invalid action/)
 }
 for(const [i,v] of [[2,'hack'],[3,30],[4,state.day+1],[5,state.h+1],[6,[...ids.slice(0,7),ids[0]].join(',')],[6,ids.join(',')+',0']]){
  const bad=batch.slice();bad[i]=v;deny(frame,bad.join('/'))
 }
 const locked=structuredClone(frame)
 locked.state.k=0
 deny(locked,cmd)
 const missing=structuredClone(frame)
 const remove=ids.find(n=>n<96||n>=102)
 missing.state.jewels140.owned=missing.state.jewels140.owned.filter(n=>n!==remove)
 delete missing.state.jewels140.levels[remove]
 delete missing.state.jewels140.copies[remove]
 deny(missing,cmd)
 let legacy=structuredClone(frame)
 for(const item of order)legacy=step(legacy,{cmd:['jewel140','wear',item,legacy.state.jewels140.rev,state.day].join('/')})
 local.reset(state)
 assert(local.run(cmd))
 const next=step(structuredClone(frame),{cmd})
 for(const a of [local.state(),next.state]){
  assert.deepEqual(a.jewels140,{...legacy.state.jewels140,rev:32})
  assert.equal(a.h,min);assert.equal(a.h,legacy.state.h)
  assert.equal(a.g,state.g);assert.equal(a.amulet,state.amulet)
 }
 deny(next,cmd)
 batch[3]=32
 deny(next,batch.join('/'))
}
// Losing an HP set must reduce HP as in the legacy sequence, and never heal.
local.reset({...first.state,k:200,l:12,place:'hero',room:'',zone:0,h:30,
 jewels140:{owned:[0,1,2,3,4,5,6,7,80,83],worn:[0,1,2,3,4,5,6,7],rev:15}})
const full=local.cap()
local.state().h=full
const {ids,min}=local.choose('xp')
assert(min<full)
assert(local.run(['jewel140','best','xp',15,local.state().day,full,ids.join(',')].join('/')))
assert.equal(local.state().h,min)
console.log('PASS 149: one transaction for eight slots, five priorities, HP, stale preview, ownership, gates and replay')
