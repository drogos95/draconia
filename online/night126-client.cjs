// node online/night126-client.cjs — real night controls, in-memory server and DOM only.
const fs=require('node:fs')
const read=path=>fs.readFileSync(__dirname+'/'+path,'utf8')
const game=read('../game.html')
const stub=JSON.parse(read('../test.cjs').match(/^const stub=(.*)$/m)[1])
function part(start,end){
 const pos=game.indexOf(start,game.indexOf('function online67()')),stop=game.indexOf(end,pos)
 if(pos<0||stop<=pos)throw Error('Night client boundary changed: '+start)
 return game.slice(pos,stop)
}
const helpers=part(' function add(parent,tag,value){',' function clear(){')+
 part(' async function open(fn,',' let pending79=')+
 part(' let resting126=',' // One folded headline')
const test=async function(){
 const flight129=null,links129=[]
 E.prototype.isConnected=true
 const body=new E(),out=new E(),$=document.getElementById,box={open:false,showModal(){this.open=true},close(){this.open=false}}
 const me={id:7},guard79={rev:20},main176={source:'campaign'}
 const s={k:200,h:51,m:3,ward126:1,dead:false,e:null}
 const home=()=>{},cityTitle121=()=> 'Інеж',dwelling118=()=> 'Вежа',leaveRoom70=()=>{},t=k=>k,en172=k=>k,words=(_ru,uk)=>uk
 let busy=false,epoch=0,pending79=false,nightEntry126,cache122={},status=''
 let confirm=false,question='',fault='',nap=null
 const status176=value=>{status=value}
 window.confirm=q=>{question=q;return confirm}
 const calls=[],sync=[],stamp='2026-12-26T00:00:00Z'
 const state={zone:3,rev:20,tick:90,gold:90,home:2,clan:4,ready:true,shrine:true,left:3,until:stamp,income:0,
  inns:[{id:17,title:'Місяць',fee:5}],targets:[],history:[],wanted:[]}
 const send79=async cmd=>{
  sync.push(cmd)
  if(cmd==='tabletop/tableClose/0')$('tabletop').open=false
  guard79.rev=state.rev
 }
 const duel={start:[51,48],hp:[20,0],rounds:2,won:true,log:['Удар під щитом','Друга атака']}
 const entry={id:501,rest:12,name:'Крук',stamp,title:'Місяць',zone:3,attack:false,stake:30,fee:0,net:-30,tactic:1,defence:2,duel,post:true}
 const rpc=async (endpoint,arg={})=>{
  const op=endpoint.slice('night126/'.length)
  calls.push([op,arg])
  if(op==='panel')return structuredClone(nap||state)
  if(op==='practice')return {practice:duel}
  if(op==='hold')return {resting:!!nap}
  if(op==='rise'){
   nap=null;state.rev++;state.gold-=30
   state.night={title:'Місяць',net:-30,fee:5,stamp,hits:1,lost:true}
   state.history=[entry]
   if(fault==='lost wake')throw Error('Зв’язок перервано')
   return structuredClone(state)
  }
  if(fault==='offline')throw Error('Немає зв’язку')
  state.rev++
  switch(op){
   case 'sleep':
    state.gold-=arg.fee
    nap={sleep:12,title:'Місяць',closes:stamp,ward:3,pick:arg.pick,stake:arg.stake}
    return nap
   case 'bounty':state.mine={id:501,name:'Крук',expires:stamp};state.gold-=20;entry.post=false;break
   case 'refund':state.mine=null;state.gold+=20;break
   case 'raid':
    state.gold+=10;state.left--;state.targets=[]
    state.history.unshift({...entry,id:502,attack:true,fee:20,net:10,revenge:true})
    break
   case 'collect':state.gold+=state.income;state.income=0;break
   default:throw Error('Unknown operation '+op)
  }
  return {...structuredClone(state),note:'Виконано',battle:op==='raid'?502:null}
 }
 /*NIGHT*/
 const all=(root=body)=>root.children.flatMap(el=>[el,...all(el)])
 const has=text=>all().some(el=>String(el.textContent).includes(text))
 const get=label=>all().find(el=>el.onclick&&el.textContent===label)
 const tap=async label=>{
  const b=get(label);assert(b&&!b.disabled,'Missing or disabled '+label)
  await b.onclick()
  assert(!out.textContent,out.textContent);assert(!has('undefined')&&!has('NaN'))
 }
 const select=(label,index,n=0)=>{
  const el=all().filter(e=>e.textContent===label&&e.children.length)[n].firstChild
  if(index!=null){assert(!el.disabled&&el.children[index]);el.value=''+index;el.onchange?.()}
  return el
 }
 const sleep='Заснути до повернення',hunt='Оголосити розшук за 20 ⬡'
 $('tabletop').open=true
 await nightEntry126(true)
 assert.deepEqual(sync,['tabletop/tableClose/0']);assert(box.open&&!$('tabletop').open)
 assert(has('Око порога')&&has('−6%'))
 select('Місце',0);assert(has('−0%'))
 select('Місце',2);assert(has('−12%'))
 select('Місце',4);assert(select('Оборона').disabled&&select('Золото під ризиком').disabled&&has('Напади неможливі'))
 select('Місце',3);select('Оборона',1);select('Золото під ризиком',2)
 assert(get(sleep).disabled&&has('Бракує 15 ⬡'))
 select('Золото під ризиком',1)
 assert(has('35 ⬡')&&!get(sleep).disabled)
 await tap(sleep);assert.equal(calls.length,1);assert(question.includes('Кімната коштує 5')&&question.includes('−30'))
 confirm=true;await tap(sleep)
 assert.deepEqual(calls.at(-1),['sleep',{rev:20,tick:90,spot:'inn',inn:17,pick:1,stake:30,fee:5}])
 assert(has('ризик 30 ⬡')&&has('90 секунд')&&status.includes('Герой спить'))
 document.hidden=true;await hold126();assert.equal(calls.length,2)
 document.hidden=false;await hold126();assert.deepEqual(calls.at(-1),['hold',{id:12}])
 fault='lost wake';await tap('Прокинутися зараз');fault=''
 assert.deepEqual(calls.slice(-2),[['rise',{id:12}],['panel',{}]])
 assert(!resting126&&has('Ранковий звіт · -35 ⬡')&&has('Відбито нападів · 0 з 1'))
 assert.equal(guard79.rev,22)
 const before=calls.length
 confirm=false;await tap(hunt);assert.equal(calls.length,before)
 confirm=true;await tap(hunt)
 assert.deepEqual(calls.at(-1),['bounty',{rev:22,tick:90,id:501}])
 assert(has('Закладено 20')&&!get(hunt)&&!get('Повернути 20 ⬡'))
 state.mine.expired=true
 await night126('report');await tap('Повернути 20 ⬡')
 assert.deepEqual(calls.at(-1),['refund',{rev:23,tick:90,id:501}]);assert.equal(guard79.rev,24)
 state.hp=9;state.mp=0
 state.left=1
 state.targets=[{id:43,revenge:true,name:'Крук',level:3,stake:30,fee:20,ward:3,title:'Таверна',wins:6}]
 state.wanted=[{name:'Рута',expires:stamp}]
 await tap('Вилазка');await tap('Оновити список')
 assert(has('Дошка розшуку')&&has('Максимальна втрата 50')&&has('Вилазки · 1 з 3'))
 const attack='Підкупити шинкаря й взяти реванш'
 assert(get(attack).disabled)
 select('Твоя тактика',2)
 confirm=false;await tap(attack);assert.equal(calls.at(-1)[0],'panel')
 assert(question.includes('9 HP · 0 MP')&&question.includes('Щит')&&question.includes('−50 ⬡'))
 confirm=true;await tap(attack)
 assert.deepEqual(calls.at(-1),['raid',{tick:90,rev:24,id:43,stake:30,fee:20,pick:2}])
 assert(has('Перемога · Крук · +10')&&has('Друга атака')&&has('підкуп −20'))
 await tap('Вилазка');assert(has('Ліміт вичерпано')&&!get(attack))
 const count=sync.length
 select('Твоя тактика',1);select('Тактика тіні',0);await tap('Спробувати')
 assert.deepEqual(calls.at(-1),['practice',{pick:1,id:0}]);assert.equal(sync.length,count)
 assert(has('Ти перемагаєш тінь')&&has('Хід бою · 2'))
 state.income=25;await night126('sleep');fault='offline';await tap('Забрати виторг')
 assert(has('Немає зв’язку')&&has('Перед повтором'))
 fault='';await tap('Перевірити стан');await tap('Забрати виторг')
 assert.deepEqual(calls.at(-1),['collect',{rev:25,tick:90,amount:25}])
 assert(!get('Забрати виторг')&&guard79.rev===26&&cache122===null)
 state.ready=false;s.k=0;await night126('sleep')
 assert(!get(sleep)&&!get('Спробувати'));await tap('Вилазка');assert(get('Спробувати'))
 const prior=calls.length
 main176.source='device';await night126('raid');assert.equal(calls.length,prior)
 console.log('PASS Night camp entry, shelter, risk, cancellation, hidden tab, lost wake, bounty, revenge, cap, shadow, earnings and resync')
}
// On initial login the guard can return an overnight token. The first snapshot
// must never be displayed as an awake hero or overwrite the final balance.
const login=async function(){
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false}
 const box=$('net67'),body=$('body67'),out=$('status67'),me={id:7},main176={source:'campaign'}
 const leaveRoom70=()=>{},home=()=>{}
 let busy=false,epoch=0,cache122=null
 const stamp='2026-12-26T00:00:00Z',trace=[]
 const report={zone:0,gold:72,ready:true,rev:41,history:[],inns:[],wanted:[],targets:[],home:2,
   night:{title:'Садиба',stamp,net:-30,fee:0,hits:1,lost:true}}
 let awake=false
 const rpc=async (op,arg)=>{
  trace.push([op,arg])
  if(op==='guard'){
   const snapshot=structuredClone(saved)
   Object.assign(snapshot.state,{place:'tavern',room:'',k:5,g:awake?72:102})
   if(!awake)snapshot.state.night126=87
   return {...snapshot,rev:awake?41:40,create:false}
  }
  if(op==='night126/rise'){
   awake=true
   if(lost)throw Error('response lost')
  }else if(op!=='night126/panel')throw Error('Unknown route '+op)
  return structuredClone(report)
 }
 /*LOGIN*/
 await send79()
 assert.deepEqual(trace.map(([op])=>op),['guard','night126/rise',...(lost?['night126/panel']:[]),'guard'])
 assert.deepEqual(trace[1][1],{id:87})
 assert.deepEqual(trace.at(-1)[1],{cmd:'',rev:0})
 assert(!pending79&&!pin79.hidden&&pin79.textContent.includes('Ранковий звіт'))
 assert.equal(guard79.rev,41);assert(!s.night126);assert.equal(s.g,72)
 const count=trace.length
 await pin79.onclick()
 assert(box.open&&nodes79('body67').some(e=>e.textContent?.includes('Ранковий звіт · -30')))
 assert(!morning126&&pin79.textContent.includes('збережено'))
 box.close()
 const sleepButton=actions.children.find(e=>e.dataset.id==='night126')
 assert(sleepButton&&![...commands79().values()].includes(sleepButton))
 await sleepButton.onclick()
 assert(box.open&&nodes79('body67').some(e=>e.textContent==='Заснути до повернення'))
 assert.deepEqual(trace.slice(count).map(([op])=>op),['night126/panel','night126/panel'])
}
const loginSource=helpers+part(' const status176=',' function archive176(')+
 part(' let pending79='," // Server command capture.")
const initialLogin=new Function('require','saved','lost',stub+'\n'+game.split('<script>')[1].split('</script>')[0]+
 '\n;return ('+login.toString().replace('/*LOGIN*/',()=>loginSource)+')()')
new Function('require',stub+';return ('+test.toString().replace('/*NIGHT*/',()=>helpers)+')()')(require)
 .then(async()=>{
  const step=new Function(require('./guard/build.cjs').replace('export function','function')+';return step79')()
  const saved=step(null,{cmd:''})
  for(const lost of [false,true])await initialLogin(require,saved,lost)
  console.log('PASS login wake, lost response reconciliation, one guard refresh, report pin and tavern entry')
 })
 .catch(e=>{console.error(e);process.exitCode=1})
