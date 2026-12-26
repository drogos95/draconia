"""Exercise the actual mobile dialogs, portrait sprites and online indicators offline."""
import os
import re
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.webp)@@', r'/assets/\1', (root/'game.html').read_text())
# Expose the existing renderers only in this disposable page. Never contact the game service.
anchor = " let previous='',presence129"
assert html.count(anchor) == 1
html = html.replace(anchor, r"""
 let onlineFixture136=[]
 window.testSet136=async pid=>{
   onlineFixture136=pid?[pid]:[]
   await sync71()
 }
 window.scene136=async (scene,pid)=>{
   me={id:1,name:'Лада'}
   guard79={rev:1};main176={source:'campaign'}
   onlineFixture136=[pid]
   const at=new Date().toISOString()
   const players=[
    {pid:2,name:'ВересневаХранитель',race:1,sex:0,lineage121:9},
    {pid:3,name:'Яснозора',race:0,sex:1,lineage121:18},
    {pid:4,name:'Вітер',race:2,sex:0}
   ].map(p=>({...p,wins:18,level:11,job:1,armor:2,weapon:2}))
   const peer=players.find(p=>p.pid===pid)
   rpc=async (op,arg)=>{
    if(op==='chat/page')return players.map(p=>({...p,id:p.pid,author:p.pid,posted:at,body:'Вітаю!'}))
    if(op==='world/people')return {me:1,k:18,rev:1,done:[],city:0,rows:players.map(p=>({...p,guise:p,online136:onlineFixture136.includes(p.pid)}))}
    if(op==='social/view')return peer
    if(op==='social/chat')return {letters:[{mine:false,at,text:'Привіт'},{mine:false,at,text:'Як справи?'}]}
    if(op==='social/presence136'||op==='social/sync')return {online136:onlineFixture136.filter(id=>arg.watch136.includes(id))}
    if(op==='crown/inbox')return {me:1,rows:[]}
    throw Error('Unexpected fixture request '+op)
   }
   if(!box.open)box.showModal()
   if(scene==='author70')await discuss70('world')
   else if(scene==='private77')await chat({id:pid,name:peer.name})
   else await world90('people')
 }
""" + anchor)


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.webp', url):
        return route.fulfill(path=root/'assets'/url.split('/')[-1])
    return route.abort()


