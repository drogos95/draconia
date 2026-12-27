// Offline dragon balance audit. node dragon-balance141.cjs [game.html] [another.html]
// Customize with TRIALS=32 K=0,9,199,599 MODES=hit,hint,prep CLASSES=0,1,2 RACES=0,1,2 TRACE=1.
// bare = no gear/talents, hit = tier cap + talents + basic attacks, cycle = skills when ready,
// ward = shield and cover with basic attacks, block = shield, cover and available class skills,
// hint = display recommendations, heal adds 3 potions, charm adds just the charm, stock both.
// prep = stock + a full lv7 set. TALENTS=tank or TALENTS=slow tests defensive or Pursuit paths.
// Each report cell is wins% / HP% before the winning blow (wins only) / average strikes / fled%.
// k counts PREVIOUS dragon wins. RACES=all only tests unlocked races. Set tests are ceiling estimates.
const fs=require('node:fs'),assert=require('node:assert/strict')
const files=process.argv.slice(2)
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const csv=(key,d)=>process.env[key]?.split(',').map(Number)??d
const opts={
  trials:Number(process.env.TRIALS||16),trace:!!process.env.TRACE,json:!!process.env.JSON_REPORT,talents:process.env.TALENTS,
  ks:csv('K',[0,1,9,10,49,50,99,149,199,200,499,599,600,999,1000]),
  races:process.env.RACES==='all'?[0,1,2,3,4,5,9,18]:csv('RACES',[0]),classes:csv('CLASSES',[0,1,2]),
  modes:(process.env.MODES||'bare,hit,cycle,block,hint,heal,charm,prep').split(','),
}
assert(Number.isInteger(opts.trials)&&opts.trials>0)
function simulate(opts,file){
 L.value='1';motion=false;art=false
 const original=JSON.stringify(s)
 // Keep all live combat functions, actions and hints. Skip the clock, pictures and post-fight rewards.
 render=()=>{};fx=()=>{};clock=()=>{};response115=()=>{};guide115=()=>{};tell113=()=>{}
 let seed=7713
 const baseRace=r=>r<6?r:playable124.find(row=>row.id===r)?.base
 const unlocked=(k,r)=>validLineage121(baseRace(r),r<6?undefined:r,k)
 assert(opts.races.every(r=>Number.isInteger(baseRace(r))&&r>=0),'unplayable race')
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const modes={
  bare:{bare:true},hit:{},cycle:{cycle:true},block:{block:true,cycle:true},hint:{hint:true},
  heal:{hint:true,p:3},charm:{hint:true,charm:true},prep:{hint:true,p:3,charm:true,set:true},
  allheal:{p:30},carry:{block:true,cycle:true,charm:true,p:3,set:true},
  sets:{set:true},sethint:{set:true,hint:true},setcycle:{set:true,cycle:true},
  greedy:{cycle:true,block:true,p:30},stock:{hint:true,p:3,charm:true},untalented:{untalented:true},ward:{block:true}
 }
 const prepare=(k,c,r,m)=>{
  s=JSON.parse(original)
  Object.assign(s,{k,c,r:baseRace(r),lineage121:r<6?undefined:r,l:15,peak:15,zone:4,place:'wild',turns:5,
   h:1,m:3,guard:0,g:5000,p:m.p||0,dead:false,e:null,tipsOff:false,reprieve:false})
  s.w=s.a=m.bare?0:allowedTier()
  s.talentPaths=m.untalented||m.bare?[[],[],[]]:[[0,3,7],[8,10,14],[16,18,23]]
  if(!m.untalented&&!m.bare){
   if(opts.talents==='tank')s.talentPaths=[[1,4,7],[9,13,14],[17,20,23]]
   if(opts.talents==='slow')s.talentPaths[2]=[16,18,22]
  }
  if(m.set){
   const base=k>=50?72:k>=12?48:k>=2?24:0
   const ids=Array.from({length:8},(_,i)=>i+base)
   s.jewels140={owned:ids,worn:ids,levels:Object.fromEntries(ids.map(id=>[id,7]))}
   initJewels140();assert(ids.every((id,i)=>equipped140(i)===id))
  }
  if(m.charm)s.charm78=k
  s.h=max();assert.equal(r,activeRace121())
  spawn(true);assert(s.e?.b)
  return s
 }
 function run(k,mode){
  const m=modes[mode];assert(m,mode)
  let n=0,wins=0,escapes=0,remaining=0,att=0,doses=0,near=0,full=0,hp=0
  const samples=[]
  for(const r of opts.races)for(const c of opts.classes){
   if(!unlocked(k,r))continue
   const start=prepare(k,c,r,m)
   for(let i=0;i<opts.trials;i++){
    seed=(i*56283+7713)>>>0
    s={...start,e:{...start.e},jewels140:start.jewels140&&{...start.jewels140}}
    const e=s.e,life=s.h,order=[]
    let last=life,min=life,turns=0
    full=e.full;hp+=life;n++
    while(s.e&&!s.dead&&e.h>0){
     assert(++turns<=100,'too many actions at k='+k+' '+mode)
     last=s.h
     let key
     if(m.hint||m.block){
      actions.replaceChildren();play()
      const ready=id=>actions.children.find(a=>a.dataset.id===id&&!a.disabled&&!a.hidden)
      let button
      if(m.hint){
       directions()
       button=actions.children.find(a=>a.dataset.suggest==='yes')
      }else{
       if(s.h+potionHP()<=max())button=ready('potion')
       button||=ready('cover78')||ready('shield')||(m.cycle&&ready('art'+c))||ready('attack')
      }
      assert(button&&!button.disabled&&!button.hidden,'no legal action k='+k+' '+mode)
      key=button.dataset.id;button.onclick()
     }else if(m.p&&s.h+potionHP()<=max()&&!potionBlocked130()){
      key='potion';drink130()
     }else{
      const skill=!!m.cycle&&artReady()
      const magic=c===1&&m.cycle&&(skill||!!s.m)
      key=skill?'art'+c:magic?'fire':'attack'
      hit(!!magic,skill)
     }
     if(opts.trace&&!i)order.push(key+' '+s.h+'/'+Math.max(e.h,0))
     if(/^(attack|fire|art[012])$/.test(key))att++
     if(key==='potion')doses++
     min=Math.min(min,s.h)
    }
    const fled=!s.e&&!s.dead&&s.msg==='escaped'&&e.h>0
    assert(fled||(s.dead&&e.h>0)||(!s.dead&&e.h<=0))
    if(fled)escapes++
    else if(!s.dead){wins++;remaining+=last/life}
    if(min<=life*.2)near++
    if(opts.trace&&!i)samples.push({r,c,k,mode,life,full,order})
   }
  }
  const round=n=>Math.round(n*10)/10
  assert(n>0)
  if(opts.trace)console.log(JSON.stringify(samples))
  return {k,mode,full,hp:round(hp/n),n,wins,escapes,deaths:n-wins-escapes,fled:round(100*escapes/n),win:round(100*wins/n),left:wins?round(100*remaining/wins):null,
   low:round(100*near/n),hits:round(att/n),potions:round(doses/n)}
 }
 if(!opts.json)console.log(file+' — wins % / HP left % (wins) / strikes / fled %. k = prior wins.')
 const report=[]
 const rows=opts.ks.filter(k=>opts.races.some(r=>unlocked(k,r))).map(k=>{
  const row={k}
  for(const mode of opts.modes){
   const r=run(k,mode)
   report.push(r);row.dragon=r.full;row[mode]=r.win+'/'+(r.left??'-')+'/'+r.hits+'/'+r.fled
  }
  return row
 })
 if(opts.json)console.log(JSON.stringify({file,report}))
 else console.table(rows)
}
for(const file of files.length?files:[__dirname+'/game.html']){
 let src=fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0]
 const marker='s.e.h-=d;if(s.e.h<=0){'
 assert(src.includes(marker),'update post-fight marker for this version')
 src=src.replace(marker,marker+'return;')
 class Noon extends Date {static now(){return 1798372800000}getHours(){return 12}getUTCHours(){return 12}}
 new Function('require','Math','Date','opts','file',stub+'\n'+src+'\n;('+simulate.toString()+')(opts,file)')(require,Object.create(Math),Noon,opts,file)
}
