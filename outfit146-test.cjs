// node outfit146-test.cjs — in-memory heroes only, no account or browser needed.
const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
function test(){
 const assert=require('node:assert/strict'),base=structuredClone(s)
 const modes=['attack','defense','magic','gold','xp'],empty=Array(8).fill(-1)
 function reset(fields={}){
  s=Object.assign(structuredClone(base),{k:200,l:12,h:30,g:321,made:0,runes:0,e:null,place:'bag',
   zone:0,room:'',dead:false,day:Math.floor(Date.now()/period),kit180:undefined,jewels140:undefined},fields)
  initJewels140()
 }
 function choose(mode){
  const before=structuredClone(s),result=bestOutfit146(mode)
  assert.deepEqual(bestOutfit146(mode),result,mode+' reproducible')
  assert.deepEqual(s,before,mode+' preview must be read-only')
  const {ids,score,current}=result
  assert.equal(ids.length,8)
  assert(Number.isFinite(score)&&score>=current&&current>=0)
  ids.forEach((id,i)=>{
   const eligible=ids140.filter(n=>n%8===i&&own140(n)&&gate140(n)<=s.k)
   assert(eligible.length?eligible.includes(id):id===-1,mode+' invalid slot '+i)
  })
  return result
 }
 reset()
 for(const mode of modes)assert.deepEqual(choose(mode).ids,empty)
 reset({k:0,jewels140:{owned:[0,80,81,88,95],worn:[88,81]}})
 for(const mode of modes)assert.deepEqual(choose(mode).ids,[0,...empty.slice(1)])
 // Ring 99 alone grants 4%. Ring 83 only grants 3%, but paired with 80 it unlocks another 4%.
 reset({kit180:[0,0,0,2],jewels140:{owned:[80,83],worn:[80,-1,-1,99]}})
 const xp=choose('xp')
 assert.equal(xp.current,4);assert.equal(xp.score,7);assert.equal(xp.ids[3],83)
 reset({jewels140:{owned:[3,11],worn:[-1,-1,-1,11]}})
 assert.equal(choose('xp').ids[3],11,'keep the worn ring on ties')
 // A forged item with no paid upgrade still has its base stats and rune.
 reset({made:1,runes:1,jewels140:{owned:[0],levels:{0:4},worn:[0]}})
 assert.equal(choose('defense').ids[0],96)
 for(const mode of modes){
  reset({made:3,runes:7,kit180:[1,2,3,4,5,6],amulet:2,vaultWins:[0,0,6,0,0],
   jewels140:{owned:ids140.filter(id=>!starter140(id)),levels:{3:7,80:5,89:2},rev:31}})
  const {ids,score}=choose(mode)
  ids.forEach((id,i)=>{
   if(id!==equipped140(i))assert(actJewel140(['jewel140','wear',id,s.jewels140.rev,s.day].join('/')))
  })
  assert.deepEqual(s.jewels140.worn,ids)
  assert.equal(s.g,321);assert.equal(s.amulet,2)
  const next=choose(mode)
  assert.equal(next.current,score);assert.deepEqual(next.ids,ids)
  if(mode==='xp')assert.equal(score,power140('xp')+2*activeKit140(3))
 }
 console.log('PASS 146: five outfit priorities, rank gates, sets, ties, runes, pure previews and legal wear commands')
}
new Function('require',stub+'\n'+game+'\n;('+test.toString()+')()')(require)
