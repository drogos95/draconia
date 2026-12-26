// Local Guard replay. Travel through real menu buttons, without an account or network.
const assert=require('node:assert/strict')
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const start=step(step(null,{cmd:''}),{cmd:'identity',identity:{name:'Лада',sex:0,r:0,c:0}})
const fixture=values=>{
 const frame=structuredClone(start)
 Object.assign(frame.state,values)
 return frame
}
const replay=(frame,via,cmd='navigate129')=>step(structuredClone(frame),{cmd,via})
const invalid=(frame,via,cmd)=>assert.throws(()=>replay(frame,via,cmd),/invalid action/)
const location=(frame,place,...trail)=>{
 assert.equal(frame.state.place,place)
 assert.equal(frame.state.room,'')
 assert.deepEqual(frame.view.trail.map(row=>row.place),trail)
}
const trade='hub64/trade/0',market='actions/market/0',caravans='actions/caravans135/0'
const back='back/-/0',adventures='hub64/adventures135/0',buy='wagon58/wagonBuy/0'

location(start,'square')
const shop=replay(start,[trade,market])
location(shop,'market','square','trade')
assert.equal(shop.state.g,start.state.g)
location(replay(shop,[back]),'trade','square')
location(replay(shop,[back,back]),'square')
invalid(start,[trade,caravans])
invalid(start,[trade],buy)
invalid(fixture({k:7,l:8,beacons:5}),[trade,caravans])
location(replay(fixture({k:8,l:8,beacons:5}),[trade,caravans]),'caravans135','square','trade')

const veteran=fixture({k:18,l:8,beacons:5,g:100})
for(const hero of [start,veteran]){
 for(const removed of ['market','forge','banking','wagon','fair']){
  const key='hub64/'+removed+'/0'
  invalid(hero,[key])
  invalid(hero,undefined,key)
 }
 const shared=replay(hero,[adventures])
 location(shared,'adventures135','square')
 location(replay(shared,[back]),'square')
 assert.equal(shared.state.turns,hero.state.turns)
 assert.equal(shared.state.g,hero.state.g)
}
console.log('PASS trade district, first market visit, retired shortcuts, caravan gate and shared adventures')

// Opening the caravan page is free. A purchase is legal only as the final action.
const page=replay(veteran,[trade,caravans])
location(page,'caravans135','square','trade')
assert.deepEqual([page.state.g,page.state.wagonLevel],[100,0])
invalid(veteran,[trade,market],buy)
invalid(veteran,[trade,caravans,buy])
const bought=replay(veteran,[trade,caravans],buy)
assert.deepEqual([bought.state.g,bought.state.wagonLevel],[65,1])
const returned=replay(bought,[back,back])
location(returned,'square')
assert.deepEqual([returned.state.g,returned.state.wagonLevel],[65,1])
console.log('PASS 18 victories, replayed wagon purchase and return without a second charge')

// A suggested till collection belongs to the estate, even when rest is also urgent.
for(const condition of [{h:124,m:3,g:100},{h:1,m:0,g:0,p:0,b:0}]){
 const owner=fixture({k:18,l:8,beacons:5,tav:1,inHall:0,cash:57,tipsOff:false,...condition})
 const rest=replay(owner,['hub64/tavern/0'])
 location(rest,'tavern','square')
 assert.equal(rest.view.tavern74,'rest')
 assert.equal(rest.view.office74,'')
 assert.deepEqual([rest.state.tav,rest.state.cash,rest.state.g],[1,57,condition.g])
 location(replay(rest,[back]),'square')
 location(replay(owner,['hub64/estate/0']),'estate','square')
}
console.log('PASS tavern owner with a non-empty till always enters Rest, including with low health')
