// Synthetic field battles and guard frames. No game account or network access.
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
Date.now=()=>Date.UTC(2026,11,24,8,25)
Math.random=()=>.5
function tactics(){
 motion=false;L.value=1
 const first=structuredClone(s)
 const field=(c=0,style78=0,zone=0)=>Object.assign(s,{l:7,k:1,q:1,r:0,c,peak:7,w:1,a:1,m:3,h:72,place:'wild',zone,guard:0,
   e:{type:'wolf',h:400,full:400,round115:0,style78}})
 const reset=(...args)=>{s=structuredClone(first);field(...args)}
 for(let c=0;c<3;c++){
  reset(c)
  assert.equal(intent115(),0)
  hit(false);assert.equal(s.e.edge115,1)
  const h=s.h
  if(c===2)s.e.shadowWait=2
  assert.equal(intent115(),1)
  assert.equal(forecast115(true).stops,true)
  hit(true)
  assert(s.e.stagger115&&s.e.edge115===2)
  assert.equal(s.h,h)
  if(c===0)assert.equal(s.guard,1)
  if(c===1)assert.equal(s.m,3)
  if(c===2)assert.equal(s.e.shadowWait,0)
  hit(false);assert(!s.e.stagger115&&s.h<h)
  hit(false);assert(!s.e.stagger115)
  s.e.h=1;hit()
  assert.equal(s.stock114[0],2)
  field(c);s.e.h=1;hit()
  assert.equal(s.stock114[0],2)
 }
 for(const zone of [1,2,3,4]){
  field(1,0,zone);s.e.h=1;hit()
 }
 assert.deepEqual(stock114(),[2,1,0,1,0,2,1]);assert.equal(s.grain,1)
 assert.equal(s.salvage115.mask,31)
 Date.now=()=>Date.UTC(2026,11,24,22,0)
 field();s.e.h=1;hit();assert.equal(s.stock114[0],4)
 assert.equal(s.salvage115.mask,1)
 reset();hit(false);hit(false);assert.equal(s.e.edge115,0)
 assert.equal(intent115(),2)
 s.guard=1;hit(false);assert.equal(s.e.edge115,1)
 reset(1,1);s.m=0;assert.equal(intent115(),3)
 hit(false);assert.equal(s.e.edge115,1)
 reset(1);delete s.e.round115
 assert.equal(forecast115(false),null)
 hit(false);hit(true)
 assert.equal(s.e.edge115,undefined)
 assert(!s.e.stagger115)
 reset();Object.assign(s,{l:3,k:0});assert(!trained115())
 reset()
 for(const special of ['b','mentor','match','ambush']){
  field()
  Object.assign(s.e,{[special]:true,edge115:2})
  assert.equal(cityPrize115(),null,special)
 }
 console.log('PASS one break, class effects, mismatched inputs, MP fallback, personal materials, midnight, exclusions and pre-update saves')
 let cases=0
 for(const k of [0,1,8,9,10,14,29,49,98,99,128,149,189,199,200,300]){
  for(let c=0;c<3;c++){
   reset(c);Object.assign(s,{k,zone:4,l:15,peak:15,w:4,a:4,p:3,turns:40,e:null})
   spawn(true)
   assert.equal(s.e.round115,0)
   s.h=max()
   const state=structuredClone(s)
   for(const wait of [0,1,2])for(const roll of [0,.51,.9999])for(const action of [0,1,2]){
    s=structuredClone(state)
    const magic=action===1||action===2&&c===1,tech=action===2
    s.e.wait=wait;s.e.lastMagic=wait===2;s.e.technique=c
    s.guard=wait===1?1:0
    s.e.h=Math.round(s.e.full*(wait+1)/3)
    s.e.charm78=k%2===0
    const before=JSON.stringify(s),ref=s,enemy=s.e
    Math.random=()=>{throw Error('preview must not draw RNG')}
    const predicted=forecast115(magic,tech)
    assert.equal(s,ref);assert.equal(s.e,enemy);assert.equal(JSON.stringify(s),before)
    assert(predicted)
    const h=s.h
    Math.random=()=>roll
    if(predicted.kill)continue
    hit(magic,tech)
    if(!s.e)continue
    const loss=h-s.h
    assert(loss>=predicted.lo&&loss<=predicted.hi,JSON.stringify({k,c,wait,roll,action,predicted,loss}))
    cases++
   }
  }
 }
 assert(cases>1100)
 console.log('PASS '+cases+' dragon damage forecasts, RNG and state isolation')
}
new Function('require',stub+'\n'+source+'\n;('+tactics.toString()+')()')(require)
let frame=step(null,{cmd:''})
Object.assign(frame.state,{l:15,k:199,peak:15,w:4,a:4,h:100,p:5,m:3,c:1,zone:4,place:'wild',turns:40})
const run=id=>step(structuredClone(frame),{cmd:'actions/'+id+'/0',confirmed:true})
const tap=id=>{frame=run(id)}
tap('dragon');assert.equal(frame.state.e.round115,0)
frame.state.h=120
tap('potion')
assert.equal(frame.state.e.round115,0)
assert.throws(()=>run('potion'),/invalid action/)
tap('fire');assert.equal(frame.state.e.edge115,1)
assert.equal(frame.state.e.drank115,undefined)
tap('potion')
const hp=frame.state.h
tap('attack')
assert.equal(frame.state.h,hp)
assert(frame.state.e.stagger115)
assert.equal(frame.state.e.round115,2)
assert.equal(frame.state.e.wait,0)
tap('cover78')
assert.throws(()=>run('shield'),/invalid action/)
tap('attack');assert(!frame.state.e.cover78)
console.log('PASS guard frame restore, boss potion limit, free cover, no shield overlap, interrupt and advancing breath')
