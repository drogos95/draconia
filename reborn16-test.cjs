// Simulated calendar, no account writes.
const assert=require('node:assert/strict')
let now=1780000000000
Date.now=()=>now
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const fresh=()=>step(null,{cmd:''})
const cmd=(f,k)=>step(structuredClone(f),{cmd:k})
const act=(f,k)=>cmd(f,'actions/'+k+'/0')
const journey=(f,k)=>cmd(f,'tabletop/journey'+k+'/0')
for(let path=0;path<2;path++){
 let f=fresh()
 f.state.place='tasks'
 const g=f.state.g
 for(let n=0;n<15;n++){
  f.state.l=n+1
  f=act(f,'ink16_'+n+'_'+path)
  assert.throws(()=>act(f,'ink16_'+n+'_'+path))
  if(n<14)assert.throws(()=>act(f,'ink16_'+(n+1)+'_'+path))
 }
 assert.equal(f.state.soul16.choices.length,15)
 assert.equal(f.state.soul16.signal,path?0:15)
 f=act(f,'race16');assert.throws(()=>act(f,'race16'))
 for(let i=0;i<3;i++){
  Object.assign(f.state,{place:'wild',e:{type:'wolf',full:1,h:1}})
  f=act(f,'attack')
 }
 assert.equal(f.state.soul16.duels,1);assert.equal(f.state.soul16.best,1)
 f.state.place='tasks'
 for(let i=0;i<12;i++){
  if(i){assert.throws(()=>act(f,'star16_'+i+'_2'));now+=6*86400000}
  const before=f.state.turns
  f=act(f,'star16_'+i+'_3')
  f=act(f,'star16_'+i+'_2')
  assert.equal(f.state.turns,i?60:before)
 }
 assert.equal(f.state.soul16.solved.length,12)
 assert.equal(f.state.turns,60)
}
let f=fresh()
f.state.turns=0
f=cmd(f,'hub64/pastime/0');f=cmd(f,'tabletop/road15/0')
for(const k of ['chase','jail','pet1','mark','garden','boat'])f=journey(f,k)
assert.throws(()=>journey(f,'parley'))
f=journey(f,'build');f=journey(f,'build')
assert.throws(()=>journey(f,'build'))
f=journey(f,'walk');f=journey(f,'trek16')
const wood=f.state.road15.build
for(let j=0;j<2;j++){
 f=journey(f,'go16')
 for(const k of ['rest16','food16','fire16','rest16','food16','fire16'])f=journey(f,k)
 assert.equal(f.state.road15.build,wood+1)
}
f=cmd(f,'tabletop/tableClose/0')
Object.assign(f.state,{place:'market',g:149,w:1,a:1})
assert.throws(()=>act(f,'craft16_0'))
f.state.g=150
f=act(f,'craft16_0')
assert.equal(f.state.g,60)
assert.throws(()=>act(f,'craft16_0'))
console.log('PASS chapters, rival, 66 days, 12 stars, camp pace, trek replay, spending guard')
