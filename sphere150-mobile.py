"""Exercise the real session, RPC and rank gates with offline temple replies."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.getenv('DRACONIA_HTML', root / 'game.html')).read_text()
marker = " let previous='',presence129"
assert source.count(marker) == 1
source = source.replace(marker, """
 window.templeFixture150=()=>{
  window.templeAccount=(id,wins)=>{
   ++epoch
   me={id,name:'Лада'};main176={source:'campaign'};guard79={rev:1}
   session={access_token:'fixture',expires_at:Date.now()/1000+3600}
   s.k=wins
   render()
  }
  window.templeRpc=rpc
  window.templeCalls=[]
  window.templeReads=[]
  window.templeBusy=value=>{pending79=value}
  window.templeOffline=()=>{guard79=null;main176=null;session=me=null;render()}
  request=async(path,data)=>{
   if(path.endsWith('/roads_saga')&&data.op==='divine'||path.endsWith('/roads_crown')&&data.op==='altar'){
    templeCalls.push(data)
    return new Promise((resolve,reject)=>{templeReads.push({resolve,reject})})
   }
   if(data.op==='person')return {me:me.id,rev:1,extra:{title:null}}
   if(data.op==='list')return {me:me.id,items:[]}
   if(data.op==='inbox')return {me:me.id,rows:[]}
   return {}
  }
  window.templeReply=(sphere,rev=1,id=7,patron=id)=>({
    k:200,me:id,rev,extra:{temple:patron===null?null:{sphere,patron},faith:{patron:82,sphere:3}},
    rows:[{sphere:4,patron:15}]
  })
  window.templeSend=(op,reply,arg)=>{const p=rpc(op,arg);templeReads.pop().resolve(reply);return p}
  window.paintLog=[]
  const draw=typeof refreshSphere150==='function'&&refreshSphere150
  window.refreshSphere150=()=>{paintLog.push(ownSphere150());if(draw)draw()}
 }
""" + marker)
origin = 'https://sphere150.invalid/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                 args=['--no-sandbox','--disable-gpu'])
    page = browser.new_page(is_mobile=True, has_touch=True, viewport={'width': 390,'height': 810},
                            service_workers='block')
    page.route('**/*', lambda r: r.fulfill(body=source, content_type='text/html; charset=utf-8')
               if r.request.url == origin else r.abort())
    errors = []
    page.on('pageerror',lambda exc: errors.append(str(exc)))
    page.goto(origin)
    ev = page.evaluate
    ev("""()=>{
     for(const d of document.querySelectorAll('dialog[open]'))d.close()
     art=true;motion=false;L.value=1
     Object.assign(s,{sex70:0,identityPending129:false,k:200,l:1,r:5,c:2,beacons:5,g:3198,
       name70:'Лада',place:'hero',zone:0,room:'',dead:false,e:null})
     syncSquare67=online67()
     templeFixture150()
     render()
    }""")
    assert ev("ownSphere150()") is None
    ev('templeAccount(7,199)')
    ev('()=>{art=false;s.k=200;render();art=true;openPage("square")}')
    assert ev('templeCalls.length') == 0
    ev('()=>{templeBusy(true);openPage("hero")}')
    assert ev('templeCalls.length') == 0
    ev('templeBusy(false)')
    page.wait_for_function('templeReads.length===1',timeout=4000)
    ev('()=>{render();render();render()}')
    assert ev('templeCalls') == [{'op':'divine','arg':{}}]
    # A null temple belongs to a hero who worships someone else.
    ev('templeReads.shift().resolve(templeReply(0,1,7,null))')
    ev('()=>{render();render()}')
    assert ev('[ownSphere150(),templeCalls.length,paintLog]') == [None,1,[]]
    ev("templeSend('saga/divine',templeReply(0,2),{do:'domain',pick:0})")
    assert ev("document.querySelector('#actions .profile .stage72').dataset.sphere150") == '0'
    ev("templeSend('crown/altar',{me:7,k:201,rev:3,extra:{mySphere:4}})")
    assert ev("document.querySelector('#actions .profile .stage72').dataset.sphere150") == '4'
    assert ev("document.querySelectorAll('#actions .sphereArt150').length") == 1
    for bad in ['templeReply(1,1)','templeReply(2,4,99)','templeReply(1,4,7,99)',
                'templeReply(5,4)','templeReply("1",4)','templeReply(-1,4)']:
        ev("templeSend('saga/divine',"+bad+")")
    assert ev('[ownSphere150(),paintLog]') == [4,[0,4]]
    ev("()=>{openPage('square');openPage('hero');render()}")
    assert ev('templeReads.length') == 0
    # A response from before rebirth or a previous login cannot change the next life.
    ev('()=>{s.k=0;render();s.k=200;render()}')
    assert ev('[ownSphere150(),templeReads.length]') == [None,1]
    ev("templeSend('saga/divine',templeReply(2,4))")
    ev('templeReads.shift().resolve(templeReply(3,3))')
    assert ev('ownSphere150()') == 2
    ev('()=>{templeAccount(8,200);templeAccount(9,200)}')
    ev('templeReads.shift().resolve(templeReply(4,7,8))')
    assert ev('ownSphere150()') is None
    ev('templeReads.shift().resolve(templeReply(1,2,9))')
    assert ev('ownSphere150()') == 1
    ev('templeOffline()')
    assert ev('ownSphere150()') is None
    assert not errors, errors
    print('PASS sphere session, rank, deferred read, cache, domain, altar, patron, stale replies and rebirth')
    browser.close()
