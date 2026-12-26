// Isolated replay of settlement and timed orders. No credentials, network, or live accounts.
const fs=require('node:fs'),assert=require('node:assert/strict')
const script=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
let now=Date.UTC(2026,11,26,8,0)
Date.now=()=>now
function local(){
 L.value=1;motion=false
 Object.assign(s,{place:'estate',room:'domain113',zone:0,k:200,r:0,property:0,sex70:0,identityPending129:false,road15:{...newHome127(),tier118:29,village118:{people:750,stock:10}}})
 const tree=()=>nodes79('actions')
 const button=id=>tree().find(el=>el.dataset.district132===id)
 assert.deepEqual([0,1,3,6,10,12,15,17,29].map(tier=>stage132({tier}).name),['Табір','Хутір','Село','Містечко','Місто','Фортеця','Князівство','Королівство','Божественне володіння'])
 for(let tier=1;tier<=29;tier++){
  s.k=milestones[tier];s.road15.tier118=tier;render()
  assert(button('settlement')&&button('people'))
  assert.equal(!!button('orders'),s.k>=10)
  assert.equal(!!button('trade'),tier>=3)
  assert.equal(!!button('council'),tier>=10)
  assert.equal(!!button('state'),s.k>=30)
  assert(!tree().some(el=>/NaN|undefined/.test(el.textContent||'')))
 }
 let portal=[]
 portalEntry121=(...args)=>portal.push(args)
 render()
 const initial=JSON.stringify(s)
 for(const key of ['settlement','people','trade','accounts','orders','land','council','state']){
  button(key).onclick()
  assert.deepEqual(tree().filter(el=>el.dataset.active132==='yes').map(el=>el.id),['district132_'+key])
  assert.equal(JSON.stringify(s),initial)
 }
 for(const id of ['kingdom','world'])tree().find(el=>el.dataset.id==='govern132_'+id).onclick()
 assert.deepEqual(portal,[['kingdom',true],['world',true]])
 console.log('PASS 9 settlement stages, all housing ranks, 8 branches, shared kingdom/world management and no save writes while switching')
}
new Function('require',stub+'\n'+script+'\n;('+local.toString()+')()')(require)
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
let frame=step(null,{cmd:''})
frame=step(frame,{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Lands'}})
Object.assign(frame.state,{place:'estate',room:'domain113',zone:0,k:1,property:0,road15:{tier118:1,log:[],home:0,forms:1,marks:0,trials:0},g:20000,stock114:[],shards:0,turns:0})
const run=(cmd='',confirmed=true)=>step(structuredClone(frame),{cmd,confirmed})
const tap=cmd=>{frame=run(cmd)}
const fail=cmd=>assert.throws(()=>run(cmd),/invalid action/)
const order=id=>'actions/estate127_village'+id+'_'+frame.state.day+'/0'
const domain=id=>'actions/domain113_'+(frame.state.domain113?.serial||0)+'_'+id+'/0'
const tomorrow=()=>{now+=4*3600e3;tap('')}
const gather=order('Gather')
fail(domain('start_0_0'));fail(order('Council2'));fail(order('profession132_1'))
tap(gather);fail(gather)
assert.equal(frame.state.road15.village118.stock,2)
tomorrow();fail(gather);tap(order('Invite'));fail(order('Invite'))
assert.equal(frame.state.road15.village118.people,1)
tomorrow();fail(order('profession132_3'))
tap(order('profession132_1'));fail(order('profession132_2'))
tap(order('Gather'))
assert.equal(frame.state.road15.village118.stock,4)
frame.state.k=16;frame.state.road15.tier118=12
tomorrow();tap(order('profession132_2'));tap(order('Invite'))
assert.equal(frame.state.road15.village118.people,1+Math.ceil(90/7)+1)
tomorrow();tap(order('Council2'));fail(order('Council0'));tap(order('profession132_3'))
const before=frame.state.g
tap(order('Trade'));fail(order('Trade'))
assert.equal(frame.state.road15.village118.stock,0)
assert.equal(frame.state.g,before+8)
assert.equal(frame.state.fiscal132.income,8)
assert.equal(frame.state.fiscal132.toll,2)
tap(domain('build_0_0_10000'));assert.equal(frame.state.fiscal132.expense,10000)
tap(domain('start_0_0'))
const claim=domain('collect_'+frame.state.domain113.job.start)
fail(claim)
now+=30*60e3;tap(claim);fail(claim)
assert.equal(frame.state.fiscal132.income,88)
assert.equal(frame.state.g,before-10000+88)
assert.equal(frame.state.turns,60)
console.log('PASS settlement before ten wins, job gate, three professions, council, taxes, costs, rewards and double-click protections')
