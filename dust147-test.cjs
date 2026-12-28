// Exercise the actual local rules and the packaged Guard with synthetic heroes.
const assert=require('node:assert/strict')
const read=name=>require('node:fs').readFileSync(__dirname+'/'+name,'utf8')
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
const game=read('game.html').split('<script>')[1].split('</script>')[0]
const local=Function('require',stub+'\n'+game+`
 const base147=structuredClone(s)
 return {
  reset(changes){s=Object.assign(structuredClone(base147),changes);initJewels140()},
  state(){return s},
  run(cmd){return actJewel140(cmd)}
 }`)(require)
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const first=step(step(null,{cmd:''}),{cmd:'identity',identity:{r:0,c:0,sex:0,name:'Астер'}})
let frame
const guard={
 reset(changes){
  const f=structuredClone(first)
  Object.assign(f.state,changes)
  frame=step(f,{cmd:''})
 },
 state(){return frame.state},
 run(cmd){
  try{frame=step(structuredClone(frame),{cmd});return true}
  catch(e){assert.match(e.message,/invalid action/);return false}
 }
}

const worn=[32,33,34,35,36,37,38,39]
const copies={32:2,37:1,9:1,18:3,95:4,119:2}
const value=3*3+1+3*2+4*6+2*4
for(const [name,gameplay] of Object.entries({local,guard})){
 function reset(jewels={},changes={}){
  gameplay.reset(structuredClone({
   k:200,l:12,h:30,g:4600,sex70:0,identityPending129:false,place:'hero',room:'',zone:0,e:null,dead:false,
   made:3,runes:3,shards:17,scales:8,kit180:[1,2,3,4,5,6],amulet:0,vaultWins:[3,1,3,1,3],
   jewels140:{owned:[...worn,9,18,95,119],worn,levels:{32:7,33:4,95:3},
    copies,dust:100,rev:56,recent:95,miss:4,wins:19,...jewels},...changes
  }))
 }
 const state=gameplay.state
 const snapshot=()=>{
  const {jewels140,g,h,made,runes,shards,scales,kit180,amulet,vaultWins}=state()
  return structuredClone({jewels140,g,h,made,runes,shards,scales,kit180,amulet,vaultWins})
 }
 const wire=()=>['jewel140','dustall',0,state().jewels140.rev,state().day].join('/')
 function deny(cmd=wire()){
  const before=snapshot()
  assert.equal(gameplay.run(cmd),false,cmd)
  assert.deepEqual(snapshot(),before,'No partial salvage on rejection')
 }
 function collect(gain){
  const expected=snapshot(),cmd=wire()
  assert.equal(gameplay.run(cmd),true,cmd)
  expected.jewels140.copies={}
  expected.jewels140.dust+=gain
  expected.jewels140.rev++
  assert.deepEqual(snapshot(),expected,'Only spare counts, dust and one revision may change')
  deny(cmd) // Replay
  deny()    // Fresh revision, but only originals remain.
 }

 reset()
 const key=wire()
 for(const bad of [key+'/999',key.replace('/0/','/1/'),key.replace('/56/','/55/'),
                   key.replace(/\/\d+$/,'/'+(state().day-1))])deny(bad)
 collect(value)
 reset({copies:{32:1},dust:99996},{place:'bag'})
 collect(3) // One equipped, fully upgraded original and exactly one spare.
 reset({copies:{95:999},dust:0})
 collect(5994)
 reset({copies:{}})
 deny()
 reset({dust:99999-value+1})
 deny() // A subset would fit. No spare can be lost or partly converted.
 reset({dust:99999-value})
 collect(value)
 for(const bad of [{place:'square'},{dead:true},{e:{type:'wolf',h:9}}]){
  reset({},bad)
  deny()
 }
 console.log('PASS',name,'· bulk salvage, originals, full set, upgrades, limits, rejection and replay')
}
