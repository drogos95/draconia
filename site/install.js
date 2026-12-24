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
 if('serviceWorker' in navigator){
  state.textContent='Зберігаю гру для запуску без мережі…'
  navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(async reg=>{
   const ready=await navigator.serviceWorker.ready
   if(ready.active)state.textContent='Гра доступна офлайн. Для біржі та хмари потрібен інтернет.'
   const worker=reg.installing
   if(worker)worker.addEventListener('statechange',()=>{
    if(worker.state==='activated')state.textContent='Версію сайту оновлено. Відкрий гру знову, коли буде зручно.'
    if(worker.state==='redundant')state.textContent='Не вдалося оновити офлайн-копію. Перевір мережу та вільне місце.'
   })
  }).catch(()=>{state.textContent='Офлайн-копія недоступна в цьому браузері.'})
 }
})()
