// node society127-test.cjs [game.html]. Actual DOM functions, no network.
const fs=require('node:fs')
const read=name=>fs.readFileSync(name,'utf8')
const script=read(process.argv[2]||__dirname+'/game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read(__dirname+'/test.cjs').match(/^const stub=(.*)$/m)[1])
function part(a,b){
 const i=script.indexOf(a,script.indexOf('function online67()')),j=script.indexOf(b,i+1)
 if(i<0||j<=i)throw Error(a)
 return script.slice(i,j)
}
const section=part(' function add(parent,tag,value){',' function clear(){')+
 part(' async function open(fn,',' let pending79=')+part(' const realm100=',' function home(){')
const run=async function(){
 const flight129=null,links129=[]
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false}
 L.value=1
 const me={id:1},main176={source:'campaign'},body=$('body67'),out=$('status67'),box=$('net67')
 const home=()=>{},leaveRoom70=()=>{},trace=[]
 let epoch=1,pending79=false,busy=false,resting126=null,married=false,hasClan=false,current=2,failed=false,sleeping=false
 const rpc=async(op,arg)=>{
  trace.push([op,arg])
  if(op==='society127'){
   if(failed)throw Error('offline')
   return {sleeping,rev:current,gained:guard79.rev===current?0:1}
  }
  const result={rev:5,me:1,k:s.k,city:s.zone,done:[],date:'2026-12-27',stock:[1,2,3],extra:{},rows:[]}
  if(op==='crown/jobs'){
   result.rows=Array.from({length:6},(_,job)=>({job,xp:job?0:1,partner:true}))
   if(arg.do){
    assert.equal(arg.do,'make');assert.equal(arg.pick,0)
    assert.equal(arg.rev,5);assert.equal(arg.date,result.date)
    current++;result.done=['jobs.make'];result.extra.stamp=0
   }
  }else if(op==='world/family'){
   if(married){result.mate=4;result.extra.partner='Чайка';result.home=3}
   else result.rows=[{sender:3,name:'Явір'}]
  }else if(op==='world/guild'){
   if(hasClan){
    result.guild=3;result.extra={title:'Крила',stones:10,notes:[],members:[{pid:1,name:'Тест'}],chief:1,fund:2}
    result.clan={role:'chief',tier:2,fort:'Брама',emblem:1,requests:[]}
   }
  }else if(op!=='world/duels')throw Error('Unexpected '+op)
  return result
 }
 send79=async cmd=>{
  trace.push(['guard',cmd])
  if(cmd){assert.equal(cmd,'footer/square/0');openPage('square');return}
  if(guard79.rev!==current){s.smith+=current-guard79.rev;guard79.rev=current;render()}
 }
 /*SOCIETY*/
 const flatten=root=>root.children.flatMap(el=>[el,...flatten(el)])
 const label=(root,name)=>flatten(root).find(n=>n.textContent===name&&n.onclick)
 const click=async el=>{assert(el&&!el.disabled,'Missing control');await el.onclick();assert(!out.textContent||out.textContent==='Готово ✓',out.textContent)}
 const has=q=>flatten(body).some(n=>n.textContent?.includes(q))
 const entry=kind=>flatten(actions).find(n=>n.dataset.id==='society127_'+kind)
 Object.assign(s,{k:14,l:6,peak:6,smith:4,club:0,clanName:'Грім',fort:2,vault:100,clanOrders:3,day:Math.floor(Date.now()/period),zone:0,roadEvent:-1,fable:null,sex70:0})
 openPage('hero')
 assert(!entry('jobs')&&flatten(actions).some(n=>n.dataset.id==='professions'))
 guard79={rev:1};render()
 assert(entry('jobs')&&entry('jobs').dataset.city114)
 assert(![...commands79().keys()].some(k=>k.includes('society127')))
 await click(entry('jobs'))
 assert(has('Коваль · рів. 2 · 5 XP')&&has('Кухар ·')&&has('Шахтар ·'))
 assert.equal(guard79.rev,2);assert.equal(s.smith,5)
 await click(label(body,'Виготовити'))
 assert(has('Коваль · рів. 2 · 6 XP')&&!label(body,'Виготовити'))
 await world90('jobs')
 assert.equal(s.smith,6)
 failed=true;await world90('jobs')
 assert(has('Звірити досвід')&&!label(body,'Виготовити'))
 failed=false;await click(label(body,'Звірити досвід'))
 assert.equal(s.smith,6)
 sleeping=true;current=4
 await world90('jobs');assert(has('Герой спить'));assert.equal(guard79.rev,3)
 sleeping=false;current=3
 s.mineLv=1;s.pitDay=-1;s.pitHand=false;dig(s.day)
 assert.equal(s.minerXP127,1)
 box.close()
 normalizeClan();openPage('leisure');s.room='seals';render()
 assert(t('clanStart').includes('форт'))
 assert(!flatten(actions).some(n=>n.dataset.id==='clanHall')&&!entry('guild'))
 openPage('square')
 const clans=flatten($('hub64')).find(n=>n.dataset.id==='clans132')
 assert(clans&&clans.dataset.city114==='yes')
 await click(clans);assert(has('Заснувати клан'))
 hasClan=true;await world90('guild');assert(has('Крила')&&has('Брама')&&!has('Заснувати клан'))
 await click(label(body,'Війни й союзи'));assert(has('Кланова війна')&&has('Дипломатія'))
 box.close();openPage('square')
 commands79('hub64').get('hub64/legacy132/0').onclick()
 assert.equal(s.room,'legacy132');assert(flatten(actions).some(n=>n.dataset.id==='clanHall'))
 box.showModal()
 assert.equal(s.vault,100);assert.equal(s.fort,2);assert.equal(s.clanName,'Грім')
 await world90('duels');assert(has('Турнір тижня')&&has('Дуель за славу')&&has('Рейтинг дуелей тижня')&&!has('Нічні вилазки'))
 box.close()
 openPage('hero')
 const family=$('family56')
 await click(label(family,'♥ Родина ›'))
 assert(has('З другом-гравцем')&&has('З мешканцем міста'))
 await click(label(body,'З мешканцем міста ›'))
 assert.equal(s.place,'square');assert($('residents').firstChild.open&&!box.open)
 s.residents[0]={xp:5,step:4}
 s.wedding={id:0,stage:2,day:s.day-1};s.romance={id:0,pair:true,extra:1,picks:[0,1]}
 s.children=[{name:'Юрко',skills:[1,1,1],born:s.day-2,done:-1,last:-1}]
 openPage('hero')
 await click(label(family,'Шлюб і нащадки ›'))
 assert(has('Родина з міста')&&!label(body,'Прийняти')&&!has('З другом-гравцем'))
 married=true;await world90('family');assert(has('Збережена родина з міста')&&has('Чайка'))
 await click(label(body,'Діти, заняття й загін ›'))
 assert(family.firstChild.open&&!box.open&&isMarried()&&s.children[0].name==='Юрко')
 assert(!flatten(body).some(n=>String(n.textContent).match(/undefined|NaN/)))
 console.log('PASS professions, current + legacy XP, duplicate retry, personal fort and social clan, duel hub, NPC and player families')
}
new Function('require',stub+'\n'+script+'\nreturn ('+run.toString().replace('/*SOCIETY*/',()=>section)+')()')(require)
 .catch(e=>{console.error(e);process.exitCode=1})
