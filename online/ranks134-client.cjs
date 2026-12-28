// Exercise the actual dialog and world router. No browser, account or network required.
const fs=require('node:fs'),path=require('node:path')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const game=read('../game.html'),stub=JSON.parse(read('../test.cjs').match(/^const stub=(.*)$/m)[1])
function take(start,end){
 const i=game.indexOf(start,game.indexOf('function online67()')),j=game.indexOf(end,i+start.length)
 if(i<0||j<=i)throw Error(start)
 return game.slice(i,j)
}
const source=take(' function add(parent,tag,value){',' function clear(){')+
 take(' const realm100=',' function home(){')

async function run(){
 const out=new E(),body=new E(),box={open:true},$=document.getElementById,t=k=>k,en172=k=>k,words=(_ru,uk)=>uk
 const home=()=>{},leaveRoom70=()=>{},art=false,icon=()=>'<svg/>',crest=()=>'<svg/>',guard79={},s={}
 let busy=false,societyEntry127=null,consent=true,prompt=''
 E.prototype.isConnected=true
 window.confirm=text=>{prompt=text;return consent}
 const me={id:1},grants=['invite','review','upgrade','note','kick','promote']
 const names=['Голова','Заступник','Офіцер','Вербувальник','Учасник','Новобранець']
 const ranks=['chief','deputy','officer','recruiter','member','recruit'].map((id,i)=>({
  id,name:names[i],rights:grants.slice(0,[6,6,4,2,0,0][i])
 }))
 const roster=['Орест','Дана','Лис','Крук','Міра','Рута','Олесь'].map((name,i)=>({pid:i+1,name}))
 const expires='2026-12-27T20:00:00Z',sent={id:88,pid:21,name:'Вовк',expires,by:'Орест'}
 const c={role:'chief',roles:{1:'chief',2:'deputy',3:'officer',4:'recruiter',5:'member',6:'recruit',7:'officer'},
  ranks134:ranks,version134:4,policy:'apply',requests:[{pid:22,name:'Сова'}],sent134:[sent],
  tier:3,points:9,levels:Array(8).fill(0),costs:Array(8).fill(4),benefits:Array(8).fill('Бонус'),chat:[]}
 const a={me:me.id,rev:75,date:'2026-12-26',k:14,done:[],guild:17,clan:c,rows:[],
  extra:{title:'Камелот',members:roster,chief:1,stones:19}}
 const candidates=Array.from({length:9},(_,i)=>({pid:i+20,name:'Гравець '+i,wins:i+4,invited:i===1,blocked:i===3}))
 const calls=[]
 const rpc=async(op,arg)=>{
  assert.equal(op,'world/guild')
  calls.push(arg)
  const result=structuredClone(a)
  if(result.clan&&arg.find134)result.clan.candidates134=candidates.slice(arg.skip)
  return result
 }
 /*REAL*/
 const all=(node=body)=>node.children.flatMap(el=>[el,...all(el)])
 const find=(label,node)=>all(node).find(el=>el.textContent===label)
 const has=(label,node)=>all(node).some(el=>el.textContent?.includes(label))
 const field=(label,node)=>all(node).find(el=>el.textContent?.startsWith(label)).firstChild
 const tap=async(label,node)=>{
  const button=all(node).find(el=>el.onclick&&el.textContent===label)
  assert(button,'Missing button '+label)
  await button.onclick()
  assert(['','Готово ✓'].includes(out.textContent),out.textContent)
  assert(!has('undefined'))
 }
 const sentAction=(verb,props)=>{
  const sent=calls.at(-1)
  assert.equal(sent.do,verb)
  for(const [key,val] of Object.entries({date:a.date,rev:a.rev,guild:a.guild,...props}))assert.deepEqual(sent[key],val,key)
 }
 const show=async(view132='home')=>{
  me.id=a.me
  if(a.clan)c.role=c.roles[a.me]
  await world90('guild',{view132},null,()=>{})
 }
 const rosterCard=name=>all(body).find(el=>el.firstChild?.textContent===name)
 await show()
 assert.equal(all().find(el=>el.className==='menu132').children.length,10)
 await tap('Звання й права')
 const panels=all().filter(el=>el.firstChild?.textContent?.match(/^\d\. /))
 assert.equal(panels.length,6)
 assert(!has('Запрошувати гравців',panels[0]))
 const officer=panels[2]
 field('Назва звання',officer).value='  Лицар  '
 field('Розглядати заявки',officer).checked=false
 field('Змінювати звання',officer).checked=true
 consent=false
 const count=calls.length
 await tap('Зберегти звання',officer)
 assert.equal(calls.length,count)
 consent=true
 await tap('Зберегти звання',officer)
 sentAction('rank',{role:'officer',name:'Лицар',rights:['invite','upgrade','note','promote'],version:4})
 await show('members')
 assert(!has('Заявки ·')&&!has('Призначити офіцером'))
 await tap('Передати керівництво',rosterCard('Дана'))
 sentAction('transfer',{id:2})
 await show('fort')
 assert(!has('Вступ до клану')&&has('Покращити · 4'))
 await show('recruit')
 field('Умови вступу').value='closed'
 await tap('Зберегти умови')
 sentAction('policy',{policy:'closed'})
 await tap('Прийняти')
 sentAction('accept',{id:22})
 await tap('Відхилити')
 sentAction('reject',{id:22})
 all().find(el=>el.placeholder).value='  Гравець  '
 await tap('Знайти')
 assert.equal(calls.at(-1).find134,'Гравець')
 assert(has('Гравець 7 #27')&&!has('Гравець 8 #28'))
 assert(!has('Запросити',rosterCard('Гравець 1 #21')))
 assert(has('Є заявка на вступ',rosterCard('Гравець 2 #22')))
 assert(has('Запросити можна завтра',rosterCard('Гравець 3 #23')))
 await tap('Запросити',rosterCard('Гравець 0 #20'))
 sentAction('invite',{id:20,find134:'Гравець'})
 await tap('Наступні ›')
 assert(has('Гравець 8 #28')&&calls.at(-1).skip===8)
 consent=false
 const beforeRevoke=calls.length
 await tap('Відкликати')
 assert.equal(calls.length,beforeRevoke)
 consent=true
 await tap('Відкликати')
 sentAction('revoke',{id:88})
 // This officer can change lower ranks, but cannot grant or remove another role's extra rights.
 a.me=3
 ranks[2].name='Лицар'
 ranks[2].rights=['invite','promote','kick']
 await show()
 assert(has('Лицар')&&!has('Заявки на вступ'))
 await tap('Учасники')
 for(const name of ['Орест','Дана','Олесь'])assert(!has('Керування',rosterCard(name)))
 assert(!has('Змінити звання',rosterCard('Крук')))
 assert(!has('Передати керівництво'))
 const role=field('Звання',rosterCard('Рута'))
 assert.deepEqual(role.children.map(el=>el.value),['member','recruit'])
 role.value='member'
 await tap('Змінити звання',rosterCard('Рута'))
 sentAction('role',{id:6,role:'member'})
 await tap('Виключити',rosterCard('Крук'))
 sentAction('kick',{id:4})
 await show('recruit')
 assert(has('Запросити до клану')&&!has('Зберегти умови')&&!has('Прийняти'))
 await show('ranks')
 assert(!has('Зберегти звання'))
 await show('fort')
 assert(!has('Покращити ·')&&has('Додати камінь'))
 await show('board')
 assert(!has('Опублікувати'))
 await show('chat')
 assert(has('Надіслати'))
 a.me=6
 await show()
 assert(has('Новобранець'))
 await show('members')
 assert(!has('Керування')&&has('Залишити клан'))
 await show('recruit')
 assert(!has('Запросити до клану')&&!has('Відкликати')&&!has('Прийняти'))
 a.guild=null;a.clan=null;a.extra=null;a.pending={id:13,title:'Вежа'}
 a.rows=[{id:17,title:'Камелот',members:8,tier:4,fort:'Авалон',policy:'open'}]
 a.invites134=[{id:35,guild:10,pid:4,title:'Брама',name:'Крук',expires,full:true},
  {id:41,guild:17,pid:1,title:'Камелот',name:'Орест',expires,full:false}]
 await show()
 assert.equal(all().filter(el=>el.textContent==='Прийняти').length,1)
 assert.equal(all().filter(el=>el.textContent==='Камелот').length,1)
 assert(!has('Вступити')&&has('8/30 · Форт · Авалон'))
 await tap('Відхилити')
 sentAction('decline',{id:35})
 consent=false
 const beforeJoin=calls.length
 await tap('Прийняти')
 assert.equal(calls.length,beforeJoin)
 assert(prompt.includes('заявки буде скасовано'))
 consent=true
 await tap('Прийняти')
 sentAction('agree',{id:41})
 a.done=['join']
 await show()
 assert(!has('Прийняти')&&has('Відхилити'))
 console.log('PASS 1.34 rank settings, permission boundaries, policy, applications, candidate search, paging and invitations')
}
new Function('require',stub+';return ('+run.toString().replace('/*REAL*/',()=>source)+')()')(require)
 .catch(e=>{console.error(e);process.exitCode=1})