measure = r"""async ([scene,id])=>{
 const check=(ok,why)=>{if(!ok)throw Error([innerWidth,scene,id,why].join(' · '))}
 const dialog=document.getElementById('net67')
 const rows=[...dialog.querySelectorAll('.'+scene)]
 check(rows.length===(scene==='private77'?2:3),'missing player rows')
 const target=rows.find(row=>row.querySelector('.presence136[data-pid="'+id+'"]'))
 target?.scrollIntoView({block:'center',behavior:'instant'})
 check(document.documentElement.scrollWidth<=innerWidth&&dialog.scrollWidth<=dialog.clientWidth+1,'horizontal overflow')
 const pixels=[]
 for(const row of rows){
  const mark=row.querySelector('.presence136[data-pid]')
  const face=row.querySelector('.avatar70')
  const dots=row.querySelectorAll('.dot136[role=img]')
  check(mark&&face&&dots.length===1,'one badge per portrait')
  const dot=dots[0],pid=Number(mark.dataset.pid)
  const expected=scene==='private77'?id:rows.indexOf(row)+2
  check(pid===expected,'wrong player')
  const lineage=({2:'9',3:'18'})[pid]
  check(face.dataset.lineage121===lineage,'race icon lost')
  const src=getComputedStyle(face).backgroundImage.match(/^url\("(.+)"\)$/)
  check(src,'missing portrait image')
  const image=new Image();image.src=src[1];await image.decode()
  check(row.scrollWidth<=row.clientWidth+1,'clipped text')
  if(pid!==id){
   check(dot.hidden&&!dot.getClientRects().length,'offline badge visible')
   continue
  }
  check(!dot.hidden&&dot.getAttribute('aria-label')?.trim(),'online badge missing or unnamed')
  const a=face.getBoundingClientRect(),b=dot.getBoundingClientRect()
  const x=b.x+b.width/2,y=b.y+b.height/2,r=b.width/2
  const distance=Math.hypot(x-a.x-a.width/2,y-a.y-a.height/2)
  check(a.width>=24&&r>=3&&2*r<=a.width/2&&Math.abs(b.width-b.height)<1,'invalid size')
  check(distance>=a.width*.30&&distance<=a.width*.75+r,'badge not at portrait edge')
  const text=document.createTreeWalker(row,NodeFilter.SHOW_TEXT),range=document.createRange()
  for(let t=text.nextNode();t;t=text.nextNode()){
   if(!t.textContent.trim()||mark.contains(t))continue
   range.selectNodeContents(t)
   for(const q of range.getClientRects()){
    check(b.right<=q.left||b.left>=q.right||b.bottom<=q.top||b.top>=q.bottom,'overlap with '+t.textContent)
   }
  }
  if(lineage){
   const badge=getComputedStyle(face,'::after')
   check(badge.content!=='none'&&badge.display!=='none','race symbol hidden')
   const width=parseFloat(badge.width)+(badge.boxSizing==='border-box'?0:2*parseFloat(badge.borderRightWidth))
   const cx=a.right-parseFloat(badge.right)-width/2,cy=a.bottom-parseFloat(badge.bottom)-width/2
   check(Math.hypot(x-cx,y-cy)>=r+width/2-0.5,'badge obscures the race icon')
  }
  pixels.push([Math.floor(x),Math.floor(y)])
 }
 check(pixels.length===(scene==='private77'?2:1),'online count')
 return pixels
}"""


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    for width in (320, 390):
        page = browser.new_page(viewport=dict(width=width, height=800), service_workers='block')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', serve)
        for scene in ('author70', 'citizen90', 'private77'):
            # Each view must load its first status without inheriting a previous screen's cache.
            page.goto('https://fixture.invalid/')
            page.evaluate("""()=>{
              for(const d of document.querySelectorAll('dialog'))d.close()
              motion=false;art=true;L.value=1
              Object.assign(s,{k:18,l:10,sex70:0,r:0,place:'square',room:'',identityPending129:false})
              if(!window.scene136)online67()
            }""")
            for pid in (2, 3, 4):
                if pid == 2 or scene == 'private77':
                    page.evaluate('([scene,pid])=>scene136(scene,pid)', [scene, pid])
                else:
                    page.evaluate('pid=>testSet136(pid)', pid)
                page.wait_for_selector(f'#net67 .{scene} [data-pid="{pid}"] .dot136:visible', timeout=3000)
                points = page.evaluate(measure, [scene, pid])
                # Check the rendered color too. Computed CSS misses filters and clipping by ancestors.
                screenshot = Image.open(BytesIO(page.screenshot())).convert('RGB')
                for x, y in points:
                    red, green, blue = screenshot.getpixel((x, y))
                    assert green > 100 and green > max(red, blue)+20, (width, scene, pid, x, y, red, green, blue)
                page.evaluate('()=>testSet136(null)')
                assert page.locator('#net67 .dot136:visible').count() == 0, (width, scene, pid)
                assert page.locator(f'#net67 .{scene} .dot136[hidden]').count() == (2 if scene == 'private77' else 3)
                page.evaluate('pid=>testSet136(pid)', pid)
                assert page.locator(f'#net67 .{scene} .dot136:visible').count() == len(points), (width, scene, pid)
                if scene == 'private77':
                    assert page.locator(f'#net67 h3 [data-pid="{pid}"] .dot136:visible').count() == 1
                page.evaluate('()=>testSet136(null)')
        assert not errors, errors
        print('PASS', width, 'online/offline, public chat, player search, private mail, race icons and badge color')
        page.close()
    browser.close()
