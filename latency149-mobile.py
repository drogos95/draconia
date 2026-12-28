"""Replay campaign input against a delayed local transport. No player data or remote calls."""
from datetime import datetime, timezone, timedelta
from pathlib import Path
import os
import re
from playwright.sync_api import sync_playwright

source = Path(os.getenv('DRACONIA_HTML', Path(__file__).with_name('game.html'))).read_text()
fields = re.search(r';\(\{(navGroup,[^\n]+,editor79)\}=v\)', source).group(1)
marker = ' send79=async(cmd='
assert source.count(marker) == 1
source = source.replace(marker, """
 window.sim149=()=>{
  me={id:7};guard79={rev:3}
  window.calls149=[]
  rpc=async(op,arg)=>{
   if(op!=='guard')throw Error(op)
   calls149.push(structuredClone(arg))
   await new Promise(r=>setTimeout(r,220))
   if(window.break149)throw Error('offline')
   const state=structuredClone(s),view=structuredClone({trail,VIEW_FIELDS})
   if(arg.cmd==='actions/work/0')state.jobs--
   if(arg.cmd==='actions/attack/0')state.e.h-=7
   return {rev:arg.rev+1,state,view}
  }
 }
""".replace('VIEW_FIELDS', fields) + marker)
origin = 'https://lag149.invalid/'
start = datetime(2026, 12, 29, 0, 15, tzinfo=timezone.utc)
with sync_playwright() as runner:
    b = runner.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                               args=['--no-sandbox', '--disable-gpu'])
    p = b.new_page(viewport=dict(width=360, height=760), has_touch=True, is_mobile=True,
                   service_workers='block')
    p.route('**/*', lambda req: req.fulfill(body=source, content_type='text/html; charset=utf-8')
            if req.request.url == origin else req.abort())
    errors = []
    p.on('pageerror', lambda err: errors.append(str(err)))
    p.clock.install(time=start - timedelta(seconds=2))
    p.goto(origin)
    p.clock.pause_at(start)
    ev, advance = p.evaluate, p.clock.run_for
    ev("""()=>{
      for(const d of document.querySelectorAll('dialog[open]'))d.close()
      L.value=1;art=false;motion=false
      Object.assign(s,{identityPending129:false,sex70:1,name70:'Лада',k:35,l:1,peak:15,c:0,r:0,h:140,
          g:3198,m:3,zone:0,beacons:5,secret:-1,turns:15,jobs:5,dead:false,e:null,room:''})
      openPage('square');online67();sim149()
      window.tap149=key=>{
        const el=commands79(key.split('/')[0]).get(key)
        if(!el)throw Error(key)
        el.click()
      }
    }""")
    def tap(key):
        ev('key=>tap149(key)', key)

    route = ['footer/square/0', 'hub64/trade/0', 'actions/forge/0']
    for key in route:
        tap(key)
    advance(2760)
    assert ev("s.place==='forge' && calls149.length===0")
    tap('actions/work/0')
    assert ev("calls149[0].via") == route
    advance(50)
    tap('actions/work/0')
    advance(180)
    assert ev("s.jobs===4 && calls149.length===1 && guard79.rev===4")
    tap('footer/square/0')
    advance(9900)
    ev("document.dispatchEvent(new Event('pointerdown'))")
    advance(200)
    assert ev("calls149.length===1")
    advance(500)
    assert ev("calls149[1].cmd==='navigate129' && calls149[1].rev===4")
    advance(230)
    tap('hub64/wild/0')
    ev("""()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
      window.dispatchEvent(new Event('pagehide'))
    }""")
    advance(230)
    assert ev("calls149.length===3 && calls149[2].via[0]==='hub64/wild/0' && guard79.rev===6")
    ev("""()=>{
      delete document.hidden
      s.e={type:'wolf',h:80,full:80,round115:0,b:false,deep:false,beat:0,technique:0}
      render()
    }""")
    tap('actions/attack/0')
    assert ev("""$('actions').getAttribute('aria-busy')==='true' &&
      !!document.querySelector('#actions [data-id=attack][data-wait130][aria-disabled=true]')""")
    advance(50)
    tap('actions/attack/0')
    assert ev("s.e.h===80 && calls149.length===4 && $('pin79').textContent.includes('виконується')")
    advance(180)
    assert ev("s.e.h===73 && calls149.length===4 && !$('actions').hasAttribute('aria-busy')")
    ev("window.break149=true")
    tap('actions/attack/0')
    advance(230)
    assert ev("""guard79.retry && calls149.length===5 && s.e.h===73 && !$('actions').dataset.turn149 &&
      !document.querySelector('#actions [data-wait130],#actions [aria-disabled=true]')""")
    assert not errors, errors
    print('PASS joined action, idle deadline, touch grace, hidden flush, turn feedback, duplicate taps, disconnect')
    b.close()
