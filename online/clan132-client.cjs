// Real clan UI and network dispatch, deterministic simulated account. No live writes.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const game=read('../game.html'),stub=JSON.parse(read('../test.cjs').match(/^const stub=(.*)$/m)[1])
function take(start,end){
 const i=game.indexOf(start,game.indexOf('function online67()')),j=game.indexOf(end,i+start.length)
 if(i<0||j<=i)throw Error(start)
 return game.slice(i,j)
}
const source=take(' function add(parent,tag,value){',' function clear(){')+
 take(' async function rpc(op',' try{number=storage.')+
 take(' const realm100=',' function home(){')
async function flow(){
 const out=new E(),body=new E(),box={open:true,close(){this.open=false}},$=document.getElementById,me={id:7}
 const t=k=>k,en172=k=>k,words=(_ru,uk)=>uk,home=()=>{},leaveRoom70=()=>{},setVista=()=>{},art=true,icon=()=>'<svg/>',crest=(i,j)=>i+'/'+j
 const guard79={rev:5},main176={source:'campaign'},pending79=false,resting126=false
 const session={access_token:'test',expires_at:Date.now()/1000+600}
 const s={place:'square',clanName:'Авалон',clanMotto:'Воля',sigil:2,tint:3,vault:450,fort:3,united127:true}
 const before=structuredClone(s),calls=[]
 let busy=false,societyEntry127=null,epoch=1,consent=false,sync=0,legacy=0
 const send79=async()=>sync++,clanLegacy132=()=>legacy++
 window.confirm=()=>consent
 E.prototype.isConnected=true
 const c={tier:4,next:45,role:'chief',roles:{7:'chief',8:'member'},points:10,contributions:{7:4},fort:'',
  motto:'',policy:'apply',description:'<i>Лицарі</i>',emblem:0,
  levels:Array(8).fill(0),benefits:Array(8).fill('Бонус'),costs:Array(8).fill(4),
  requests:[{pid:9,name:'Рута'}],tasks:[{title:'Камені',n:3,need:5,reward:5,done:false}],log:[],chat:[],
  leaders:[{id:2,title:'Камелот',stones:32,tier:4}]}
 // Existing server responses and historical contribution logs retain the old wording.
 c.benefits[3]='+1 матеріал за камінь для твердині'
 c.log.push({name:'Лис',kind:'build',detail:'Камінь для твердині',points:1,at:'2026-12-26T09:14:00Z'})
 const a={me:7,guild:2,k:17,coins:30,rev:31,date:'2026-12-26',done:[],rows:[],
  extra:{title:'Камелот',members:[{pid:7,name:'Лицар'},{pid:8,name:'Лис'}],chief:7,fund:3,stones:32},clan:c}
 const request=async(path,{arg},token)=>{
  assert.equal(path,'/rest/v1/rpc/roads_clan132')
  assert.equal(token,'test')
  calls.push(arg)
  if(arg.do){
   assert.equal(arg.guild,a.guild);assert.equal(arg.rev,a.rev);assert.equal(arg.date,a.date);a.rev++
   switch(arg.do){
    case 'edit':
     assert.equal(arg.fort,'Авалон');assert.equal(arg.motto,'Воля');assert.equal(arg.emblem,14)
     assert(!('vault' in arg||'points' in arg||'stones' in arg))
     c.fort=arg.fort;c.motto=arg.motto;break
    case 'upgrade':
     assert.equal(arg.level,c.levels[arg.pick]);assert.equal(arg.pick,0)
     c.levels[0]++;c.points-=4;break
    case 'build':a.done.push('build');a.extra.stones++;break
    case 'donate':a.done.push('donate');a.extra.fund+=3;a.coins-=3;break
    case 'role':assert.equal(arg.id,8);c.roles[8]=arg.role;break
    case 'accept':assert.equal(arg.id,9);a.extra.members.push(c.requests.shift());break
    case 'chat':c.chat.unshift({name:'Лицар',body:arg.text});break
    case 'note':a.rows.unshift({name:'Лицар',body:arg.text});break
    case 'apply':assert.equal(arg.id,2);a.pending={id:2,title:'Камелот'};break
    case 'cancel':assert.equal(arg.id,2);a.pending=null;break
    default:assert.fail('Unexpected operation '+arg.do)
   }
  }
  return structuredClone(a)
 }
 /*REAL*/
 const elements=(root=body)=>root.children.flatMap(e=>[e,...elements(e)])
 const has=text=>elements().some(el=>String(el.textContent).includes(text))
 const tap=async label=>{
  const el=elements().find(e=>e.onclick&&e.textContent===label)
  assert(el,'Missing '+label)
  await el.onclick()
  assert(['','Готово ✓','Перевір дані й натисни «Зберегти».'].includes(out.textContent),out.textContent)
  assert(!has('undefined'))
 }
 const back=()=>tap('‹ Назад')
 const openPanel=()=>world90('guild',{},null,()=>box.close())
 await openPanel()
 assert(has('Камелот')&&has('Форт · 4/8')&&has('Заявки на вступ · 1'))
 assert(elements().some(e=>e.textContent==='<i>Лицарі</i>'&&!e.innerHTML))
 await tap('Кланова резиденція');assert(has('Торговельний двір')&&has('Кланова столиця'))
 assert(has('Резиденція клану «Камелот»')&&has('Назва резиденції')&&has('Розвиток резиденції'))
 assert(has('+1 матеріал за камінь для резиденції')&&!has('твердин'))
 await tap('Скопіювати з форту «Авалон»');await tap('Зберегти');await tap('Покращити · 4')
 assert.equal(calls.length,1)
 consent=true;await tap('Скопіювати з форту «Авалон»');assert.equal(calls.length,1)
 await tap('Зберегти');assert(has('Авалон')&&has('Воля'));assert.deepEqual(s,before)
 await tap('Покращити · 4');assert(has('Ратуша · 1/3'))
 await tap('Додати камінь');assert(!has('Додати камінь'));await back()
 await tap('Учасники');await tap('Прийняти');await tap('Призначити офіцером')
 assert(has('Зняти офіцера')&&has('Рута')&&has('Учасники 3/30'))
 await back();await tap('Скарбниця')
 assert(has('Камінь для резиденції · +1 мат.')&&!has('твердин'))
 consent=false;await tap('Внести 15 ⬡');assert.equal(a.extra.fund,3)
 const prior=sync;consent=true;await tap('Внести 15 ⬡')
 assert.equal(sync,prior+1);assert.equal(a.extra.fund,6);assert(!has('Внести 15 ⬡'))
 await back();await tap('Завдання');assert(has('3/5'))
 await back();await tap('Рейтинг резиденцій');assert(has('Камелот · твій клан'))
 for(const [page,send] of [['Чат клану','Надіслати'],['Оголошення','Опублікувати']]){
  await back();await tap(page)
  elements().find(e=>e.textContent?.includes(page==='Чат клану'?'Повідомлення клану':'Нове оголошення')).firstChild.value='Вітаю!'
  await tap(send);assert(has('Вітаю!'))
 }
 c.role='officer';await openPanel();await tap('Кланова резиденція')
 assert(!has('Скопіювати')&&has('Покращити · 4'));await back()
 c.role='member';await openPanel();await tap('Кланова резиденція')
 assert(!has('Скопіювати')&&!has('Покращити · 4'));await back();await tap('Учасники')
 assert(!has('Виключити')&&!has('Призначити офіцером'))
 a.guild=null;a.clan=null;a.rows=[{id:2,title:'Камелот',tier:4,policy:'apply',members:3}]
 await openPanel();await tap('Подати заявку');assert(has('Заявка · Камелот')&&!has('Подати заявку'))
 await tap('Відкликати заявку');assert(has('Подати заявку'))
 await tap('Спадщина форту ›');assert(!box.open&&legacy===1);assert.deepEqual(s,before)
 console.log('PASS clan screens, optional name and crest copy, donation confirmation, roles, application, buildings, chat, board, legacy access')
}
new Function('require',stub+';return ('+flow.toString().replace('/*REAL*/',()=>source)+')()')(require)
 .catch(e=>{console.error(e);process.exitCode=1})
