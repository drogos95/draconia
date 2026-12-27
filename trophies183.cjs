// Local checks use the same serialized frames and action IDs as online play.
const assert=require('node:assert/strict')
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
let f=step(step(null,{cmd:''}),{cmd:'identity',identity:{name:'Астер',sex:0,r:0,c:0}})
Object.assign(f.state,{place:'hero',g:1666,b:109,k:3,l:14,h:80,amulet:0,worn:[0,1,5],kit180:[1,1,1,1,1,1],shards:20})
f.state.loot.fill(2)
f.state.vaultWins.fill(3)
function tap(action){f=step(structuredClone(f),{cmd:'actions/'+action+'/0',confirmed:true})}
function jewel(op,id){
 const cmd=['jewel140',op,id,f.state.jewels140?.rev||0,f.state.day].join('/')
 f=step(structuredClone(f),{cmd})
 assert.throws(()=>step(structuredClone(f),{cmd}),/invalid action/)
}
assert.throws(()=>tap('amulet190'),/invalid action/)
f=step(structuredClone(f),{cmd:'footer/bag/0'})
assert.equal(f.state.place,'bag')
assert.equal(f.view.bagPage77,'gear')
assert.throws(()=>tap('relic5'),/invalid action/)
assert.deepEqual(f.state.loot,Array(8).fill(2))
assert.throws(()=>tap('amu1'),/invalid action/)
jewel('amuon',1)
assert.equal(f.state.amulet,1)
assert.throws(()=>tap('kit180_bag_1_1_450'),/invalid action/)
jewel('raise',97)
assert.deepEqual(f.state.kit180,[1,2,1,1,1,1])
assert.equal(f.state.g,1216)
f.state.place='forge'
assert.throws(()=>tap('refine5'),/invalid action/)
jewel('refine',97)
assert.equal(f.state.loot[5],3)
assert.equal(f.state.g,1076)
assert.equal(f.state.b,109)
assert.equal(f.state.kit180[1],2)
assert.equal(f.state.amulet,1)
const fs=require('fs'),stub=JSON.parse(fs.readFileSync('test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const code=fs.readFileSync('game.html','utf8').split('<script>')[1].split('</script>')[0]
function inspect(){
 motion=false;L.value=1
 Object.assign(s,{place:'hero',k:3,l:14,amulet:0,worn:[],kit180:[1,0,1,1,1,1]})
 s.loot.fill(2);s.vaultWins.fill(3)
 for(const k of [0,3,199,200,201]){
  s.k=k;openPage('hero')
  assert(actions.parts.some(a=>a.includes('Здолано драконів · '+k+'</b>')))
 }
 s.k=3;render()
 s.loot.fill(0)
 const base=workPay(),life=max()
 s.worn=[5,5,5]
 s.loot.fill(2)
 assert.equal(workPay(),base+4)
 assert.equal(max(),life+18)
 assert.equal(new Set(Array.from({length:8},(_,i)=>linked183(i))).size,8)
 for(let i=0;i<8;i++)assert.equal(boost(i),2)
 s.kit180[1]=1;s.worn=[0,1,5];render()
 assert.equal(workPay(),base+6)
 assert(kitEffect180(1,1).includes('+6'))
 assert(extra183(1).includes('з них +4'))
 // The work trophy and its base bracelet refer to the same catalogue sprite.
 assert(relicIcon(5).includes('data-jewel142="97"'))
 assert.equal(relicIcon(5),kitIcon180(1))
 assert.equal(new Set(kitIds180.map(kitIcon180)).size,6)
 for(const place of ['hero','bag','hero']){
  openPage(place)
  assert(!Array.from($('innTabs74').children).some(el=>el.dataset.bag77==='relics'))
  if(place==='hero'){
   const summary=actions.children.find(el=>el.className?.includes('overview112')).parts.join('')
   assert(summary.includes(t('amu0'))&&!summary.includes(amuStat183(0)))
   assert(!commands79().has('actions/amulet190/0'))
  }
  else {
   assert(!commands79().has('actions/amu0/0'))
   assert.equal(amuStat183(0),t('aFx0')+' +7')
   assert.equal(amuBonus(0),7)
  }
 }
 openPage('bag')
 assert(!commands79().has('actions/relic5/0'))
 s.worn=[];render()
 assert.equal(workPay(),base+6)
 s.g=466;s.shards=16;openPage('forge')
 assert(!commands79().has('actions/refine5/0'))
 const refine=['jewel140','refine',97,s.jewels140?.rev||0,s.day].join('/')
 assert(actJewel140(refine));assert(!actJewel140(refine))
 assert.equal(s.g,326);assert.equal(s.shards,12);assert.equal(workPay(),base+8)
 assert.equal(kitLevel180(1),1);assert.equal(s.amulet,0)
}
new Function('require',stub+'\n'+code+'\n;('+inspect.toString()+')()')(require)
console.log('PASS hero, inventory, forge and server share trophies, charm and accessory effects')
