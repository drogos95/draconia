// Run with node equipment180.cjs. In-memory clock and UI only.
const fs=require('node:fs')
const raw=fs.readFileSync(__dirname+'/test.cjs','utf8')
const stub=JSON.parse(raw.match(/^const stub=(.*)$/m)[1])
const code=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
function check(){
 motion=false;Math.random=()=>.5;L.value=1
 Object.assign(s,{place:'hero',g:2217,b:350,w:1,a:1,k:0,l:12,h:47,zone:0})
 const command=i=>['jewel140',own140(96+i)?'raise':'buy',96+i,s.jewels140?.rev||0,s.day].join('/')
 const purchase=i=>{
  const key=command(i),price=kitQuote180(i),gold=s.g
  assert(actJewel140(key),key)
  assert(!actJewel140(key),'stale '+key)
  assert.equal(s.g,gold-price)
 }
 const separate=()=>assert(![...commands79().keys()].some(key=>key.startsWith('actions/kit180_')))
 const hp=max(),heal=potionHP(),pay=workPay(),cargo=offerAt(0,1)
 const model=()=>doll71(s.r,0,dressed('a'),dressed('w'))
 const before=model()
 render()
 separate()
 openPage('bag')
 separate()
 const stale=command(1),belt=command(0)
 assert.equal(s.g,2217);assert(!s.kit180)
 purchase(0)
 assert(!actJewel140(belt));assert(!actJewel140(stale))
 assert.equal(s.g,2037);assert.equal(max(),hp+3);assert.equal(s.h,50)
 assert(!actJewel140(command(0)),'rank lock')
 openPage('market')
 separate()
 assert(!commands79().has('actions/toAccessories127/0'))
 for(let i of [1,2,3])purchase(i)
 assert.equal(s.place,'market')
 openPage('bag')
 purchase(4);purchase(5)
 assert.equal(s.g,2217-1296);assert.equal(s.b,350)
 assert.equal(s.h,54);assert.equal(max(),hp+7)
 assert.equal(potionHP(),heal+3);assert.equal(workPay(),pay+2)
 assert.equal(offerAt(0,1),cargo+3)
 assert.equal(model(),before)
 assert.equal(kitSet180(),1)
 Object.assign(s,{place:'wild',zone:4,l:15,h:90,e:{b:true,h:1,type:'ogre'}})
 render();commands79().get('actions/attack/0').onclick()
 assert.equal(s.g,941);assert.equal(s.k,1);assert.equal(kitSet180(),1)
 s.g=449;openPage('hero');assert(!actJewel140(command(0)));openPage('bag');assert(!actJewel140(command(0)))
 s.g=450;render();purchase(0);assert.equal(s.g,0);assert.equal(kitLevel180(0),2)
 Object.assign(s,{k:150,g:500000});render()
 for(let n=1;n<7;n++)for(let i of kitIds180)if(kitLevel180(i)===n)purchase(i)
 assert.equal(kitSet180(),7);assert(!actJewel140(command(0)));assert.equal(s.g,500000-7.2*(450+1100+2600+5500+11000+21500)+450)
 s.kit180=[999,2.4,null,-1,'1',0];assert(kitIds180.every(i=>!kitLevel180(i)))
}
new Function('require',stub+'\n'+code+'\n;('+check.toString()+')()')(require)
const assert=require('node:assert/strict')
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const run=(f,cmd,confirmed=true)=>step(structuredClone(f),{cmd,confirmed})
Math.random=()=>.5
const frame=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Астер'}})
Object.assign(frame.state,{place:'hero',l:12,k:3,g:2217})
for(const page of ['hero','bag','market','forge','tavern']){
 frame.state.place=page
 assert.throws(()=>run(frame,'actions/kit180_'+page+'_4_0_270/0'),/invalid action/)
 assert.throws(()=>run(frame,'actions/kit180_bag_4_0_270/0'),/invalid action/)
 const cmd='jewel140/buy/100/0/'+frame.state.day
 const next=run(frame,cmd)
 assert.equal(next.state.place,page)
 assert.equal(next.state.g,1947)
 assert.equal(next.state.kit180[4],1)
 assert.equal(next.state.jewels140.worn[4],100)
 assert.throws(()=>run(next,cmd),/invalid action/)
 assert.throws(()=>run(frame,cmd+'/1'),/invalid action/)
 assert.throws(()=>run(frame,cmd.replace('/0/','/1/')),/invalid action/)
 assert.throws(()=>run(frame,cmd.replace('buy','raise')),/invalid action/)
 assert.throws(()=>run(frame,'actions/kit180_bag_4_0_1/0'),/invalid action/)
}
Object.assign(frame.state,{place:'wild',e:{h:1,type:'wolf',full:10,struck:true},x:0})
function forest(usedMagic16,level){
 frame.state.e.usedMagic16=usedMagic16
 frame.state.kit180=[0,0,0,level,level,0]
 return run(frame,'actions/attack/0').state
}
// The human bonus applies to the full reward after the accessory's flat gain.
const base=forest(true,0),plus=forest(true,7)
assert.equal(plus.g-base.g,7);assert.equal(plus.x,base.x+Math.round(.14*base.x))
for(const [level,withoutBonus] of [[0,base],[7,plus]]){
 const earned=withoutBonus.g-frame.state.g
 assert.equal(forest(false,level).g,withoutBonus.g+Math.round(.10*earned))
}
console.log('PASS 42 upgrades, set, rank limits, exact funds, persistence, forest, server prices, replay and models')
