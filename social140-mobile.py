"""Real online67, local RPC replies only. Test badges, session changes and write ordering."""
from pathlib import Path
import os

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
html = Path(os.environ.get('DRACONIA_HTML', root / 'game.html')).read_text()
marker = " let previous='',presence129"
assert html.count(marker) == 1
html = html.replace(marker, """
 window.registryProbe140=async()=>{
  const check=(ok,text)=>{if(!ok)throw Error(text)}
  session={access_token:'fixture',expires_at:Date.now()/1000+3600}
  me={id:7,name:'Лада'};main176={source:'campaign'};guard79={rev:1}
  const calls=[]
  const settle=()=>new Promise(resolve=>setTimeout(resolve,12))
  let claim=9,hold=null,release,refresh=0
  window.fetch=async(url,options)=>{
   const {op,args}=JSON.parse(options.body)
   const path=url.split('/').at(-1)
   calls.push({op,args,path})
   check(options.headers.Authorization==='Bearer fixture','login')
   const registry=path==='roads_reliquary140'
   if(op==='claim')claim=7
   if(op==='release')claim=null
   const payload=registry?{me:7,k:100,items:[{id:3,owner:claim,level:6}]}:{me:7,offers:[],sea:0,prize:16}
   if(hold===op){hold=null;await new Promise(resolve=>release=resolve)}
   return {ok:true,json:async()=>payload}
  }
  send79=async()=>{check(!pending79,'refresh blocked');refresh++;guard79.rev++}
  box.showModal()
  const title=page('Ірина')
  statuses136.set(9,{online:true,at:Date.now()})
  profile136(9,title)
  await settle()
  check(calls.length===1&&title.dataset.relic140==='3','first face')
  check(getComputedStyle(title,'::after').content.includes(name140(123)),'profile title')
  const button=add(body,'button','Ірина');button.className='author70'
  chatFace176(button,{race:1,sex:1,wins:30},'Ірина',9,true)
  const peer=button.querySelector('.presence136')
  const first=peer.firstChild,dot=peer.lastChild
  const rows=Array.from({length:20},()=>playerRow136(add(body,'button','Ірина'),{id:9,name:'Ірина',online136:true}))
  paint136();await settle()
  check(calls.length===1&&rows.every(r=>r.querySelector('[data-relic-level140="6"]')),'cached list')
  check(dot.className==='dot136'&&!dot.hidden&&first.classList.contains('avatar70'),'presence')
  check(getComputedStyle(peer,'::before').borderTopWidth==='2px','relic ring')
  check(document.documentElement.scrollWidth<=innerWidth&&box.scrollWidth<=box.clientWidth+1,'overflow')
  hold='list'
  const old=worldJ140('reliquary140','list')
  await settle()
  const result=await worldJ140('reliquary140','claim',{id:3})
  check(result?.items[0].owner===7&&calls.at(-1).args.id===3,'claim')
  release();await old
  check(!peer.dataset.relic140&&peer.firstChild===first&&peer.lastChild===dot&&!dot.hidden,'stale repaint '+JSON.stringify([peer.dataset.relic140,peer.firstChild===first,peer.lastChild===dot,dot.hidden,calls]))
  const own=add(body,'button','Лада')
  chatFace176(own,null,'Лада',7,true)
  check(own.querySelector('[data-relic140="3"]'),'owner mark')
  hold='sea'
  const award=worldJ140('exchange140','sea')
  await settle()
  const duplicate=await worldJ140('exchange140','sea').catch(()=>null)
  check(duplicate===null&&pending79,'duplicate pending')
  release()
  check((await award).prize===16&&refresh===1&&!pending79,'single refresh')
  check(calls.filter(c=>c.path==='roads_exchange140').length===1,'one exchange')
  hold='list'
  const late=worldJ140('reliquary140','list').catch(()=>null)
  await settle()
  epoch++;me=null;session=null;guard79=null;resetPresence136()
  release();check(!await late,'expired result')
  check(!own.querySelector('[data-relic140]'),'old owner')
  check(await worldJ140('exchange140','list')===null,'offline')
  return calls.map(x=>x.op)
 }
""" + marker)
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox','--disable-gpu'])
    for width in [320, 412]:
        p = b.new_page(viewport={'width': width, 'height': 740}, is_mobile=True, has_touch=True,
                       service_workers='block')
        p.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8')
                if r.request.url == 'https://fixture.invalid/' else r.abort())
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto('https://fixture.invalid/')
        calls = p.evaluate("""async()=>{
          for(const d of document.querySelectorAll('dialog'))d.close()
          L.value=1;art=true;motion=false;s.identityPending129=false
          online67()
          return registryProbe140()
        }""")
        assert not errors, errors
        assert calls == ['list', 'list', 'claim', 'sea', 'list'], calls
        print(f'{width}px: profile, chat, town frames and account races OK')
        p.close()
    b.close()
