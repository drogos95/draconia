const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const stub=JSON.parse(read(__dirname+'/../test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read(__dirname+'/../game.html')
const helpers=game.slice(game.indexOf(' function add(parent,tag,value){',game.indexOf('function online67()')),game.indexOf(' function clear(){',game.indexOf('function online67()')))
const run=async function(){
 const out=new E(),body=new E(),s={zone:2},L={value:'1'},box={open:true},races=[0,1,2,3,4,5],cities=Array.from({length:5},(_,i)=>['--','Місто №'+i]),art=true
 let busy=false,bk=false,residence=null,remote=false,mine=[],fail=false,daily=false,confirm=true,choices,latest,authed=true,entered=0,ties=[],invites=[]
 const $=document.getElementById,home=()=>{bk=true},leaveRoom70=()=>{},en172=k=>k,words=(...a)=>a[+L.value],t=n=>'name'+n,homeScene118=()=>['test','30','40']
 E.prototype.setAttribute=function(n,v){this[n]=v}
 E.prototype.isConnected=true
 window.confirm=()=>confirm
 const node=(x=body)=>x.children.flatMap(y=>[y,...node(y)])
 const field=(name,txt)=>{const el=node().find(n=>n.dataset.field121===name);assert(el,name);el.value=txt;el.onchange?.();return el}
 const valid=()=>{assert(!out.textContent,out.textContent);assert(!node().find(n=>n.textContent?.includes('undefined')))}
 const tap=async(n,index=0)=>{let entry=node().filter(e=>e.dataset.action121===n||e.className===n||e.dataset.section121===n&&e.dataset.action121==='section')[index];assert(entry,'missing '+n+' '+node().map(x=>x.textContent).join('; ').slice(0,430));await entry.onclick();valid()}
 const cards={id:32,name:'Мій дім',owner:'Адам',mine:true,kind:'kingdom',home:2,sigil:3,nature:2,law:1,capital:'Ліс',residents:25,cities:1,rev:1,personal:true,worked:false,visitors:0,subjects:0,stock:12,collected:false,towns:[{slot:1,race:5,pop:25,name:'Ліс',subjects:0}],ties:[]}
 const visitor={...cards,id:42,kind:'kingdom',mine:false,name:'Запоріжжя',owner:'Варта'}
 const day='2026-12-25'
 let wins=30,realm=cards
 const lands121=async(op,arg)=>{
  latest={op,...arg}
  if(fail)throw Error('Вже використано')
  const d={wins,mine,race:5,day,residence}
  if(op==='list')return {...d,rows:remote?[visitor]:mine,more:false}
  if(op==='enter')entered++
  if(op==='view'||op==='enter')realm=arg.id===42?visitor:cards
  if(op==='create'){
   Object.assign(cards,arg,{kind:arg.kind})
   mine=[cards];realm=cards
  }
  if(!['list','create','view','enter'].includes(op)){
   assert.strictEqual(day,arg.day);assert.strictEqual(realm.rev,arg.rev);assert.strictEqual(realm.id,arg.id)
   if(op==='develop')realm.collected=true
   if(op==='town'){realm.cities++;realm.towns.push({slot:realm.cities,name:arg.name,race:arg.race,pop:10,subjects:0})}
   if(op==='settle'){assert.strictEqual(arg.residence,residence?.id||0);residence={id:arg.id,city:realm.towns[0].name,slot:arg.slot};realm.reserved=true}
   if(op==='leave'){assert.strictEqual(arg.residence,residence.id);residence=null;realm.reserved=false}
   if(op==='help')realm.worked=true
   if(op==='trade')mine.find(m=>m.id===arg.from).caravan=true
   if(op==='offer'){const src=mine[0];assert.strictEqual(src.id,arg.from);realm.ties.push({id:212,other:src.id,outgoing:false,name:src.name,kind:arg.kind});src.ties=[{id:212,other:realm.id,name:realm.name,outgoing:true,kind:arg.kind}]}
   if(op==='end'){realm.ties=[];visitor.ties=[]}
   if(op==='accept')realm.ties[0].accepted=true
   realm.rev++
  }
  return {...d,mine,residence,realm,plots:realm.mine?[]:[10,11,12]}
 }
 /*HELPERS*/
 await realms121('kingdom',home,true)
 assert(node().some(e=>e.dataset.action121==='found'))
 assert(!node().some(e=>e.dataset.action121==='list'))
 await realms121()
 await tap('create');field('name','Темна кров');const draftInput=field('capital','Вогонь');field('law','1');field('home','3');field('race','5');await tap('sigil',4)
 fail=true;await node().find(e=>e.dataset.action121==='found').onclick();assert.equal(out.textContent,'Вже використано');assert.strictEqual(draftInput.value,'Вогонь')
 fail=false;confirm=false;await tap('found');assert.strictEqual(mine.length,0)
 confirm=true;await tap('found');assert.equal(latest.sigil,4);assert.equal(latest.nature,0);assert.equal(latest.race,5)
 await tap('claim122',1);assert.equal(latest.slot,1);assert.equal(latest.plot,1)
 await tap('develop');assert.equal(latest.slot,1)
 await tap('rule');field('town','Вітрова вежа');field('race','1');await tap('town',1);assert.equal(latest.race,1)
 await tap('rule');field('law','2');await tap('edit');assert.equal(latest.law,2);await tap('ties')
 remote=true;wins=200;await tap('back74')
 await tap('roadPin121');assert.equal(entered,1)
 await tap('explore122',2);assert.equal(latest.slot,1);assert.equal(latest.plot,2)
 await tap('help');await tap('settle');assert.equal(residence.id,42)
 await tap('leave');assert.equal(residence,null)
 await tap('ties');await tap('trade');assert.equal(latest.from,cards.id)
 await tap('empire');await tap('agreement');assert.equal(latest.id,cards.id)
 await tap('end');await tap('back74');await tap('alliance');await tap('agreement');cards.ties[0].outgoing=false;await tap('refresh');await tap('accept');assert.equal(latest.op,'accept')
 await tap('map');await tap('list',1);await tap('create');field('name','Вежі дня');field('capital','Місячна площа');field('nature','1');await tap('found');assert.equal(latest.nature,1);assert.equal(cards.kind,'world')
 await realms121('world',home,true)
 assert.equal(latest.op,'view');assert.equal(latest.id,cards.id)
 assert(node().some(e=>e.dataset.section121==='rule'&&e['aria-pressed']==='true'))
 assert(!node().some(e=>e.dataset.action121==='create'))
 await tap('back74');assert(bk);bk=false
 console.log('PASS direct realm charter and government, own world, back to lands')
 mine=[];wins=1;remote=false
 await realms121()
 assert(!node().some(x=>x.dataset.action121==='create'))
 await tap('back74');assert(bk)
 {
 const all=x=>x.children.flatMap(y=>[y,...all(y)])
 for(const kind of ['kingdom','world'])for(let count=0;count<=6;count++){
  const rows=Array.from({length:count},(_,i)=>({id:i,sigil:i,mine:i===0,name:'<небезпечний заголовок> '+i,owner:'<розповідь> '+i}))
  const root=new E(),hits=[]
  const map=atlas121(root,rows,kind,row=>hits.push(row))
  if(!count){assert.equal(root.children.length,0);continue}
  assert.equal(map.children.length,Math.ceil(count/2))
  assert.equal(map.dataset.kind,kind)
  const pins=all(map).filter(x=>x.className==='roadPin121')
  assert.equal(count,pins.length)
  for(let i=0;i<count;i++){
   assert.equal(pins[i].children[0].dataset.sigil,String(i))
   assert.equal(pins[i].children[1].children[0].textContent,rows[i].name)
   assert(pins[i]['aria-label'].includes(rows[i].name))
   if(i)assert.equal(pins[i].children[1].children[1].textContent,rows[i].owner)
   await pins[i].onclick()
  }
  assert.deepEqual(hits,rows)
  assert(all(map).every(el=>!el.innerHTML.includes('небезпечний')&&!el.innerHTML.includes('розповідь')))
 }
 console.log('PASS 2 maps, 0–6 pins, card navigation, original names safely preserved, accessible labels, six crests')
 }
 console.log('PASS create, failure preserves draft, native confirm cancellation, daily develop, second city, edit, visit pin, help, settle/leave, caravan, empire, alliance, acceptance/removal, worlds, rank gating and back')
}
const start=game.indexOf(' // Six reusable insignia.'),end=game.indexOf(' const rooms70=',start)
if(start<0||end<=start)throw Error('Realm client boundary changed')
new Function('require',stub+';return ('+run.toString().replace('/*HELPERS*/',()=>helpers+game.slice(start,end))+')()')(require).catch(e=>{console.error(e);process.exitCode=1})
