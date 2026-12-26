// One settlement identity for a home and its lands. No network or account needed.
const fs=require('node:fs'),read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const script=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
function check(){
 L.value=1;art=true;motion=false
 Object.assign(s,{place:'estate',room:'',k:0,sex70:0,identityPending129:false,r:0,zone:0,e:null,dead:false,
  property:0,held110:{},tav:0,road15:{...newHome127(),tier118:0,village118:{people:24,stock:4}}})
 const expected=['Табір','Хутір','Село','Містечко','Місто','Фортеця','Князівство','Королівство','Божественне володіння']
 const starts=[0,1,3,6,10,12,15,17,29]
 const style={}
 $('banner').style.setProperty=(name,val)=>style[name]=val
 const text=()=>nodes79('actions').map(e=>e.textContent||'').join(' ')
 const banner=()=>[$('over').textContent,$('title').textContent].join(' ')
 const background=()=>[style['--land14'],style['--scale15'],style['--point72']]
 function visit(room){
  s.place='estate';s.room=room
  const saved=JSON.stringify(s.road15)
  render()
  assert.equal(JSON.stringify(s.road15),saved,'view changed residence, residents or supplies')
  assert(!/NaN|undefined/.test(banner()+text()))
 }
 for(let tier=0;tier<30;tier++){
  s.k=milestones[tier];s.road15.tier118=tier
  const i=starts.filter(n=>n<=tier).length-1,cap=districts118[tier][0]
  const v=settlementView118(),stage=stage132(v)
  assert.equal(stage.name,expected[i])
  assert.equal(stage.progress,'Оселя '+tier+'/'+(starts[i+1]??29)+(expected[i+1]?' → '+expected[i+1]:''))
  visit('')
  assert.equal($('title').textContent,dwelling118(tier))
  assert(banner().includes(expected[i])&&banner().includes(t('estate')))
  assert(text().includes(stage.progress))
  if(cap)assert(text().includes('Жителі '+Math.min(24,cap)+'/'+cap))
  const image=background()
  assert.deepEqual(image,homeScene118(0,tier))
  if(tier===0)continue
  visit('domain113')
  assert.equal($('title').textContent,t('domain113'))
  assert.equal($('over').textContent,t('estate')+' · '+expected[i])
  assert(text().includes(v.landmark)&&text().includes(stage.progress)&&text().includes(dwelling118(tier)))
  assert.deepEqual(background(),image)
  assert.equal($('weather').hidden,tier===29)
 }
 // Rebirth limits active tiers and population without deleting the built residence.
 s.road15.village118.people=50000;s.k=16
 visit('')
 assert.equal($('over').textContent,'Володіння · Фортеця')
 assert(text().includes('Жителі 90/90')&&text().includes('Оселя 12/15 → Князівство'))
 assert(homePlan127().saved)
 visit('domain113')
 assert(text().includes('у резерві 49910'))
 assert.equal(s.road15.tier118,29)
 s.k=200;visit('');assert.equal(homeTier118(),29)
 assert(text().includes('Жителі 50000/100000'))
 // The legacy property and portrait fields still restore their real tiers.
 s.road15={...newHome127(),home:0};s.property=3
 visit('');assert.equal(stage132(settlementView118()).name,'Фортеця')
 assert.equal(t(props[s.property]),'Торговий двір')
 assert.equal(homeTier118(),12);assert.equal(s.property,3)
 s.property=0;s.road15.home=7
 visit('domain113');assert.equal(stage132(settlementView118()).name,'Королівство')
 // Changing the race and title refreshes both backgrounds and stage labels.
 for(const [race,lineage] of [[0,18],[1,9],[2],[3],[4],[5]]){
  Object.assign(s,{r:race,lineage121:lineage,k:16})
  visit('');const img=background()
  assert.deepEqual(img,homeScene118(race,12,lineage))
  visit('domain113');assert.deepEqual(background(),img)
  assert.equal($('over').textContent,'Володіння · Фортеця')
 }
 for(const lang of [0,1,2,3,4]){
  L.value=lang;art=false
  visit('');assert($('weather').hidden)
  visit('domain113');assert($('weather').hidden)
  assert(banner().includes(stage132(settlementView118()).name))
 }
 console.log('PASS 9 settlement stages, 30 home tiers, lands, population, rank recovery, legacy saves, artwork and 5 languages')
}
new Function('require',stub+'\n'+script+'\n;('+check.toString()+')()')(require)
