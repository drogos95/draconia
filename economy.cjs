// node economy.cjs [game.html] — simulated game clock, no actual player saves
const fs=require('node:fs')
const raw=fs.readFileSync(__dirname+'/test.cjs','utf8')
const stub=JSON.parse(raw.match(/^const stub=(.*)$/m)[1])
const code=fs.readFileSync(process.argv[2]||__dirname+'/game.html','utf8').split('<script>')[1].split('</script>')[0]
function simulate(){
 let now=period*1200,seed=4567
 Date.now=()=>now;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 Object.assign(s,{day:1200,turnAt164:now,g:0,turns:13,tavAt:now,zone:0})
 const result={}
 function record(label,fn){
 let vals=[]
 for(let n=1;n<=180;n++){fn(n);if([6,42,180].includes(n))vals.push(s.g+s.b+s.cash)}
 result[label]=vals
 }
 const original=JSON.stringify(s)
 function reset(){Object.assign(s,JSON.parse(original));now=period*1200;seed=4567}
 for(const v of [1000,10000]){
 reset();s.b=v
 record('bank'+v,()=>{s.turns=0;now+=period;clock()})
 }
 for(const mins of [5,30,120]){
 reset();s.k=4;s.place="crew";panel.hidden=false;s.crew=Array.from({length:6},(_,i)=>({name:'N'+i,role:i%3,lv:1,xp:0,trip:null}))
 s.g=1000
 const paint=render;render=()=>{}
 record('crew'+mins,()=>{
 for(let n=0;n<240/mins;n++){
 expeditions()
 const buttons=panel.children.flatMap(box=>box.children)
 for(let slot=0;slot<6;slot++){
  const b=buttons.find(x=>x.dataset.id==='send57'+slot+'_'+mins)
  if(!b||b.disabled)throw Error('Missing expedition control '+slot)
  b.onclick()
 }
 if(s.crew.some(h=>!h.trip||h.trip.mins!==mins))throw Error("Dispatch failed")
 now+=mins*60000;clock();expeditions()
 const claim=panel.children.find(x=>x.dataset.id==='allReports')
 if(!claim||claim.disabled)throw Error('Missing expedition reports')
 claim.onclick()
 if(s.crew.some(h=>h.trip)||!s.exReports.length)throw Error("Unclaimed expedition")
 }
 })
 render=paint;result['crew'+mins]=result['crew'+mins].map(v=>v-1000-180)
 }
 for(const lv of [1,10,20]){
 reset();Object.assign(s,{tav:lv,inHall:lv===1?0:2,rate:lv===1?6:10,recipe:0,markup:lv===20?4:3,inStaff:lv===1?0:7,guests:lv===1?0:100,renown:lv===1?0:100})
 record('inn'+lv,()=>{now+=period;clock()})
 }
 reset();Object.assign(s,{property:3,farmHand:true,garden:3,pens:8,duePen:[0,0,0,now+21600000]})
 record('castle',()=>{now+=period;clock();s.g+=s.larder[3]*farmPrice[3];s.larder[3]=0;s.grain-=5;s.g+=65})
 reset();record('smith',()=>{for(let i=0;i<5;i++){s.g+=workPay();s.smith++}})
 reset();record('trade',()=>{s.g+=offerAt(s.zone,topBuyer(s.zone))-costOfLoad(s.zone);s.zone=topBuyer(s.zone);now+=period;clock()})
 for(const lv of [1,8,15]){
 reset();Object.assign(s,{l:lv,zone:lv===1?0:lv===8?2:4,place:'wild'})
 record('forest'+lv,()=>{for(let j=0;j<13;j++){
 spawn(false);if(s.e){s.e.h=1;hit(false)}
 }s.g+=questPay();s.q%=5;now+=period;clock()})
 }
 // Compare steady operation of fully funded businesses, with all fixed costs paid at day zero.
 for(const size of [1,5])for(const lv of [1,5,10,15,20]){
 reset()
 s.branches=Array(5).fill(null);s.inCity=0
 const fit=lv===1?0:2
 const fixed=openingPrices.slice(0,size).reduce((a,b)=>a+b,0)+size*(75*lv*(lv-1)+(fit?130+420+70+120+280:0))
 for(let z=0;z<size;z++){
 const inn=innSnapshot({tav:lv,tavAt:now,inHall:fit,rate:lv===1?6:10,recipe:lv===1?-1:0,markup:4,inStaff:fit?7:0,guests:0,renown:0})
 if(z)s.branches[z]=inn;else Object.assign(s,inn)
 }
 const daily=[];let paid=null
 for(let n=1;n<=180;n++){
 now+=period;clock()
 const gross=Array.from({length:size},(_,z)=>innAt(z).cash).reduce((a,b)=>a+b,0)
 if(gross>=fixed&&!paid)paid=n
 if([6,42,180].includes(n))daily.push(gross-fixed)
 }
 result['chain'+size+'x'+lv]={fixed,paid,daily}
 }
 for(const qty of [1,2,3]){
 reset();s.flows59=[];s.zone=0;s.g=-wagonPrice.slice(0,qty).reduce((a,b)=>a+b,0)
 record('cart'+qty,()=>{const z=topBuyer(0);s.g+=qty*(offerAt(0,z)-costOfLoad(0));record59(0,0,qty);record59(0,z,qty);now+=period;clock()})
 }
 return result
}
console.log(JSON.stringify(new Function('require',stub+'\n'+code+'\nreturn ('+simulate.toString()+')()')(require),null,0))
