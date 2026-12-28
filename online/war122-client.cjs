// Simulated client, no external services. Use the actual online67 helpers.
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const stub=JSON.parse(read('../test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('../game.html')
const pos=game.indexOf('function online67()')
const helpers=game.slice(game.indexOf(' function add(parent,tag,value){',pos),game.indexOf(' function clear(){',pos))
const demo=async function(){
 const out=new E(),body=new E(),box={open:true},me={id:1},guard79={rev:1},main176={source:'campaign'}
 const $=document.getElementById,home=()=>{},en172=k=>k,words=(_ru,uk)=>uk,leaveRoom70=()=>{},t=k=>k
 let busy=false,confirm=true,unavailable=false,backCount=0
 E.prototype.isConnected=true;window.confirm=()=>confirm
 const back=()=>backCount++
 const states={
  war:{day:179,season:6,round:12,closes:'2026-12-25T12:00:00Z',rev:7,guild:1,title:'Клан',chief:true,
    members:[{id:2,name:'Лис'}],active:false,officer:false,enlisted:false,volunteers:0,flag:null,leaders:[],history:[],last:[]},
  risk:{day:179,rev:7,glory:3,played:0,closes:'2026-12-25T12:00:00Z',offers:[],matches:[]}
 }
 const calls=[],rpc=async (endpoint,arg)=>{
  calls.push([endpoint,arg]);if(unavailable)throw Error('Немає мережі')
  const mode=endpoint.split('/')[1],a=states[mode]
  if(arg.do){
   assert.strictEqual(arg.day,a.day);assert.strictEqual(arg.rev,a.rev)
   if(mode==='war')assert.strictEqual(arg.guild,a.guild)
   a.rev++
   switch(arg.do){
   case 'enlist':a.enlisted=true;break
   case 'officer':a.members[0].officer=arg.id===2;break
   case 'join':a.active=true;break
   case 'leave':a.active=false;break
   case 'flag':a.flag=arg.spot;break
   case 'order':a.spot=arg.spot;a.pick=arg.pick;break
   case 'offer':a.pending={pick:arg.pick,id:5};break
   case 'cancel':assert.equal(arg.id,5);a.pending=null;break
   case 'accept':assert.equal(arg.id,9);a.played=1;a.glory++;a.matches=[{mine:arg.pick,theirs:0,name:'Лис',delta:1}];a.offers=[];break
   default:assert.fail('unknown command')
   }
  }
  return {...a}
 }
 /*INLINE*/
 const all=(root=body)=>root.children.flatMap(e=>[e,...all(e)])
 const has=txt=>all().some(e=>String(e.textContent).includes(txt))
 const tap=async(label,n=0)=>{
  const b=all().filter(e=>e.onclick&&e.textContent===label)[n]
  assert(b,'missing '+label);await b.onclick()
  assert(!out.textContent,out.textContent);assert(!has('undefined'))
 }
 await war122('war',back)
 confirm=false;await tap('Записати клан на сезон');assert.equal(calls.length,1)
 confirm=true;await tap('Записати клан на сезон');await tap('Призначити · Лис')
 assert(has('Прапороносець'));await tap('Зняти прапороносця');await tap('Кам’яний міст')
 await tap('Долучитися до загону');await tap('Хитрість',2)
 assert.equal(states.war.flag,0);assert.equal(states.war.spot,2);assert.equal(states.war.pick,2)
 assert(!has('Встановити прапор'));await tap('Вийти із загону')
 states.war.members=[];states.war.chief=false;states.war.officer=true;states.war.flag=null
 states.war.history=[{season:5,title:'Сови',score:22}];states.war.last=[{spot:1,power:4,title:'Клан',points:1}]
 await war122('war',back);assert(has('Встановити прапор')&&has('Сови')&&has('Північний перевал'))
 await tap('‹ Назад');assert.equal(backCount,1)
 await war122('risk',back);confirm=false;await tap('Натиск');assert(!states.risk.pending)
 confirm=true;await tap('Захист');assert.equal(states.risk.pending.pick,1)
 await tap('Зняти виклик');assert(!states.risk.pending)
 states.risk.offers=[{id:9,name:'Лис'}]
 await tap('Оновити арену');await tap('Захист')
 assert(has('перемога +1')&&has('Слава · 4'))
 states.risk.played=3;await tap('Оновити арену');assert(!has('Відкрити свій виклик'))
 unavailable=true;await tap('Оновити арену');assert(has('Перевірити стан'))
 unavailable=false;await tap('Перевірити стан');assert(has('Дуель за славу'))
 main176.source='device';const count=calls.length
 await war122('war',back);await war122('risk',back);assert.equal(calls.length,count)
 console.log('PASS war122 officer, flags, hidden moves, history, explicit confirmations, withdrawal, cap, error recovery, device gate')
}
new Function('require',stub+';return ('+demo.toString().replace('/*INLINE*/',()=>helpers+game.slice(game.indexOf(' // Clan fronts and'),game.indexOf(' const onSquare=()=>')))+')()')(require)
 .catch(e=>{console.error(e);process.exitCode=1})
