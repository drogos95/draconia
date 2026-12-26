;(()=>{
 const service=document.getElementById('service')
 if(!service)return
 function item(tag,value){
  const node=document.createElement(tag);node.textContent=value;return node
 }
 const tools=item('div','')
 service.prepend(tools)
 const install=item('button','На головний екран'),share=item('button','Поділитися грою'),state=item('small',''),hint=item('small','')
 tools.append(install,share,hint,state)
 if(store&&!get('roads.webTransfer')){
  const note=item('small','Грав раніше у файлі? Експортуй звідти героя й вибери нижче «Завантажити героя з файлу». Або віднови копію через «Гра онлайн».')
  tools.append(note)
  note.onclick=()=>{put('roads.webTransfer','1');note.remove()}
 }
 let deferred
 install.hidden=matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;install.textContent='Встановити Draconia Reborn'})
 window.addEventListener('appinstalled',()=>{deferred=null;install.hidden=true;hint.textContent='Гру встановлено.'})
 install.onclick=async()=>{
  if(deferred){
   const prompt=deferred;deferred=null
   try{await prompt.prompt();await prompt.userChoice;return}catch{}
  }
  hint.textContent='Android · у Chrome натисни ⋮ → «Додати на головний екран» або «Встановити». На iPhone відкрий сайт у Safari → «Поширити» → «На початковий екран».'
 }
 share.onclick=async()=>{
  const url=location.origin+'/'
  try{
   if(navigator.share){await navigator.share({title:'Draconia Reborn',url});return}
   await navigator.clipboard.writeText(url);hint.textContent='Посилання скопійовано.'
  }catch(e){if(e.name!=='AbortError')hint.textContent=url}
 }
 if(!window.addEventListener||!document.addEventListener||!service.before)return
 const build='__SITE_BUILD__',sw=navigator.serviceWorker
 const indicator=item('small','Автооновлення · перевіряю версію…')
 indicator.style.display='block'
 // Account mode hides local backup tools, but it still needs the update controls.
 const version=service.querySelector('b')
 if(version)service.before(version)
 service.before(el('rsStatus'),el('rsApply'),el('rsCheck'),indicator)
 let next='',lastAction=Date.now(),registration,checking=false,timer
 const idle=()=>{lastAction=Date.now()}
 for(const name of ['pointerdown','keydown','input','scroll','touchmove'])
  document.addEventListener(name,idle,{capture:true,passive:true})
 function refresh(manual=false){
  if(!next&&!stagedVersion)return
  clearTimeout(timer)
  timer=setTimeout(refresh,2500)
  const wait=reason=>{if(manual)status(reason)}
  if(document.hidden||!navigator.onLine)return wait('Перевір інтернет і спробуй ще раз.')
  // A click may skip the idle delay and the settings dialog only.
  if(!manual&&Date.now()-lastAction<6000)return
  if(document.querySelector(manual?'dialog[open]:not(#prefs119)':'dialog[open]')||
     document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))
   return wait('Заверши введення або закрий інше вікно і повтори спробу.')
  try{
   if(!ok||!store||corrupt||conflict)return wait('Перевір збереження героя. Якщо гра відкрита в іншій вкладці, закрий її.')
   if(!window.Roads?.canRefresh?.())return wait('Гра ще не готова до перезапуску. Повернись на площу, дочекайся збереження героя й повтори спробу.')
   const key='roads.refresh',transition=build+'>'+(stagedVersion||next)
   if(!manual&&sessionStorage.getItem(key)===transition){
    status('Сторінка не оновилась. Спробуй застосувати оновлення вручну.')
    return
   }
   if(stagedVersion){
    const active=get('roads.active')
    if(goodVersion(active)&&newer(active,stagedVersion))return wait('Новішу версію вже встановлено. Перезавантаж сторінку.')
    if(previous&&get('road13')===previous)put('roads.before',previous)
    put('roads.rollback',ver);put('roads.active',stagedVersion)
   }
   sessionStorage.setItem(key,transition)
   clearTimeout(timer)
   location.reload()
  }catch{wait('Не вдалося зберегти оновлення. Перевір вільне місце та повтори спробу.')}
 }
 autoApply=manual=>{
  indicator.style.display='none'
  refresh(manual)
 }
 function ask(){sw?.controller?.postMessage('roads-build')}
 let lastCheck=Date.now()
 function poll(){
  if(document.hidden||!navigator.onLine)return
  checkSite()
  if(!staging&&Date.now()-lastCheck>=60000){lastCheck=Date.now();check(true)}
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){idle();poll()}})
 window.addEventListener('online',()=>{lastCheck=0;poll()})
 window.addEventListener('pageshow',ask)
 setInterval(poll,90000)
 if(!sw){indicator.textContent='Автооновлення через GitHub · '+ver;return}
 const gallery=item('button','Завантажити ілюстрації для гри офлайн')
 const report=item('small','')
 service.before(gallery);service.before(report)
 gallery.hidden=true
 const statusArt=()=>sw.controller?.postMessage('art-status130')
 gallery.onclick=()=>{
  if(!sw.controller||gallery.disabled)return
  gallery.disabled=true;sw.controller.postMessage('art-load130')
 }
 sw.addEventListener('message',e=>{
  if(e.source!==sw.controller||!e.data?.art130)return
  const {art130,have,total}=e.data
  const done=art130==='ready'&&have===total
  gallery.hidden=done
  gallery.disabled=art130==='busy'
  gallery.textContent=gallery.disabled?'Завантаження…':art130==='retry'||art130==='error'?'Повторити завантаження':'Завантажити ілюстрації офлайн · до 71 МБ'
  report.textContent=art130==='error'?'Перевір місце на пристрої та з’єднання.':
   (done?'Усі ілюстрації доступні офлайн':art130==='retry'?'Частину ілюстрацій не отримано':'Ілюстрації на пристрої')+' · '+have+' / '+total
 })
 sw.addEventListener('controllerchange',statusArt)
 sw.addEventListener('message',e=>{
  const id=e.data?.roadsBuild
  if(e.source!==sw.controller||typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))return
  next=id===build?'':id
  const changed=shellReady!==!!next
  shellReady=!!next
  updateButtons()
  if(stagedVersion)return autoApply(false)
  indicator.style.display='none'
  if(next){
   if(changed&&!staging&&!checkingRelease)readyStatus()
   refresh()
  }else{
   if(changed&&!staging&&!pending)status('Встановлено актуальну версію '+ver)
   try{sessionStorage.removeItem('roads.refresh')}catch{}
  }
 })
 sw.addEventListener('controllerchange',ask)
 async function checkSite(){
  if(!registration||document.hidden||!navigator.onLine||checking)return
  checking=true
  try{await registration.update();ask()}
  catch{indicator.textContent='Автооновлення · повторю перевірку згодом'}
  finally{checking=false}
 }
 sw.register('/sw.js',{updateViaCache:'none'}).then(reg=>{
  registration=reg
  ask()
  return sw.ready
 }).then(()=>{
  statusArt()
  state.textContent='Основа гри доступна офлайн. Для онлайн-героя та біржі потрібен інтернет.'
  ask()
 }).catch(()=>{indicator.textContent='Автооновлення тимчасово недоступне'})
})()
