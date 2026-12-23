// No network, no real credentials. Exercise the actual in-game handlers.
const fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/../game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/../test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
async function flow(){
 E.prototype.querySelector=function(){return fields()[0]}
 E.prototype.checkValidity=()=>true
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false;this.onclose?.()}
 window.localStorage=storage
 let wallet={coins:10,jobs:1,mask:1,rev:1,bonus:0,mine:[]}
 let creates=0,failLogin=false
 let count=0,profile={},save,restored,stale=false,online=true
 const calls=[]
 const fetchMock=async(url,o)=>{
  if(!online)throw Error('test')
  count++
  const {op,arg}=JSON.parse(o.body)
  const reply=(v,ok=true)=>({ok,json:async()=>v})
  if(url.endsWith('roads-enroll')){creates++;return reply({id:'12345678abcdef00'})}
  if(failLogin&&url.includes('grant_type=password'))throw Error('interrupted')
  if(url.endsWith('roads_market')){
   if(op==='wallet')return reply(wallet)
   if(op==='list')return reply([{title:'Сова',id:8,pid:9,name:'Крук',visits:0}])
   if(op==='meal'){assert.equal(arg.rev,1);assert.equal(arg.id,8);wallet={...wallet,rev:2,bonus:5,coins:6};return reply(wallet)}
   if(op==='work'){assert.equal(arg.job,1);assert.equal(arg.rev,2);wallet={...wallet,rev:3,bonus:0,coins:21,mask:3};return reply(wallet)}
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
  if(op==='save'){
   if(stale)return reply({message:'stale_save'},false)
   assert.equal(arg.rev,profile.rev);save=arg.data
   Object.assign(profile,{level:save.state.l,gold:save.state.g,wins:save.state.k});profile.rev++
   return reply({rev:profile.rev})
  }
  if(op==='read')return reply({rev:profile.rev,data:save})
  if(op==='friends')return reply([{id:8,name:'Рута',accepted:true}])
  if(op==='chat')return reply([])
  if(op==='send')return reply([{mine:true,text:arg.text,at:Date.now()}])
  return reply({})
 }
 fetch=fetchMock
 $('rsPaste').onclick=()=>{restored=JSON.parse($('rsCode').value)}
 const deep=n=>n.children.flatMap(e=>[e,...deep(e)])
 const all=()=>deep($('body67'))
 const fields=()=>all().filter(e=>e.maxLength)
 const tap=async text=>{
  const el=all().find(e=>e.textContent===text&&e.onclick);assert(el,text+' '+$('status67').textContent)
  await el.onclick()
 }
 syncSquare67=online67()
 await $('gate67').onclick()
 assert.equal(count,0)
 await tap('Уже є акаунт? Увійти')
 fields()[0].value='test@example.invalid';fields()[1].value='dummy1234'
 await tap('Увійти');fields()[0].value='Крук';await tap('Вийти на площу онлайн')
 await tap('Міська біржа · таверни й замки');await tap('Таверни · пообідати')
 await tap('Нові');await tap('Пообідати · −4 ◇, потім +5 ◇')
 await tap('Доставити зерно · +15 ◇');assert.equal(wallet.coins,21)
 await tap('Мої володіння · 0/2');await tap('‹ Назад');await tap('‹ Назад')
 await tap('Герой у хмарі');await tap('Скопіювати героя в хмару')
 assert(save);assert(!JSON.stringify(save).includes('only-memory'))
 stale=true;await tap('Замінити хмарну копію');assert($('status67').textContent.includes('новіша'))
 await tap('Відновити на пристрої');assert.deepEqual(save,restored)
 await tap('‹ Назад');await tap('Хто на площі');await tap('Наступні ›')
 await tap('Рута #9 · Запросити');await tap('Листування')
 fields()[0].value='<b>Привіт</b>';await tap('Надіслати')
 assert(all().some(el=>el.textContent==='<b>Привіт</b>'&&!el.innerHTML))
 await tap('‹ Назад');await tap('‹ Назад')
 online=false;await tap('Герой у хмарі');assert($('status67').textContent.includes('Офлайн'))
 online=true;await tap('Вийти з акаунта');assert($('near67').hidden)
 await tap('Створити нового героя')
 assert.equal(fields().length,2)
 fields()[0].value='Зоря';fields()[1].value='abc'
 await tap('Створити й увійти');assert.equal(creates,0)
 fields()[1].value='Example-Only-123'
 await tap('Створити й увійти')
 assert.equal(creates,1);assert($('gate67').textContent.includes('Зоря'))
 assert.equal(storage.roadsNick69,'Зоря');assert(!storage.roadsNumber&&!storage.roadsSession69)
 assert(!JSON.stringify(storage).includes('Example-Only-123'));assert(!JSON.stringify(s).includes('1234-5678'))
 await tap('Вийти з акаунта')
 assert.equal(fields()[0].value,'Зоря')
 all().filter(e=>e.type==='checkbox').at(-1).checked=true
 fields()[1].value='Example-Only-123';await tap('Увійти')
 assert.equal(creates,1);assert($('gate67').textContent.includes('Зоря'))
 assert(calls.includes('nickname'));assert.equal(JSON.parse(storage.roadsSession69).token,'test-session')
 assert(!JSON.stringify(s).includes('test-session'))
 syncSquare67=online67();await $('gate67').onclick()
 assert(calls.includes('rotate'));assert.equal(JSON.parse(storage.roadsSession69).token,'test-renewed')
 await tap('Забути мене на цьому пристрої');assert(!storage.roadsSession69)
 await tap('Вийти з акаунта');await tap('Створити нового героя')
 fields()[0].value='Рута';fields()[1].value='Example-Only-456';failLogin=true
 await tap('Створити й увійти')
 assert.equal(creates,2);assert.equal(fields()[0].value,'1234-5678-abcd-ef00')
 failLogin=false;fields()[1].value='Example-Only-456';await tap('Увійти')
 assert.equal(creates,2);assert($('gate67').textContent.includes('Рута'))
 await tap('Вийти з акаунта')
 fields()[0].value='1234-5678-abcd-ef00';fields()[1].value='Example-Only-456'
 all().filter(e=>e.type==='checkbox').at(-1).checked=true
 await tap('Увійти');assert(storage.roadsSession69)
 online=false;await tap('Вийти з акаунта');assert(!storage.roadsSession69)
 online=true;await tap('Забути дані входу')
 assert(!storage.roadsNumber);assert.equal(fields()[0].value,'')
 assert(calls.includes('leave'));console.log('PASS online client',calls.join(','))
}
new Function('require','fetch',stub+'\n'+src+'\nreturn ('+flow.toString()+')()')(require,null).catch(e=>{console.error(e);process.exitCode=1})
