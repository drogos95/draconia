// node crowns130.cjs [path/to/game.html] — local checks only, no network or user data.
const fs = require('node:fs')
const html = fs.readFileSync(process.argv[2] || __dirname + '/game.html', 'utf8')
const game = html.split('<script>')[1].split('</script>')[0]
  .replace('function online67(){', 'function online67(){return {look71,chatFace176}')
const stub = `
const assert = require('node:assert/strict')
class E {
 constructor(){this.dataset={};this.style={setProperty(){}};this.children=[]}
 setAttribute(k,v){this[k]=v}
 append(...items){this.children.push(...items)}
 replaceChildren(){this.parts=[];this.children=[]}
 set innerHTML(h){this.html=h;this.children=[];if(h.startsWith('<div><h3>'))this.children=[new E,new E]}
 get innerHTML(){return this.html||''}
 get firstChild(){return this.children[0]}
 get lastChild(){return this.children.at(-1)}
 insertAdjacentHTML(pos,h){(this.parts??=[]).push(h);assert(!h.includes('undefined'),h)}
}
const store={},localStorage={setItem(){},road13:JSON.stringify(initial)}
const document={getElementById:id=>store[id]??=new E,createElement:tag=>Object.assign(new E,{tag}),documentElement:{dataset:{}},querySelector:k=>store[k]??=new E}
const scrollTo=()=>{},setInterval=()=>{}
const window={confirm:()=>true,matchMedia:()=>({matches:true})}
`
function run(scenario,initial){
  const invoke = new Function('require','initial','Math',stub+'\n'+game+'\n;('+scenario.toString()+')()')
  invoke(require,initial,Object.create(Math))
}

run(function audit(){

const allRaces=[0,1,2,3,4,5,9,18], initialHero=JSON.stringify(s), samples=40
let seed=172
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
// Leave combat, its recommendations and the real button handlers intact.
// Freeze the four-hour refresh and omit the visual guide and duplicate previews.
render=()=>{};fx=()=>{};clock=()=>{}
guide115=()=>{};tell113=()=>{};response115=()=>{};shieldPreview141=()=>{}
L.value='1';motion=false;art=false
// In both runs the hero uses the best unlocked weapon and armour, three
// learned talents and real, enabled recommendations. No account-wide boosts.
function suggested(r,k,c,prepared,trial){
 seed=123456+trial*56283
 s=JSON.parse(initialHero)
 Object.assign(s,{k,c,l:15,peak:15,e:null,zone:4,place:'wild',turns:15,g:5000,h:1,dead:false,
  guard:0,m:3,p:prepared?3:0,r:r<6?r:r===9?1:0,lineage121:r<6?undefined:r,tipsOff:false})
 s.w=s.a=allowedTier()
 s.talentPaths=[[0,3,7],[8,10,14],[16,18,23]]
 s.h=max()
 assert.equal(r,activeRace121())
 if(prepared)s.charm78=k
 spawn(true)
 // Repack the sparse records once before forecast115 copies them for every choice.
 s={...s,e:{...s.e}}
 const enemy=s.e,order=[]
 assert(enemy.b&&enemy.charm78===prepared)
 assert.equal(!!enemy.crown78,k===199||sky122.some(row=>row[0]===k+1))
 while(s.e&&!s.dead&&order.length<85){
  actions.replaceChildren();$('notice').textContent='';play();directions()
  const suggestions=actions.children.filter(a=>a.dataset.suggest==='yes')
  assert.equal(suggestions.length,1)
  const button=suggestions[0]
  assert(!button.disabled&&!button.hidden)
  order.push(button.dataset.id)
  if(button.dataset.id==='flee'){
   assert(potionBlocked130())
   assert(options141().every(move=>move.r.fatal))
  }
  button.onclick()
 }
 assert(!s.e&&order.length<85,'unresolved fight '+order.join(' '))
 const doses=order.filter(key=>key==='potion').length
 assert(doses<=(prepared?3:0))
 // Retreat is survival without a win, even if a subsequent action would
 // otherwise have killed the hero. Only a rebirth may increment k.
 const fled=order.at(-1)==='flee'
 const won=enemy.h<=0
 assert.equal(Number(fled)+Number(won)+Number(s.dead),1)
 assert.equal(s.k,k+Number(won))
 if(won)assert(s.l===1&&s.h>0&&s.msg==='rebirth')
 if(fled)assert(!s.dead&&s.msg==='escaped'&&s.h>=1)
 if(s.dead)assert(s.h===0&&s.msg==='dead')
 return {outcome:won?'wins':fled?'escapes':'deaths',order,doses}
}
const totals=()=>({wins:0,escapes:0,deaths:0,doses:0})
let fights=0
const targets=[0,199,200,249,299,399,499,599,679,749,849,998,999]
for(const k of targets){
 const bare=totals(),ready=totals(),races=k===0?[0,1,2]:allRaces
 const expected=races.length*3*samples
 for(const r of races)for(const c of [0,1,2])for(let trial=0;trial<samples;trial++){
  for(const prepared of [false,true]){
   const result=suggested(r,k,c,prepared,trial)
   const stats=prepared?ready:bare
   stats[result.outcome]++;stats.doses+=result.doses;fights++
   if(prepared&&result.outcome!=='wins'){
    throw Error('Prepared boss '+(k+1)+' race '+r+' class '+c+' seed index '+trial+' '+result.outcome+' '+result.order.join(' '))
   }
  }
 }
 assert.equal(ready.wins,expected)
 assert.equal(bare.wins+bare.escapes+bare.deaths,expected)
 console.log('Boss',k+1,'prepared',ready.wins+'/'+expected,'potions used',ready.doses,
  'no supplies',bare.wins,'wins',bare.escapes,'retreats',bare.deaths,'deaths')
 if(k===0)assert.equal(bare.wins,expected)
 if(k===199||sky122.some(row=>row[0]===k+1)){
  assert(bare.wins<ready.wins,'supplies should matter against boss '+(k+1))
  assert(bare.escapes>0,'the advisor must suggest retreat when no move can save the hero')
 }
 if(k===499)assert(bare.wins<expected/2,'the 500th dragon should punish a supply-free fight')
}
console.log('PASS',fights,'full dragon encounters including the opening, rebirths and every sky crown')
})
