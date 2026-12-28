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
  base:[0,3,8,10,14,17,18,19,20,23,26,29],
  9:[7,8,10,12,14,17,18,19,20,23,26,29],
  18:[3,5,8,10,14,17,18,19,20,23,26,29]
 }
 // Existing artwork keeps its atlas IDs. The new frames follow the original ten.
 const tiers=[0,1,2,3,4,5,10,11,6,7,8,9]
 const base=structuredClone(s)
 art=true;motion=false;L.value=1
 assert.equal(milestones.length,30)
 assert.deepEqual(milestones.slice(16,21),[26,30,35,40,45])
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
 const artwork=new Set(),imperial=new Set(),faces=new Set(),details=new Set()
 for(const [r,lineage] of families)for(let sex=0;sex<2;sex++)for(let job=0;job<3;job++){
  const group=[lineage??r,sex,job].join('/')
  const starts=stages[lineage??'base'],frames=[],looks=new Set()
  assert.deepEqual(outfitRanks123(r,lineage),starts,group+' costume milestones')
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
   assert.equal(m.tier,tiers[expected],label+' wrong outfit')
   if(rank===18||rank===19){
    const family=lineage===9?6:lineage===18?7:r
    assert.equal(m.sheet,84+family,label+' wrong family')
    assert.equal(m.frame,4*job+2*sex+rank-18,label+' wrong pose')
    assert(m.w>0&&m.h>0&&m.x>=0&&m.y>=0&&m.x+m.w<=m.W&&m.y+m.h<=m.H,label+' crop')
    assert(m.d>0&&m.l>=0&&m.t>=0&&m.l+m.d<=m.W&&m.t+m.d<=m.H,label+' face crop')
    assert(m.eye>=m.t&&m.eye<m.t+m.d,label+' face misses eye line')
    const [x,y,w,h]=m.detail,[gx,gy,tx,ty]=m.anchor
    assert(w>0&&h>0&&x>=0&&y>=0&&x+w<=m.W&&y+h<=m.H,label+' item bounds')
    assert(gx>=x&&gx<=x+w&&gy>=y&&gy<=y+h,label+' item anchor')
    assert(tx>=m.x&&tx<m.x+m.w&&ty>=m.y&&ty<m.y+m.h,label+' item tip')
    imperial.add(set)
    faces.add([m.image,m.l,m.t,m.d].join('/'))
    details.add([m.image,...m.detail].join('/'))
   }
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
  assert.equal(new Set(frames).size,12,group+' uses all outfit stages')
  assert.equal(looks.size,30-starts[0],group+' duplicate rank finish')
  for(const [wins,tier,next] of [[19,3,20],[20,4,30],[29,4,30],[30,5,35],[34,5,35],
     [35,10,40],[39,10,40],[40,11,45],[44,11,45],[45,6,70]]){
   pose(r,sex,job,lineage,wins)
   const rank=rankIndex()
   assert.equal(allowedTier(),wins<20?3:4)
   assert.equal(setCost130(4),355) // From weapon II + armour I to a complete set IV.
   const title={5:['Король','Королева'],10:['Імператор','Імператриця'],11:['Володар земель','Володарка земель']}[tier]
   if(title)assert.equal(heroTitle122(),title[sex])
   const m=costume16(r,sex,rank,job,lineage),armor=sprite('a',1)
   assert.equal(m.tier,tier,group+' at '+wins+' victories')
   if(title)assert(armor.includes('data-finish144="0"')&&!armor.includes('--cloth144:'),group+' should use original paint')
   const nextRank=rankFromWins77(next),book=rankRows143(rank)
   assert(book.includes(sprite('a',0,r,sex,nextRank,job,lineage)),group+' preview at '+wins)
   assert(book.includes('<strong>'+titles71()[nextRank]+'</strong>')&&book.includes(wins+'/'+next+'</span>'),group+' threshold at '+wins)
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
 assert.equal(artwork.size,576)
 assert.equal(imperial.size,96)
 assert.equal(faces.size,96)
 assert.equal(details.size,96)
 art=false
 assert.equal(productIcon('a',1),'')
 openPage('hero')
 assert(!actions.parts.join('').includes('data-finish144='))
 console.log('PASS',checks,'rank appearances,',artwork.size,'outfit frames,',imperial.size,'imperial and sovereign portraits, previews, shop, inventory and equipment gates')
}
new Function('require',stub+'\n'+game+'\n;('+check.toString()+')()')(require)
