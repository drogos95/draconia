// Exercise real bank action and online helper code against a simulated server and DOM.
const fs=require('node:fs')
const stub=JSON.parse(fs.readFileSync(__dirname+'/../test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const html=fs.readFileSync(process.argv[2]||__dirname+'/../game.html','utf8')
const game=html.split('<script>')[1].split('</script>')[0]
const start=game.indexOf('function online67()')
const helpers=game.slice(game.indexOf(' function add(parent,tag,value){',start),game.indexOf(' function clear(){',start))
const bank=game.slice(game.indexOf(' async function bank126(',start),game.indexOf(' openBank126=()=>',start))
const demo=async function(){
 const out=new E(),body=new E(),box={open:true},me={id:1},main176={source:'campaign'}
 const leaveRoom70=()=>{}
 let busy=false,confirm=false,pending79=false,fail=false,opens=0
 const oldCreate=document.createElement
 document.createElement=tag=>Object.assign(oldCreate(tag),{tag})
 E.prototype.isConnected=true;window.confirm=()=>confirm
 Object.assign(s,{place:'banking',k:1,l:2,g:52,b:17,w:0,a:0,e:null,dead:false})
 openBank126=()=>{opens++}
 render()
 const bankLink=()=>actions.children.find(e=>e.dataset.id==='bank126')
 assert(!bankLink())
 guard79={rev:12}
 render()
 const launcher=bankLink()
 assert(launcher)
 assert(![...commands79()].some(([key])=>key.includes('bank126')))
 launcher.onclick()
 assert.equal(opens,1)
 openPage('trade')
 assert(!bankLink())
 launcher.onclick()
 assert.equal(opens,1)
 openPage('banking')
 const today='2026-12-25',initial={rev:12,day:today,limit:40,offers:[{kind:'a',tier:1,price:20}],gold:52,debt:0,left:100,
  pending:[{id:9,amount:5,name:'Джура'}],friends:[{id:2,name:'Ганна'}],history:[]}
 const calls=[]
 let state={...initial},reloads=0
 const rpc=async(path,params)=>{
  calls.push([path,params])
  if(fail)throw Error('Недоступно')
  if(path!=='bank126/read'){
   assert.equal(params.rev,state.rev);assert.equal(params.day,today)
   state.rev++
   if(path==='bank126/finance'){
    assert.equal(params.kind,'a')
    assert(!('price' in params))
    state.debt=20;state.offers=[]
   }else if(path==='bank126/repay'){state.debt=0;state.gold-=20}
   else if(path==='bank126/send'){
    assert.equal(params.name,'Ганна');assert.equal(params.to,2);assert.equal(params.amount,11)
    state.history=[{issue:today,amount:11,name:'Ганна',claimed:false}]
    state.friends=[];state.left-=11;state.gold-=11
   }else if(path==='bank126/collect'){
    assert.equal(params.id,9)
    state.pending=[];state.gold+=5
   }else throw Error('Unexpected action')
  }
  return structuredClone(state)
 }
 send79=async()=>{guard79.rev=state.rev;s.g=state.gold;reloads++}
 /*INLINE*/
 const walk=(el=body)=>el.children.flatMap(e=>[e,...walk(e)])
 const has=t=>walk().some(el=>String(el.textContent).includes(t))
 const tap=async txt=>{
  const btn=walk().find(el=>el.onclick&&String(el.textContent).includes(txt))
  assert(btn,txt);await btn.onclick()
  assert(!has('undefined'))
 }
 await bank126()
 const gear=gearTitle('a',1)
 assert(has(gear)&&has('Забрати 5 ⬡'))
 await tap(gear);assert.equal(calls.length,1)
 confirm=true;await tap(gear)
 assert(has('Борг · 20')&&!has('Надіслати золото'))
 assert.equal(s.g,52);assert.equal(reloads,1)
 confirm=false;await tap('Погасити');assert.equal(reloads,1)
 confirm=true;await tap('Погасити');assert.equal(s.g,32);assert.equal(reloads,2)
 await tap('Забрати 5');assert.equal(s.g,37);assert.equal(reloads,3);assert(!has('Забрати 5'))
 const amount=walk().find(e=>e.tag==='input'),recipient=walk().find(e=>e.tag==='select')
 recipient.value='2'
 for(const value of ['-5','40','1.2','']){
  amount.value=value;await tap('Надіслати золото')
  assert(out.textContent.includes('цілу суму'));assert.equal(reloads,3)
 }
 amount.value='11'
 confirm=false;await tap('Надіслати золото');assert.equal(reloads,3)
 confirm=true;await tap('Надіслати золото');assert.equal(reloads,4);assert.equal(s.g,26)
 assert(has('очікує')&&!has('Надіслати золото'))
 fail=true;await tap('Оновити банк');assert(has('Недоступно'))
 fail=false;await tap('Оновити банк');assert(has('Переказ друзям'))
 const count=calls.length
 pending79=true;await bank126()
 pending79=false;main176.source='device';await bank126()
 assert.equal(calls.length,count)
 console.log('PASS bank scope and access, credit, consent, gifts, limit checks, claim, history, retry and revision sync')
}
new Function('require',stub+'\n'+game+'\n;return ('+demo.toString().replace('/*INLINE*/',()=>helpers+bank)+')()')(require)
 .catch(e=>{console.error(e);process.exitCode=1})
