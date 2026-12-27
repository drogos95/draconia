// Local clicks and server-confirmed actions, with no network or saved heroes.
const fs=require('node:fs')
const html=fs.readFileSync(__dirname+'/game.html','utf8')
const game=html.split('<script>')[1].split('</script>')[0]
const colors=html.match(/button\[data-id=cover78\]\{background:#(\w{6})!important;color:#(\w{6})!important/)
function luminance(hex){
 const [r,g,b]=hex.match(/../g).map(v=>parseInt(v,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b
}
require('node:assert')(colors&&(luminance(colors[2])+.05)/(luminance(colors[1])+.05)>=4.5,'cover contrast')
const stub=JSON.parse(fs.readFileSync(__dirname+'/test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
const step=Function(require('./online/guard/build.cjs').replace('export function','function')+';return step79')()
const client=game.slice(game.indexOf(' send79=async('),game.indexOf(' pin79.onclick=()=>guard79'))
async function exercise(){
 L.value=1;motion=true;Math.random=()=>.5
 const pref={matches:false}
 window.matchMedia=()=>pref
 window.innerHeight=610
 const layer=$('combatFx1394')
 const effect=name=>layer.children.find(el=>el.className===name)
 const tap=id=>commands79('actions').get('actions/'+id+'/0').onclick()
 const fresh=step(null,{cmd:''})
 const field=(c=0)=>{
  const frame=structuredClone(fresh)
  Object.assign(frame.state,{identityPending129:false,l:7,k:1,q:1,r:0,c,peak:7,w:1,a:1,m:3,p:10,h:72,place:'wild',zone:0,guard:0,
   e:{type:'wolf',h:400,full:400,round115:0,style78:0,technique:c}})
  unpack79(structuredClone(frame))
  return frame
 }
 document.querySelector('header').getBoundingClientRect=()=>({bottom:94})
 $('banner').getBoundingClientRect=()=>({top:-55,bottom:65,left:0,width:360})
 actions.getBoundingClientRect=()=>({top:190,bottom:690,left:15,width:330})
 field()
 tap('attack')
 assert(effect('slash')&&effect('wound'))
 assert.equal(effect('hit').textContent,'−'+(400-s.e.h))
 assert(parseFloat(layer.style.top)>=190)
 render()
 assert(effect('slash'))
 $('banner').getBoundingClientRect=()=>({top:94,bottom:222,left:0,width:360})
 tap('fire');assert(effect('burst')&&!effect('slash'))
 assert.equal(layer.style.top,'94px')
 assert.equal(layer.style.height,'128px')
 field();tap('shield');assert(effect('ward')&&!effect('hit'))
 s.h=1;render();tap('potion');assert(effect('heal'))
 for(const c of [0,1,2]){field(c);tap('art'+c);assert(effect('school'+c))}
 field()
 Object.assign(s,{k:7,l:15,zone:4,e:null,turns:45,m:1})
 s.h=max();spawn(true);s.e.wait=0;s.e.wave=2;s.e.h=Math.floor(s.e.full*.66);render()
 tap('cover78');assert(effect('ward')&&s.e.cover78)
 field();motion=false;render();tap('attack');assert.equal(layer.children.length,0)
 motion=true;pref.matches=true;tap('fire');assert.equal(layer.children.length,0)
 pref.matches=false

 // Inject only a transport and session into the real online command handler.
 let frame=field(),mode=''
 guard79={rev:1}
 const epoch=1,me=true,links129=[],schedule129=()=>{},pin79=$('pin79')
 let pending79=false,resting126=null,morning126=null,clanCache133=null,idle129,flight129
 const rpc=async(_,op)=>{
  if(mode==='error')throw Error('offline')
  if(mode&&op.cmd)return {[mode]:true}
  frame=step(structuredClone(frame),op)
  return {...structuredClone(frame),rev:guard79.rev+1}
 }
 // SEND_HANDLER
 await send79('actions/attack/0')
 assert(!guard79.retry&&effect('slash'))
 assert.equal(effect('hit').textContent,'−'+(400-frame.state.e.h))
 await send79('actions/shield/0');assert(effect('ward'))
 layer.replaceChildren()
 for(mode of ['stale','slow','error']){
  await send79('actions/fire/0')
  assert.equal(layer.children.length,0)
  assert.equal(!!guard79.retry,mode==='error')
 }
 mode='';frame=field();frame.state.h=s.h=1
 await send79('actions/attack/0')
 assert(!s.e&&s.dead&&effect('wound')&&!effect('hit'))
 frame=field();frame.state.e.h=s.e.h=1
 await send79('actions/attack/0')
 assert(!s.e&&effect('hit').textContent==='−1'&&effect('gain'))
 console.log('PASS combat effects, cover, motion settings, Guard replies and retries')
}
new Function('require','step',stub+'\n'+game+'\nreturn ('+exercise.toString().replace('// SEND_HANDLER',()=>client)+')()')(require,step)
 .catch(err=>{console.error(err);process.exitCode=1})
