import assert from 'node:assert/strict'
import rules from './build.cjs'
const {step79}=await import('data:text/javascript;base64,'+Buffer.from(rules).toString('base64'))

const raw=Date.now
let now=Date.UTC(2026,11,25,12)
Date.now=()=>now
const clone=structuredClone
const step=(prev,cmd='',extra={})=>step79(prev?clone(prev):null,{cmd,...extra})
const identity=(h,r,c,lineage121=null)=>step(h,'identity',{identity:{r,c,sex:0,name:'Ademar',lineage121}})
const rejects=fn=>assert.throws(fn,/invalid action/)
const same=(a,b,keys)=>keys.forEach(k=>assert.deepEqual(a.state[k],b.state[k],k))
try{
 const fresh=step(null)
 assert.equal(fresh.create,true)
 assert.equal(fresh.state.identityPending129,true)
 rejects(()=>step(fresh,'actions/forest/0'))
 rejects(()=>step(fresh,'navigate129',{via:['footer/hero/0']}))
 rejects(()=>identity(fresh,3,1)) // orc not yet unlocked
 rejects(()=>identity(fresh,0,99))
 const first=identity(fresh,2,1)
 assert.equal(first.create,false)
 assert.equal(first.state.identityPending129,false)
 assert.deepEqual([first.state.r,first.state.c],[2,1])
 same(fresh,first,['g','b','k','l','property','branches','turns'])
 rejects(()=>identity(first,1,1))
 rejects(()=>identity(first,2,0))
 const reload=step(first)
 assert.equal(reload.create,false)
 rejects(()=>identity(reload,1,1))
 const old=clone(first)
 delete old.state.identityPending129
 for(const l of [1,2,5,15]){
  old.state.l=l
  const legacy=step(old)
  assert.equal(legacy.create,false)
  rejects(()=>identity(legacy,0,2))
 }
 const dragon=clone(first)
 Object.assign(dragon.state,{k:0,l:15,h:100,x:120,zone:4,beacons:4,place:'wild',turns:4,g:42000,b:1000000,e:{b:true,h:1,type:'ogre'}})
 const victory=step(dragon,'actions/attack/0')
 assert.deepEqual([victory.state.k,victory.state.l,victory.create,victory.state.identityPending129],[1,1,true,true])
 assert.equal(victory.state.g,42020)
 assert.equal(victory.state.b,1000000)
 assert.equal(step(victory).create,true)
 rejects(()=>step(victory,'actions/forest/0'))
 const born=identity(victory,3,2)
 same(victory,born,['k','l','x','g','b','property','branches','turns','talentPaths','beacons'])
 assert.deepEqual([born.state.r,born.state.c,born.create],[3,2,false])
 rejects(()=>identity(born,0,1))
 // Choosing the same race/class also closes the one-time window.
 const future=clone(born);future.state.identityPending129=true;future.state.k=7
 const sameIdentity=identity(future,3,2)
 assert.equal(sameIdentity.create,false)
 const dark=identity(future,1,2,9)
 assert.equal(dark.state.lineage121,9)
 rejects(()=>identity(dark,1,2,null))
 const gold=clone(born)
 Object.assign(gold.state,{b:1000000,turns:60,deposit129:true})
 const initial=step(gold)
 assert.equal(initial.state.b,1000000)
 const week=7*86400000
 now+=week
 const paid=step(initial)
 assert.equal(paid.state.b,1050000)
 assert.equal(step(paid).state.b,1050000)
 now+=3*week
 const compound=step(paid)
 assert.equal(compound.state.b,1215506) // 1,102,500 -> 1,157,625 -> 1,215,506
 const oldDeposit=clone(compound)
 oldDeposit.state.day-=30;delete oldDeposit.state.deposit129;delete oldDeposit.state.deposit130
 assert.equal(step(oldDeposit).state.b,1215506)
 const huge=clone(compound);huge.state.b=1000000000
 now+=week
 assert.equal(step(huge).state.b,1050000000)
 console.log('PASS identity: creation, reload, legacy lock, invalid actions, race unlocks, dragon, preservation, confirmation, lineage')
 console.log('PASS deposit: 5% per real week, full turns, no gameplay amount cap, no duplicate payout, missed weeks, transition')
}finally{Date.now=raw}
