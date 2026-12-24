const assert=require('node:assert/strict')
Date.now=()=>1780000000000
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const cmd=(f,cmd,identity)=>step(structuredClone(f),{cmd,identity})
const action=(f,key)=>cmd(f,'tabletop/journey'+key+'/0')
const stable=s=>[s.g,s.x,s.k,s.turns,s.l,s.w,s.a,s.p,s.renown]
for(let race=0;race<6;race++)for(let route=0;route<16;route++){
 let f=step(null,{cmd:''})
 Object.assign(f.state,{k:201,r:race,l:1,turns:0})
 const init=stable(f.state)
 f=cmd(f,'hub64/pastime/0')
 f=cmd(f,'tabletop/road15/0')
 f=action(f,route&1?'wheel':'chase')
 assert.throws(()=>action(f,'wheel'))
 f=action(f,route&2?'mercy':'jail')
 f=action(f,'pet'+(route%4))
 f=cmd(f,'tabletop/tableClose/0')
 const change=(f,r)=>cmd(f,'identity',{r,c:1,sex:0,name:'Тест'})
 const next=(race+1)%6
 f=change(f,next)
 f=cmd(f,'hub64/pastime/0')
 f=action(f,'recognize')
 f=action(f,'mark')
 f=action(f,route&4?'bell':'garden')
 f=action(f,route&8?'gate':'boat')
 assert.equal(f.state.road15.marks,1<<next)
 assert.equal(f.state.bonds[0].past15[0].r,race)
 f=action(f,'build');assert.equal(f.look.camp15,1)
 f=action(f,'news1');assert.throws(()=>action(f,'news1'))
 f=action(f,'walk')
 for(let i=0;i<5;i++){
  f=action(f,'trail'+i);f=action(f,'answer'+[1,0,2,0,1][i])
 }
 assert.equal(f.state.road15.trials,31)
 const wood=f.state.road15.build
 f=action(action(f,'trail0'),'answer1');assert.equal(f.state.road15.build,wood)
 f=action(f,'camp')
 for(let i=0;i<=6;i++){
  const r=(next+i+1)%6
  f=cmd(f,'tabletop/tableClose/0');f=change(f,r)
  f=cmd(f,'hub64/pastime/0');f=action(f,'recognize')
  if(i<5)f=action(f,'echo')
  else assert.throws(()=>action(f,'echo'))
 }
 assert.equal(f.state.road15.marks,63)
 assert.deepEqual(stable(f.state),init)
}
console.log('PASS 96 journeys, all races, reconnect, duplicate actions, economic invariants')
