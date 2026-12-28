"""Mobile text scaling and landscape labels. No account or network is needed."""
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parent
origin = 'https://labels.invalid/'
source = Path(os.getenv('DRACONIA_HTML', root / 'game.html')).read_text()
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg|png))@@', r'/assets/\1', source)

# Expose the real online renderers only in this disposable page.
anchor = " let previous='',presence129"
assert html.count(anchor) == 1
html = html.replace(anchor, r"""
 window.labelFixture=async view=>{
  me={id:1,name:'Лада'};guard79={rev:1};main176={source:'campaign'}
  rpc=async(op,arg)=>{
   if(op==='atlas138/map')return {...arg,me:1,home:0,rows:[],
    zones:Array.from({length:5},(_,zone)=>({zone,players:0,clans:0,provinces:[0,0,0],control:[null,null,null]}))}
   if(op==='realms121/view')return {wins:30,mine:[],realm:{id:1,name:'Вежі',kind:'kingdom',
    towns:[{slot:1,race:0}],owner:'Лада',sigil:1,mine:true,ties:[],residents:20,stock:2,subjects:0}}
   if(op==='chat/page')return []
   if(op==='social/sync'||op==='social/presence136')return {online136:[]}
   if(op==='crown/inbox')return {me:1,rows:[]}
   throw Error('Unexpected fixture operation '+op)
  }
  if(view==='atlas')return atlasEntry138(0,1)
  if(!box.open)box.showModal()
  if(view==='kingdom')return realms121('kingdom',home,false,1)
  return discuss70('world')
 }
""" + anchor)


def serve(route):
    url = route.request.url
    if url == origin:
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if url.startswith(origin) and re.fullmatch(r'assets/[a-f0-9]{64}\.(?:webp|jpeg|png)', url[len(origin):]):
        return route.fulfill(path=root / url[len(origin):])
    route.abort()


def labels(page, selector):
    # Check individual words with DOM ranges. A wrapped number can have a
    # perfectly normal scrollWidth while each digit occupies another line.
    problems = page.evaluate(r"""selector=>{
      const bad=[],nodes=[...document.querySelectorAll(selector)].filter(el=>el.offsetWidth)
      if(!nodes.length)return ['Missing controls']
      for(const el of nodes){
       const box=el.getBoundingClientRect()
       if(el.scrollWidth>el.clientWidth+1||box.right>innerWidth+1||box.left<0||
          (el.matches('button')&&box.height<44))bad.push(el.innerText)
       for(const t of el.childNodes)if(t.nodeType===3){
        for(const m of t.data.matchAll(/[\p{L}\d]+/gu)){
         const r=document.createRange()
         r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length)
         if(new Set([...r.getClientRects()].map(b=>Math.round(b.top))).size>1)bad.push(m[0])
        }
       }
      }
      return bad
    }""", selector)
    assert not problems, (page.viewport_size, selector, problems)


def viewport(page, width, height, zoom):
    page.set_viewport_size(dict(width=width, height=height))
    page.evaluate("n=>document.documentElement.style.webkitTextSizeAdjust=n+'%'", zoom)


def portrait(page):
    for width, height, zoom, lang in [(320,640,100,1), (384,765,100,1), (320,640,130,1),
                                      (320,640,100,0), (384,765,100,4), (384,765,140,4)]:
        viewport(page, width, height, zoom)
        page.evaluate("lang=>{L.value=lang;s.zone=4;openPage('square')}", lang)
        labels(page, '#folk .name116 small')
        page.evaluate("openPage('hero');document.querySelector('.book summary').click()")
        assert '100' in page.locator('.book .line b').all_text_contents()
        labels(page, '.book .line b')
        for place in ['tasks','estate']:
            page.evaluate('place=>openPage(place)', place)
            labels(page, '#sections119 button,#sections119 button span')
        page.evaluate("s.room='domain113';render()")
        labels(page, '.districtNav132 button,.districtNav132 button span')
        page.evaluate("$('gear').click()")
        labels(page, '#preTitle119,#prefs119 #close')
        page.evaluate("$('prefs119').close();openPage('bag');openReliquary140()")
        labels(page, '#vaultTitle140,#vault140 nav button,#vault140 .filters142 button')
        labels(page, '#vault140 .slotsJ140,#vault140 .slotsJ140 small')
        page.evaluate("$('vault140').close()")


def landscape(page):
    for width, height, zoom, zone in [(640,320,100,2), (550,320,130,2), (740,350,130,0)]:
        viewport(page, width, height, zoom)
        page.evaluate("zone=>{L.value=1;s.zone=zone;s.e=null;openPage('forge')}", zone)
        assert page.evaluate("""()=>{
          const r=id=>$(id).getBoundingClientRect(),b=r('banner')
          return r('over').height>0 && r('over').top>=b.top-1 && r('title').bottom<=b.bottom+1
        }"""), (width, zoom, 'forge')
        page.evaluate("""()=>{
          Object.assign(s,{place:'wild',k:200,l:15,turns:60,m:2,g:9999999})
          s.h=max();spawn(true);render()
          $('inbox71').hidden=false;$('inbox71').dataset.count135='18+'
        }""")
        assert page.evaluate("""()=>{
          const r=el=>el.getBoundingClientRect(),logo=r($('brand').querySelector('b'))
          return logo.left>r($('inbox71')).right && logo.right<r($('ask119')).left
        }"""), (width, zoom, 'badge')


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'))
    page = browser.new_page(is_mobile=True, has_touch=True, locale='uk-UA', service_workers='block')
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.route('**/*', serve)
    page.goto(origin)
    page.evaluate("""()=>{
      for(const d of document.querySelectorAll('dialog[open]'))d.close()
      motion=false;art=true;guard79=null
      Object.assign(s,{k:120,l:15,r:1,c:0,g:600000,room:'',e:null,dead:false,
        property:3,sex70:0,identityPending129:false})
      s.h=max()
    }""")
    portrait(page)
    landscape(page)
    viewport(page, 320, 620, 130)
    page.evaluate("s.e=null;openPage('square');if(!window.labelFixture)online67()")
    for scene, group in [('atlas','.switch138'), ('kingdom','.tabs121'), ('chat','.rooms70')]:
        page.evaluate('scene=>labelFixture(scene)', scene)
        labels(page, '#net67 ' + group + ' button')
    assert not errors, errors
    browser.close()
    print('PASS rank thresholds, forge, characters, tabs, reliquary, settings, combat and online labels')
