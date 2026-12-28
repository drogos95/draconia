// node hero-economy143-test.cjs — isolated in-memory game, no network or player data.
const fs=require('node:fs')
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const game=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
function check(){
 const base=structuredClone(s)
 L.value=1;motion=false;art=false
 Math.random=()=>.5
 const seed=extra=>{
  s=Object.assign(structuredClone(base),{place:'market',identityPending129:false,sex70:0,k:200,l:7,r:0,c:0,g:5000,e:null,dead:false,room:'',day:Math.floor(Date.now()/period)},extra)
  s.h=max();actions.replaceChildren()
 }
 const get=id=>actions.children.find(b=>b.dataset.id===id)
 const tap=id=>{const b=get(id);assert(b&&!b.disabled&&!b.hidden,id);b.onclick()}
 const jewel=(op,id)=>actJewel140(['jewel140',op,id,s.jewels140?.rev||0,s.day].join('/'))
 const awardRoll=roll140
 roll140=n=>0
 for(const k of [50,100,150])for(let l=1;l<15;l++){
  seed({k,l,x:1e5,place:'yard'})
  const {count,cost}=exam113()
  s.x=cost;challenge();s.e.exam113=count;pass113()
  const target=l+count,prizes=Math.floor(target/5)-Math.floor(l/5)
  assert.equal(s.l,target);assert.equal(s.x,0)
  assert.equal(jewels140().owned.length,prizes)
  if(prizes)assert(s.paper122[0].body.startsWith(t('level')+' '+5*Math.floor(target/5)+' · '))
 }
 for(const grand of [true,false]){
  seed({k:50,l:4,x:216,place:'yard'})
  equip('w',5);equip('a',5);render()
  for(let i=0;i<(grand?1:2);i++){
   tap(grand?'exam113_2':'duel')
   for(let j=0;j<30&&s.e;j++)tap('attack')
   assert(!s.dead&&!s.e)
  }
  assert.equal(s.l,6);assert.equal(s.x,grand?24:0);assert.equal(jewels140().owned.length,1)
 }
 console.log('PASS trial milestones, news, discounts and ordinary duels')
 for(const w of [0,5,6,7,8,12,13,14])for(const a of [0,5,6,7,8,12,13,14]){
  seed({w,a});setOffers130()
  const fee=setCost130(7),btn=get('outfit130_7_'+w+'_'+a+'_'+fee)
  assert.equal(!!btn,Math.max(7-w,0)+Math.max(7-a,0)>=2)
  if(!btn)continue
  const W=Math.max(7,w),A=Math.max(7,a)
  assert.equal(btn.children[1].textContent,t('weapon')+' +'+4*W+' · '+t('defence')+' +'+2*A)
  btn.onclick();btn.onclick()
  assert.deepEqual([s.w,s.a,s.g],[W,A,5000-fee])
 }
 console.log('PASS 64 sets, retained enhancements, exact fees and repeated clicks')
 for(const id of [40,80])for(let m=0;m<4;m++){
  seed({k:90,m,c:1,place:'hero'})
  for(let i=0;i<6;i++)award140(id+i)
  assert(jewel('outfit',id))
  s.place='wild';s.e={round115:0,style78:1,type:'wolf',h:1000,full:1000}
  const before=JSON.stringify(s)
  assert.equal(intent115(),1);assert(forecast115(true));assert(options141().some(x=>x.key==='fire'))
  assert(buttonHint63('fire').includes('0 MP'));assert.equal(before,JSON.stringify(s))
  play();tap('fire');assert.equal(s.m,m);assert(s.e.echo140&&s.e.h<1000)
  const hp=s.e.h;hit(true)
  if(!m){assert(get('fire').disabled);assert.equal(s.e.h,hp);assert.equal(forecast115(true),null)}
  else{assert.equal(s.m,m-1);assert(s.e.h<hp)}
  s.e={round115:0,type:'wolf',match:true,h:300,full:300};s.m=0
  assert(!freeSpell143());hit(true);assert.equal(s.e.h,300)
 }
 console.log('PASS both spell sets at 0–3 MP, forecast, one free cast and arena exclusion')
 for(let lang=0;lang<5;lang++){
  L.value=lang
  for(const i of [0,1]){
   const action=t(i?'distill':'kitchen')
   assert(!fieldYield(i,false).includes(action))
   assert(fieldYield(i,true).includes(action+' → '))
  }
  const sources=sourceJ140(106)
  for(const text of [sourceJ140(105).split(' · ')[2],sourceJ140(105).split(' · ')[3],'30'])assert(sources.includes(text))
  assert(!sources.includes(merchantTag()))
 }
 L.value=1
 seed({place:'crew'})
 const q={done:true,win:true,mins:30},h={name:'Ігор',lv:1,xp:0,trip:q}
 let draws=[4,2];roll140=n=>{const i=draws.shift();assert(i<n);return i}
 takeReport60(h,q);assert.equal(jewels140().recent,106);assert.equal(h.trip,null)
 roll140=awardRoll
 console.log('PASS harvest and expedition labels in five languages, feather acquisition')
 for(let menu=0;menu<3;menu++)for(const rich of [false,true]){
  seed({place:'estate',property:3,tav:1,inMenu:menu,grain:2,dishes:0})
  bringIn({i:2,rich})
  welcomeGuests(s.dishes/mealCost(menu))
  assert.equal(s.dishes,0);assert.equal(s.batches[Number(rich)],0)
  const paid=s.qualityPay
  homeEstate();tap('kitchen');s.inMenu=0;welcomeGuests(1)
  assert.equal(s.qualityPay,paid)
 }
 const rows=()=>{
  actions.replaceChildren();books()
  return Object.fromEntries(get('ledger60').children.filter(e=>e.className==='line').map(e=>e.children.map(x=>x.textContent)))
 }
 seed({place:'estate',tav:20,rate:6,inMenu:2,dishes:1600})
 for(let i=0;i<100;i++)welcomeGuests(7,1)
 const ledger=rows()
 assert.equal(ledger[t('sales')],'11200 ⬡')
 assert.equal(ledger['Зменшення за лімітом'],'−5100 ⬡')
 assert.equal(ledger['Виторг після ліміту'],'6100 ⬡')
 assert.equal(s.cash,4900)
 selectInn(1);selectInn(0);assert.equal(rows()[t('sales')],'11200 ⬡')
 const gold=s.g;tap('collect');assert.equal(s.g,gold+4900)
 assert.equal(s.inTaper143,0);assert.equal(rows()[t('sales')],'0 ⬡')
 // Old saves may lack an adjustment history. An online payout zeroes stays.
 Object.assign(s,{cash:100,stays:10,inCosts:20});delete s.inTaper143
 assert(!rows()[t('sales')]);assert.equal(rows()['Виторг після ліміту'],'120 ⬡')
 Object.assign(s,{cash:0,stays:0,inCosts:0,inTaper143:500})
 assert.equal(rows()[t('sales')],'0 ⬡')
 console.log('PASS meal premiums, gross sales, daily taper, branch change, legacy and payout')
 seed({k:200,l:15,zone:4,place:'wild',w:75,a:75})
 spawn(true);assert.equal(s.e.late143,1)
 const old=structuredClone(s),life=s.h
 const predicted=forecast115(false)
 hit(false)
 const lost=life-s.h
 assert(lost>1&&lost>=predicted.lo&&lost<=predicted.hi)
 s=old;delete s.e.late143;hit(false);assert.equal(life-s.h,1)
 s.e.late143=1
 let prev=Infinity
 for(let armor=0;armor<500;armor++){
  const damage=armored143(190-2*armor)
  assert(damage>=1&&damage<=prev)
  if(armor<=75)assert.equal(damage,190-2*armor)
  prev=damage
 }
 console.log('PASS late dragon forecast, existing saves, monotone armour and ordinary hits')
}
const previousClock=Date.now,previousRandom=Math.random
try{
 new Function('require',stub+'\n'+game+'\n;('+check.toString()+')()')(require)
 // Uses the packaged action dispatcher entirely in memory.
 const assert=require('node:assert/strict')
 const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
 let now=Date.UTC(2026,11,24,1,0);Date.now=()=>now;Math.random=()=>.51
 const newHero=extra=>{
  const hero=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Астер'}})
  Object.assign(hero.state,{k:200,l:7,peak:15,g:5000,x:0,h:665,m:3,turns:60,zone:0,room:'',place:'market',beacons:5},extra)
  return step(hero,{cmd:''})
 }
 const action=(hero,key='')=>step(JSON.parse(JSON.stringify(hero)),{cmd:key?'actions/'+key+'/0':'',confirmed:true})
 for(let item of [40,80]){
  const owned=Array.from({length:6},(_,i)=>item+i)
  let hero=newHero({k:90,c:1,place:'wild',m:0,h:335,jewels140:{owned,worn:[...owned,-1,-1]},e:{h:999,full:999,type:'wolf',round115:0,style78:1}})
  const next=action(hero,'fire')
  assert.equal(next.state.m,0);assert.equal(next.state.e.echo140,true)
  const reloaded=action(next)
  assert.throws(()=>action(reloaded,'fire'),/invalid action/)
 }
 console.log('PASS Guard free first cast, reload and refusal of a second unpaid cast')
 for(let level of [4,9]){
  let hero=newHero({k:50,l:level,x:999,place:'yard',w:5,a:5,h:180+level*5})
  hero=action(hero,'exam113_2');assert.equal(hero.state.e.exam113,2)
  for(let i=0;i<20&&hero.state.e;i++)hero=action(hero,'attack')
  assert.equal(hero.state.l,level+2);assert.equal(hero.state.jewels140.owned.length,1)
  assert.equal(action(hero).state.jewels140.owned.length,1)
 }
 console.log('PASS Guard accelerated trials crossing 5 and 10, one chest after reload')
 let hero=newHero({w:13,a:0})
 const next=action(hero,'outfit130_7_13_0_560')
 assert.equal(next.state.w,13);assert.equal(next.state.a,7);assert.equal(next.state.g,4440)
 assert.throws(()=>action(next,'outfit130_7_13_0_560'),/invalid action/)
 console.log('PASS Guard set VII price and replay rejection')
 Math.random=()=>.01
 hero=newHero({place:'estate',tav:20,tavAt:now,inHall:2,inMenu:2,dishes:6,batches:[0,6,0,0,0,0],g:5000,rate:6,property:3})
 now+=600000
 hero=action(hero)
 assert.equal(hero.state.dishes,0);assert.equal(hero.state.batches[1],0)
 hero.state.dishes=10000
 now+=20*3600000
 hero=action(hero)
 assert(hero.state.inTaper143>0)
 assert.equal(hero.state.cash+hero.state.inCosts-hero.state.inTips+hero.state.inTaper143,hero.state.stays*6+hero.state.inMeals)
 const chk=action(hero)
 assert.equal(chk.state.cash,hero.state.cash);assert.equal(chk.state.inTaper143,hero.state.inTaper143)
 console.log('PASS Guard royal roast premium, exact branch ledger, no double-credit on reload')
 hero=newHero({place:'estate',property:3,dishes:0,batches:[2,3,1,5,0,2],barnBatches:[0,1,3],grain:20})
 assert.deepEqual(hero.state.batches,[0,0,1,5,0,2]);assert.deepEqual(hero.state.barnBatches,[0,0,3])
 assert.equal(action(hero,'kitchen').state.batches[1],0)
 console.log('PASS Guard stale save removes phantom meal bonuses while preserving drink stock')
}finally{Date.now=previousClock;Math.random=previousRandom}
