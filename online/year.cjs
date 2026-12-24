// Paired, synthetic economic scenarios. No production reads or writes.
const assert=require('node:assert/strict')
function simulate(seed,ages){
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const users=Array.from({length:1000},(_,id)=>({id,start:id<700?0:1+Math.floor(rnd()*355),zone:id%5,
  rate:[.18,.45,.75,.95][id%4],base:0,extra:0,active:0,stock:[0,0,0],inn:false,rookie:0}))
 let fees=0,gross=0,trade=0,first=0,arrivals=0
 for(let day=0;day<365;day++){
  const supply=Array(15).fill(0),demand=Array(15).fill(0)
  const active=users.filter(p=>p.start===day||p.start<day&&rnd()<p.rate)
  for(const p of active){
   const need=(day+p.zone)%3
   const profession=rnd()<.68?need:Math.floor(rnd()*3)
   p.active++
   p.base+=10*(1+Math.floor(rnd()*3))
   p.stock[profession]+=2
   if(rnd()<.8)p.stock[Math.floor(rnd()*3)]++
   if(rnd()<.8)p.base+=6
   if(rnd()<.5)p.base+=4
   const order=ages&&!p.stock[need]&&p.stock[2]?2:need
   if(p.stock[order]){p.stock[order]--;p.base+=10;demand[p.zone*3+order]++}
   if(p.start===day){first++;if(p.base>=10)p.rookie=1}
   if(!p.inn&&p.active>=4&&p.base>=60&&rnd()<.1){p.inn=true;p.base-=60}
  }
  for(const p of active){
   const charge=(amount,cost)=>{p.extra+=amount-cost;gross+=amount;fees+=cost}
   if(p.inn&&day>=(p.next||0)&&p.stock[0]&&rnd()<.4){p.stock[0]--;p.next=day+3;charge(4,0);demand[p.zone*3]++}
   if(rnd()<.14&&p.stock[1]&&p.stock[2]){
    p.stock[1]--;p.stock[2]--
    const buyer=active[Math.floor(rnd()*active.length)],price=3+Math.floor(rnd()*28)
    if(buyer!==p&&buyer.base+buyer.extra>=price){
     buyer.extra-=price;p.extra+=price-1;fees++;trade++
    }
   }
   if(p.active>5&&rnd()<.05)charge(2,0)
   if(rnd()<p.rate){
    let best=null
    for(let city=0;city<5;city++)for(let good=0;good<3;good++){
     if(city===p.zone||!p.stock[good])continue
     const b=city*3+good
     const oldQuote=Math.max(2,Math.min(7,5+(day%2===0?1:0)-2*([0,1,0,2,1][city]===good)+((day+city)%3===good)+Math.min(2,demand[b])-Math.min(3,supply[b])))
     // Rotate weekly demand. Stress every city with daily sieges and one failed harvest in four.
     const demand120=good===2||good===0&&(day+city)%4===0||good===[0,2,1,-1][Math.floor(day/7)%4]
     const quote=Math.min(7,oldQuote+Number(ages&&demand120&&supply[b]<3))
     if(!best||best.quote<quote)best={quote,good,b}
    }
    if(best){p.stock[best.good]--;supply[best.b]++;charge(best.quote,best.quote-(best.quote>=7?2:1));arrivals++}
   }
   assert(p.base+p.extra>=0&&p.stock.every(v=>v>=0))
  }
 }
 const sum=key=>users.reduce((s,p)=>s+p[key],0)
 assert.equal(gross-fees,sum('extra'))
 const wealth=users.map(p=>p.base+p.extra).sort((a,b)=>b-a),base=sum('base')
 const ratio=n=>+(n*100/base).toFixed(2)
 const share=a=>+(a.slice(0,10).reduce((s,v)=>s+v)*100/a.reduce((s,v)=>s+v)).toFixed(2)
 const metrics={total:base+sum('extra'),first,arrivals,trade,base,gross,fees,deltaBefore:ratio(gross),deltaAfter:ratio(sum('extra')),oldTop1:share(users.map(p=>p.base).sort((a,b)=>b-a)),newTop1:share(wealth)}

 assert(sum('rookie')===1000&&metrics.deltaAfter<5&&metrics.newTop1-metrics.oldTop1<.25)
 return metrics
}
for(const seed of [731,2031,1801]){
 const before=simulate(seed,false),after=simulate(seed,true)
 assert.equal(before.first,after.first)
 assert(after.deltaAfter-before.deltaAfter<.25)
 console.log({seed,net:+((after.total/before.total-1)*100).toFixed(3),before:before.deltaAfter,after:after.deltaAfter,topBefore:before.newTop1,topAfter:after.newTop1,first:after.first})
}
