// Exercise real account-scoped membership reads without credentials or network.
const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync(__dirname+'/../game.html','utf8')
function part(start,end){
 const i=html.indexOf(start),j=html.indexOf(end,i)
 if(i<0||j<=i)throw Error(start)
 return html.slice(i,j)
}
const source=part('let heroClanChanged133=', 'let societyEntry127=')+
 part(' async function rpc(op,arg={}){'," try{number=storage.roadsNumber||'';")
async function run(assert){
 let now=1000,epoch=1,session=null,me=null,guard79=null,main176=null
 const Date={now:()=>now},s={clanName:'Авалон',fort:3,vault:300},saved=JSON.stringify(s)
 const pending79=false,resting126=false
 const safeCount=n=>Number.isSafeInteger(n)&&n>0?n:0
 const $=()=>null
 const calls=[],changes=[]
 const request=(path,data,token)=>new Promise((resolve,reject)=>{
  calls.push({path,data,token,resolve,reject})
 })
 const login=id=>{
  ++epoch
  session={access_token:'account'+id,expires_at:1e6}
  guard79={rev:1};main176={source:'campaign'};me={id}
 }
 const person=(id,rev,title)=>({me:id,rev,guild:title?5:null,extra:{name:'Лицар',title}})
 const settle=()=>new Promise(resolve=>setImmediate(resolve))
 /*LIVENESS*/
 heroClanChanged133=title=>changes.push(title)
 assert.equal(heroClan133(),null);assert.equal(calls.length,0)
 login(7)
 assert.equal(heroClan133(),undefined);assert.equal(heroClan133(),undefined)
 const own=profileClan133(7)
 assert.equal(calls.length,1)
 assert.deepEqual(calls[0].data,{op:'person',arg:{id:7}})
 const captain=person(7,1,'Камелот')
 captain.extra.rank134='Король'
 calls[0].resolve(captain)
 assert.equal(await own,'Камелот');assert.equal(lookupRank134(),'Король')
 assert.equal(heroClan133(),'Камелот')
 assert.deepEqual(changes,['Камелот'])
 const friend=profileClan133(8)
 assert.equal(calls[1].data.arg.id,8)
 calls[1].resolve(person(7,1,'Інші лицарі'))
 assert.equal(await friend,'Інші лицарі')
 assert.equal(heroClan133(),'Камелот')
 const hidden=profileClan133(9)
 calls[2].resolve({me:7,rev:1,extra:{}})
 assert.equal(await hidden,undefined);assert.equal(heroClan133(),'Камелот')
 now+=46000
 heroClan133();heroClan133()
 assert.equal(calls.length,4)
 const leaving=rpc('world/guild',{do:'leave',guild:5,rev:1})
 assert.equal(calls[4].path,'/rest/v1/rpc/roads_clan132')
 calls[4].resolve({me:7,rev:2,guild:null,extra:{}})
 await leaving;assert.equal(heroClan133(),null);assert.equal(lookupRank134(),undefined)
 calls[3].resolve(person(7,1,'Камелот'))
 await settle();assert.equal(heroClan133(),null)
 const joining=rpc('world/guild',{do:'join',guild:null,id:6,rev:2})
 calls[5].resolve({me:7,rev:3,guild:6,extra:{title:'Варта'},clan:{fort:'Оберіг'}})
 await joining;assert.equal(heroClan133(),'Варта')
 now+=46000
 heroClan133()
 calls[6].reject(Error('Недоступно'));await settle()
 assert.equal(heroClan133(),undefined)
 assert.equal(calls.length,7)
 now+=11000
 heroClan133()
 login(10)
 assert.equal(heroClan133(),undefined)
 assert.equal(calls[8].token,'account10')
 calls[8].resolve(person(10,1,null))
 await settle()
 calls[7].resolve(person(7,4,'Колишній клан'));await settle()
 assert.equal(heroClan133(),null)
 assert.deepEqual(changes,['Камелот',null,'Варта',undefined,null])
 guard79=null;assert.equal(heroClan133(),null)
 assert.equal(JSON.stringify(s),saved)
 console.log('PASS clan title source, guest, deduplicated profiles, remote visibility, join/leave, out-of-order rev, network failure, relog, private fort unchanged')
}
new Function('assert','return ('+run.toString().replace('/*LIVENESS*/',()=>source)+')(assert)')(assert)
 .catch(error=>{console.error(error);process.exitCode=1})
