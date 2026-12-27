// Run node market1394-test.cjs. Local synthetic hero, no storage or network.
const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
function browser(){
 Object.assign(E.prototype,{
  isConnected:true,
  setAttribute(key,value){(this.attrs??={})[key]=value},
  hasAttribute(key){return Object.hasOwn(this.attrs||{},key)},
  toggleAttribute(key,on){if(on)this.setAttribute(key,'');else this.removeAttribute(key)},
  removeAttribute(key){if(this.attrs)delete this.attrs[key]},
  matches(){return false},
  querySelectorAll(){return []},
  querySelector(key){if(key==='button[aria-pressed=true]')return this.children.find(el=>el.attrs?.['aria-pressed']==='true')}
 })
}
function scenario(){
 const tab=()=>$('sections119').querySelector('button[aria-pressed=true]')?.dataset.show119
 const click=id=>actions.children.find(el=>el.dataset.id===id).onclick()
 Object.assign(s,{k:18,l:15,zone:0,beacons:5,turns:45,g:10000,identityPending129:false,name70:'Лада',tipsOff:false})
 for(const cargo of [false,true])for(const buyer of [true,false]){
  if(cargo)s.load={from:1,day:s.day,cost:16}
  else delete s.load
  s.beaconTrade=[buyer?-1:s.day]
  openPage('square');followPage('trade');click('market')
  assert.equal(tab(),'main','ordinary market entry with cargo='+cargo+' buyer='+buyer)
  assert(!$('market59').hidden&&$('market59').hasAttribute('data-away119'))
  selectTab133('trade');render()
  assert.equal(tab(),'trade')
  assert(!$('market59').hasAttribute('data-away119'))
  followPage('travel');previousPage()
  assert.equal(tab(),'trade')
  previousPage();click('market')
  assert.equal(tab(),'main')
  if(cargo){previousPage();click('cargo74');assert.equal(tab(),'trade')}
 }
 s.beaconTrade=[]
 openPage('bag')
 for(const [key,id] of [['stock','market'],['gear','gearMarket135']]){
  $('innTabs74').children.find(el=>el.dataset.bag77===key).onclick()
  click(id);assert.equal(tab(),'main')
  previousPage();assert.equal(bagPage77,key)
 }
 openPage('tavern');showStories74();click('market')
 assert.equal(tab(),'trade')
 const board=$('market59').firstChild
 assert.equal(board.children.length,1)
 board.open=true;board.ontoggle()
 const count=board.children.length
 assert(count>10)
 board.open=false;board.ontoggle();board.open=true;board.ontoggle()
 assert.equal(board.children.length,count)
 const before=priceOrigin
 board.children.find(el=>el.dataset.id==='priceNext').onclick()
 assert.equal(priceOrigin,(before+1)%5)
 assert.equal(tab(),'trade')
 assert($('market59').firstChild.open)
 previousPage();assert.equal(tavern74,'stories')
 console.log('PASS regular market, cargo, daily buyer, back, price board ('+count+' children when expanded)')
}
new Function('require',stub+'\n;('+browser+')();const HTMLDetailsElement=E;\n'+game+'\n;('+scenario+')()')(require)

// Exercise the identical routes through the server's renderer, which has no native details element.
const assert=require('node:assert/strict')
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const hero=step(step(null,{cmd:''}),{cmd:'identity',identity:{name:'Лада',sex:0,r:0,c:0}})
Object.assign(hero.state,{k:18,beacons:5,l:15,load:{from:1,day:hero.state.day,cost:16},g:500,p:0})
const replay=(link,cmd)=>step(structuredClone(hero),{via:['hub64/trade/0','actions/'+link+'/0'],cmd})
const buy=replay('market','actions/buyPotion/0')
assert.equal(buy.state.p,1)
assert.deepEqual(buy.state.load,hero.state.load)
const sell=replay('cargo74','actions/crateSell/0')
assert.equal(sell.state.load,undefined)
assert(sell.state.g>hero.state.g)
const next=replay('market','market59/priceNext/0')
assert.equal(next.view.priceOrigin,2)
assert(next.view.pricesOpen)
console.log('PASS Guard route replay with cargo, purchase, sale and price command')

// Optionally pass an older game.html to compare prices and count deterministic market rolls.
function quotes(){
 let rolls=0
 const original=roll59
 roll59=(...args)=>{rolls++;return original(...args)}
 const rows=[]
 for(let d=460000;d<460365;d++){
  s.day=d
  for(let f=0;f<5;f++){
   s.pens=d%2?32:0;s.kit180=[0,0,d%8]
   const to=topBuyer(f)
   record59(f,to,2);record59(f,f,1)
   const prices=Array.from({length:5},(_,z)=>offerAt(f,z,d))
   const best=topBuyer(f)
   assert.equal(best,prices.indexOf(Math.max(...prices)))
   rows.push([to,best,costOfLoad(f),...prices])
  }
 }
 return {rolls,rows}
}
const measure=code=>new Function('require',stub+'\n'+code+'\n;return ('+quotes+')()')(require)
const current=measure(game)
console.log('PASS',current.rows.length,'daily markets including deliveries, ties and bonuses,',current.rolls,'rolls')
if(process.argv[2]){
 const prior=measure(fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0])
 assert.deepEqual(current.rows,prior.rows)
 assert(current.rolls<prior.rolls)
 console.log('PASS price and buyer parity, down from',prior.rolls,'rolls')
}
