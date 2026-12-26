// node estatecraft126.cjs [game.html]. Uses in-memory client and server saves only.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=path=>fs.readFileSync(__dirname+'/'+path,'utf8')
const html=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):read('game.html')
const game=html.split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').split('\n').find(line=>line.startsWith('const stub=')).slice(11))
new Function('require',stub+'\n'+game+'\n;('+local.toString()+')()')(require)
function local(){
 const original=Date.now
 try{
  let now=s.day*period+1000
  Date.now=()=>now
  const box=$('tabletop')
  motion=false;art=false
  Object.assign(s,{place:'estate',room:'',r:0,k:0,l:1,g:400,property:0,held110:{},stock114:[10,0,0,3],ownWood114:8,shards:15,scales:4,h:1,m:0})
  const a=s.road15={page:'camp',chapter:0,origin:0,forms:1,marks:0,trials:0,home:0,build:0,log:[],tier118:5}
  const find=id=>commands79().get('actions/'+id+'/0')
  const pay=(key,cost)=>find('fit126_'+key+'126_'+cost)
  const chair=()=>pay('chair',20),desk=()=>pay('desk',40),ward=()=>pay('ward',65),heart=()=>pay('heart',115)
  const rest=()=>find('hearth126_'+s.day)
  const preview=k=>{s.k=k;render()}
  const tap=el=>{assert(el);el.onclick();const after=JSON.stringify(s);el.onclick();assert.equal(JSON.stringify(s),after)}
  box.open=false;preview(0)
  assert(!chair()&&!desk())
  preview(1);assert(chair()&&!desk()&&!rest())
  window.confirm=()=>false;chair().onclick();assert.equal(s.g,400);assert.equal(s.stock114[0],10);assert(!s.chair126)
  window.confirm=()=>true
  const stale=chair();s.stock114[0]=2;stale.onclick();assert.equal(s.g,400);assert(!s.chair126)
  s.stock114[0]=10;preview(1);tap(chair())
  assert.equal(s.g,380);assert.equal(s.stock114[0],7);assert.equal(s.ownWood114,7)
  assert(!chair()&&rest());tap(rest());assert(!rest())
  assert.deepEqual([s.h,s.m],[9,1])
  preview(2);assert(!ward());tap(desk());assert(!ward())
  assert.deepEqual([s.stock114[0],s.stock114[3],s.g],[2,2,340])
  preview(3);assert(ward()&&!heart());s.shards=3;ward().onclick();assert(!s.ward126)
  s.shards=15;s.scales=0;preview(3);assert(!ward())
  s.scales=4;preview(3);tap(ward());assert.equal(s.ward126,1)
  assert.deepEqual([s.shards,s.scales,s.g],[11,3,275])
  preview(5);tap(heart());assert.equal(s.heart126,1)
  assert.deepEqual([s.shards,s.scales,s.g],[3,1,160]);assert(!rest())
  now+=period;clock();s.h=9;s.m=0;preview(5);tap(rest());assert.deepEqual([s.h,s.m],[25,2])
  now+=period;clock();s.h=max()-1;s.m=3;preview(5);tap(rest());assert.deepEqual([s.h,s.m],[max(),3])
  now+=period;clock();preview(5);assert(!rest())
  for(let i=0;i<5;i++){
   L.value=i;preview(5)
   const items=nodes79('actions')
   assert(items.some(el=>el.textContent?.endsWith('4/4')))
   assert(!items.some(el=>/undefined|NaN/.test(el.textContent??"")))
  }
  console.log('PASS furniture, relics, materials, price, housing gates, cancelled and stale clicks, daily rest and caps')
 }finally{Date.now=original}
}
// Use the same builder as the deployed campaign and clone every request as in a fresh invocation.
const source=process.argv[2]?
 read('online/guard/head.js.txt')+game.slice(0,game.indexOf('// Optional device session'))+
 game.slice(game.lastIndexOf('loadResidents();init66();'),game.lastIndexOf('render();setInterval(tick'))+'\n'+
 read('online/guard/tail.js.txt'):require('./online/guard/build.cjs')
const step=new Function(source.replace('export function','function')+';return step79')()
let frame=step(step(null,{cmd:''}),{cmd:'identity',identity:{sex:0,c:0,r:0,name:'Тест'}})
const act=(cmd='',confirmed=false)=>step(structuredClone(frame),{cmd,confirmed})
Object.assign(frame.state,{place:'hero',room:'',r:0,k:5,l:1,property:2,g:250,stock114:[10,0,0,2],shards:12,scales:3,road15:null,h:1,m:0})
assert.throws(()=>act('actions/camp162/0'),/invalid action/)
frame.state.place='square'
frame=act('hub64/estate/0')
assert.equal(frame.state.place,'estate')
assert.throws(()=>act('actions/camp162/0'),/invalid action/)
assert(!frame.view.table)
for(const item of ['desk126_40','ward126_65','chair126_20','heart126_115']){
 const cmd='actions/fit126_'+item+'/0'
 assert.throws(()=>act(cmd),err=>!!err.question)
 frame=act(cmd,true)
 assert.throws(()=>act(cmd,true),/invalid action/)
 frame=act()
}
assert.equal(frame.state.ward126,1)
assert.deepEqual([frame.state.g,frame.state.shards,frame.state.scales,frame.state.stock114[0]],[10,0,0,2])
const rest='actions/hearth126_'+frame.state.day+'/0'
frame=act(rest);assert.deepEqual([frame.state.h,frame.state.m],[17,2])
frame=act();assert.throws(()=>act(rest),/invalid action/)
console.log('PASS server-side confirmation, reconnect, exact payment, replay rejection and daily rest')
