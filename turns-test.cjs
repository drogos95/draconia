// Exercise the same clock and save format as the online guard.
const assert=require('node:assert/strict')
const Q=90*60000,D=4*3600000
let now=D*120000
Date.now=()=>now
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
let f=step(null,{cmd:''})
const tick=(ms=0)=>{now+=ms;f=step(structuredClone(f),{cmd:''});return f.state}
assert.equal(f.state.turns,15)
Object.assign(f.state,{k:12,l:12,turns:0,jobs:0,tickets:0,b:1000})
// Anchor the migrated deposit when it is first read, not at the first refill.
const opened=tick().deposit130.at
assert.equal(opened,now)
assert.equal(tick(Q-1).turns,0)
assert.equal(tick(1).turns,15)
assert.equal(tick().turns,15)
assert.equal(tick(Q).turns,30)
assert.deepEqual([f.state.jobs,f.state.tickets,f.state.b],[0,0,1000])
assert.equal(tick(D-2*Q).turns,30)
assert.deepEqual([f.state.jobs,f.state.tickets,f.state.b],[5,3,1000+Math.floor(1000*D/(20*7*86400000))])
assert.equal(tick(3*Q-D).turns,45)
assert.equal(tick(Q).turns,60)
assert.equal(tick(16*Q).turns,60)
f.state.turns=57
assert.equal(tick().turns,57)
assert.equal(tick(Q).turns,60)
f.state.turns=0
assert.equal(tick(4*Q).turns,60)
delete f.state.turnAt164
f.state.turns=22
assert.equal(tick().turns,22)
assert.equal(tick(Q).turns,37)
console.log('PASS reserve, cap, reconnect, day boundary, bank, offline credit, migration')
