// Offline UI checks with the real online67 closure and local RPC replies.
const fs=require('node:fs'),read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8')
const html=read('game.html'),stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const fixture=html.split('<script>')[1].split('</script>')[0].replace(" let previous='',presence129",`
 window.mockLogin=()=>{
  session={access_token:'fixture',expires_at:Date.now()/1000+3600}
  me={id:7,name:'Сова'};main176={source:'campaign'};guard79={rev:1}
  stamp71=JSON.stringify(look71())
 }
 let previous='',presence129`)
const ids=['friends134','chat70','players134','near67','world134','profile134']
for(const id of ids){
 const section=html.match(/<section id=social134 .+?<\/section>/)?.[0]||''
 if(!section.includes('id='+id+'>')||html.split(' id='+id+'>').length!==2)throw Error(id)
}
async function check(ids){
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false;this.onclose?.()}
 E.prototype.querySelector=()=>null
 const requests=[],box=$('net67'),body=$('body67'),panel=$('social134')
 let offline=false
 fetch=async(url,opt)=>{
  const {op,arg}=JSON.parse(opt.body)
  requests.push([url.split('/').pop(),op,arg])
  if(offline)throw Error('offline')
  const reply=data=>({ok:true,json:async()=>data})
  if(op==='town')return reply({total:1,people:[{name:'Лис',id:9}]})
  if(op==='friends')return reply([{id:9,name:'Лис',accepted:true}])
  if(op==='page')return reply([])
  if(op==='sync'||op==='chat')return reply({requests:0,unread:{},letters:[]})
  if(['person','people','news','board'].includes(op))return reply({me:7,rev:1,k:14,city:0,rows:[],done:[],extra:{name:'Сова'}})
  throw Error('Unexpected request '+url)
 }
 const all=(root=body)=>root.children.flatMap(el=>[el,...all(el)])
 const has=title=>all().some(el=>el.textContent===title)
 const tap=async label=>{
  const el=all().find(e=>e.onclick&&e.textContent===label)
  assert(el,label);await el.onclick()
  assert.equal($('status67').textContent,'',label)
 }
 const back=()=>tap('‹ Назад')
 const enter=async id=>{
  assert(!box.open&&!panel.hidden,id)
  await $(id).onclick()
  assert(box.open,id)
 }
 L.value=1
 Object.assign(s,{place:'square',zone:0,e:null,dead:false,k:14,united127:true,sex70:1})
 syncSquare67=online67();syncSquare67()
 assert(panel.hidden)
 for(const id of ids)await $(id).onclick()
 assert(!box.open&&!requests.length)
 window.mockLogin()
 const before=JSON.stringify(s)
 for(const lang of [0,2,3,4,1]){
  L.value=lang;syncSquare67()
  assert(!panel.hidden)
  const labels=ids.map(id=>$(id).lastChild?.textContent)
  assert(labels.every(Boolean)&&new Set(labels).size===6)
 }
 assert(!requests.length)
 assert(ids.every(id=>![...commands79().values()].includes($(id))))
 await $('gate67').onclick()
 assert(has('Оновити героя')&&has('Вийти з акаунта'))
 assert(!['Друзі й листи','Чат','Мій профіль','Хто на площі','Світ · вісті й мешканці','Таверни гравців','Королівства й світи'].some(has))
 box.close();assert(!requests.length)
 await enter('players134');assert.deepEqual(requests.map(x=>x[1]),['people'])
 all().find(e=>e.placeholder==='Частина ніку').value='Лис'
 await tap('Знайти');assert.equal(requests.at(-1)[2].text,'Лис');await back()
 await enter('world134');await tap('Справи')
 assert(has('Міська рада ›')&&!has('Клани ›'));await back()
 await enter('near67');assert(has('Лис #9 ›'));assert.equal($('near67').lastChild.textContent,'Хто на площі · 1');await back()
 await enter('profile134');assert(has('Сова #7'));await back()
 await enter('chat70');await tap('Приватні');assert(has('Друзі й листи'))
 await back();assert(has('Чат'));await back()
 await enter('friends134');await tap('Листування');assert(has('Лис #9'));await back();await back()
 offline=true;await enter('players134');assert(has('Спробувати ще раз')&&!has('Вийти з акаунта'))
 offline=false;await tap('Спробувати ще раз');assert(has('Знайти'));await back()
 assert(!box.open);assert.equal(JSON.stringify(s),before);assert.equal(guard79.rev,1)
 assert(!requests.some(([endpoint])=>endpoint==='roads-guard'))
 s.place='hero';syncSquare67();assert(panel.hidden)
 s.place='square';s.e={};syncSquare67();assert(panel.hidden)
 console.log('PASS account separation, 5 languages, square controls, social back routes, guest, retry and no Guard writes')
}
new Function('require','fetch','ids','setTimeout',stub+'\n'+fixture+'\nreturn ('+check.toString()+')(ids)')(require,undefined,ids,()=>0)
 .catch(error=>{console.error(error);process.exitCode=1})
