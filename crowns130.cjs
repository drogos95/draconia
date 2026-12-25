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

const classesLbl=['warrior','mage','rogue'], allRaces=[0,1,2,3,4,5,9,18]
const seed0=JSON.stringify(s),samples=40
let seed=172
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const hero=(i,k,c,l=15,gear=true)=>{
 s=JSON.parse(seed0);Object.assign(s,{k,c,l,peak:15,e:null,zone:l===15?4:0,place:'wild',turns:15,g:5000,h:1,dead:false,guard:0,m:3,r:i<6?i:i===9?1:0,lineage121:i<6?undefined:i})
 if(gear)s.w=s.a=allowedTier()
 s.talentPaths=[[0,3,7],[8,10,14],[16,18,23]]
 s.h=max()
 assert.equal(i,activeRace121())
}
render=()=>{};fx=()=>{}
function suggested(i,k,c,charm=true){
 hero(i,k,c);s.p=0;s.tipsOff=false;if(charm)s.charm78=k
 spawn(true);const hp=s.h,e=s.e;let last=s.h,att=0;const order=[]
 while(s.e&&!s.dead&&order.length<85){
  actions.replaceChildren();play();directions()
  let b=actions.children.find(a=>a.dataset.suggest==='yes')
  if(!b)throw Error('no hint')
  last=s.h;order.push(b.dataset.id)
  if(['fire','attack','art0','art1','art2'].includes(b.dataset.id))att++
  b.onclick()
 }
 if(order.length>=85)throw Error('long '+JSON.stringify(order))
 assert.equal(s.k,k+Number(!s.dead))
 return {win:!s.dead,att,remain:!s.dead?last/hp:0,order}
}
const all=[]
for(const k of [499,999,849,199,0,200,998,249,299,399,599,679,749]){
 for(const i of k>=199?allRaces:[0,1,2]){
  for(const c of [0,1,2]) {
   const stats=[]
   for(const charm of [true,false]){
    seed=123456
    let total=0,att=0,hp=0,clicks=0,first;
    for(let j=0;j<samples;j++){
     const b=suggested(i,k,c,charm)
     total+=b.win;att+=b.att;hp+=b.remain;clicks+=b.order.length;if(!j)first=b.order.join(' ')
    }
    stats.push([total,+(att/samples).toFixed(2),+(hp*100/samples).toFixed(1),+(clicks/samples).toFixed(2),first])
   }
   all.push({k:k+1,i,c,stats})
  }
 }
 const set=all.filter(b=>b.k===k+1)
 const count=(trial,where)=>set.filter(where).reduce((n,b)=>n+b.stats[trial][0],0)
 const summary=[0,1,2].map(c=>count(1,b=>b.c===c))
 console.log('Boss',k+1, 'with charm',count(0,()=>true),'/',set.length*samples, 'no charm',summary.join('/'))
 if([999,499,849,199,0,200,998].includes(k)){
  assert.equal(count(0,()=>true),set.length*samples)
  if(k!==499)assert.equal(count(1,()=>true),set.length*samples)
  else {assert.equal(summary[0],320);assert(summary[1]>=218&&summary[2]>=313)}
 }
}
})
