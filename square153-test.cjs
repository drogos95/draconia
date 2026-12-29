const assert=require('node:assert/strict')
// Freeze the guard clock so two navigation replays cannot span a daily reset.
const now=Date.UTC(2026,11,29,10)
const step=Function('Date',require('./online/guard/build.cjs').replace('export function','function')+'\nreturn step79')(class extends Date{static now(){return now}})
const a=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:1,sex:0,name:'Богдан'}})
Object.assign(a.state,{k:4,peak:10,l:6,g:1045,b:333,place:'banking'})
for(const [cmd,value,g] of [['bankPut130/0','80',965],['bankTake130/0','173',1218],['bank/2',null,45],['withdraw/1',null,1145],['bankPut130/0','1045',0],['bankTake130/0','333',1378]]){
 const f=step(structuredClone(a),{cmd:'actions/'+cmd,values:value?[value]:[]})
 assert.equal(f.state.g,g);assert.equal(f.state.b,1378-g)
}
for(const [cmd,value] of [['bankTake130/0','334'],['bankPut130/0','1046'],['bankTake130/0','-8'],['bankPut130/0','0'],['bankTake130/0','1.5']]){
 assert.throws(()=>step(structuredClone(a),{cmd:'actions/'+cmd,values:[value]}),/invalid action/)
}
// An actual transaction must never run as part of a preview.
assert.throws(()=>step(structuredClone(a),{cmd:'navigate129',via:['actions/bank/2']}),/invalid action/)
a.state.place='tavern'
assert(step(structuredClone(a),{cmd:'actions/pastime/0'}))
console.log('PASS legacy presets, exact values, maximum, invalid inputs and prior tavern command')

// Only the client selects a tab. The guard must replay the same estate
// transition, including the back stack, regardless of the shortcut used.
for(const [k,property,turns] of [[0,0,0],[1,1,0],[4,2,0],[4,2,12]]){
 const hero=structuredClone(a)
 Object.assign(hero.state,{k,l:1,peak:15,beacons:5,place:'square',g:1045,b:k?333:0,turns,turnAt164:now,property})
 const replay=(...via)=>step(structuredClone(hero),{cmd:'navigate129',via})
 const home=replay('hub64/estate/0')
 assert.equal(home.state.place,'estate')
 assert.equal(home.view.trail[0].place,'square')
 for(const field of ['g','b','turns','property','stock114'])assert.deepEqual(home.state[field],hero.state[field],field)
 for(const id of ['stock153','work153','farm153']){
  const cmd='hub64/'+id+'/0'
  if(id==='farm153'&&!k){
   assert.throws(()=>replay(cmd),/invalid action/)
   assert.throws(()=>step(structuredClone(hero),{cmd}),/invalid action/)
   continue
  }
  const shortcut=replay(cmd)
  assert.deepEqual(shortcut.state,home.state,id)
  assert.deepEqual(shortcut.view,home.view,id)
 }
 assert.throws(()=>replay('hub64/stock153/0','hub64/work153/0'),/invalid action/)
 const reopened=replay('hub64/work153/0','back/-/0','hub64/stock153/0')
 assert.deepEqual(reopened.view.trail,home.view.trail)
 assert.equal(reopened.state.place,'estate')
 assert.equal(reopened.state.turns,turns)
 if(!turns){
  const forest=replay('hub64/wild/0')
  assert.equal(forest.state.place,'wild')
  assert.equal(forest.state.turns,0)
  assert.throws(()=>step(structuredClone(hero),{cmd:'actions/forest/0',via:['hub64/wild/0']}),/invalid action/)
 }
}
console.log('PASS square estate shortcuts, rank gates, preview safety, back stack and forest access at zero turns')
