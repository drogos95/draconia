// No network, no real credentials. Exercise the actual in-game handlers.
const fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/../game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/../test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
async function flow(){
 E.prototype.checkValidity=()=>true
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false;this.onclose?.()}
 window.localStorage=storage
 let count=0,profile={},save,restored,stale=false,online=true
 const calls=[]
 const fetchMock=async(url,o)=>{
  if(!online)throw Error('test')
  count++
  const {op,arg}=JSON.parse(o.body)
  const reply=(v,ok=true)=>({ok,json:async()=>v})
  if(!op)return reply({access_token:'only-memory',refresh_token:'dummy',expires_at:Date.now()/1000+600})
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
 fields()[0].value='test@example.invalid';fields()[1].value='dummy1234'
 await tap('Увійти');fields()[0].value='Крук';await tap('Вийти на площу онлайн')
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
 assert(calls.includes('leave'));console.log('PASS online client',calls.join(','))
}
new Function('require','fetch',stub+'\n'+src+'\nreturn ('+flow.toString()+')()')(require,null).catch(e=>{console.error(e);process.exitCode=1})
