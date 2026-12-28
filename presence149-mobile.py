"""Check the campaign background polls with a virtual clock and no network."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
import os

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.getenv('DRACONIA_HTML', root / 'game.html')).read_text()
marker = " let previous='',presence129"
assert source.count(marker) == 1
source = source.replace(marker, """
 window.pollFixture149=()=>{
  me={id:7,name:'Лада'};main176={source:'campaign'};guard79={rev:1}
  session={access_token:'fixture',expires_at:Date.now()/1000+3600}
  window.calls149=[]
  rpc=async(op,arg)=>{
   calls149.push(op)
   if(op==='town')return {people:[],total:2}
   if(op==='world/person')return {extra:{title:null}}
   if(op==='reliquary140/list')return {me:7,items:[]}
   if(op==='crown/inbox')return {me:7,rows:[]}
   if(op==='social/sync'||op==='leave')return {}
   throw Error('Unexpected background call '+op)
  }
  window.write149=busy=>{pending79=busy}
  window.expire149=()=>{epoch++;me={id:8}}
  render()
 }
""" + marker)
origin = 'https://presence149.invalid/'
start = datetime(2026, 12, 29, 0, 1, tzinfo=timezone.utc)

with sync_playwright() as engine:
    b = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                               args=['--no-sandbox', '--disable-gpu'])
    p = b.new_page(viewport={'width': 360, 'height': 760}, is_mobile=True, has_touch=True,
                   service_workers='block')
    p.route('**/*', lambda route: route.fulfill(body=source, content_type='text/html; charset=utf-8')
            if route.request.url == origin else route.abort())
    errors = []
    p.on('pageerror', lambda exc: errors.append(str(exc)))
    p.clock.install(time=start - timedelta(seconds=3))
    p.goto(origin)
    p.clock.pause_at(start)
    ev, advance = p.evaluate, p.clock.run_for
    ev("""()=>{
       for(const d of document.querySelectorAll('dialog[open]'))d.close()
       L.value=1;art=false;motion=false
       Object.assign(s,{sex70:1,identityPending129:false,k:35,l:1,peak:15,r:0,c:0,beacons:5,turns:10,
                        g:3198,h:140,name70:'Лада',place:'square',zone:0,room:'',dead:false,e:null})
       syncSquare67=online67()
       pollFixture149()
    }""")
    advance(1500)
    assert ev("calls149.includes('town') && calls149.includes('social/sync')"), ev("calls149")
    ev('calls149.length=0')
    for i in range(10):
        ev("openPage('hero')" if i % 2 == 0 else "openPage('square')")
        advance(1000)
    advance(500)
    events = ev("calls149.filter(v=>v==='town'||v==='leave')")
    assert events == ['town'], events
    ev("()=>{calls149.length=0;write149(true);s.l++;openPage('hero')}")
    advance(1450)
    assert ev("!calls149.includes('leave')&&!calls149.includes('social/sync')"), ev("calls149")
    ev("write149(false)")
    advance(400)
    assert ev("calls149.filter(v=>v==='leave').length===1 && calls149.filter(v=>v==='social/sync').length===1")
    # Keep a visible player online even under sustained command traffic.
    ev("()=>{calls149.length=0;write149(true);openPage('square')}")
    advance(3900)
    assert ev("calls149.filter(v=>v==='town').length===1"), ev("calls149")
    # A deferred read must not be replayed with another account's session.
    ev("()=>{calls149.length=0;s.l++;render();expire149();write149(false)}")
    advance(800)
    assert ev("!calls149.includes('social/sync')"), ev("calls149")
    ev("()=>{calls149.length=0;Object.defineProperty(document,'hidden',{get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}")
    advance(60000)
    assert ev("calls149.length===0"), ev("calls149")
    assert not errors, errors
    print('PASS square presence, rapid transitions, delayed sync, bounded heartbeat, session isolation and hidden tab')
    b.close()
