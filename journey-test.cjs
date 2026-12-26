const assert=require('node:assert/strict')
Date.now=()=>1780000000000
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const cmd=(f,cmd,identity)=>step(structuredClone(f),{cmd,identity})
const story=f=>cmd(f,'actions/camp162/0')
const change=(f,r)=>{
 const identity={r,c:1,sex:0,name:'Тест'}
 if(r!==f.state.r)assert.throws(()=>cmd(f,'identity',identity),/invalid action/)
 // The identity prompt now occurs only at the start of a new life.
 f.state.identityPending129=true
 return cmd(f,'identity',identity)
}
const action=(f,key)=>cmd(f,'tabletop/journey'+key+'/0')
const stable=s=>[s.g,s.x,s.k,s.turns,s.l,s.w,s.a,s.p,s.renown]
for(let race=0;race<6;race++)for(let route=0;route<16;route++){
 let f=step(null,{cmd:''})
 Object.assign(f.state,{k:201,l:1,turns:0})
 f=cmd(f,'identity',{r:race,c:1,sex:0,name:'Тест'})
 const init=stable(f.state)
 f=action(story(cmd(f,'path62/saga/0')),'plot')
 f=action(f,route&1?'wheel':'chase')
 assert.throws(()=>action(f,'wheel'))
 f=action(f,route&2?'mercy':'jail')
 f=action(f,'pet'+(route%4))
 f=cmd(f,'tabletop/tableClose/0')
 const next=(race+1)%6
 f=change(f,next)
 f=story(f)
 f=action(f,'recognize')
 f=action(f,'plot')
 f=action(f,'mark')
 f=action(f,route&4?'bell':'garden')
 f=action(f,route&8?'gate':'boat')
 assert.equal(f.state.road15.marks,1<<next)
 assert.equal(f.state.bonds[0].past15[0].r,race)
 assert.throws(()=>action(f,'build'),/invalid action/)
 assert.equal(f.state.stock114[0],60)
 f=cmd(action(f,'exit'),'footer/square/0')
 f=cmd(f,'hub64/estate/0')
 const tier=f.look.tier118+1,cost=tier<4?5:10
 const build='actions/homeBuild127_'+tier+'_'+cost*2+'_'+cost+'/0'
 assert.throws(()=>cmd(f,build),err=>!!err.question)
 f=step(structuredClone(f),{cmd:build,confirmed:true})
 assert.equal(f.look.tier118,tier)
 assert.equal(f.look.camp15,tier<4?1:tier===4?2:3)
 assert.equal(f.state.stock114[0],60-cost*2)
 assert.throws(()=>cmd(f,build),/invalid action/)
 f=story(cmd(cmd(f,'footer/square/0'),'path62/saga/0'))
 f=action(f,'news1');assert.throws(()=>action(f,'news1'))
 f=action(f,'walk')
 for(let i=0;i<5;i++){
  f=action(f,'trail'+i);f=action(f,'answer'+[1,0,2,0,1][i])
 }
 assert.equal(f.state.road15.trials,31)
 const wood=f.state.stock114[0];assert.equal(wood,120-cost*2)
 f=action(action(f,'trail0'),'answer1');assert.equal(f.state.stock114[0],wood)
 f=action(f,'camp')
 for(let i=0;i<=6;i++){
  const r=(next+i+1)%6
  f=cmd(f,'tabletop/tableClose/0');f=change(f,r)
  f=story(f);f=action(f,'recognize')
  if(i<5)f=action(f,'echo')
  else assert.throws(()=>action(f,'echo'))
 }
 assert.equal(f.state.road15.marks,63)
 assert.deepEqual(stable({...f.state,g:f.state.g+cost}),init)
}
console.log('PASS 96 journeys, all races, reconnect, duplicate actions, economic invariants')
