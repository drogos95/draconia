// Run with node economy-balance169.cjs. In-memory clock and UI only.
const fs=require('node:fs')
const raw=fs.readFileSync(__dirname+'/test.cjs','utf8')
const stub=JSON.parse(raw.match(/^const stub=(.*)$/m)[1])
const code=fs.readFileSync(__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
function check(){
 let now=period*1200
 Date.now=()=>now
 Math.random=()=>.4
 motion=false
 Object.assign(s,{day:1200,turnAt164:now,k:0,zone:0,g:1,b:0,p:0,jobs:0,property:0,m:0,h:1,turns:12})
 openPage('tavern')
 const bed=()=>actions.children.find(el=>el.dataset.id==='cheap')
 const free=bed()
 assert(free&&!free.disabled)
 free.onclick()
 assert.equal(s.h,Math.min(36,max()))
 assert.deepStrictEqual([s.g,s.b,s.m,s.turns,s.reliefDay169],[1,0,0,12,1200])
 s.h=1
 free.onclick()
 assert.equal(s.h,1,'a stale button cannot grant more aid')
 render()
 assert(bed().disabled)
 now+=period
 clock()
 Object.assign(s,{h:1,jobs:0})
 assert(relief169())
 for(const [key,val] of Object.entries({k:2,b:2,p:1,jobs:1,property:1,h:max(),dead:true,e:{}})){
  const saved=s[key]
  s[key]=val
  assert(!relief169(),key)
  s[key]=saved
 }
 s.k=1
 s.property=1
 s.restDay=s.day
 assert(relief169())
 s.g=3
 openPage('tavern')
 bed().onclick()
 assert.equal(s.g,0)
 assert.equal(s.reliefDay169,1200,'paid rest does not consume daily relief')

 Object.assign(s,{k:7,g:2,escort57:-1,crew:[{name:'Марко',role:0,lv:1,xp:0,trip:null}]})
 openPage('crew')
 const trip=panel.children.flatMap(el=>el.children).find(b=>b.dataset.id==='send570_120')
 assert(trip&&!trip.disabled)
 trip.onclick()
 assert.equal(s.g,0)
 assert.equal(s.crew[0].trip.end,now+120*60000)
 assert.equal(s.crew[0].trip.mins,120)

 Object.assign(s,{inHall:0,renown:100,rate:5,inCity:0})
 let prior=0
 for(let lv=1;lv<=20;lv++){
  s.tav=lv
  const chance=visitChance()
  assert(chance>0&&chance<=.97)
  const expected=capacity()*chance
  assert(expected>=prior,'upgrading a single inn reduces expected arrivals at '+lv)
  prior=expected
 }
}
new Function('require',stub+'\n'+code+'\n;('+check.toString()+')()')(require)
console.log('OK: daily relief, paid rest, expedition charges and inn demand')
