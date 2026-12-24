const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/site/index.html','utf8')
const [raw,code]=html.split('<script id="builtin" type="application/json">')[1].split('</script><script>')
const app=JSON.parse(raw)
const handlers={}
const origin='https://example.invalid'
const self={location:{origin},addEventListener:(name,f)=>handlers[name]=f,skipWaiting(){},clients:{claim(){}}}
let paths=[]
const cache={addAll(reqs){paths=reqs.map(r=>new URL(r.url).pathname)},match(url){return typeof url==='string'?url:url.url}}
const caches={open:async()=>cache,keys:async()=>[]}
vm.runInNewContext(fs.readFileSync('dist/site/sw.js','utf8'),{self,caches,URL,Request:class{constructor(p){this.url=origin+p}}})
async function test(){
 await new Promise(resolve=>handlers.install({waitUntil:resolve}))
 for(const p of paths)assert(fs.statSync('dist/site'+(p==='/'?'/index.html':p)).isFile())
 for(const p of Object.values(app.assets))assert(paths.includes(p))
 assert.equal(await new Promise(resolve=>handlers.fetch({request:{url:origin+'/?start',method:'GET',mode:'navigate'},respondWith:resolve})),origin+'/')
 assert.equal(fs.readFileSync('dist/site/play.html','utf8'),html)
 assert.equal(await new Promise(resolve=>handlers.fetch({request:{url:origin+'/play',method:'GET',mode:'navigate'},respondWith:resolve})),origin+'/')
 let announced
 await new Promise(resolve=>handlers.message({data:'roads-build',source:{postMessage:m=>announced=m.roadsBuild},waitUntil:resolve}))
 assert.match(announced,/^[a-f0-9]{64}$/)
 assert(html.includes(announced))
 for(const req of [{method:'POST',url:origin},{method:'GET',url:'https://example.com/'}])handlers.fetch({request:req,respondWith:()=>assert.fail('unexpected cache')})
 const stub=JSON.parse(fs.readFileSync('test.cjs','utf8').match(/^const stub=(.*)$/m)[1])
 const storage={getItem(k){return this[k]??null},setItem(k,v){this[k]=v}}
 const context=vm.createContext({require,crypto,TextEncoder,TextDecoder,atob,btoa,AbortController,setTimeout:()=>{},clearTimeout,matchMedia:()=>({matches:false}),navigator:{},storageMock:storage})
 const run=x=>vm.runInContext(x,context)
 run(stub.replace('localStorage={setItem(){}}','localStorage=storageMock').split('const window=')[0]+'globalThis.window=globalThis;window.addEventListener=()=>{};E.prototype.prepend=function(x){this.children.unshift(x)};document.open=()=>{};document.close=()=>{};document.body=new E;document.readyState="complete"')
 const get=id=>run("document.getElementById('"+id+"')")
 run('E.prototype.showModal=function(){this.open=true};E.prototype.close=function(){this.open=false}')
 get('builtin').textContent=raw
 run('document').write=s=>{assert(s.includes('rel="manifest"'));assert(!s.includes('@@'));run(s.split('<script>')[1].split('</script>')[0])}
 await run(code.split('</script>')[0])
 assert.equal(get('create70').open,true)
 assert.equal(run('document.body.textContent'),undefined)
 assert.equal(run('document.documentElement.lang'),'uk')
 assert.equal(JSON.parse(storage.road13).l,1)
 assert.equal(get('service').firstChild.firstChild.textContent,'На головний екран')
 assert.equal(typeof get('gate67').onclick,'function')
 assert.equal(run('typeof Roads.canRefresh'),'function')
 assert.equal(run('s.e={};Roads.canRefresh()'),false)
 assert.equal(run('s.e=null;moving=true;Roads.canRefresh()'),false)
 assert.equal(run('moving=false;Roads.canRefresh()'),true)
 assert.equal(run('accountSave176=()=>{};Roads.canRefresh()'),false)
 console.log('PASS site bootstrap, Ukrainian, service controls, saved game, offline routes, cache files',paths.length)
}
test().catch(e=>{console.error(e);process.exitCode=1})
