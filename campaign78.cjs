// Local test fixture only. No account, network, or writing to player saves.
const fs=require('fs')
const game=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').split('\n')[3].slice(11))
function journey(){
motion=false;L.value=1
// Finish the first-visit dialog before loading the level-five fixture.
acceptIdentity()
Object.assign(s,{"l":5,"x":20,"g":629,"h":55,"w":1,"a":1,"r":1,"m":3,"q":1,"paced64":true,"c":1,"p":1,"turns":11,"place":"yard","smith":1,"jobs":4,"visited":[0,1,2],"loot":[1,2,0,0,0,0,0,0],"worn":[0,1],"shards":7,"dry":3,"rareGap":6,"rareCount":1,"beacons":3,"famXP":[0,10,0],"familiar":1,"peak":5,"cityScore":[8,3,0,0,0],"roadCount":2,"roadEvent":-1,"huntXP":1,"name70":"Астра","sex70":1,"visits":15,"lastEnemy":"rook","lookw":1,"looka":1,tickets:0})
let seed=52819;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
let turns=11,spent=0
Object.defineProperty(s,'turns',{get(){return turns},set(n){if(n<turns)spent+=turns-n;turns=n===0?25:n},enumerable:true,configurable:true})
let stat={walks:0,duels:0,rest:0,attacks:0,bossHits:0,travel:0,forestBattles:0,oneshots:0,skills:0,council:0},bosses=[]
function check(){return [s.k,s.l,s.x,s.g,s.h,s.m,s.zone,s.place,s.beacons,s.dead,spent,s.e?.h]}
function tap(k){const el=nodes79('actions').find(a=>a.dataset.id===k);if(!el||el.disabled)throw Error([k,...check(),actions.children.map(x=>x.dataset.id)]);el.onclick()}
function acceptIdentity(){
  const box=$('create70')
  assert(box.open && freeRace())
  const walk=n=>n.children.flatMap(elem=>[elem,...walk(elem)])
  const keep=[s.k,s.l,s.g,s.b,s.r,s.c,s.turns,s.property]
  walk(box).find(b=>b.className==='on'&&b.onclick).onclick()
  assert(!box.open&&!freeRace())
  assert.deepEqual([s.k,s.l,s.g,s.b,s.r,s.c,s.turns,s.property],keep)
}
function trip(z){openPage('travel');nodes79('actions').find(el=>el.dataset.pin129===String(z)).onclick();tap('depart');assert.equal(s.zone,z);stat.travel++}
function rest(){if(s.h<max()||s.m<3){openPage('tavern');tap('royal');stat.rest++}}
function fight(){
 let n=0
 while(s.e){
  // Use the same damage ranges as the combat panel. A guaranteed finisher
  // or interrupt saves mana. Prepare before the retaliation, never flee.
  let key=finisher115()
  if(!key){
   const moves=options141()
   key=moves.find(move=>move.r.stops)?.key
   if(!key){
    if(s.e.b&&actions.children.some(a=>a.dataset.id==='cover78'))tap('cover78')
    else if(!s.guard&&!s.e.cover78&&s.m&&moves.some(move=>move.r.hi>=s.h*.18))tap('shield')
    if(s.h<=max()*.65&&!potionBlocked130())tap('potion')
    key=finisher115()||(s.e.crown78&&s.e.lastMagic?'attack':artReady()?'art'+s.c:s.m?'fire':'attack')
   }
  }
  tap(key)
  if(key==='art'+s.c)stat.skills++
  if(s.dead||++n>50)throw Error('lost '+check())
  stat.attacks++
 }
 return n
}
render()
for(let k=0;k<201;k++){
 assert.equal(s.k,k)
 const from=spent
 if(k){
  openPage('hero')
  const find=(node,id)=>node.dataset.id===id?node:node.children.map(n=>find(n,id)).find(Boolean)
  find(actions,'gift783').onclick()
  if(k>=23)find(actions,'seat7802')?.onclick()
  if(k>=35)find(actions,'edict781')?.onclick()
 }
 while(s.l<15){
  if(pendingTalent()){openPage('hero');let options=optionsAt(s.c,s.talentPaths[s.c]);tap('talent'+options[0])}
  if(s.q>=5){openPage('tasks');tap('quest')}
  // Re-equip after rebirth instead of carrying tier I gear to level 15.
  if(!s.a||!s.w){
   openPage('market')
   while(s.a<allowedTier()&&s.g>=20*(s.a+1)+35)tap('armor')
   while(s.w<allowedTier()&&s.g>=25*(s.w+1)+10)tap('shop')
  }
  rest()
  if(k===0&&s.l>=10&&s.beacons===3){
   trip(3);openPage('wild');tap('dungeon');fight();openPage('tasks');tap('claimLight');assert.equal(s.beacons,4);trip(0);rest();console.log('north',check())
  }
  if(ready()){openPage('yard');tap('duel');stat.duels++;fight()}
  else{openPage('wild');tap('forest');stat.walks++;if(s.e){stat.forestBattles++;if(fight()===1)stat.oneshots++}}
  assert(spent-from<190)
 }
 rest();openPage('market')
 while(s.w<allowedTier()&&s.g>=25*(s.w+1))tap('shop')
 while(s.a<allowedTier()&&s.g>=20*(s.a+1))tap('armor')
 while(s.p<3&&s.g>=effects65().price)tap('buyPotion')
 trip(4);openPage('wild');const charm=actions.children.flatMap(el=>el.children).find(el=>el.dataset.id==='charm78')
 if(charm)charm.onclick()
 const purse=s.g;tap('dragon')
 const name=t('wyrm'+wyrm()),life=s.e.h,rankBefore=rankIndex()
 let hits=fight();stat.bossHits+=hits
 acceptIdentity()
 assert.equal(s.k,k+1);assert.equal(s.beacons,5)
 const row={k:s.k,name,life,hits,purse,turns:spent-from,rank:titles71()[rankIndex()],change:rankBefore!==rankIndex(),event:story65(now65())}
 bosses.push(row)
 if(row.change||s.k===201)console.log(JSON.stringify(row))
 if(s.k===200){console.log('TOP',rankGoal75(),s.detail);assert.equal(s.place,'tasks');assert.equal(rankIndex(),29)}
 if(s.k<=200){
  openPage('tasks');let find=node=>node.dataset.id==='decree652'?node:node.children.map(find).find(Boolean);let choice=find(actions);if(choice){choice.onclick();stat.council++}
 }
}
console.log('END',stat,spent,check(),rankGoal75())
assert.equal(s.k,201);assert.equal(new Set(bosses.slice(0,200).map(x=>x.event)).size,200)
}
new Function('require',stub+'\nE.prototype.showModal=function(){this.open=true};E.prototype.close=function(){this.open=false};\n'+game+'\n;('+journey.toString()+')()')(require)
