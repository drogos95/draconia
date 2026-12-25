// Run with node online/guard/bank130-test.mjs. No real accounts or database.
import assert from 'node:assert/strict'
import source from './build.cjs'
const {step79}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
const raw=Date.now,start=Date.UTC(2026,11,26),week=7*86400000,cap=10737418239
let now=start
Date.now=()=>now
const step=(state,cmd='',args={})=>step79(state?structuredClone(state):null,{cmd,...args})
const move=(state,put,value)=>step(state,put?'actions/bankPut130/0':'actions/bankTake130/0',{values:[value]})
const rejects=fn=>assert.throws(fn,/invalid action/)
try{
 const first=step(step(null),'identity',{identity:{sex:0,r:0,c:0,lineage121:null,name:'Ademar'}})
 function saved(g,b){
  const old=structuredClone(first)
  Object.assign(old.state,{k:12,place:'banking',g,b,deposit129:true,united127:true,turns:60})
  old.state.day-=730
  delete old.state.deposit130
  return step(old)
 }
 const totals=frame=>[frame.state.g,frame.state.b]
 let base=saved(12345,10000)
 assert.deepEqual(totals(base),[12345,10000])
 assert.equal(base.state.deposit130.at,start)
 now++
 assert.deepEqual(step(base).state.deposit130,base.state.deposit130)
 now=start+week/2
 const mid=step(base)
 assert.equal(mid.state.b,10250)
 const cash=move(mid,false,'10250')
 assert.equal(cash.state.b,0)
 now+=100
 const reentered=move(cash,true,'10250')
 assert.equal(reentered.state.deposit130.paid,250)
 now=start+week
 assert.equal(step(mid).state.b,10500)
 assert.deepEqual(step(mid).state.deposit130,step(base).state.deposit130)
 const monthly=step(base)
 now=start+week*9+900000
 assert.deepEqual(step(monthly).state.deposit130,step(base).state.deposit130)
 assert.equal(step(monthly).state.b,step(base).state.b)
 // The old button key 'withdraw/0' meant both 1–9 and 10. Reject an old
 // browser's request if earnings changed the amount in the meantime.
 const legacy=saved(0,9)
 assert.deepEqual(totals(step(legacy,'actions/withdraw/0')),[9,0])
 now+=week*3
 rejects(()=>step(legacy,'actions/withdraw/0'))
 assert.deepEqual(totals(move(legacy,false,'9')),[9,1])
 const tiny=saved(0,1)
 now+=week*19
 assert.equal(step(tiny).state.b,1)
 now+=week
 assert.equal(step(tiny).state.b,2)
 console.log('PASS old saves, no extra revisions, small savings, exact weekly carry and visit-independent compounding')
 now=start+4*60*60*1000-1
 const account=saved(10000,0)
 const deposited=move(account,true,'10000')
 assert.deepEqual(totals(deposited),[0,10000])
 now+=2
 assert.deepEqual(totals(step(deposited)),[0,10000])
 const p=saved(1200,800)
 now+=week/2
 const q=move(p,true,'600')
 assert.deepEqual(totals(q),[600,1420])
 now+=week/2
 assert.deepEqual(totals(step(q)),[600,1455])
 const r=move(q,false,'337')
 assert.deepEqual(totals(r),[937,1118])
 for(const value of ['0','-7','001','35.3','12e3','9007199254740992','12345678901234567',1,null,[],{}])rejects(()=>move(r,false,value))
 for(const values of [undefined,[],['10','7'],'20'])rejects(()=>step(r,'actions/bankTake130/0',{values}))
 rejects(()=>move(r,false,'1119'))
 rejects(()=>move(r,true,'938'))
 const away=structuredClone(r);away.state.place='square'
 rejects(()=>move(away,true,'10'))
 const pending=structuredClone(r);pending.state.identityPending129=true
 rejects(()=>move(pending,true,'10'))
 console.log('PASS no four-hour windfall, time-weighted transfers, invalid input, insufficient funds and unavailable bank')
 const before=saved(10,Number.MAX_SAFE_INTEGER)
 const huge=move(before,true,'10')
 assert.deepEqual(totals(huge),[0,'9007199254741001'])
 const loaded=step(JSON.parse(JSON.stringify(huge)))
 assert.deepEqual(totals(loaded),totals(huge))
 assert.deepEqual(totals(move(huge,false,'10')),[10,Number.MAX_SAFE_INTEGER])
 const biggest=step(huge,'actions/withdraw_'+cap+'/0')
 assert.deepEqual(totals(biggest),[cap,Number(9007199254741001n-BigInt(cap))])
 rejects(()=>move(biggest,false,'1'))
 rejects(()=>step(biggest,'actions/withdraw/0'))
 const small=move(biggest,true,'1')
 assert.deepEqual(totals(step(small,'actions/withdraw_1/0')),totals(biggest))
 const overflow=saved(cap+12345,'100000000000000000000')
 assert.deepEqual(totals(overflow),[cap,'100000000000000012345'])
 now+=week
 assert.deepEqual(totals(step(overflow)),[cap,'105000000000000012962'])
 console.log('PASS exact large deposits, reload, safe partial withdrawals, wallet ceiling, automatic overflow transfer')
 for(const b of [10407318792,10927684731,992713982291193,1042349681405752,9007199254740991]){
  const account=saved(0,b)
  const cash=Math.min(cap,b)
  if(cash<b)rejects(()=>move(account,false,String(b)))
  const pulled=move(account,false,String(cash))
  assert.deepEqual(totals(pulled),[cash,b-cash])
  const returned=move(step(JSON.parse(JSON.stringify(pulled))),true,String(cash))
  assert.deepEqual(totals(returned),[0,b])
 }
 console.log('PASS balances after legacy payments 284, 285, 519, 520 and 565, partial withdrawal, reload and return')
}finally{Date.now=raw}
