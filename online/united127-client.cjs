// node online/united127-client.cjs — exercise the real handlers against isolated storage.
const fs=require('node:fs')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const game=read('../game.html')
const stub=JSON.parse(read('../test.cjs').match(/^const stub=(.*)$/m)[1])
function part(a,b){
 const i=game.indexOf(a,game.indexOf('function online67()')),j=game.indexOf(b,i)
 if(i<0||j<=i)throw Error(a)
 return game.slice(i,j)
}
const code=part(' function add(parent,tag,value){',' function clear(){')+
 part(' async function rpc(op',' try{number=storage.')+
 part(' async function offer127',' function choose176')+
 part(' const hub114=',' function delivery114')+
 part(' const market=(op',' function submitGold114')+
 part(' async function manage127',' async function properties')
const run=async function(){
 E.prototype.isConnected=true
 const storage={},body=new E(),out=new E(),$=document.getElementById,box={open:true,close(){this.open=false}}
 const me={name:'Остап',id:7},t=k=>k,en172=k=>k,leaveRoom70=()=>{},home=()=>{},beat=()=>{},sync71=()=>{},logout=()=>{}
 const L={value:0},cities=[['Місто']],inns64=[5,8,12,16,20],innCount=()=>1,list114=x=>x.join(',')
 let hallEntry127,main176,choice176,guard79,busy=false,epoch=0,pending79=false,resting126=null
 const session={access_token:'session',expires_at:Date.now()/1000+600}
 const s={g:90,k:8,tav:3,zone:0},d={source:'device',state:{...s},rev:49}
 const calls=[],primary176=async()=>joined?{source:'campaign'}:d
 let count=0,joined=false,consent=false,rev=51,amount=17,gold=151,eligible=true,inn=null
 const mount176=()=>{count++}
 window.confirm=()=>consent
 const send79=async()=>{s.united127=true;s.g=gold;guard79={rev}}
 async function request(path,payload,token){
  assert.equal(token,'session')
  const {op,arg}=payload
  calls.push([path,payload])
  if(path.endsWith('roads-guard')){
   assert.deepEqual(payload,{cmd:'unite127',rev:49,confirmed:true})
   joined=true
   throw Error('Lost reply')
  }
  if(path.endsWith('roads_market'))return {mine:inn?[inn]:[],coins:Math.floor(gold/5),change114:gold%5,jobs:7}
  if(path.endsWith('roads_trade114')){gold+=20;rev++;return {gold}}
  assert(path.endsWith('roads_hall127'))
  if(op==='terms')return {eligible,rev:49,balance:61}
  if(op==='till')return {rev,amount,family:9,meals:5,rooms:3}
  assert.equal(arg.rev,rev)
  if(op==='collect'){assert.deepEqual(arg,{rev,amount});gold+=amount;amount=0}
  else if(op==='open'){assert.deepEqual(arg,{rev,price:0,zone:0,title:'Сад'});inn={kind:'inn',zone:0,title:'Сад',visits:1}}
  else throw Error(op)
  return {rev:++rev,ok:true,amount:op==='collect'?17:0}
 }
 /*CONTROLS*/
 const all=(root=body)=>root.children.flatMap(el=>[el,...all(el)])
 const has=text=>all().some(el=>String(el.textContent).includes(text))
 const tap=async label=>{const b=all().find(el=>el.onclick&&el.textContent===label);assert(b,label);await b.onclick()}
 storage['hero176.7']=JSON.stringify({rev:49,state:{g:300}})
 assert(!await offer127(d));delete storage['hero176.7'];assert(!calls.length)
 eligible=false;assert(!await offer127(d));eligible=true
 await connect176()
 assert.equal(count,0);assert(has('151 ⬡'));assert(!guard79)
 await tap('Об’єднати й грати');assert(!joined)
 consent=true;await tap('Об’єднати й грати')
 assert(joined);assert.equal(count,0);assert.equal(main176.source,'campaign');assert.equal(s.g,151)
 await manage127();assert(has('Каса всіх таверн · 17'))
 await tap('Забрати все · 17 ⬡')
 assert.equal(s.g,168);assert.equal(guard79.rev,52);assert(!has('Забрати все'))
 all().find(x=>x.textContent==='Публічна назва').firstChild.value='Сад'
 await tap('Відкрити без доплати')
 assert(inn);assert.equal(s.g,168);assert(!has('Відкрити без доплати'))
 await rpc('trade114/guild');assert.equal(s.g,188);assert.equal(guard79.rev,54)
 view114({gold:s.g,stock:[2,5,1,3,0,1,1],mine:[],queue:[],recent:[],locked:37},'stock',-1,0)
 assert(has('Спільний склад')&&has('188 ⬡')&&has('37 ⬡'))
 assert(!has('Передати герою')&&!has('У героя')&&!has('На біржі'))
 console.log('PASS pending saves, consent, lost import reply, shared wallet, stocks, reserve, branch publication and single collection')
}
new Function('require',stub+';return ('+run.toString().replace('/*CONTROLS*/',()=>code)+')()')(require)
