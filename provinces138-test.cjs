// Region selection and links are local UI, with no command or travel cost.
const fs=require('node:fs'),read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const script=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
function check(){
 L.value=1;motion=false
 Object.assign(s,{place:'travel',room:'',zone:0,k:0,r:0,l:1,turns:5,identityPending129:false})
 function show(z){
  actions.replaceChildren()
  regionPanel138(actions,z)
  const [chart,story]=actions.firstChild.children
  assert.equal(chart.innerHTML.includes('<svg'),art)
  assert(chart.firstChild.textContent.includes(capital138(z)))
  const pins=chart.children.slice(1)
  assert.equal(pins.length,3)
  return i=>{
   pins[i].onclick()
   assert(story.firstChild.textContent.includes(province138(z,i)))
   assert.equal(commands79('actions').size,0)
   return story.lastChild.children.filter(b=>b.onclick)
  }
 }
 const before=JSON.stringify(s),calls=[]
 guard79={rev:1};atlasEntry138=(...args)=>calls.push(args)
 for(const lang of [0,1,2,3,4])for(const graphics of [false,true]){
  L.value=lang;art=graphics
  const names=new Set()
  for(let z=0;z<5;z++){
   const select=show(z)
   for(let i=0;i<3;i++){
    names.add(province138(z,i))
    const buttons=select(i)
    assert.equal(buttons.length,1+Number(z===0&&i!==1))
    buttons.at(-1).onclick()
    assert.deepEqual(calls.pop(),[z,i,'places'])
   }
  }
  assert.equal(names.size,15)
  assert.equal(JSON.stringify(s),before)
 }
 guard79=null;L.value=1
 s.zone=4;s.l=14;s.k=3
 assert.equal(show(4)(2).length,0)
 s.l=15;s.turns=0
 for(const i of [0,1,2])assert.equal(show(4)(i).length,0)
 s.turns=5
 const select=show(4),old=select(1)[0]
 const link=select(2)[0]
 old.onclick();assert.equal(s.place,'travel')
 link.onclick()
 assert.equal(s.place,'wild')
 assert.equal(s.zone,4);assert.equal(s.turns,5);assert(!s.e)
 assert(commands79('actions').has('actions/dragon/0'))
 console.log('PASS 15 provinces, 5 languages, graphics on/off, map filters, gates and free local previews')
}
new Function('require',stub+'\n'+script+'\n;('+check.toString()+')()')(require)
