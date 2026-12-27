// Offline comparison of three physical rogue builds vs the eighth dragon.
// Match seeds across races. Contrast shield + charm with an all-out attack.
// Play both fights to their real outcome, including death and rebirth.
const fs=require('node:fs')
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const game=fs.readFileSync(process.argv[2]||__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
function compare(){
 L.value='1';motion=false;art=false
 render=()=>{};fx=()=>{};clock=()=>{}
 const start=JSON.stringify(s),trials=2000
 let seed
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function run(id,prepared){
  let opening=0,attacks=0,hpLost=0,wins=0
  for(let i=0;i<trials;i++){
   s=JSON.parse(start)
   Object.assign(s,{l:15,w:2,a:2,r:id===9?1:id,lineage121:id===9?9:null,k:7,peak:15,c:2,zone:4,
    place:'wild',turns:3,talentPaths:[[],[],[16,18,22]],e:null,h:1,m:3,p:0,guard:0})
   s.h=max()
   assert.equal(activeRace121(),id)
   assert(allowedTier()>=s.w)
   seed=(i*56283+7713)>>>0
   if(prepared)s.charm78=s.k
   spawn(true)
   const enemy=s.e,life=bossLife(),hp=s.h
   assert(enemy.b&&enemy.h===life)
   assert.equal(enemy.charm78,prepared)
   let last=hp
   for(let n=0;n<20&&s.e&&!s.dead;n++){
    if(prepared&&!artReady()&&!s.guard&&s.m){
     actions.replaceChildren();play()
     const shield=actions.children.find(a=>a.dataset.id==='shield')
     assert(shield&&!shield.disabled&&!shield.hidden)
     const mana=s.m
     shield.onclick()
     assert(s.guard>0&&s.m===mana-1)
    }
    last=s.h
    hit(false,artReady())
    if(!n)opening+=life-enemy.h
    attacks++
   }
   assert(!s.e)
   const win=s.k===8
   assert(win?!s.dead&&enemy.h<=0:s.k===7&&s.dead&&enemy.h>0)
   wins+=Number(win)
   hpLost+=hp-(win?last:0)
  }
  return {id,prepared,wins,opening:opening/trials,attacks:attacks/trials,hpLost:hpLost/trials}
 }
 const ids=[9,3,5]
 const guarded=ids.map(id=>run(id,true)),exposed=ids.map(id=>run(id,false))
 const [shadow,orc,vampire]=guarded
 console.table([...guarded,...exposed])
 for(const [i,result] of guarded.entries()){
  assert.equal(result.wins,trials)
  assert(exposed[i].wins<trials)
  assert(result.hpLost<exposed[i].hpLost)
 }
 assert(shadow.opening>orc.opening&&orc.opening>vampire.opening)
 assert(orc.attacks<=shadow.attacks&&shadow.attacks<vampire.attacks)
 assert(vampire.hpLost<shadow.hpLost&&vampire.hpLost<orc.hpLost)
 console.log('PASS',trials*ids.length*2,'level-15 physical rogue fights, equal gear and matching random seeds')
}
new Function('require','Math',stub+'\n'+game+'\n;('+compare.toString()+')()')(require,Object.create(Math))
