// Run with node economy-balance169.cjs. In-memory clock and UI only.
const fs=require('node:fs')
const raw=fs.readFileSync(__dirname+'/test.cjs','utf8')
const stub=JSON.parse(raw.match(/^const stub=(.*)$/m)[1])
const code=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
function check(){
 let now=period*1200
 Date.now=()=>now
 motion=false;Math.random=()=>.5;L.value=1
 Object.assign(s,{day:1200,turnAt164:now,place:'market',zone:0,k:3,l:12,turns:0,g:2217,b:37})
 const deep=root=>root.children.flatMap(el=>[el,...deep(el)])
 function button(prefix){
  const el=deep(actions).find(e=>e.dataset.id?.startsWith(prefix))
  assert(el,prefix);return el
 }
 render()
 assert(!deep(actions).some(e=>e.dataset.id?.startsWith('hall170_')))
 openPage('estate');assert(!deep(actions).some(e=>e.dataset.id?.startsWith('deal170_')))
 window.confirm=()=>false
 button('hall170_0').onclick()
 assert.equal(s.g,2217)
 window.confirm=()=>true
 const hp=potionHP(),cap=ticketCap()
 for(let i=0;i<3;i++){
  const buy=button('hall170_'+i)
  buy.onclick();buy.onclick()
 }
 assert.deepEqual(s.guilds170,[1,1,1]);assert.equal(s.g,467)
 assert.equal(potionHP(),hp+4);assert.equal(ticketCap(),cap+1)
 openPage('market');assert(button('deal170_0').disabled)
 s.g=2217;render()
 const buy=button('deal170_0')
 buy.onclick();buy.onclick()
 assert.equal(s.turns,5);assert.equal(s.g,1737)
 s.zone=1;render()
 assert(button('deal170_1').disabled)
 now+=period;clock();render()
 const old=button('deal170_1')
 now+=period;old.onclick();assert.notEqual(s.dealDay170,s.day)
 render();button('deal170_2').onclick();assert.equal(s.lessons170,10)
 Object.assign(s,{place:'wild',e:{h:1,type:'wolf',full:10},x:0})
 render();button('attack').onclick();assert.equal(s.lessons170,9)
 Object.assign(s,{place:'wild',zone:4,l:15,h:90,g:2217,b:37,e:{b:true,h:1,type:'ogre'}})
 render();button('attack').onclick()
 assert.equal(s.g,2237);assert.equal(s.b,37);assert.equal(s.lessons170,9)
 assert.deepEqual(s.guilds170,[1,1,1])
 openPage('banking')
 const all=commands79().get('actions/bank_2237/0')
 all.onclick();all.onclick();assert.equal(s.b,2274);assert.equal(s.g,0)
 commands79().get('actions/withdraw_2274/0').onclick()
 assert.equal(s.g,2274);assert.equal(s.b,0)
 Object.assign(s,{place:'wild',h:1,b:2217,e:{type:'ogre',h:999,full:999},reprieve:false})
 render();button('attack').onclick()
 assert(s.dead);assert.equal(s.g,2174);assert.equal(s.b,2217)
}
new Function('require',stub+'\n'+code+'\n;('+check.toString()+')()')(require)
const strict=require('node:assert/strict')
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const f=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Тест'}})
Object.assign(f.state,{place:'market',k:3,l:12,g:2217})
const cmd='actions/hall170_0_0_350/0'
strict.throws(()=>step(structuredClone(f),{cmd,confirmed:true}),/invalid action/)
f.state.place='estate'
strict.throws(()=>step(structuredClone(f),{cmd}),e=>!!e.question)
const next=step(structuredClone(f),{cmd,confirmed:true})
strict.equal(next.state.g,1867)
strict.throws(()=>step(structuredClone(next),{cmd,confirmed:true}),/invalid action/)
console.log('PASS wallet, bank, death, upgrades, offers, clock, confirmation and replay')
