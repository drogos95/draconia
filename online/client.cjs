// No network, no real credentials. Exercise the actual in-game handlers.
const fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/../game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/../test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
async function flow(){
 E.prototype.querySelector=function(selector){
  if(selector==='.clan133 span')return this.clanText??={}
  return fields()[0]
 }
 let releaseClan133,delayClan133
 E.prototype.setAttribute=function(n,v){this[n]=v}
 E.prototype.checkValidity=()=>true
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false;this.onclose?.()}
 window.localStorage=storage
 let feed120=null
 let list119=null
 let wallet={wins:10,coins:10,jobs:1,mask:1,rev:1,bonus:0,mine:[]}
 let main=null,readCount=0,joined=0
 const step=new Function(require('./guard/build.cjs').replace('export function','function')+';return step79')()
 const frame=step(null,{cmd:''})
 const hero=frame.state
 Object.assign(hero,{sex70:1,united127:true,stock114:[0,0,0,0,0,0,0],grain:0,g:300})
 const server=(gold,stock)=>{
  hero.g=gold
  if(stock)hero.stock114.splice(0,Math.min(stock.length,6),...stock.slice(0,6))
  if(stock?.length===7)hero.grain=stock[6]
 }
 let notes=[],hidden=false,look71={sex:1,armor:1,weapon:1,wins:0,fires:1},alerts=1,letters=[{mine:false,at:Date.now(),text:'Тест'}]
 let inscribed=false
 let creates=0,failLogin=false
 let count=0,profile={},rpcFailure,online=true
 const calls=[]
 // Simulate each settlement in the same account read by Guard.
 const goldInputs=[]
 const exchangeRequests=[]
 let exchangeResult,exchangeFailure
 const fetchMock=async(url,o)=>{
  if(!online)throw Error('test')
  count++
  const {op,arg}=JSON.parse(o.body)
  const reply=(v,ok=true)=>({ok,json:async()=>v})
  if(url.split('?')[0].endsWith('/roads-guard')){
   assert.equal(o.headers.Authorization,'Bearer only-memory')
   const body=JSON.parse(o.body)
   assert.equal(body.cmd,'');assert(!('state' in body))
   return reply({state:structuredClone(hero),view:structuredClone(frame.view),rev:++readCount})
  }
  if(url.endsWith('/rpc/roads_society127'))return reply({rev:readCount,gained:2})
  if(url.endsWith('/rpc/roads_realms121')){
   assert.equal(o.headers.Authorization,'Bearer only-memory')
   assert.equal(op,'list')
   assert(['kingdom','world'].includes(arg.kind))
   assert.deepEqual(arg,{kind:arg.kind,offset:0,q:''})
   return reply({me:7,wins:0,personal:false,race:0,mine:[],rows:[],day:'2026-12-25',more:false,residence:null})
  }
  if(url.endsWith('/rpc/roads_trade114')){
   assert.equal(o.headers.Authorization,'Bearer only-memory')
   const d=merchant
   if(op!=='board'){assert.equal(arg.rev,d.rev);assert.equal(arg.day,d.day);d.rev++}
   if(op==='queue'){
    assert.equal(arg.good,0);assert.equal(arg.lots,1)
    d.queue=[{good:0,left:0,qty:10}]
   }else if(op==='claim'){d.stock[0]+=10;d.queue=[];d.wood=10;d.xp++}
   else if(op==='sell'){
    assert.equal(arg.price,4);assert.equal(arg.lots,1);assert.equal(arg.good,0)
    d.stock[0]-=10;d.mine.push({id:3,pid:7,name:'Крук',good:0,price:4,lots:1,left:300})
   }else if(op==='cancel'){assert.equal(arg.id,3);d.mine=[];d.stock[0]+=10}
   else assert.equal(op,'board')
   server(d.gold,d.stock)
   return reply(structuredClone(d))
  }
  if(url.endsWith('/rpc/roads_port114')){
   if(op==='chronicle')return reply([])
   assert.fail('Unexpected delivery into a shared warehouse')
  }
  if(url.endsWith('/rpc/roads_art114')){
   artCalls.push({op,arg,token:o.headers.Authorization})
   server(artResult.gold)
   return reply(structuredClone(artResult))
  }
  if(url.endsWith('/rpc/roads_exchange113')){
   exchangeRequests.push({op,arg,token:o.headers.Authorization})
   if(exchangeFailure)return reply({message:exchangeFailure},false)
   server(exchangeResult.coins*5+exchangeResult.change114,exchangeResult.stock)
   return reply(structuredClone(exchangeResult))
  }
  if(url.endsWith('roads_hall127')){
   assert.equal(op,'till')
   return reply({rev:readCount,amount:0,meals:0,family:0,rooms:0})
  }
  if(url.endsWith('roads_hero176')){
   if(op==='open')return reply(main||{source:null,campaignRev:0})
   assert.equal(op,'choose')
   assert.deepEqual(arg,{source:'campaign',campaignRev:0,confirm:'keep-campaign-7'})
   joined++
   return reply(main={rev:1,source:'campaign'})
  }
  if(url.endsWith('roads-enroll')){creates++;return reply({id:'12345678abcdef00'})}
  if(failLogin&&url.includes('grant_type=password'))throw Error('interrupted')
  if(url.endsWith('roads_crown')){
   calls.push('crown/'+op)
   const extra={chief:true,tax:1,funds:5,king:'Рута',keep:true,open:true,parts:[0,0,0,0,0,0],home:1,mate:1,pet:{element:1,nature:0,bond:3},member:true,rogue:true,road:1,qualified:true}
   const rows={fort:[{pid:8,name:'Рута',title:'Гора'}],heirs:[{id:3,title:'Рута',skills:[1,1,1],talent:1}],jobs:[{job:1,xp:2}],altar:[{pid:8,name:'Рута',party:[0,1]}],inbox:[{kind:'fort.pledge',fresh:true}]}
   return reply({me:7,rev:1,k:14,city:0,rows:rows[op]||[],done:[],stock:[1,1,1,0,0],extra,date:'2026-12-24'})
  }
  if(url.endsWith('roads_age')){
   calls.push('age/'+op)
   const extra={tally:[1,0,0],coins:5,arms:null,self:true,deeds:{craft:1},friend:[0],lands:[0],services:[0],name:'Крук',born:'2026-12-24',wins:0,last:0}
   const rows=op==='lands'?[{zone:0,steps:[]},{zone:1,steps:[1]},{zone:2,steps:[0,1]},{zone:3,steps:[1,0,1]}]:op==='folk'?[{npc:0,trust:2,visits:2,answer:0}]:[]
   return reply({me:7,rev:1,k:200,city:0,rows,era:3,done:[],stock:[1,1,1,0,0],extra,date:'2026-12-24'})
  }
  if(url.endsWith('roads_saga')){
   calls.push('saga/'+op)
   const extra={boss:0,team:null,league:0,weak:1,danger:0,goal:2,crowd:0,border:1,temple:{title:'Обрій'},stock:[1,1,1,0,0],mate:'Ім’я',home:1}
   return reply({me:7,rev:1,k:200,city:0,rows:[],done:[],stock:[1,1,1,0,0],extra,date:'2026-12-24'})
  }
  if(url.endsWith('roads_realm')){
   if(op==='smith'){
    if(arg.do==='offer')goldInputs.push({type:'smith',price:arg.pick,id:arg.id})
    const ring={title:'Перстень',part:0,id:1,holder:7,history:['Крук'],rarity:1}
    return reply({me:7,rev:1,k:14,city:0,rows:[ring,{...ring,id:2,holder:8,price:19}],coins:19,change114:2,done:[],stock:[1,0,0,0,0],extra:{parts:1},date:'2026-12-24'})
   }
   const extra={event:2,parts:0,chief:true,ready:true,treaties:[],tokens:1,elder:true}
   return reply({me:7,rev:1,k:200,city:0,rows:[],done:[],stock:[1,1,1,0,0],need:0,extra:op==='honor'?{escort:1}:extra,date:'2026-12-24'})
  }
  if(url.endsWith('roads_clan132')){
   assert.equal(o.headers.Authorization,'Bearer only-memory')
   return reply({me:7,rev:1,k:14,guild:1,city:0,rows:[],done:[],extra:{title:'Гора',members:[],stones:0},clan:{role:'member',fort:'Авалон',tier:1},date:'2026-12-24'})
  }
  if(url.endsWith('roads_world')){
   if(op==='person'){
    if(delayClan133)await delayClan133
    return reply({me:7,rev:3,k:14,rows:[],done:[],extra:{name:'Рута',title:arg.id===7?'Камелот':'Дуб & Рута'}})
   }
   if(op==='market'){
    if(arg.do==='sell')goldInputs.push({type:'market',price:arg.price,pick:arg.pick})
    return reply({me:7,rev:1,k:14,city:0,rows:[{name:'Рута',id:9,seller:8,price:8,good:0}],coins:8,change114:4,done:[],stock:[1,0,0,0,0],need:0,extra:{bakery:true},date:'2026-12-24'})
   }
   const extra={bakery:true,members:[],need:3,damage:0,puzzle:0,story:0,zone:0}
   return reply({me:7,rev:1,k:14,guild:1,city:0,rows:[],done:[],stock:[0,0,0,0,0],need:0,extra,date:'2026-12-24'})
  }
  if(url.endsWith('roads_legends')){
   if(op==='inscribe'){assert.equal(look71.wins,200);inscribed=true}
   if(op==='hide')inscribed=false
   return reply({mine:inscribed,items:inscribed?[{entry:1,name:'Крук',race:1,sex:1,law:2,inscribed:'2026-12-24'}]:[]})
  }
  if(url.endsWith('roads_social')){
   if(op==='view')return reply({...look71,level:13,sex:1,race:1,job:1})
   assert(!arg.look)
   if(op==='chat'||op==='send')alerts=0
   if(op==='send')letters.push({mine:true,text:arg.text,at:Date.now()})
   return reply({requests:0,unread:alerts?{8:1}:{},letters})
  }
  if(url.endsWith('roads_chat')){
   if(feed120&&op==='page')return reply(feed120(arg))
   if(op==='post')notes.push({id:2,author:7,name:'Крук',body:arg.body,sex:1,race:0,profession:0,posted:Date.now()})
   if(op==='mute')hidden=true
   if(op==='unmute')hidden=false
   if(op==='muted')return reply(hidden?[{id:8,name:'Рута'}]:[])
   if(op==='erase')notes=notes.filter(m=>m.id!==arg.id)
   const peer={id:1,name:'Рута',author:8,sex:1,profession:0,race:3,wins:200,posted:Date.now(),body:'<i>Ринок</i>'}
   return reply(arg.room==='world'?[...hidden?[]:[peer],...notes]:[])
  }
  if(url.endsWith('roads_market')){
   if(op==='wallet'){server(wallet.coins*5);return reply(wallet)}
   if(op==='list')return reply(list119?list119(arg):[{title:'Сова',id:8,pid:9,name:'Крук',visits:0}])
   if(op==='meal'){assert.equal(arg.rev,1);assert.equal(arg.id,8);wallet={...wallet,rev:2,bonus:5,coins:6};server(30);return reply(wallet)}
   if(op==='work'){assert.equal(arg.job,1);assert.equal(arg.rev,2);wallet={...wallet,rev:3,bonus:0,coins:21,mask:3};server(105);return reply(wallet)}
   throw Error(op)
  }
  if(url.endsWith('/roads-nickname'))calls.push('nickname')
  const rotate=url.includes('grant_type=refresh_token')
  if(rotate)calls.push('rotate')
  if(!op)return reply({access_token:'only-memory',refresh_token:rotate?'test-renewed':'test-session',expires_at:Date.now()/1000+600})
  assert.equal(o.headers.Authorization,'Bearer only-memory')
  calls.push(op)
  if(op==='info')return reply(profile)
  if(op==='join')return reply(profile={id:7,name:arg.name,rev:0})
  if(op==='town')return reply({total:9,people:[{name:'Рута',id:arg.offset?9:8}]})
  assert(!['save','read'].includes(op),'Unexpected legacy snapshot request')
  if(op==='friends')return reply([{id:8,name:'Рута',accepted:true}])
  if(op==='chat')return reply([])
  if(op==='send')return reply([{mine:true,text:arg.text,at:Date.now()}])
  return reply({})
 }
 // The UI catches network errors. Preserve assertion failures for the test runner.
 fetch=async(...args)=>{
  try{return await fetchMock(...args)}
  catch(error){if(error.code==='ERR_ASSERTION')rpcFailure??=error;throw error}
 }
 const deep=n=>n.children.flatMap(e=>[e,...deep(e)])
 const all=()=>deep($('body67'))
 const fields=()=>all().filter(e=>e.maxLength)
 const tap=async text=>{
  const el=all().find(e=>e.textContent===text&&e.onclick);assert(el,text+' '+$('status67').textContent)
  await el.onclick()
 }
 L.value=1 // The UI assertions below use Ukrainian labels, including sign-in.
 syncSquare67=online67()
 const lastPlace121=s.place,turns121=s.turns
 s.place='travel'
 render()
 const entry121=Array.from(actions.children).find(el=>el.dataset.id==='realms121')
 assert(entry121)
 assert(![...commands79().values()].includes(entry121))
 await entry121.onclick()
 assert(all().some(el=>el.textContent==='Увійти у гру'))
 assert.equal(count,0)
 assert.equal(s.turns,turns121)
 $('net67').close()
 s.place=lastPlace121
 render()
 await innDirectory119()
 assert(all().some(el=>el.textContent==='Увійти у гру'))
 assert.equal(count,0)
 $('net67').close()
 await $('gate67').onclick()
 assert.equal(count,0)
 await tap('Уже є акаунт? Увійти')
 fields()[0].value='test@example.invalid';fields()[1].value='dummy1234'
 saveRoads()
 const guest=storage.road13
 assert(guest)
 await tap('Увійти');fields()[0].value='Крук';await tap('Вийти на площу онлайн')
 assert.equal(main?.source,'campaign',$('status67').textContent)
 assert.equal(joined,1);assert(guard79&&s.united127&&readCount===1)
 assert.equal(storage.road13,guest)
 assert(!all().some(e=>e.textContent?.includes('Обрати · Герой із пристрою')))
 await new Promise(resolve=>require('timers').setImmediate(resolve));syncSquare67()
 if(!$('net67').open)await $('gate67').onclick()
 assert(!all().some(e=>['Друзі й листи','Чат','Хто на площі','Мій профіль','Світ · вісті й мешканці','Таверни гравців','Королівства й світи'].includes(e.textContent)))
 $('net67').close()
 const plaza=async id=>{
  assert(!$('net67').open&&!$('social134').hidden,id)
  await $(id).onclick()
  assert($('net67').open,id)
 }
 await portalEntry121('kingdom')
 assert(all().some(el=>el.textContent==='На карті ще немає королівств'),$('status67').textContent)
 assert(!all().some(el=>el.dataset.action121==='create'))
 await tap('Світи гравців')
 assert(all().some(el=>el.textContent==='Перший портал ще не відкрився'))
 assert(!all().some(el=>el.dataset.action121==='create'))
 await tap('‹ Назад')
 await societyEntry127('news');await tap('Рейтинг');await tap('Зала легенд');assert(!all().some(e=>e.textContent==='Додати мою легенду'))
 await tap('‹ Назад')
 await tap("‹ Назад")
 assert(guard79&&s.united127)
 await $('inbox71').onclick();await tap('Події світу · 1 ›');await tap('Позначити всі прочитаними');await tap('‹ Назад');await tap('‹ Назад')
 await societyEntry127('news');await tap('Справи')
 const merchant={pid:7,day:'2026-12-25',rev:16,gold:300,locked:0,xp:0,cap:4,queue:[],stock:[0,0,0,0,0,0,0],
  mine:[],orders:[],recent:[],wood:0,woodLeft:2,contracts:[],rich:[{rank:1,name:'Крук',pid:7,xp:0,wins:0,total:300}],rank:1,total:300}
 const direct={'Оборона міста':'boss','Дуелі':'duels','Клани':'guild','Міська рада':'council','Доставка ресурсів':'routes'}
 for(const label of ['Торгові ряди','Оборона міста','Дуелі','Клани','Родина','Міська рада','Таємниці','Пантеон','Репутація','Знайомі','Колекційні прикраси','Подія міста','Доставка ресурсів']){
  const entry=all().find(e=>e.onclick&&e.children.some(child=>child.textContent===label+' ›'))
  const trading=['Торгові ряди','Колекційні прикраси'].includes(label)
  if(trading){
   assert(!entry,'Duplicate '+label)
   const access=all().find(e=>e.onclick&&e.children.some(child=>child.textContent==='Біржа п’яти міст ›'))
   assert(access);await access.onclick()
   if(label==='Торгові ряди'){await tap('Торги');await tap('Поштучно')}
   else{await tap('Робота');await tap('Колекційні прикраси ›')}
  }else if(direct[label]){
   assert(!entry,'Duplicate '+label);await tap('‹ Назад')
   if(label==='Клани'){
    const tile=deep($('hub64')).find(e=>e.dataset.id==='clans132')
    assert(tile&&tile.dataset.city114)
   }
   await societyEntry127(direct[label])
  }else{assert(entry,label);await entry.onclick()}
  assert(all().some(e=>e.textContent===label),label+' '+$('status67').textContent)
  if(label==='Торгові ряди'){
   assert(all().some(e=>e.textContent.startsWith('Золото · 44 ⬡')))
   assert(all().some(e=>e.textContent==='Купити за 40 ⬡'))
   fields()[0].value='22';await tap('Продати · Зерно');assert.equal(goldInputs.length,0)
   fields()[0].value='35';await tap('Продати · Зерно')
   assert.deepEqual(goldInputs.splice(0),[{type:'market',price:7,pick:0}])
  }
  if(label==='Колекційні прикраси'){
   assert(all().some(e=>e.textContent.startsWith('Золото · 97 ⬡')))
   assert(all().some(e=>e.textContent==='Купити за 95 ⬡'))
   fields()[0].value='151';await tap('Виставити');assert.equal(goldInputs.length,0)
   fields()[0].value='150';await tap('Виставити')
   assert.deepEqual(goldInputs.splice(0),[{type:'smith',price:30,id:1}])
  }
  if(label==='Клани'){
   await tap('Війни й союзи')
   await tap('Дипломатія ›')
   assert(all().some(e=>e.textContent==='Дипломатія'))
   await tap('‹ Назад')
   assert(!all().some(e=>['Міська рада ›','Спільне підземелля ›','Облоги та присяги ›'].includes(e.textContent)))
   await tap('‹ Назад')
  }
  const more={'Міська рада':'Корона міста','Таємниці':'Драконяче гніздо','Репутація':'Братство розбійників','Пантеон':'Битва за трон'}[label]
  if(more){
   await tap(more+' ›')
   assert(all().some(e=>e.textContent===more),more)
   if(label==='Таємниці')await tap('Зігріти')
   await tap('‹ Назад')
  }
  const page={'Торгові ряди':'Особисті замовлення','Родина':'Весілля й спадщина','Міська рада':'Кордони й лиха','Пантеон':'Храми й обряди'}[label]
  if(label==='Торгові ряди'){await tap('Пекарня ›');await tap('‹ Назад')}
  if(label==='Таємниці'){assert(all().some(e=>e.textContent==='Пригода дня'));await tap('Далекі землі ›');await tap('Покликати шахтарів');await tap('‹ Назад')}
  if(label==='Репутація'){
   await tap('Життєпис');await tap('Зберегти герб');await tap('‹ Назад')
  }else if(label==='Знайомі'){
   await tap('Розділимо між сусідами')
  }
  if(page){
   await tap(page+' ›')
   if(label==='Родина'){await tap('Нащадки ›');await tap('Обрати спадкоємця');await tap('‹ Назад')}
   await tap('‹ Назад')
  }
  await tap('‹ Назад')
  if(trading){await tap('‹ Назад');await tap('‹ Назад');assert(all().some(e=>e.textContent==='Справи'))}
  if(direct[label]){await societyEntry127('news');await tap('Справи')}
 }
 await tap('Вісті');await tap('Літопис світу ›');await tap('Епохи ›');await tap('Сталь · 0')
 await tap('‹ Назад');await tap('‹ Назад');await tap('‹ Назад')
 for(const [tab,name] of [['fort','Облоги та присяги'],['jobs','Професії'],['league','Ліга звань'],['raid','Спільне підземелля'],['people','Гравці']]){
  let returned=false
  await societyEntry127(tab,{back:()=>returned=true})
  assert(all().some(e=>e.textContent===name),name)
  if(tab==='fort')await tap('Мури · 0/3')
  if(tab==='raid'){await tap('Моя історія та реліквії ›');await tap('‹ Назад')}
  if(tab==='people'){await tap('Наставництво ›');await tap('‹ Назад')}
  await tap('‹ Назад');assert(returned&&!$('net67').open,tab)
 }
 assert.equal(new Set(calls.filter(k=>k.startsWith('crown/'))).size,8)
 assert.equal(new Set(calls.filter(k=>k.startsWith('age/'))).size,5)
 assert.equal(new Set(calls.filter(k=>k.startsWith('saga/'))).size,9)
 assert(!$('net67').open)
 look71.wins=200;s.k=200;await societyEntry127('news');await tap('Рейтинг');await tap('Зала легенд');assert(!inscribed)
 await tap('Додати мою легенду');assert(inscribed&&all().some(e=>e.textContent==='Крук · Богиня'))
 await tap('Прибрати мій запис із зали');assert(!inscribed)
 await tap('‹ Назад');await tap('‹ Назад');s.k=0;look71.wins=0
 await plaza('chat70');assert.equal(look71.sex,1)
 assert(all().some(e=>e.textContent==='<i>Ринок</i>'&&!e.innerHTML))
 assert(all().some(e=>e.dataset.portrait76==='hd15_3'))
 {
  const notice={id:31,author:7,name:'Система',body:'<b>Крук</b> здобуває звання «Бог»!',posted:Date.now(),event120:'rank'}
  const legends=()=>all().filter(e=>e.className==='legend120')
  feed120=()=>[{...notice}]
  await tap('Оновити')
  assert.equal(legends().length,0)
  assert(all().some(e=>e.className==='author70'&&e.children.some(c=>c.textContent==='Система · я')))
  notice.system=true
  await tap('Оновити')
  assert.equal(legends().length,1)
  assert(!deep(legends()[0]).some(e=>e.onclick||e.className==='author70'))
  assert(deep(legends()[0]).some(e=>e.textContent===notice.body&&!e.innerHTML))
  assert(deep(legends()[0]).some(e=>e.textContent==='Система'))
  await tap('Оновити');assert.equal(legends().length,1)
  await tap('Торгівля');assert(!legends().length&&!all().some(e=>e.textContent===notice.body))
  const history=Array.from({length:29},(_,i)=>({...notice,id:i+2,system:false,name:'Друг'}))
  feed120=({before})=>before===undefined?[...history,notice]:before===2?[{...notice,id:1,body:'Інший подвиг'}]:[]
  await tap('Загальний');await tap('Раніші повідомлення')
  assert.equal(legends().length,2)
  assert(deep(legends()[0]).some(e=>e.textContent==='Інший подвиг'))
  feed120=null;await tap('Оновити')
  console.log('PASS world announcements, plain text, no impersonation, no player actions, refresh and earlier posts')
 }
 const message=()=>fields().find(e=>e.placeholder==='Повідомлення…')
 const author=async name=>{const a=all().find(e=>e.className==='author70'&&e.children.some(c=>c.textContent===name));assert(a,name);await a.onclick()}
 // A supplementary character consumes two UTF-16 units but one database character.
 assert(message().maxLength>=480)
 for(const letter of ['я','🐉']){
  message().value=letter.repeat(241);message().oninput()
  assert.equal(message().value,letter.repeat(240))
 }
 message().value='Моя чернетка';message().oninput()
 await tap('Торгівля');assert(!message().value)
 await tap('Місто');await tap('Допомога');await tap('Загальний')
 assert.equal(message().value,'Моя чернетка')
 await author('Рута');await tap('Відповісти в чаті')
 assert.equal(message().value,'@Рута Моя чернетка')
 await tap('Надіслати');assert.equal(notes[0].sex,1);assert(!message().value)
 await author('Крук · я');await tap('Видалити моє повідомлення');assert.equal(notes.length,0)
 await author('Рута');await tap('Приховати в публічних каналах');assert(hidden)
 await tap('Приховані');await tap('Рута #8 · Показати');assert(!hidden)
 await tap('Приватні');await tap('‹ Назад')
 const visible114=label=>all().some(e=>e.textContent===label)
 assert(!visible114('Міська біржа · таверни й замки')&&!visible114('Склад і спільний рейд'))
 s.place='square';s.e=null;s.dead=false;render()
 // Empty directory, city changes, retries and owner controls use the real UI.
 {
  const walletBefore=wallet
  const zone=s.zone
  $('net67').close()
  list119=()=>[]
  wallet={...wallet,wins:0}
  await innDirectory119()
  const includes=v=>all().some(e=>e.textContent?.includes(v))
  assert(includes('У цьому місті гравці ще не відкрили таверн'))
  assert(!includes('Пообідати ·')&&!includes('Заснувати таверну'))
  assert(includes('серверній кампанії'))
  online=false;await tap('Оновити');online=true
  assert(includes('Не вдалося завантажити заклади'))
  hero.k=5;wallet={...wallet,wins:5,jobs:6,coins:60}
  const venue={kind:'inn',id:11,pid:7,zone,title:'Моя пристань',visits:2,earned:4}
  list119=()=>[null,{...venue,pid:0,name:'Хтось'},{...venue,pid:8,kind:'keep',name:'Замок'},{...venue,pid:8,name:'Не тут',zone:(zone+1)%5},{...venue,name:'Я'}]
  await tap('Спробувати ще раз')
  assert(!includes('Моя пристань')&&!includes('Пообідати ·'))
  await tap('Заснувати таверну')
  assert(includes('Публічна назва')&&includes('Заснувати таверну · 300 ⬡'))
  $('net67').close()
  wallet={...wallet,mine:[venue]}
  await innDirectory119()
  assert(includes('Моя пристань · твоя таверна')&&!includes('Пообідати ·')&&!includes('ще не відкрили'))
  assert(includes('Керувати таверною'))
  const next=(zone+1)%5
  list119=arg=>arg.zone===next?Array.from({length:9},(_,i)=>({pid:i+12,id:i+17,zone:next,name:'Господар',title:'Приморська '+i,kind:'inn',visits:i})).slice(arg.offset):[]
  const select=all().find(e=>e.onchange&&e.children?.length===5)
  assert(select);select.value=String(next);select.onchange();await new Promise(resolve=>require('timers').setImmediate(resolve))
  assert(includes('Приморська 0')&&!includes('Приморська 8')&&!includes('Моя пристань'))
  assert.equal(all().filter(e=>e.textContent?.startsWith('Пообідати ·')).length,8)
  await tap('Наступні ›');assert(includes('Приморська 8')&&!includes('Приморська 0'))
  await tap('‹ Попередні');assert(includes('Приморська 0'))
  await tap('‹ Назад');assert(!$('net67').open)
  hero.k=0;wallet=walletBefore;list119=null
  console.log('PASS player inn directory, sign-in, empty, retry, opening, no self-meals, city switching and paging')
 }
 const cityButton=deep($('hub64')).find(e=>e.dataset.city114)
 assert(cityButton&&!Array.from(commands79().values()).includes(cityButton))
 await city114()
 assert(visible114('Купити')&&visible114('Продати')&&visible114('Аукціон і рейтинг'))
 await tap('Купити');await tap('Деревина ×10 · 3–5 ⬡/шт.')
 const amounts119=all().filter(e=>e.type==='number')
 assert.equal(amounts119.length,2)
 amounts119[1].value='11';amounts119[1].oninput()
 assert(all().some(e=>e.textContent.includes('Бракує 140 ⬡')))
 amounts119[1].value='2';amounts119[1].oninput()
 await tap('Перевірити заявку')
 assert(all().some(e=>e.textContent.includes('80 ⬡')))
 await tap('Скасувати')
 assert.equal(all().filter(e=>e.type==='number')[1].value,'2')
 await tap('‹ Назад');await tap('‹ Назад')
 await tap('Продати');assert(visible114('Склад порожній'))
 await tap('‹ Назад')
 await tap('Заготовити деревину');await tap('Забрати готові партії')
 assert.equal(merchant.stock[0],10)
 assert(visible114('До замовлень · 10 колод за 20 ⬡ ›'));assert.equal(s.stock114[0],10)
 await tap('‹ Назад');await tap('Торги');await tap('Створити заявку');await tap('Деревина ×10 · 3–5 ⬡/шт.')
 await tap('Продати');await tap('Перевірити заявку')
 assert(all().some(e=>e.textContent.includes('від 38 ⬡')))
 await tap('Підтвердити');assert.equal(merchant.stock[0],0)
 await tap('Зняти заявку');await tap('Підтвердити');assert.equal(merchant.stock[0],10)
 assert(visible114('Спільний склад')&&!visible114('Передати герою'))
 assert.equal(s.stock114[0],10);assert.equal(s.g,merchant.gold)
 await tap('Багатії');assert(visible114('№1 · Крук · ти'))
 await tap('Літопис п’яти міст');await tap('‹ Назад')
 console.log('PASS direct purchase, shortage, cancellation, city exchange, gather, sell, fee preview, return, shared stock, chronicle and ranking')
 await tap('Робота')
 await tap('Міські роботи й заклади');await tap('Таверни · пообідати')
 await tap('Нові');await tap('Пообідати · −20 ⬡, потім +25 ⬡')
 await tap('Доставити зерно · +75 ⬡');assert.equal(wallet.coins,21)
 assert(!all().some(e=>e.textContent==='Бюро замовлень'||e.textContent==='Бюро замовлень ›'))
 assert(!all().some(e=>e.textContent==='Таверни й виторг'))
 await tap('‹ Назад')
 // The hero sees each exchange settlement without a separate delivery.
 const boardLabel='Добові запаси'
 const shown=label=>all().some(e=>e.textContent===label)
 const board={pid:7,change114:3,day:'2026-12-25',rev:wallet.rev,coins:wallet.coins,stock:[0,0,0,0,0],
  worked:true,harvested:false,allJobs:false,ironTaken:false,delivered:false,god:false,given:false,blessedBy:null,participants:[],lots:[],recent:[],more:false,
  raid:{role:null,counts:[0,0,0],won:false,claimed:false}}
 const exchangeTap=async(label,changes={},op='board',params={},offset=0)=>{
  const arg=op==='board'?{offset}:{...params,day:board.day,rev:board.rev,offset}
  if(op!=='board'&&!exchangeFailure)board.rev++
  Object.assign(board,changes)
  exchangeResult=board
  if(label==='dragon135'){
   assert(!shown('Рейд')&&!shown('Спільний рейд'))
   $('net67').close();await societyEntry127('dragon135');assert(shown('Дракон п’яти міст'))
  }else await tap(label)
  assert.deepEqual(exchangeRequests.splice(0),[{op,arg,token:'Bearer only-memory'}],label)
  assert.equal(s.g,hero.g)
  if(!exchangeFailure)assert(shown('Золото · '+(board.coins*5+3)+' ⬡'),$('status67').textContent)
 }
 const confirmExchange=async(label,changes,op,params)=>{
  await tap(label)
  assert(!exchangeRequests.length&&shown('Підтвердити'))
  await exchangeTap('Підтвердити',changes,op,params)
 }
 await city114();await tap('Робота')
 await exchangeTap(boardLabel)
 await exchangeTap('Забрати деревину й смолу',{harvested:true,stock:[1,1,0,0,0]},'harvest')
 assert(!shown('Забрати деревину й смолу')&&!shown('Виготовити смолоскип')&&!shown('Виставити на годину'))
 assert(shown('Біржа п’яти міст')&&!shown('Старі торги'))
 const lot={id:35,seller:7,name:'Крук',good:2,price:7,next:7,bidder:null,left:3600}
 await exchangeTap('Оновити',{lots:[lot]})
 await exchangeTap('Старі торги')
 assert(shown('Смолоскип · 35 ⬡')&&!shown('Ставка · 35 ⬡'))
 exchangeFailure='changed'
 await exchangeTap('Зняти з торгів',{},'cancel',{id:35})
 assert($('status67').textContent.includes('Онови сторінку торгів'))
 exchangeFailure=null
 await exchangeTap('Зняти з торгів',{lots:[],stock:[1,1,1,0,0]},'cancel',{id:35})
 const peer={id:51,seller:8,name:'Рута',good:0,price:3,next:3,bidder:null,left:235}
 await exchangeTap('Оновити',{rev:board.rev+1,coins:29,lots:[peer],recent:[{good:2,price:8,name:'Рута',bought:false}]})
 assert(shown('Завершені угоди')&&shown('Смолоскип · +40 ⬡ · Рута')&&!shown('Ставка · 15 ⬡'))
 const lots=Array.from({length:12},(_,i)=>({...peer,id:51+i,price:5,bidder:9,next:6}))
 await exchangeTap('Оновити',{rev:board.rev+1,lots,more:true,coins:29})
 await exchangeTap('Наступні лоти ›',{lots:[{...peer,id:63,bidder:9,price:99,next:null}],more:false},'board',{},12)
 assert(shown('Деревина · 495 ⬡'))
 await exchangeTap('‹ Попередні лоти',{lots,more:true})
 // Simulate a different Kyiv day with no other human at the gate.
 const today115=structuredClone(board)
 const team115={role:null,counts:[0,0,0],won:false,claimed:false,helper:null,weak:1,bonus:false,iron:false,grain:0}
 await exchangeTap('dragon135',{raid:team115})
 assert(all().some(el=>el.textContent.includes('пікірує на браму')))
 const scout115={...team115,role:0,counts:[1,0,0]}
 await exchangeTap('Розвідка',{raid:scout115,stock:[0,0,0,0,0]},'raid',{role:0})
 assert(shown('Знайти зерно на торгах')&&shown('Знайти підкову на торгах')&&!shown('Найняти · Оборона'))
 await exchangeTap('Оновити',{raid:{...scout115,grain:1},stock:[0,0,0,0,1]})
 await tap('Найняти · Оборона');assert(shown('Підтвердити')&&!exchangeRequests.length)
 await exchangeTap('Скасувати')
 const ally115={...scout115,counts:[1,1,0],helper:1,won:true,bonus:true}
 await confirmExchange('Найняти · Оборона',{raid:ally115,stock:[0,0,0,0,0]},'hire',{role:1})
 assert(shown('Підкріплення до кінця доби · Оборона')&&!shown('Найняти · Оборона'))
 await exchangeTap('Забрати 50 ⬡',{coins:board.coins+10,raid:{...ally115,claimed:true,iron:true},stock:[0,0,0,1,0]},'claim',{torch:false})
 assert(shown('✓ Нагороду отримано · Залізо +1')&&!shown('Забрати 50 ⬡'))
 console.log('PASS paid support, missing goods, confirmation, daily role, single raid bonus')
 await exchangeTap('Оновити',today115)
 await exchangeTap('dragon135')
 await exchangeTap('Розвідка',{raid:{role:0,counts:[1,0,0],won:false,claimed:false}},'raid',{role:0})
 assert(shown('Твоя роль · Розвідка')&&!shown('Чари')&&!shown('Забрати 50 ⬡'))
 const other={pid:8,name:'Рута',role:2,blessed:false}
 const won={role:0,counts:[1,0,1],won:true,claimed:false}
 await exchangeTap('Оновити',{rev:board.rev+1,raid:won,participants:[other],blessedBy:'Калина',stock:[0,0,1,0,0]})
 assert(!shown('Благословити')&&shown('Забрати 50 ⬡'))
 await exchangeTap('Використати смолоскип · +100 ⬡',{coins:49,stock:[0,0,0,0,0],raid:{...won,claimed:true}},'claim',{torch:true})
 assert(shown('✓ Нагороду отримано')&&!shown('Забрати 50 ⬡'))
 // The third job pays 50 gold. A queued horseshoe arrives on refresh.
 assert(!shown('Склад'));await tap('‹ Назад');assert(!$('net67').open)
 await city114();await tap('Робота');await exchangeTap(boardLabel,{allJobs:true,coins:59,rev:board.rev+1})
 await exchangeTap('Забрати залізо',{stock:[0,0,0,1,0],ironTaken:true},'iron')
 assert(!shown('Забрати залізо')&&!shown('Викувати підкову')&&!shown('Передати стайні · +60 ⬡'))
 await exchangeTap('Оновити',{stock:[0,0,0,0,1],coins:55,rev:board.rev+1})
 await confirmExchange('Передати стайні · +60 ⬡',{stock:[0,0,0,0,0],coins:67,delivered:true},'deliver',{})
 assert(!shown('Передати стайні · +60 ⬡'))
 await tap('‹ Назад')
 // The right to bless comes from the server response, never the local portrait.
 assert(guard79&&s.united127)
 await city114();await tap('Робота')
 await exchangeTap(boardLabel,{god:true})
 await exchangeTap('dragon135')
 await confirmExchange('Благословити',{given:true,participants:[{...other,blessed:true}]},'bless',{pid:8})
 assert(!shown('Благословити'))
 await tap('‹ Назад')
 console.log('PASS gold, legacy settlements, stale cancellation, stock, raid, blessing and stable delivery')
 const artCalls=[]
 const artResult={pid:7,gold:98,rev:107,locked:0,xp:12,kind:1,mine:[{kind:1,good:13,copies:1,listed:false}],lots:[],more:false,recent:[]}
 const artTap=async(label,patch={},op='board',params={})=>{
  const arg=op==='board'?{offset:0}:{...params,rev:artResult.rev,offset:0}
  if(op!=='board')artResult.rev++
  Object.assign(artResult,patch)
  await tap(label)
  assert.deepEqual(artCalls.splice(0),[{op,arg,token:'Bearer only-memory'}],label)
  assert.equal(s.g,artResult.gold)
 }
 await city114();await artTap('Аукціон')
 assert(shown('Місяць караванів × 1')&&shown('Доступно · 98 ⬡'))
 fields()[0].value='52';await tap('Виставити на годину');assert($('status67').textContent.includes('кроком 5'))
 fields()[0].value='55';await tap('Виставити на годину');assert(shown('Підтвердити'))
 const artOwn={id:23,good:13,kind:1,seller:7,bidder:null,left:3600,next:55,price:55}
 await artTap('Підтвердити',{lots:[artOwn],mine:[{...artResult.mine[0],listed:true}]},'sell',{price:55,good:13})
 assert(!shown('Виставити на годину'))
 const artPeer={id:26,good:21,kind:2,name:'Рута',seller:8,bidder:9,left:201,next:60,price:55}
 await artTap('Зняти з торгів',{lots:[artPeer],mine:[{...artResult.mine[0],listed:false}]},'cancel',{id:23})
 await tap('Ставка · 60 ⬡');await artTap('Скасувати')
 await tap('Ставка · 60 ⬡')
 await artTap('Підтвердити',{gold:38,locked:60,lots:[{...artPeer,bidder:7,next:65,price:60}]},'bid',{id:26,price:60})
 assert(shown('Твоя ставка найвища')&&shown('У ставках на печатки · 60 ⬡'))
 await artTap('Оновити торги',{rev:110,locked:0,lots:[],recent:[{good:21,kind:2,name:'Рута',bought:true,price:60,fee:3}]})
 assert(shown('Зоря мореплавців · №21 · −60 ⬡ · Рута'))
 await tap('‹ Назад')
 console.log('PASS numbered auction client, bid, cancel, price, receipts')
 $('net67').close();await $('gate67').onclick();await tap('Оновити героя')
 assert.equal(s.sex70,1)
 assert(!JSON.stringify(main).includes('only-memory'))
 $('net67').close();await plaza('players134');await tap('Наступні ›')
 delayClan133=new Promise(resolve=>{releaseClan133=resolve})
 const inspect133=tap('Рута #9 ›')
 await new Promise(resolve=>setImmediate(resolve))
 const sheet133=all().find(e=>e.className==='sheet71'),card133=sheet133.parts.join('')
 assert(card133.includes('Селянка')&&card133.includes('Рівень 13')&&card133.includes('Клан · —'))
 assert(all().some(e=>e.textContent==='Запросити до друзів'))
 releaseClan133();delayClan133=null;await inspect133
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(sheet133.clanText.textContent,'Клан · Дуб & Рута')
 assert.equal((card133.match(/class="flag115"/g)||[]).length,1)
 await tap('Запросити до друзів')
 const previousBadge135=Number($('inbox71').dataset.count135);assert(previousBadge135>0);await tap('Листування');assert.equal(Number($('inbox71').dataset.count135||0),previousBadge135-1)
 assert(all().some(e=>e.className==='peer71 private77'&&deep(e).some(n=>n.dataset.portrait76==='hd30_0')))
 fields()[0].value='чернетка';fields()[0].oninput()
 await tap('Оновити листи');assert.equal(fields()[0].value,'чернетка')
 Object.assign(look71,{wins:6,camp15:3,tier118:6,friend15:3})
 await tap('Профіль · Рута')
 assert(all().some(e=>e.textContent==='Завітати в гості · '+residence118(1,6,3,6)))
 assert(all().some(e=>e.textContent==='Зустрічає '+pals163[3]))
 const portrait=all().find(e=>e.className==='sheet71').parts.join('')
 assert(portrait.includes('>VI</text>')&&!portrait.includes('seal72'))
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(all().find(e=>e.className==='sheet71').clanText.textContent,'Клан · Дуб & Рута')
 assert(portrait.includes('data-home="3"')&&portrait.includes('data-pal="3"'))
 await tap('‹ Назад');assert.equal(fields()[0].value,'чернетка')
 fields()[0].value='<b>Привіт</b>';await tap('Надіслати')
 assert(all().some(el=>el.textContent==='<b>Привіт</b>'&&!el.innerHTML))
 await tap('‹ Назад');await tap('‹ Назад')
 assert(!$('net67').open);await $('gate67').onclick()
 online=false;await tap('Оновити героя')
 assert(guard79.retry);online=true;await tap('Оновити героя');assert(!guard79.retry)
 if(!$('net67').open)await $('gate67').onclick()
 await tap('Вийти з акаунта');assert($('social134').hidden&&$('inbox71').hidden)
 await tap('Створити нового героя')
 assert.equal(fields().length,2)
 fields()[0].value='Зоря';fields()[1].value='abc'
 await tap('Створити й увійти');assert.equal(creates,0)
 const remember=all().filter(e=>e.type==='checkbox').at(-1)
 assert.equal(remember.checked,true)
 remember.checked=false
 fields()[1].value='Example-Only-123'
 await tap('Створити й увійти')
 assert.equal(creates,1);assert($('gate67').textContent.includes('Зоря'))
 assert.equal(storage.roadsNick69,'Зоря');assert(!storage.roadsNumber&&!storage.roadsSession69)
 assert(!JSON.stringify(storage).includes('Example-Only-123'));assert(!JSON.stringify(s).includes('1234-5678'))
 if(!$('net67').open)await $('gate67').onclick()
 await tap('Вийти з акаунта')
 assert.equal(fields()[0].value,'Зоря')
 all().filter(e=>e.type==='checkbox').at(-1).checked=true
 fields()[1].value='Example-Only-123';await tap('Увійти')
 assert.equal(creates,1);assert($('gate67').textContent.includes('Зоря'))
 assert(calls.includes('nickname'));assert.equal(JSON.parse(storage.roadsSession69).token,'test-session')
 assert(!JSON.stringify(s).includes('test-session'))
 guard79=null;syncSquare67=online67();await $('gate67').onclick()
 assert(calls.includes('rotate'));assert.equal(JSON.parse(storage.roadsSession69).token,'test-renewed')
 await tap('Забути мене на цьому пристрої');assert(!storage.roadsSession69)
 if(!$('net67').open)await $('gate67').onclick()
 await tap('Вийти з акаунта');await tap('Створити нового героя')
 fields()[0].value='Рута';fields()[1].value='Example-Only-456';failLogin=true
 await tap('Створити й увійти')
 assert.equal(creates,2);assert.equal(fields()[0].value,'1234-5678-abcd-ef00')
 failLogin=false;fields()[1].value='Example-Only-456';await tap('Увійти')
 assert.equal(creates,2);assert($('gate67').textContent.includes('Рута'))
 if(!$('net67').open)await $('gate67').onclick()
 await tap('Вийти з акаунта')
 fields()[0].value='1234-5678-abcd-ef00';fields()[1].value='Example-Only-456'
 all().filter(e=>e.type==='checkbox').at(-1).checked=true
 await tap('Увійти');assert(storage.roadsSession69)
 if(!$('net67').open)await $('gate67').onclick()
 online=false;await tap('Вийти з акаунта');assert(!storage.roadsSession69)
 online=true;await tap('Забути дані входу')
 assert(!storage.roadsNumber);assert.equal(fields()[0].value,'')
 if(rpcFailure)throw rpcFailure
 assert.equal(joined,1);assert(readCount>1);assert(calls.includes('leave'))
 console.log('PASS automatic campaign selection, guest save retained, Guard reconnect without device writes')
 console.log('PASS online client',calls.join(','))
}
new Function('require','fetch',stub+'\nconst location={reload(){}};window.location=location;\n'+src+'\nreturn ('+flow.toString()+')()')(require,null).catch(e=>{console.error(e);process.exitCode=1})
