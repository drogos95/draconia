// Execute beside test.cjs. No server or player data.
const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const game=read('game.html').split('<script>')[1].split('</script>')[0]
const stub=JSON.parse(read('test.cjs').match(/^const stub=(.*)$/m)[1])
function verify(){
 E.prototype.setAttribute=function(k,v){(this.attrs??={})[k]=v}
 E.prototype.removeAttribute=function(k){delete this.attrs[k]}
 let queries=0
 const pref={matches:false}
 window.matchMedia=()=>{queries++;return pref}
 Object.assign(s,{k:12,l:10,peak:15,x:2,zone:0,r:1,c:1,g:2000,tav:1,q:3,beacons:4})
 L.value='1';guard79={rev:1};motion=true
 render()
 const reduced=animate()
 pref.matches=true;assert(reduced&&!animate());assert.equal(queries,1)
 const foot=document.querySelector('footer'),hud=$('hud')
 const initial=foot.children.slice()
 const view={trail,navGroup,editingPath,open78,log60,expanded60,target,visiting,reply,playing,rumorIndex,gateOpen,clanOpen,affairOpen66,projectOpen64,bookOpen64,tavern74,office74,innZone74,bagPage77,openBed,richSeed,barnOpen,priceOrigin,pricesOpen,priceHere,wagonOpen,wagonTarget,wagonQty,wagonGuard,wagonOrigin,pubExpanded,ledger60,festOpen,confirm55,familyOpen,naming,draft56,residentPage,residentIndex,wrong54,journal,table79,editor79,fields:false,table:false,hint:hint79}
 let hudWrites=0
 const html=Object.getOwnPropertyDescriptor(E.prototype,'innerHTML')
 Object.defineProperty(hud,'innerHTML',{...html,set(value){hudWrites++;html.set.call(this,value)}})
 for(const place of ['hero','square','bag','crew','travel','square','wild','square','estate','tavern','trade','market','forge','tasks','leisure','square']){
  unpack79(JSON.parse(JSON.stringify({state:{...s,place,msg:place},view})))
  const current=foot.children.filter(b=>b.attrs?.['aria-current']==='page')
  assert.equal(current.length,1)
  assert.equal(current[0].dataset.id,['hero','bag','crew','travel'].includes(place)?place:'square')
  initial.forEach((b,i)=>assert.strictEqual(foot.children[i],b))
  assert.equal(hudWrites,0)
  assert.equal(queries,1)
 }
 s.g+=5;render();assert(hud.innerHTML.includes(String(s.g)))
 L.value='2';render();assert(foot.firstChild.innerHTML.includes(t('hero')))
 s.e={type:'wolf',h:1,full:1};render();assert(foot.hidden)
 s.e=null;render();assert(!foot.hidden)
 console.log('PASS HUD and navigation reuse, live reduced motion, active tab, language, wallet and combat updates')
}
new Function('require',stub+'\n'+game+'\n;('+verify.toString()+')()')(require)
