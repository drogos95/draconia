// node advice141-test.cjs [path/to/game.html] · synthetic encounters, real menu and forecasts.
const fs=require('node:fs')
const source=fs.readFileSync(process.argv[2]||__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
function run(){
 const fresh=structuredClone(s)
 motion=false;art=false;L.value=1
 const field=(c=1,style78=0)=>{
  s=structuredClone(fresh)
  Object.assign(s,{identityPending129:false,tipsOff:false,place:'wild',k:1,l:7,c,r:0,zone:1,q:1,
   a:1,w:1,peak:7,h:8,guard:0,m:2,p:0,e:{type:'wolf',h:240,full:240,style78,round115:0,balance141:1}})
 }
 const btn=id=>actions.children.find(x=>x.dataset.id===id&&!x.hidden&&!x.disabled)
 const reply=id=>btn(id)?.children.find(x=>x.className==='reply115')
 function hint(){
  render()
  const all=actions.children.filter(x=>x.dataset.suggest==='yes')
  assert.equal(all.length,s.tipsOff?0:1)
  if(all.length)assert.equal(all[0],btn(all[0].dataset.id))
  return all[0]?.dataset.id
 }
 field()
 s.m=1
 const clean=forecast115(false)
 const projected=prepared141('shield',()=>forecast115(false))
 assert(projected.hi<clean.lo)
 s.h=projected.hi+1
 const saved=JSON.stringify(s),hero=s,foe=s.e
 Math.random=()=>assert.fail('forecast consumed RNG')
 assert.equal(urgent141(),'shield')
 assert.throws(()=>prepared141('cover78',()=>{throw Error('stop')}),/stop/)
 assert.equal(s,hero);assert.equal(s.e,foe);assert.equal(JSON.stringify(s),saved)
 Math.random=()=>.5
 assert.equal(hint(),'shield')
 const range=projected.lo+(projected.lo===projected.hi?'':'–'+projected.hi)+' HP'
 assert(reply('shield').textContent.replaceAll('\u2060','').replace('\u00a0',' ').includes(range))
 assert.equal(reply('attack').dataset.safety,'danger')
 btn('shield').onclick()
 assert.equal(s.m,0);assert.equal(s.e.round115,0);assert.equal(s.guard,guardLength())
 assert.equal(btn('shield'),undefined);assert.equal(btn('fire'),undefined)
 const after=forecast115(false)
 assert.equal(after.lo,projected.lo);assert.equal(after.hi,projected.hi)
 assert(!after.lethal);assert.equal(hint(),'attack')
 btn('attack').onclick();assert(!s.dead&&s.h>0)
 // A class finisher, interrupt or dodge takes precedence over wasting a potion.
 field(0);s.e.technique=0;s.p=1
 s.e.h=Math.max(strikeBase(false),strikeBase(true))+1
 assert(forecast115(false,true).kill);assert.equal(hint(),'art0')
 field(2);s.p=1;s.h=1;assert.equal(hint(),'art2')
 field();s.h=1;s.m=0;s.p=1;s.e.edge115=1
 assert(forecast115(false).stops);assert.equal(hint(),'attack')
 field();s.h=1;s.m=0;s.p=1;assert.equal(hint(),'potion')
 s.e.drank115=true;assert.equal(hint(),'flee')
 field();s.h=1;s.m=0;s.e.h=strikeBase(false)+1
 assert(forecast115(false).lethal&&!forecast115(false).fatal)
 assert.equal(hint(),'attack')
 // A spell has a chance to finish. Spending the last MP would remove it.
 field(1,1);s.h=1;s.m=1;s.e.h=strikeBase(true)+1
 assert(forecast115(false).fatal&&!forecast115(true).fatal)
 assert.equal(hint(),'fire')
 // With no MP, free cover still protects against an exposed breath.
 field();Object.assign(s,{k:0,l:15,peak:15,turns:5,zone:4,e:null})
 spawn(true);s.e.wait=0;s.e.edge115=2;s.m=0
 const protection=prepared141('cover78',()=>forecast115(false))
 s.h=protection.hi+1
 assert(forecast115(false).lethal)
 assert.equal(hint(),'cover78')
 btn('cover78').onclick()
 assert(!btn('cover78')&&!btn('shield'));assert.equal(hint(),'attack')
 // Warnings remain when suggestions are disabled. The words distinguish
 // certain defeat, possible defeat, and available protection in each locale.
 for(let i=0;i<5;i++){
  field();L.value=i;s.tipsOff=true;s.m=0;s.h=1
  assert.equal(hint(),undefined)
  const fatal=reply('attack').textContent
  assert.equal(reply('attack').dataset.safety,'danger')
  assert(fatal.endsWith(['Смерть','Загибель','Fatal','Śmierć','Tödlich'][i]))
  s.h=forecast115(false).hi
  hint()
  assert(reply('attack').textContent.endsWith(['Риск гибели','Ризик загибелі','May be fatal','Ryzyko śmierci','Lebensgefahr'][i]))
  s.reprieve=true;hint()
  assert.notEqual(reply('attack').dataset.safety,'danger')
 }
 field();delete s.e.balance141;s.h=1
 assert.equal(hint(),'attack');assert.equal(reply('shield'),undefined)
 assert(!forecast115(false).lethal)
 console.log('PASS 1.41 safe advice, shield projections, cover, mana, interruptions, retreat, risk labels in five languages and old fights')
}
new Function('require','Math',stub+'\n'+source+'\n;('+run.toString()+')()')(require,Object.create(Math))
