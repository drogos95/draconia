// node royal144-test.cjs — real rendering functions, synthetic heroes, no network.
const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
 .replace('function online67(){','function online67(){return {look71,chatFace176}')
function check(){
 const {look71,chatFace176}=online67()
 const families=[[0],[1],[2],[3],[4],[5],[1,9],[0,18]]
 const gates=[0,5,8,20,50,100,200]
 // Expected rank indices. The cosmetic thresholds are independent of combat gear.
 const stages={
  base:[0,3,8,10,14,17,20,23,26,29],
  9:[7,8,10,12,14,17,20,23,26,29],
  18:[3,5,8,10,14,17,20,23,26,29]
 }
 const base=structuredClone(s)
 art=true;motion=false;L.value=1
 assert.equal(milestones.length,30)
 assert.deepEqual(milestones.slice(16,20),[26,30,35,40])
 assert.deepEqual(gearRanks.map(index=>milestones[index]),gates)
 function checkFace(face,m,location){
  assert.equal(face.dataset.portrait76,'hd'+m.sheet+'_'+m.frame,location)
  assert.equal(face.dataset.finish144,String(m.finish),location+' portrait finish')
  assert.equal(face.style.backgroundImage,m.image,location)
  const [x,y]=face.style.backgroundPosition.split(' ').map(parseFloat)
  assert.equal(Math.round(x*(m.W-m.d)/100),m.l,location)
  assert.equal(Math.round(y*(m.H-m.d)/100),m.t,location)
 }
 const pose=(r,sex,job,lineage,wins)=>{
  s=Object.assign(structuredClone(base),{r,sex70:sex,c:job,lineage121:lineage,k:wins,
    place:'hero',l:15,w:2,a:1,g:375,identityPending129:false,e:null,dead:false})
  s.h=max()
 }
 let checks=0
 const artwork=new Set()
 for(const [r,lineage] of families)for(let sex=0;sex<2;sex++)for(let job=0;job<3;job++){
  const group=[lineage??r,sex,job].join('/')
  const starts=stages[lineage??'base'],frames=[],looks=new Set()
  for(const [rank,wins] of milestones.entries()){
   const label=group+' rank '+rank
   pose(r,sex,job,lineage,wins)
   assert.equal(rankIndex(),rank,label)
   assert.equal(allowedTier(),gates.filter(k=>wins>=k).length,label)
   const profile=look71(),prior=JSON.stringify(s)
   const m=costume16(r,sex,rank,job,lineage),set=m.sheet+'-'+m.frame
   const armor=sprite('a',1),weapon=sprite('w',2)
   const expected=Math.max(0,starts.filter(index=>rank>=index).length-1)
   const crop=[m.image,m.x,m.y,m.w,m.h].join('/')
   assert.equal(m.tier,expected,label+' wrong outfit')
   if(rank===starts[expected])frames.push(crop)
   if(rank>=starts[0]){
    assert.equal(crop,frames[expected],label+' wrong frame')
    assert.equal(m.finish,rank-starts[expected],label+' wrong finish')
    assert(armor.includes('data-finish144="'+m.finish+'"'),label+' missing finish')
    // Distinct markup or sub-percent brightness changes alone do not count.
    const paint=armor.match(/--(?:cloth|trim|ink)144:[^;"]+/g)||[]
    assert.equal(paint.length,m.finish?3:0,label+' paint')
    if(m.finish)assert(armor.includes('--cut144:'+m.image),label+' outfit mask')
    looks.add([crop,...paint].join('/'))
    if(rank>0)assert.equal(rewards75(wins).includes(t('armory')+' · Новий вигляд'),rank===starts[expected],label+' reward preview')
    artwork.add(crop)
   }
   assert(armor.includes('data-set="'+set+'"')&&armor.includes(m.image),label)
   assert(weapon.includes('data-art="'+set+'"')&&weapon.includes(m.image),label)
   assert(productIcon('a',1).includes(armor)&&productIcon('w',2).includes(weapon),label)
   const own=doll71(r,sex,1,2,rank,job,0,null,0,wins,lineage)
   assert(own.includes(armor)&&!/(?:undefined|NaN|Infinity)/.test(own),label)
   const face=new E()
   face70(face,r,sex,rank,job,1,2,lineage)
   checkFace(face,m,label+' profile')
   assert.equal(JSON.stringify(s),prior,label+' mutated save')
   // The person viewing a profile may be a different class, race and rank.
   pose((r+1)%6,1-sex,(job+1)%3,undefined,rank===29?0:200)
   const peer=doll71(r,sex,1,2,rank,job,0,null,0,wins,lineage)
   assert(peer.includes(armor),label+' visitor')
   const chat=new E()
   chatFace176(chat,profile,'Рута')
   checkFace(chat.firstChild.firstChild,m,label+' chat')
   checks++
  }
  assert.equal(new Set(frames).size,10,group+' uses all outfit stages')
  assert.equal(looks.size,30-starts[0],group+' duplicate rank finish')
  for(const wins of [19,20,29,30,34,35,39,40,44,45]){
   pose(r,sex,job,lineage,wins)
   const rank=rankIndex()
   assert.equal(allowedTier(),wins<20?3:4)
   assert.equal(setCost130(4),355) // From weapon II + armour I to a complete set IV.
   if(wins===30||wins===34)assert.equal(heroTitle122(),sex?'Королева':'Король')
   const m=costume16(r,sex,rank,job,lineage),armor=sprite('a',1)
   assert.equal(m.tier,wins<20?3:wins<30?4:wins<45?5:6,group+' at '+wins+' victories')
   if(wins>=30&&wins<45)assert(armor.includes('data-finish144="'+Math.floor((wins-30)/5)+'"'))
   openPage('hero')
   const card=actions.children.find(el=>el.dataset.id==='character70')
   checkFace(card.firstChild,m,group+' hero card')
   assert(actions.parts.join('').includes(armor),group+' profile')
   const stats=new E()
   heroStats131(stats)
   const text=stats.parts.join('')
   assert(text.includes(t('defence')+' +2</b>')&&text.includes(t('bonusHit')+' +8</b>'),group+' bonuses')
   openPage('bag')
   assert(actions.parts.join('').includes(armor),group+' inventory')
   assert.deepEqual([s.k,s.w,s.a,s.g],[wins,2,1,375],group+' stats')
  }
 }
 assert.equal(artwork.size,480)
 art=false
 assert.equal(productIcon('a',1),'')
 openPage('hero')
 assert(!actions.parts.join('').includes('data-finish144='))
 console.log('PASS',checks,'rank appearances,',artwork.size,'outfit frames, royal finishes, portraits, shop, inventory and equipment gates')
}
new Function('require',stub+'\n'+game+'\n;('+check.toString()+')()')(require)
