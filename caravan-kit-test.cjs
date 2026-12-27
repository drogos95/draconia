// Offline regression: a paid caravan keeps its original quote across saves and upgrades.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
const load=Function('require','saved',stub+'\nlocalStorage.road13=saved\n'+game+'\nreturn ('+scenario.toString()+')()')
function scenario(){
 motion=false
 const tap=id=>{
  const btn=commands79('wagon58').get('wagon58/wagon'+id+'/0')
  assert(btn,id);btn.onclick();return btn
 }
 return {
  state:s,
  send(level,freight,qty){
   Object.assign(s,{identityPending129:false,zone:0,l:10,k:150,g:1000,wagonLevel:3,
    kit180:[0,0,level,0,0,0],pens:freight?1<<5:0})
   openPage('caravans135')
   for(let i=1;i<qty;i++)tap('Qty')
   tap('To1');tap('Send')
   const q=s.wagonTrip
   assert(q);assert.equal(q.qty,qty)
   const base=bid59(q.from,q.to,q.day,q.supplied).price
   assert.equal(q.pay,qty*(base+3*level+freight))
   assert.equal(s.g,1000-q.cost)
   for(const bonus of [-3,1,3*(level+1),7+3*(level+1),1000])
    assert(!wagonValid({...q,pay:qty*(base+bonus)}))
   for(const bad of [{pay:String(q.pay)},{cost:q.cost+1},{taken:-1},{supplied:9},{v59:2}])
    assert(!wagonValid({...q,...bad}))
   const legacy={...q,v59:undefined,cost:qty*oldCost59(0,q.day),pay:qty*(oldOffer59(0,1,q.day)+freight)}
   assert(wagonValid(legacy))
   assert(!wagonValid({...legacy,pay:legacy.pay+3*qty}))
   return localHero135()
  },
  collect(){
   openPage('caravans135')
   const safe=tap('Safe');safe.onclick()
   assert(!s.wagonTrip);assert.equal(s.wagonRuns,1)
   return localHero135()
  }
 }
}
let now=Date.UTC(2026,11,24,8,25)
Date.now=()=>now
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
for(const freight of [0,7])for(let level=0;level<=7;level++){
 const saved=load(require).send(level,freight,1+level%3)
 const trip=structuredClone(saved.wagonTrip)
 // The courier can upgrade while the caravan is away.
 saved.kit180[2]=Math.min(7,level+1)
 const resumed=load(require,JSON.stringify(saved))
 assert.deepEqual(resumed.state.wagonTrip,trip)
 const guard=step(null,{cmd:'',approved127:saved})
 assert.deepEqual(guard.state.wagonTrip,trip)
 now=trip.end
 const done=resumed.collect()
 assert.equal(done.g,1000-trip.cost+trip.pay)
 assert.equal(load(require,JSON.stringify(done)).state.wagonLast.pay,trip.pay)
 const settled=step(guard,{cmd:'wagon58/wagonSafe/0'})
 assert.equal(settled.state.g,done.g)
 assert.throws(()=>step(settled,{cmd:'wagon58/wagonSafe/0'}),/invalid action/)
}
console.log('PASS 16 caravan quotes, upgrades, freight, local and Guard reload, settlement, replay, legacy and invalid saves')
