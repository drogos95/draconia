// Actual game script, mocked UI and RPC. Do not touch accounts.
const fs=require('node:fs'),read=n=>fs.readFileSync(__dirname+'/../'+n,'utf8')
const src=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const app=src.slice(src.indexOf('function online67(){'))
const helpers=app.slice(app.indexOf(' function add(parent,tag,value){'),app.indexOf(' function clear(){'))
const code=app.slice(app.indexOf(' // One folded headline'),app.indexOf(' // Clan fronts and'))
async function check(){
 motion=false;L.value=1;art=false
 const nav=id=>[...document.getElementById(id).children]
 const all=(e)=>[e,...e.children.flatMap(all)]
 const texts=e=>all(e).map(x=>x.textContent??'').join(' ')
 const host=$('hub64')
 const view=()=>host.children.find(node=>node.className==='paper122')
 s.zone=0;s.l=1;s.k=0;openPage('square')
 const main=()=>nav('hub64').find(e=>e.id==='menu').children.map(group=>group.children.map(e=>e.dataset.id).filter(Boolean))
 const guestMenu=main()
 assert(!guestMenu.flat().includes('adventures135'))
 const local=view()
 assert(!local.open&&!all(local).some(e=>e.onclick))
 for(let n=0;n<10;n++)paperLocal121('<сказання>'+n)
 assert.equal(s.paper122.length,8);assert(!JSON.stringify(s.paper122).includes('<'))
 local.open=true;local.ontoggle()
 assert(texts(local).includes('сказання9'))
 const roll=JSON.stringify(s)
 const body=new E(),out=new E(),box={open:true}
 let me={id:8},main176={source:'campaign'},epoch=0,calls=0,fail=false
 guard79={}
 E.prototype.isConnected=true
 const onSquare=()=>true
 const rpc=async(op,arg)=>{
  calls++
  if(fail)throw Error('offline')
  if(op==='war122/war')return {round:2,leaders:[{title:'Північ',score:5,holds:1},{title:'Південь',score:5,holds:1}]}
  assert.equal(op,'paper122/read')
  return {rows:[{name:arg.zone===0?'Сусід':'<u>Роман</u>',zone:0,issue:'2026-12-25',story:'teacher'}],legends:[{issue:'2026-12-25',body:'Звістка про світ'}]}
 }
 /*CODE*/
 const settle=()=>new Promise(resolve=>setImmediate(resolve))
 hub64();const paper=view(),menu=main()
 assert.deepEqual(menu,[guestMenu[0],[...guestMenu[1],'adventures135']])
 assert.equal(calls,0)
 paper.open=true;paper.ontoggle();await settle()
 assert.equal(calls,2)
 for(const part of ['Північ','Південь','Роман','Звістка про світ','Учитель'])assert(texts(paper).includes(part),part)
 assert(!all(paper).some(e=>e.innerHTML.includes('Роман')))
 const tab=kind=>all(paper).find(e=>e.dataset.section===kind).onclick()
 await tab('city');assert(texts(paper).includes('Сусід'));assert(!texts(paper).includes('Роман'))
 await tab('mine');assert(texts(paper).includes('сказання9'));assert(!texts(paper).includes('Сусід'))
 fail=true;await tab('world');assert(texts(paper).includes('Немає зв’язку'))
 assert.deepEqual(menu,main())
 assert.equal(JSON.stringify(s),roll)
 assert(![...commands79()].some(([key,el])=>all(paper).includes(el)))
 guard79=null
 for(const [n,ua,f] of sky122){
  s.k=n-1;assert.notEqual(heroTitle122(s.k,0),ua);assert(skyGoal122().title.includes(ua))
  s.k=n;assert.equal(heroTitle122(s.k,0),ua);assert.equal(heroTitle122(s.k,1),f)
  assert.equal(rankIndex(),29);assert(skyList122().includes(ua))
 }
 s.k=689;s.l=15;s.zone=4;s.h=max()
 const card=new E();prepare113(card);assert(texts(card).includes('×3'))
 const old=s.scales
 spawn(true);s.e.h=1;hit()
 assert.equal(s.scales-old,3);assert(rewards75(690).includes(t('scale')+' +3'))
 console.log('PASS square menu unchanged, private and public editions, mute-safe text, cached tabs, offline errors, 9 titles, scale preview and reward')
}
new Function('require','setImmediate',stub+src+';return ('+check.toString().replace('/*CODE*/',()=>helpers+code)+')()')(require,setImmediate).catch(e=>{console.error(e);process.exitCode=1})
