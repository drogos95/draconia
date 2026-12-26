// node goods127-test.cjs [game.html] — pure fixture tests, no live heroes.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):read('game.html')
const game=html.split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
new Function('require',stub+'\n'+game+'\n;('+local.toString()+')()')(require)
function local(){
 const original=Date.now
 let now=original()
 try{
  Date.now=()=>now
  L.value=1;motion=art=false
  Object.assign(s,{place:'estate',room:'',k:2,l:1,g:150,property:0,held110:{},e:null,dead:false,stock114:[8,3,0,2,0,2,5],grain:7,firstGrain:6,ownWood114:4})
  const a=s.road15={chapter:0,home:0,page:'plot',forms:1,origin:0,build:2,log:[],trials:0}
  const count=()=>stock114()
  ranks110()
  assert.deepEqual(count(),[28,3,0,2,0,2,12])
  assert.equal(a.build,0);assert.equal(s.stock114[6],0)
  assert.equal(s.grain,12);assert.equal(s.ownWood114,4)
  const before=JSON.stringify(s)
  for(let i=0;i<4;i++)normalizeGoods127()
  assert.equal(JSON.stringify(s),before)
  assert(!consume114([29,0,0,0,0,0,1]))
  assert.equal(JSON.stringify(s),before)
  assert(consume114([2,0,0,0,0,0,8]))
  assert.deepEqual([s.grain,s.firstGrain,s.stock114[0]],[4,4,26])
  assert.deepEqual(count(),[26,3,0,2,0,2,4])
  grantTimber127()
  assert.deepEqual([count()[0],a.build,s.ownWood114],[36,0,4])
  // A repeated click after a story branch cannot generate a second shipment.
  s.place='hero';$('tabletop').open=true;journey15()
  const choice=commands79().get('tabletop/journeywheel/0')
  assert(choice);choice.onclick();choice.onclick()
  assert.equal(a.chapter,1);assert.deepEqual([count()[0],s.ownWood114],[46,4])
  $('tabletop').open=false
  // Old saves with very full stores lose no overflow and can consume them later.
  a.build=2;s.stock114[0]=1e9-10
  normalizeGoods127();normalizeGoods127()
  assert.equal(count()[0],1e9);assert.equal(a.build,1)
  assert(consume114([15]))
  assert.equal(count()[0],1e9-5);assert.equal(a.build,0)
  console.log('PASS legacy planks and grain merge once, building and recipe quantities, overflow, story reward and self-cut eligibility')
  Object.assign(s,{place:'estate',room:'',k:2,l:1,stock114:[2,3,0,2,0,2,0],grain:1,ownWood114:0,queue114:[],job113:null})
  const child=id=>nodes79('actions').find(el=>el.dataset.id===id)
  const find=prefix=>nodes79('actions').find(el=>el.dataset.id?.startsWith(prefix))
  const tap=el=>{assert(el&&!el.disabled);el.onclick();const after=JSON.stringify(s);el.onclick();assert.equal(JSON.stringify(s),after)}
  render()
  tap(child('workshop114_add_0_1_0'))
  tap(child('workshop114_add_6_1_1'))
  assert.deepEqual(queue114().map(q=>q.good),[0,6])
  assert.equal(queue114()[1].end,now+60*60000)
  now+=3600001;render();tap(find('workshop114_collect_'))
  assert.deepEqual([count()[0],s.grain,s.ownWood114,s.stock114[6],queue114().length],[12,6,10,0,0])
  assert(!find('workshop114_pantry_'))
  tap(child('workshop114_add_2_1_0'))
  assert.deepEqual(count().slice(0,2),[11,2])
  assert.equal(queue114()[0].end,now+10*60000)
  assert.equal(s.ownWood114,10)
  grantTimber127();assert(consume114([10]))
  assert.deepEqual([count()[0],s.ownWood114],[11,10])
  grantTimber127();render()
  const gold=s.g
  tap(find('sell114_'))
  assert.deepEqual([count()[0],s.ownWood114,s.g,daily114().sold],[11,0,gold+20,1])
  assert(find('sell114_').disabled)
  s.ownWood114=10
  assert(consume114([3]))
  assert.deepEqual([count()[0],s.ownWood114],[8,8])
  console.log('PASS mixed wood eligibility, no duplicate sales, and recipe clamping')
  console.log('PASS local production stays available, one grain pantry, recipe consumption and stale claims')
  E.prototype.isConnected=true
  const route=[]
  guard79={rev:1};city114=tab=>route.push(tab)
  render()
  assert(!find('workshop114_')&&!find('sell114_'))
  const work=child('supplies127_work'),stock=child('supplies127_stock')
  assert(work&&stock)
  for(const b of [work,stock]){assert(b.dataset.city114);assert(!Array.from(commands79().values()).includes(b));b.onclick()}
  s.place='square';work.onclick();stock.onclick()
  assert.deepEqual(route,['work','stock'])
  console.log('PASS server estate opens the single production queue and inventory, local command exclusion and stale navigation')
 }finally{Date.now=original}
}
const source=read('online/guard/head.js.txt')+game.slice(0,game.indexOf('// Optional device session'))+
 game.slice(game.lastIndexOf('loadResidents();init66();'),game.lastIndexOf('render();setInterval(tick'))+'\n'+read('online/guard/tail.js.txt')
const step=new Function(source.replace('export function','function')+';return step79')()
let frame=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Тест'}})
const action=cmd=>step(structuredClone(frame),{cmd,confirmed:true})
Object.assign(frame.state,{place:'estate',room:'',r:0,k:1,l:1,e:null,dead:false,stock114:[17,0,0,0,0,0,2],grain:3,ownWood114:10,road15:{build:2,chapter:0,home:0,log:[],trials:0}})
frame=action('');frame=action('')
assert.deepEqual(frame.state.stock114,[37,0,0,0,0,0,0])
assert.equal(frame.state.grain,5);assert.equal(frame.state.road15.build,0)
for(const id of ['workshop114_add_0_1_0','workshop114_upgrade_0_400','supplies127_work','supplies127_stock']){
 assert.throws(()=>action('actions/'+id+'/0'),/invalid action/)
}
assert.equal((game.match(/send\('guild'/g)||[]).length,1)
console.log('PASS guard reload, blocked second queue, one guild sell action')
