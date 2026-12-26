(async()=>{
'use strict'
const ROOT='https://raw.githubusercontent.com/drogos95/draconia/main/',BASE='__BASE__',KEY='__PUB__'
if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}))
const pack=JSON.parse(document.getElementById('builtin').textContent)
const el=id=>document.getElementById(id)
let store=null,ver=BASE,live=null,fallback=null,pending=null,ok=false,conflict=false,corrupt=false,previous=null
try{localStorage.setItem('roads.test','1');store=localStorage}catch{}
const get=k=>store?.getItem(k),put=(k,v)=>store.setItem(k,v)
const txt=new TextEncoder(), bytes=b=>Uint8Array.from(atob(b),x=>x.charCodeAt(0))
function b64(a){let s='';for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));return btoa(s)}
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')
const goodVersion=v=>typeof v==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v)
function newer(a,b){return a.split('.').reduce((n,x,i)=>n||Number(x)-Number(b.split('.')[i]),0)>0}
async function verify(m){
 const key=await crypto.subtle.importKey('spki',bytes(KEY),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes(m.signature),bytes(m.payload)))throw Error('Підпис не збігається')
 const p=JSON.parse(new TextDecoder().decode(bytes(m.payload)))
 if(p.app!=='draconia' || !goodVersion(p.version)||p.minShell!==1||!/^[a-f0-9]{64}$/.test(p.sha256))throw Error('Несумісна версія')
 return p
}
async function download(path){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),25000)
 try{const r=await fetch(ROOT+path,{cache:'no-store',credentials:'omit',signal:ac.signal,referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error('GitHub HTTP '+r.status)
 return new Uint8Array(await r.arrayBuffer())}finally{clearTimeout(timer)}
}
function dbOp(mode,fun){
 return new Promise((res,rej)=>{
 const req=indexedDB.open('DraconiaCache',1)
 let done=false,db,tx
 function finish(error,result){
  if(done)return
  done=true;clearTimeout(timer);db?.close()
  if(error)rej(error);else res(result)
 }
 const timer=setTimeout(()=>{
  finish(Error('Сховище не відповідає. Закрий інші вкладки гри й повтори спробу.'))
  try{tx?.abort()}catch{}
 },20000)
 req.onblocked=()=>finish(Error('Сховище зайняте. Закрий інші вкладки гри й повтори спробу.'))
 req.onupgradeneeded=()=>req.result.createObjectStore('builds')
 req.onerror=()=>finish(req.error)
 req.onsuccess=()=>{
  db=req.result
  if(done){db.close();return}
  try{
   tx=db.transaction('builds',mode)
   const r=fun(tx.objectStore('builds'))
   tx.oncomplete=()=>finish(null,r.result)
   tx.onabort=()=>finish(tx.error||Error('Запис перервано. Спробуй ще раз.'))
  }catch(e){finish(e)}
 }
 })
}
async function validate(rec,online=false){
 const p=await verify(rec.manifest)
 if(await digest(txt.encode(rec.html))!==p.sha256)throw Error('Пошкоджено файл гри')
 const list=new Set(Array.from(rec.html.matchAll(/@@([0-9a-f]{64}\.(?:webp|jpeg))@@/g),m=>m[1]))
 for(const name of list){
 if(pack.assets[name])continue
 const buf=online?await download('assets/'+name):rec.extra[name]
 if(!buf||await digest(buf)!==name.slice(0,64))throw Error('Пошкоджено зображення')
 rec.extra[name]=buf
 }
 return p
}
function valid(s){
 if(!s||typeof s!=='object'||Array.isArray(s))return false
 const ranges={l:[1,15],k:[0,1e8],g:[0,Number.MAX_SAFE_INTEGER],h:[0,1e10],x:[0,1e10],w:[0,1e6],a:[0,1e6],zone:[0,4],r:[0,5],c:[0,2],property:[0,3],m:[0,3],home:[0,4],looka:[0,7],lookw:[0,7]}
 if(!['l','k','g','h','x','w'].every(k=>Object.hasOwn(s,k)))return false
 for(const [k,[lo,hi]] of Object.entries(ranges))if(k in s&&(!Number.isSafeInteger(s[k])||s[k]<lo||s[k]>hi))return false
 const safe=o=>!o||typeof o!=='object'||Object.entries(o).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&safe(v))
 if(!safe(s)||/[<>]/.test(JSON.stringify(s)))return false
 // A legacy overflow in a valid wallet is swept into the vault by clock().
 const amount=v=>Number.isSafeInteger(v)&&v>=0||typeof v==='string'&&/^[1-9][0-9]*$/.test(v)
 if(!amount(s.b??0)||!amount(s.held110?.b??0))return false
 const bank=s.deposit130
 if(bank!==undefined){
  if(!bank||![bank.at,bank.end,bank.remainder].every(Number.isSafeInteger)||bank.at<0||
     bank.end<=bank.at||bank.end-bank.at>604800000||bank.remainder<0||bank.remainder>=12096000000||
     !amount(bank.redeemed??0)||!amount(bank.paid)||BigInt(bank.paid)>BigInt(s.b||s.held110?.b||0))return false
 }
 for(const key of 'cash q p m guard tickets turns tav tavAt guests jobs day visits smith sp renown rate'.split(' '))if(key in s&&(!Number.isSafeInteger(s[key])||s[key]<0))return false
 if(s.crew?.some?.(h=>!Number.isSafeInteger(h?.xp)||h.xp<0||h.xp>=30||!Number.isSafeInteger(h.lv)||h.lv<1))return false
 if(s.place&&!'hero square yard trade market forge banking leisure tasks fair wild estate travel tavern bag crew caravans135 adventures135'.split(' ').includes(s.place))return false
 if(s.e&&(!Number.isFinite(s.e.h)||!['wolf','goblin','skeleton','ogre','rook','reed','ember','boss'].includes(s.e.type)))return false
 if(s.crew&&(!Array.isArray(s.crew)||s.crew.length>6||s.crew.some(h=>!h||![0,1,2].includes(h.role)||typeof h.name!=='string')))return false
 if(s.exReports&&(!Array.isArray(s.exReports)||s.exReports.some(r=>!r||typeof r!=='object')))return false
 if(s.bonds&&typeof s.bonds!=='object')return false
 return true
}
function decode(raw){
 if(!raw||raw.length>1000000)throw Error('Розмір збереження')
 const a=JSON.parse(raw)
 if(a.app!==undefined&&(a.app!=='draconia'||a.format!==1||!goodVersion(a.version)||newer(a.version,ver)))throw Error('Потрібна сумісна версія гри')
 let state=a.app?a.state:a
 if(!valid(state))throw Error('Некоректне збереження')
 return state
}
function warn(msg){const w=el('warn');if(w){w.hidden=false;w.textContent=msg}}
function load(){
 previous=get('road13')
 if(!previous){if(previous===''){corrupt=true;warn('Порожній автозапис. Відкрий відновлення.')}return {}}
 try{return decode(previous)}catch{corrupt=true;warn('Дані героя не читаються. Автозапис зупинено. Відкрий налаштування → Відновити.');return {}}
}
function save(s,language){
 if(!store||corrupt||conflict)return
 const raw=JSON.stringify(s)
 if(previous!==get('road13')){conflict=true;warn('Гра відкрита в іншій вкладці. Автозапис зупинено. Перезавантаж сторінку.');return}
 if(raw!==previous){
 if(previous)put('roads.last',previous)
 put('road13',raw);previous=raw
 }
 put('road13Lang',language)
}
function backup(s){
 const raw=corrupt?previous:JSON.stringify({app:'draconia',format:1,version:ver,created:new Date().toISOString(),state:s})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
 link.download='Draconia-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 return raw
}
function restore(raw){
 if(!store||conflict)throw Error('Сховище недоступне або змінене іншою вкладкою')
 const state=decode(raw);state.msg=state.e?state.e.type:state.dead?'dead':state.place||'square';state.detail=''
 if(!confirm('Відновити героя? Рівень '+state.l+' · Дракони '+state.k+' · Золото '+state.g))return
 if(get('road13')!==previous)throw Error('Перезавантаж сторінку')
 if(previous)put('roads.undo',previous)
 put('road13',JSON.stringify(state));conflict=true;location.reload()
}
function status(t){el('rsStatus').textContent=t}
let stagedVersion='',staging=false,checkingRelease=false,autoApply=null,shellReady=false
function updateButtons(){
 const apply=el('rsApply'),prepared=stagedVersion||shellReady
 apply.hidden=!pending&&!prepared
 apply.textContent=prepared?'Застосувати оновлення':'Оновити гру'
 apply.disabled=staging||checkingRelease
 el('rsCheck').disabled=apply.disabled
 if(!apply.hidden)el('gear').classList.add('hasUpdate')
}
function readyStatus(){
 const label=stagedVersion?'Оновлення '+stagedVersion:'Оновлення сайту'
 status(label+' готове. Натисни «Застосувати оновлення» або закрий налаштування й зачекай кілька секунд на площі.')
}
async function check(silent){
 if(staging||checkingRelease)return
 if(!store||!globalThis.crypto?.subtle||!globalThis.indexedDB){status('Автооновлення недоступне в цьому переглядачі. Експортуй героя перед зміною файлу.');return}
 checkingRelease=true;updateButtons()
 try{
  if(!silent)status('Перевіряю оновлення…')
  const m=JSON.parse(new TextDecoder().decode(await download('update.json?t='+Date.now())))
  const p=await verify(m)
  // A cached manifest must never replace a newer verified download.
  if(stagedVersion&&!newer(p.version,stagedVersion)){if(!silent)readyStatus();return}
  if(!newer(p.version,ver)){
   if(shellReady)readyStatus()
   else status('Встановлено актуальну версію '+ver)
   return
  }
  pending={m,p}
  status('Доступна '+p.version+'\n'+p.notes)
  if(autoApply)await install()
 }catch(e){
  if(stagedVersion||shellReady)readyStatus()
  else status('Не вдалося перевірити оновлення. Грати можна й далі. '+(silent?'':e.message))
 }finally{checkingRelease=false;updateButtons()}
}
function activate(v){
 if(!store||!previous||corrupt||conflict||get('road13')!==previous)throw Error('Збереження недоступне. Перезапусти гру.')
 put('roads.before',previous)
 put('roads.rollback',ver)
 put('roads.active',v);conflict=true
 location.reload()
}
async function install(){
 if(staging||!pending)return
 staging=true
 const {p,m}=pending
 updateButtons()
 try{
 status('Завантажую й перевіряю '+p.version+'…')
 const rec={manifest:m,html:new TextDecoder().decode(await download('releases/'+p.sha256+'.html')),extra:{}}
 await validate(rec,true)
 await dbOp('readwrite',db=>db.put(rec,p.version))
 const saved=await dbOp('readonly',db=>db.get(p.version))
 await validate(saved)
 if(autoApply){
  stagedVersion=p.version;pending=null
  readyStatus();autoApply(false)
 }else activate(p.version)
 }catch(e){status('Не встановлено. '+e.message)}
 finally{staging=false;updateButtons()}
}
function ready(state,lang){
 const block=el('service')
 block.innerHTML='<b>Draconia Reborn · '+ver+'</b><small id="rsStatus"></small><button id="rsCheck">Перевірити оновлення</button><button class="on" hidden id="rsApply">Оновити гру</button><button id="rsReturn" hidden>Попередня версія гри</button><button id="rsExport">Зберегти героя у файл</button><button id="rsImport">Завантажити героя з файлу</button><input hidden type="file" id="rsFile"><details><summary>Відновлення та код героя</summary><button id="rsCopy">Показати код героя</button><textarea id="rsCode" placeholder="Код героя"></textarea><button id="rsPaste">Застосувати код</button><div id="rsBackups"></div></details>'
 const run=fn=>async()=>{try{await fn()}catch(e){status('Помилка. '+e.message)}}
 el('rsCheck').onclick=()=>check(false)
 el('rsStatus').setAttribute('role','status')
 el('rsApply').onclick=()=>{
  if(staging||checkingRelease)return
  if(autoApply&&(stagedVersion||shellReady))return autoApply(true)
  return install()
 }
 el('rsExport').onclick=run(()=>{backup(state());status('Перевір файл JSON у завантаженнях. Якщо файл не з’явився, скопіюй код героя.')})
 el('rsImport').onclick=()=>el('rsFile').click()
 el('rsFile').onchange=run(async()=>{const f=el('rsFile').files[0];if(f){el('rsFile').value='';if(f.size>1000000)throw Error('Завеликий файл');restore(await f.text())}})
 el('rsCopy').onclick=()=>{el('rsCode').value=corrupt?previous:JSON.stringify({app:'draconia',version:ver,format:1,state:state()});el('rsCode').select()}
 el('rsPaste').onclick=run(()=>restore(el('rsCode').value.trim()))
 for(const [key,label] of [['last','Попередній автозапис'],['before','Стан до оновлення'],['undo','Скасувати імпорт']]){
 const button=document.createElement('button');button.textContent=label
 button.onclick=run(()=>restore(get('roads.'+key)));el('rsBackups').append(button)
 }
 const prev=get('roads.rollback')
 if(goodVersion(prev)&&prev!==ver){el('rsReturn').hidden=false;el('rsReturn').onclick=run(()=>{const current=state()
 if(newer('1.30.0',prev)&&(current.deposit130||typeof current.b==='string'||typeof current.held110?.b==='string'))throw Error('Ця версія не підтримує твій вклад. Збережи поточну версію гри.')
 if(confirm('Повернути гру до '+prev+'? Поточний герой залишиться.'))activate(prev)})}
 if(store){try{put('roads.boot','')}catch{}if(fallback)warn(fallback)}
 else warn('Автозбереження недоступне. Збережи героя у файл через налаштування.')
 ok=true
 if(!fallback)setTimeout(()=>check(true),1200)
}
window.Roads={load,save,ready}
let html=pack.html,active=get('roads.active')
if(store&&goodVersion(active)&&newer(active,BASE)){
 try{
 if(get('roads.boot')===active)throw Error('Перервано запуск')
 const rec=await dbOp('readonly',db=>db.get(active)),p=await validate(rec)
 if(p.version!==active)throw Error('Версія не збігається')
 put('roads.boot',active)
 live=rec;html=rec.html;ver=active
 }catch(e){fallback='Оновлення недоступне. Запущено вбудовану гру. '+e.message;put('roads.active',BASE)}
}
html=html.replace(/@@([a-f0-9]{64}\.(?:jpeg|webp))@@/g,(_,n)=>'data:image/'+n.split('.')[1]+';base64,'+(pack.assets[n]||b64(live.extra[n])))
document.open();document.write(html);document.close()
if(!ok&&ver!==BASE){put('roads.active',BASE);location.reload()}
})().catch(e=>{document.body.textContent='Draconia Reborn · '+e.message})
