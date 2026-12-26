// Simulated settlement. No online calls or production data.
const fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
function check(){
 const now=Date.UTC(2026,11,24,21,59)
 Date.now=()=>now
 motion=false;L.value=1
 Object.assign(s,{g:466,cash:871,renown:123,zone:0,inCity:0,tav:1,k:5,place:'estate',room:'',dead:false,e:null,grain:0,tavAt:now})
 assert.equal(tavernPay114(2999,now),2999)
 assert.equal(tavernPay114(4,now),1)
 assert.equal(tavernPay114(1,now),1)
 assert.equal(tavernPay114(20000,now),2999)
 assert.equal(tavernPay114(1,now),0)
 assert.equal(s.cash,871)
 assert.equal(s.renown,123+Math.floor((23005-6000)/100))
 assert.equal(tavernPay114(2000,now+60000),2000)
 delete s.income114
 render()
 const click=()=>{
  const card=document.createElement('div')
  actions.append(card)
  banquet114(card)
  const btn=card.children.find(e=>e.dataset.id?.startsWith('banquet114_'))
  if(btn){btn.onclick();btn.onclick()}
  return !!btn
 }
 const fame=s.renown
 assert(click());assert(!click())
 assert.equal(s.g,306);assert.equal(s.banquets114,1);assert.equal(s.renown,fame+10)
 s.stock114=[10,0,0,0,0,0,5]
 Date.now=()=>now+60000
 assert(click());assert(!click())
 assert.equal(s.g,306);assert.equal(s.banquets114,2);assert.equal(s.renown,fame+20)
 assert.deepEqual(s.stock114,[0,0,0,0,0,0,0])
 console.log('PASS tavern daily curve, network cap, old till, two Kyiv days, full and in-kind feast, duplicate button')
}
new Function('require',stub+'\n'+src+'\n;('+check.toString()+')()')(require)
