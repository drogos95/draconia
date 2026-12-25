// Offline comparison of three rogue builds vs the eighth dragon.
// Each character uses Shadow step whenever ready, then physical attacks.
// End the simulation at the lethal blow, before rewards, rebirth or defeat.
const fs=require('node:fs')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
 .replace('s.e.h-=d;if(s.e.h<=0){','s.e.h-=d;if(s.e.h<=0){return;')
 .replace('s.h-=a;s.detail=', 's.h-=a;if(s.h<=0)return;s.detail=')
function compare(){
 L.value='1';motion=false
 const start=JSON.stringify(s),trials=2000
 let seed
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function run(id){
  let opening=0,attacks=0,hpLost=0,wins=0
  for(let i=0;i<trials;i++){
   s=JSON.parse(start)
   Object.assign(s,{l:15,w:2,a:2,r:id===9?1:id,lineage121:id===9?9:null,k:7,peak:15,c:2,zone:4,
    place:'wild',turns:3,talentPaths:[[],[],[16,18,22]],e:null,h:1,m:3,guard:0})
   s.h=max()
   assert.equal(activeRace121(),id)
   assert(allowedTier()>=s.w)
   seed=(i*56283+7713)>>>0
   spawn(true)
   const life=bossLife(),hp=s.h
   assert(s.e.b&&s.e.h===life)
   for(let n=0;n<20&&s.e.h>0&&s.h>0;n++){
    hit(false,artReady())
    if(!n)opening+=life-s.e.h
    attacks++
   }
   assert(s.e.h<=0||s.h<=0)
   wins+=Number(s.e.h<=0)
   hpLost+=hp-s.h
  }
  return {id,wins,opening:opening/trials,attacks:attacks/trials,hpLost:hpLost/trials}
 }
 const [shadow,orc,vampire]=[9,3,5].map(run)
 console.table([shadow,orc,vampire])
 for(const result of [shadow,orc,vampire])assert.equal(result.wins,trials)
 assert(shadow.opening>orc.opening&&orc.opening>vampire.opening)
 assert(orc.attacks<=shadow.attacks&&shadow.attacks<vampire.attacks)
 assert(vampire.hpLost<shadow.hpLost&&vampire.hpLost<orc.hpLost)
 console.log('PASS 6000 level-15 physical rogue fights, equal gear and matching random seeds')
}
new Function('require','Math',stub+'\n'+game+'\n;('+compare.toString()+')()')(require,Object.create(Math))
