// node sleep128-test.cjs [game.html] — exercise the real server sleep entry points with a fake RPC.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const game=(process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):read('game.html')).split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
function extract(a,b){
 const i=game.indexOf(a,game.indexOf('function online67()')),j=game.indexOf(b,i)
 assert(i>=0&&j>i,a)
 return game.slice(i,j)
}
const handlers=extract(' function add(parent,tag,value){',' function clear(){')+
 extract(' async function open(fn,',' let pending79=')+
 extract(' let resting126=',' // One folded headline')
async function test(){
 const flight129=null,links129=[]
 E.prototype.isConnected=true
 E.prototype.showModal=function(){this.open=true}
 E.prototype.close=function(){this.open=false}
 const me={id:7},main176={source:'campaign'},body=$('body67'),box=$('net67'),out=$('status67')
 const home=()=>{},leaveRoom70=()=>{},status176=text=>{status=text}
 let status='',pending79=false,busy=false,epoch=0,cache122=null
 const calls=[],sync=[],panel={zone:0,rev:21,tick:80,hp:16,mp:1,gold:630,home:2,ready:true,inns:[
  {id:4,title:'Вишня',fee:5},{id:5,title:'Клен',fee:0}
 ],history:[],wanted:[],targets:[],income:0}
 const rpc=async(route,args={})=>{
  calls.push([route,args])
  if(route==='night126/panel')return structuredClone(panel)
  if(route==='night126/sleep')return {sleep:45,title:'Клен',stake:args.stake,ward:3,pick:args.pick,closes:new Date(Date.now()+28800000).toISOString()}
  throw Error('Unexpected RPC '+route)
 }
 send79=async cmd=>{
  sync.push(cmd)
  if(cmd==='tabletop/tableClose/0')$('tabletop').close()
  guard79.rev=panel.rev
 }
 /*HANDLERS*/
 L.value=1
 guard79={rev:panel.rev}
 Object.assign(s,{r:0,sex70:1,k:8,l:3,h:16,m:1,g:630,zone:0,inCity:0,property:1,room:'',united127:true,e:null,dead:false},
  innSnapshot({tav:4,house:'Клен',cash:17,tavAt:Date.now()}))
 s.branches=[null,innSnapshot({tav:3,house:'Гай',tavAt:Date.now()}),null,null,null]
 const find=label=>nodes79('body67').find(el=>el.textContent===label)
 const entry=async(root='actions')=>{
  const candidates=nodes79(root).filter(el=>el.dataset.id==='night126')
  assert.equal(candidates.length,1,'exactly one sleep entry in '+root)
  const el=candidates[0]
  assert.match(el.textContent,/Нічліг і вилазки/)
  assert(!el.disabled&&el.dataset.fold74!=='yes','sleep must be visible on this tab')
  assert(![...commands79().values()].includes(el),'custom entry must bypass Guard replay')
  const before=calls.length
  await el.onclick()
  // Camp actions can dispatch an async callback without returning its promise.
  await new Promise(resolve=>setImmediate(resolve))
  assert(box.open&&find('Заснути до повернення'),out.textContent||'missing server sleep form')
  assert.deepEqual(calls.slice(before),[['night126/panel',{}]])
  const select=find('Місце').firstChild
  assert(select.children.some(x=>x.textContent===dwelling118()))
  assert(select.children.some(x=>x.textContent.includes('Клен')))
  return select
 }
 openPage('estate')
 await entry();box.close()
 assert(!commands79().has('actions/camp162/0'))
 openPage('tasks')
 const camp=commands79().get('actions/camp162/0')
 assert(camp);camp.onclick();assert($('tabletop').open)
 assert(!nodes79('tabletop').some(el=>el.dataset.id==='night126'))
 assert(!nodes79('actions').some(el=>el.dataset.id==='night126'))
 await nightEntry126(true)
 assert(box.open&&find('Заснути до повернення'))
 box.close()
 assert(!$('tabletop').open)
 assert.deepEqual(sync,['tabletop/tableClose/0'])
 console.log('PASS single estate sleep entry, no story duplicate, legacy camp closes before the night form')
 openPage('tavern')
 assert(!$('innTabs74').children.some(b=>b.dataset.tab74==='owner'))
 for(const tab of ['stories','rest']){
  const choice=$('innTabs74').children.find(b=>b.dataset.tab74===tab)
  assert(choice,'missing tavern tab '+tab)
  choice.onclick()
  if(tab==='stories'){assert.equal(nodes79('actions').find(el=>el.dataset.id==='night126').dataset.fold74,'yes');continue}
  const select=await entry()
  select.value=select.children.find(x=>x.textContent.includes('Клен')).value
  select.onchange()
  const go=find('Заснути до повернення')
  window.confirm=()=>false;await go.onclick()
  assert.equal(calls.at(-1)[0],'night126/panel')
  window.confirm=()=>true;await go.onclick()
  const [route,args]=calls.at(-1)
  assert.equal(route,'night126/sleep')
  assert.deepEqual([args.rev,args.tick,args.spot,args.inn,args.stake,args.fee],[21,80,'inn',5,10,0])
  assert(find('Прокинутися зараз')&&status.includes('спить'))
  assert.deepEqual([s.g,innAt(0).house,innAt(1).house],[630,'Клен','Гай'])
 }
 console.log('PASS separated rest and stories tabs, one visible sleep entry, cancellation, own inn at zero fee and both branches intact')
}
new Function('require',stub+'\n'+game+'\n;return ('+test.toString().replace('/*HANDLERS*/',()=>handlers)+')()')(require)
 .catch(e=>{console.error(e);process.exitCode=1})
