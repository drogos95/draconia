// Build only the signed game, icons and resources it references. Node 20+.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const {payload,signature}=JSON.parse(read('update.json')),pub=read('public.key').trim()
const bytes=Buffer.from(payload,'base64'),info=JSON.parse(bytes)
assert(crypto.verify('sha256',bytes,{key:Buffer.from(pub,'base64'),format:'der',type:'spki',dsaEncoding:'ieee-p1363'},Buffer.from(signature,'base64')))
const game=read('game.html')
assert.equal(info.app,'draconia');assert.equal(info.minShell,1)
assert.equal(hash(game),info.sha256)
assert.equal(game,read('releases/'+info.sha256+'.html'))
const out='dist/site/'
fs.rmSync(out,{recursive:true,force:true})
fs.mkdirSync(out+'assets',{recursive:true})
const assets={}
for(const [,name] of game.matchAll(/@@([a-f0-9]{64}\.(?:jpeg|webp))@@/g)){
 if(assets[name])continue
 const file='assets/'+name
 assert.equal(hash(fs.readFileSync(file)),name.slice(0,64))
 fs.copyFileSync(file,out+file);assets[name]='/'+file
}
const files=['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
for(const file of files)fs.copyFileSync('site/'+file,out+file)
const meta='<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-180.png"><meta name="theme-color" content="#102629"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Draconia Reborn"><meta name="description" content="Draconia Reborn — пригодницька рольова гра. Розвивай героя, відкривай міста, засновуй таверни та замки.">'
const pack=JSON.stringify({html:game,assets}).replaceAll('<','\\u003c')
let src=read('launcher.js').replace('__BASE__',info.version).replace('__PUB__',pub)
const a=src.indexOf('html=html.replace(/@@'),b=src.indexOf('document.open();',a)
assert(a>0&&b>a)
src=src.slice(0,a)+String.raw`
html=html.replace(/@@([a-f0-9]{64}\.(?:jpeg|webp))@@/g,(_,n)=>pack.assets[n]||'data:image/'+n.split('.')[1]+';base64,'+b64(live.extra[n]))
html=html.replace('<title>',`+JSON.stringify(meta)+`+'<title>')
try{if(store&&get('road13Lang')===null)put('road13Lang','1')}catch{}
`+src.slice(b)
src=src.replace('document.close()',()=> 'document.close()\n'+read('site/install.js'))
assert(!src.includes('</script>'))
const page='<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+meta+'<title>Draconia Reborn</title><body style="background:#102629;color:#efd39a;text-align:center;padding-top:24vh">♔　DRACONIA REBORN<noscript> Увімкни JavaScript, щоб почати гру.</noscript><script id="builtin" type="application/json">'+pack+'</script><script>'+src+'</script></body></html>'
new Function(src)

const paths=['/',...files.map(f=>'/'+f),...Object.values(assets)]
const worker=read('site/sw.js').replace('__PATHS__',JSON.stringify(paths))
const rev=hash(page+worker+files.map(f=>hash(fs.readFileSync(out+f))).join(''))
const published=page.replace('__SITE_BUILD__',rev)
fs.writeFileSync(out+'index.html',published)
// A first visit via /play bypasses legacy workers that cached the home page.
fs.writeFileSync(out+'play.html',published)
fs.writeFileSync(out+'sw.js',worker.replace('__REV__',rev))
console.log('Signed Draconia',info.version,'assets',Object.keys(assets).length,'index bytes',Buffer.byteLength(page))
