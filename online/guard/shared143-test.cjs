// Cached dictionaries and the Kyiv date formatter must not leak hero state.
// Compare the packaged module against the same unmodified inline rules.
const assert=require('node:assert/strict')
const read=path=>require('node:fs').readFileSync(__dirname+'/'+path,'utf8')
const game=read('../../game.html').split('<script>')[1].split('</script>')[0]
const plain=read('head.js.txt')+game.slice(0,game.indexOf('// Optional device session'))+
 game.slice(game.lastIndexOf('loadResidents();init66();'),game.lastIndexOf('render();setInterval(tick'))+read('tail.js.txt')
let now=Date.UTC(2026,11,20,21,58)
class Clock extends Date{
 constructor(...a){super(...(a.length?a:[now]))}
 static now(){return now}
}
function compile(source){
 const math=Object.create(Math)
 math.random=()=>.53125
 return Function('Date','Math',source.replace('export function','function')+'\nreturn step79')(Clock,math)
}
const reference=compile(plain),shared=compile(require('./build.cjs'))
let calls=0
function compare(state,input){
 const run=step=>JSON.parse(JSON.stringify(step(structuredClone(state),structuredClone(input))))
 const expected=run(reference),actual=run(shared)
 assert.deepEqual(actual,expected)
 calls++
 return actual
}
const party=[]
for(let i=0;i<12;i++){
 const slot=compare(null,{cmd:''})
 const h=compare(slot,{cmd:'identity',identity:{r:0,c:i%3,sex:i%2,name:i%2?'Естер':'Богдан'}})
 Object.assign(h.state,{k:[0,5,15,50,200,1000][i%6],g:300+i,turns:i*3})
 party.push(h)
}
for(const offset of [0,5*60000,90*60000,86400000]){
 now+=offset
 for(const h of party.reverse()){
  const next=compare(h,{cmd:''})
  assert.equal(next.state.name70,h.state.name70)
  assert.equal(next.state.g,h.state.g)
 }
}
console.log('PASS',calls,'shared vs inline rule comparisons across heroes and day changes')
