// Exercise the map summary with the real client RPC dispatcher and delayed local replies.
const fs=require('node:fs'),read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8')
const script=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
function part(start,stop){
 const a=script.indexOf(start),b=script.indexOf(stop,a+1)
 if(a<0||b<=a)throw Error(start)
 return script.slice(a,b)
}
const source=part(' async function rpc(op,arg={}){',' let clanCache133=')+
 part(' let facts139=null'," if(typeof atlasEntry138!=='undefined')")
async function run(){
 let me=null,session=null,main176=null,epoch=0,now=1000
 const Date={now:()=>now},calls=[]
 const request=(path,data,token)=>new Promise((resolve,reject)=>calls.push({path,data,token,resolve,reject}))
 const login=id=>{
  epoch++;me={id};session={access_token:'user'+id,expires_at:1e6}
  main176={source:'campaign'};guard79={rev:1}
 }
 const response=id=>({me:id,mine:id===7?{pid:id,title:'<img src=x>Авалон',zone:0,province:1}:null,
  zones:Array.from({length:5},(_,zone)=>({zone,players:zone?0:9,clans:zone?0:2,
   ruler:zone?null:{pid:9,name:'Вітер'},control:[null,zone?null:'Камелот',null],provinces:[0,zone?0:9,0]}))})
 // Add parent links omitted by the simple server DOM.
 const host=()=>Object.assign(new E,{append(el){el.parentNode=this;this.children.push(el)}})
 /*SUMMARY*/
 const saved=JSON.stringify(s),world=host(),local=host(),away=host(),other=host()
 L.value=1
 await mapFacts139(world,0);assert.equal(world.children.length,0)
 login(7);main176.source='device';await mapFacts139(world,0)
 main176.source='campaign';window.navigator={onLine:false};await mapFacts139(world,0)
 assert.equal(calls.length,0);assert.equal(world.children.length,0)
 window.navigator.onLine=true
 const all=Promise.all([mapFacts139(world,0),mapFacts139(local,0,1),mapFacts139(away,3),mapFacts139(other,2,1)])
 assert.equal(calls.length,1)
 assert.equal(calls[0].path,'/rest/v1/rpc/roads_atlas138')
 assert.equal(calls[0].data.op,'map')
 calls[0].resolve(response(7));await all
 assert.match(world.firstChild.textContent,/Правитель · Вітер\nЗамки 9 · Резиденції кланів 2/)
 assert.match(local.firstChild.textContent,/Замки 9 · Контроль клану «Камелот»\nТвій замок «<img src=x>Авалон»/)
 assert.equal(local.firstChild.innerHTML,'')
 assert.match(away.firstChild.textContent,/Правителя не обрано\nЗамки 0/)
 assert.equal(other.firstChild.textContent,'Замки 0 · Вільна провінція')
 for(let lang=0;lang<5;lang++){
  L.value=lang;guard79={rev:lang+2}
  const box=host();await mapFacts139(box,0,1)
  assert.match(box.firstChild.textContent,/Камелот/);assert(!box.firstChild.textContent.includes('undefined'))
 }
 assert.equal(calls.length,1)
 now+=61000
 const stale=host(),late=mapFacts139(stale,0,1)
 login(10);const fresh=host(),current=mapFacts139(fresh,0,1)
 assert.equal(calls.length,3);assert.equal(calls[2].token,'user10')
 calls[2].resolve(response(10));await current
 calls[1].resolve(response(7));await late
 assert(!fresh.firstChild.textContent.includes('Авалон'));assert(!stale.firstChild.textContent)
 now+=61000
 const empty=host(),failed=mapFacts139(empty,0)
 calls[3].reject(Error('offline'));await failed
 await mapFacts139(host(),2)
 assert(!empty.firstChild.textContent);assert.equal(calls.length,4)
 now+=11000
 const pending=host(),retry=mapFacts139(pending,0)
 rememberFacts139(response(10)) // A newer reply from the full atlas wins.
 calls[4].resolve({...response(10),zones:[]});await retry
 assert.match(pending.firstChild.textContent,/Вітер/)
 assert.equal(JSON.stringify(s),saved)
 console.log('PASS map facts, real zeros, no guest requests, shared cache, sessions, retries, no state changes')
}
new Function('require',stub+'\n'+script+'\n;return ('+run.toString().replace('/*SUMMARY*/',()=>source)+')()')(require)
 .catch(error=>{console.error(error);process.exitCode=1})
