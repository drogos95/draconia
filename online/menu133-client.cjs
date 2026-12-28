// Exercise the real world, clan and market handlers together. All replies are local.
const fs=require('node:fs')
const read=p=>fs.readFileSync(__dirname+'/../'+p,'utf8')
const script=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
function part(from,to){
 const start=script.indexOf(from,script.indexOf('function online67()')),end=script.indexOf(to,start+1)
 if(start<0||end<=start)throw Error(from)
 return script.slice(start,end)
}
const handlers=part(' function add(parent,tag,value){',' function clear(){')+
 part(' const realm100=',' function home(){')+part(' const hub114=',' async function logout(){')
async function run(){
 E.prototype.isConnected=true
 const body=$('body67'),out=$('status67'),box=$('net67'),me={id:1},main176={source:'campaign'}
 const onSquare=()=>true,who=v=>v.name,home=()=>assert.fail('Lost route'),leaveRoom70=()=>{},trace=[]
 let busy=false,epoch=1,pending79=false,resting126=null,closed=false,emblem=0
 const wallet={wins:12,coins:8,mask:0,bonus:0,jobs:8,mine:[],rev:4}
 const lot={pid:1,good:0,buy:true,lots:1,price:4,name:'Лис',left:1000}
 const rpc=async(op,arg)=>{
  trace.push([op,arg])
  const a={rev:5,me:1,k:14,city:0,coins:3,done:[],date:'2026-12-26',stock:[1,0,1],rows:[],extra:{}}
  if(op==='world/guild')return {...a,guild:1,extra:{title:'Камелот',stones:5,members:[{pid:1,name:'Лис'}],chief:1},clan:{role:'chief',tier:2,emblem}}
  if(op==='world/market')return {...a,need:0,rows:[{seller:1,good:0,id:1,price:4,name:'Лис'},{seller:2,good:1,id:2,price:6,name:'Сова'}]}
  if(op==='realm/pact')return {...a,extra:{ready:true,chief:false},rows:Array(9).fill({title:'Тест'})}
  if(op==='trade114/board')return {pid:1,gold:30,total:30,rank:1,rich:[],recent:[],stock:[2,0,0,0,0,0,0],mine:[lot],orders:[lot,{...lot,pid:2,name:'Сова'}],queue:[]}
  if(op==='market/wallet')return wallet
  if(op==='market/list')return arg.kind==='inn'?[]:[{zone:0,pid:2,title:'Замок',name:'Сова',visits:17,fund:1}]
  if(op==='market/work')return {...wallet,coins:18,mask:1}
  assert(['world/family','world/people','world/news'].includes(op),op)
  return a
 }
 /*HANDLERS*/
 const all=(root=body)=>root.children.flatMap(e=>[e,...all(e)])
 const controls=label=>all().filter(e=>e.onclick&&e.textContent===label)
 const shown=label=>all().some(e=>e.textContent===label)
 const tap=async label=>{
  const buttons=controls(label)
  assert.equal(buttons.length,1,label);assert(!buttons[0].disabled,label)
  await buttons[0].onclick()
  assert(!out.textContent||out.textContent.startsWith('+50 ⬡'),out.textContent)
  assert(!all().some(e=>/undefined|NaN/.test(e.textContent)))
 }
 const back=()=>tap('‹ Назад')
 L.value=1;guard79={rev:1};box.open=true
 Object.assign(s,{zone:0,k:14,united127:true})
 const artSet=new Set()
 for(emblem=0;emblem<16;emblem++){
  await world90('guild')
  const svg=all().find(e=>e.className==='arms132').innerHTML
  assert(svg.startsWith('<svg'),svg);artSet.add(svg)
 }
 assert.equal(artSet.size,16)
 await world90('pact');assert(!controls('Наступні ›').length&&shown('Договори пропонує голова клану.'))
 await world90('family',{},null,()=>closed=true);await tap('З другом-гравцем ›')
 all().find(e=>e.placeholder==='Частина ніку').value='Сова'
 await tap('Знайти');await tap('Земляки')
 assert.equal(trace.at(-1)[1].text,'Сова');assert.equal(trace.at(-1)[1].group,'city')
 await tap('Скинути пошук');await tap('Онлайн');assert.equal(trace.at(-1)[1].group,'active');assert(!shown('Вісті'));await back()
 assert(shown('Родина'));await back();assert(closed)
 await openBazaar114('board',0,12)
 assert(controls('Лотами')[0].disabled)
 assert.equal(controls('Моя заявка · склад').length,1)
 assert(!controls('Продати за цією ціною').length)
 await tap('Поштучно');assert(controls('Поштучно')[0].disabled)
 assert(!controls('Продати · Зерно').length&&controls('Продати · Руда').length)
 assert(shown('Бракує 15 ⬡'))
 await tap('Міські роботи ›');assert(!controls('Бюро замовлень гравців').length)
 await tap('Замовлення з бюро · +35 ⬡');assert(shown('Фортеця · Замовлень 1'))
 await back();await tap('Таверни · пообідати');assert(!controls('Міські роботи').length)
 await back();await tap('Розвантажити віз · +50 ⬡');await back()
 assert(shown('Торгові ряди'));await tap('Лотами')
 assert.deepEqual(trace.at(-1),['trade114/board',{filter:0,offset:12,ranking:false}])
 await openBazaar114('rich',0,0)
 assert.deepEqual(trace.at(-1),['trade114/board',{filter:0,offset:0,ranking:true}])
 assert(shown('Твоє місце · №1 · 30 ⬡'))
 closed=false
 await world90('market',{},null,()=>closed=true)
 await tap('Лотами');await tap('Поштучно');await back();assert(closed)
 console.log('PASS all 16 clan emblems, diplomacy, family search, market ownership, prices, inn and job return routes')
}
new Function('require',stub+'\n'+script+'\nreturn ('+run.toString().replace('/*HANDLERS*/',()=>handlers)+')()')(require)
 .catch(e=>{console.error(e);process.exitCode=1})
