// Local checks use the same serialized frames and action IDs as online play.
const assert=require('node:assert/strict')
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
let f=step(null,{cmd:''})
Object.assign(f.state,{place:'hero',g:1666,b:109,k:3,l:14,h:80,amulet:0,worn:[0,1,5],kit180:[1,1,1,1,1,1],shards:20})
f.state.loot.fill(2)
f.state.vaultWins.fill(3)
function tap(action){f=step(structuredClone(f),{cmd:'actions/'+action+'/0',confirmed:true})}
tap('trophies183')
assert.equal(f.state.place,'bag')
assert.equal(f.view.bagPage77,'relics')
tap('relic5')
assert.deepEqual(f.state.worn,[0,1])
tap('amu1')
assert.equal(f.state.amulet,1)
tap('relic5')
tap('kit180_bag_1_1_450')
assert.deepEqual(f.state.kit180,[1,2,1,1,1,1])
assert.equal(f.state.g,1216)
f.state.place='forge'
tap('refine5')
assert.equal(f.state.loot[5],3)
assert.equal(f.state.g,1076)
assert.equal(f.state.b,109)
assert.deepEqual(f.state.worn,[0,1,5])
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
 const base=workPay()
 s.kit180[1]=1;s.worn=[0,1,5];render()
 assert.equal(workPay(),base+6)
 assert(extra183(1).includes('Разом +6'))
 assert(relicIcon(5)===kitIcon180(1))
 for(const place of ['hero','bag','hero']){
  openPage(place)
  const card=actions.children.find(el=>el.className==='wide trophies183')
  assert.equal(card.children[1].children.length,4)
  assert.equal(card.lastChild.textContent,t('amu0')+' · '+amuStat183(0))
 }
 openPage('bag')
 const old=commands79().get('actions/relic5/0')
 old.onclick();old.onclick()
 assert(!boost(5)&&!extra183(1));assert.equal(workPay(),base+2)
}
new Function('require',stub+'\n'+code+'\n;('+inspect.toString()+')()')(require)
console.log('PASS hero, inventory, forge and server share trophies, charm and accessory effects')
