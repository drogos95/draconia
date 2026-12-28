"""Check small-screen character creation, battle header and local venue art offline."""
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.getenv('DRACONIA_HTML', root / 'game.html')).read_text()
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source)


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    route.abort()


def creator(page):
    page.evaluate("""()=>{
      $('create70').close()
      L.value=1;art=true;motion=false
      Object.assign(s,{k:0,l:1,r:0,c:0,identityPending129:true})
      character70(true)
    }""")
    name = page.locator('#create70 .intro70 input')
    start = page.locator('#create70 .buttons70 button.on')
    assert page.evaluate("""()=>{
      const name=document.querySelector('.intro70 input').getBoundingClientRect()
      const controls=document.querySelector('#create70 .buttons70').getBoundingClientRect()
      return name.height>0 && controls.top>=name.bottom
    }""")
    name.fill('А')
    start.tap()
    assert page.evaluate("""()=>{
      const error=$('nameError70').getBoundingClientRect()
      return error.height>0 && error.bottom<=$('create70').getBoundingClientRect().bottom &&
        error.bottom<=document.querySelector('.buttons70').getBoundingClientRect().top
    }""")
    name.fill('Лада')
    start.tap()
    assert page.evaluate("!$('create70').open && s.name70==='Лада'")


def battle(page):
    page.evaluate("""()=>{
      Object.assign(s,{place:'wild',room:'',k:200,l:15,peak:15,zone:4,turns:60,m:2,g:9999999,e:null})
      s.h=max();spawn(true);s.e.wait=0;s.e.technique=1;render()
      $('pin79').hidden=false;$('pin79').textContent='✓ Героя збережено'
      $('inbox71').hidden=false
    }""")
    for w, h in [(550, 320), (568, 320), (620, 360), (652, 330), (740, 350), (844, 390)]:
        page.set_viewport_size(dict(width=w, height=h))
        assert page.evaluate("""()=>{
          const rect=e=>e.getBoundingClientRect(), hud=rect($('hud')), pin=rect($('pin79'))
          const logo=rect($('brand').querySelector('b'))
          const cells=[...$('hud').querySelectorAll(':scope>span[aria-label]')].map(rect)
          const meters=$('hud').querySelector('.meters142')
          return logo.left>=rect($('inbox71')).right-1 && logo.right<=rect($('ask119')).left+1 &&
            hud.left>=rect($('gear')).right-1 && hud.top<logo.bottom && hud.bottom<=pin.top+1 &&
            cells.length===4 && cells.every(c=>c.width>0 && Math.abs(c.top-cells[0].top)<2 &&
            c.right<=hud.right+1 && (!meters||c.bottom<=rect(meters).top+1))
        }"""), (w, h)


def venues(page):
    page.evaluate("""()=>{
      Object.assign(s,{place:'square',room:'',e:null,zone:0,inCity:0,property:3,
        tav:10,house:'Під золотою короною'})
      openPage('square')
    }""")
    for w,h in [(740,320),(640,360),(844,390),(360,740)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate("openPage('estate');selectTab133('main')")
        assert page.evaluate("""()=>{
          const banner=$('banner').getBoundingClientRect()
          const tab=$('sections119').firstElementChild.getBoundingClientRect()
          return Math.abs(banner.width-document.body.clientWidth)<2 &&
            tab.height>=44 && tab.bottom<=document.querySelector('footer').getBoundingClientRect().top
        }"""), (w,h)
        page.evaluate("selectTab133('venues')")
        assert page.evaluate("$('title').textContent==='Мої заклади'")
        cover = """()=>{
          const b=$('banner'),r=b.getBoundingClientRect(),css=getComputedStyle(b,':before')
          for(const e of [$('over'),$('title')]){
            const t=e.getBoundingClientRect()
            if(t.top<r.top-1 || t.bottom>r.bottom+1 || e.scrollWidth>e.clientWidth+1)
              throw Error('Clipped '+e.innerText)
          }
          if(b.dataset.inn!=='owned'||css.backgroundImage==='none')throw Error('Missing venue')
          return [css.backgroundImage,css.backgroundPosition]
        }"""
        listed = page.evaluate(cover)
        page.evaluate("render()")
        assert page.evaluate(cover) == listed
        page.evaluate("selectTab133('main')")
        assert page.evaluate("!$('banner').dataset.inn")
        page.evaluate("selectTab133('venues');enterRoom68('innOffice')")
        assert page.evaluate(cover) == listed
        page.evaluate("openPage('tavern')")
        assert page.evaluate(cover) == listed
        assert page.evaluate("""()=>{
          const t=$('title')
          return t.clientHeight<1.5*parseFloat(getComputedStyle(t).lineHeight)
        }""")
        page.evaluate("s.house='Велика таверна під місяцем';render()")
        assert page.evaluate(cover) == listed
    page.evaluate("s.tav=15;render()")
    assert page.evaluate(cover) != listed
    page.evaluate("s.tav=0;openPage('estate');selectTab133('venues')")
    assert page.evaluate("!$('banner').dataset.inn")


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                     args=['--no-sandbox', '--disable-gpu'])
    page = browser.new_page(viewport=dict(width=640,height=320), is_mobile=True, has_touch=True,
                            locale='uk-UA', service_workers='block')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', serve)
    page.set_default_timeout(3500)
    page.goto('https://fixture.invalid/')
    creator(page)
    battle(page)
    venues(page)
    assert not errors, errors
    browser.close()
    print('Short character form, battle status, estate and venue covers OK')
