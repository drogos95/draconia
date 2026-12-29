"""Market, timer, gauge and bank regressions using a separate offline hero."""
from pathlib import Path
from datetime import datetime, timezone
import os
import re

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', (root / 'game.html').read_text())
origin = 'https://market.invalid/'


def serve(route):
    url = route.request.url
    if url == origin:
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://market\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    route.abort()


def check(browser, w, h):
    p = browser.new_page(viewport=dict(width=w, height=h), locale='uk-UA', is_mobile=w < 780,
                         has_touch=w < 780, service_workers='block')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.clock.set_fixed_time(datetime(2026, 12, 27, 23, 2, tzinfo=timezone.utc))
    p.route('**/*', serve)
    p.goto(origin)
    ev = p.evaluate
    ev("""()=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      L.value=1;motion=false;art=true
      Object.assign(s,{k:16,l:13,r:0,c:0,turns:1,sex70:0,identityPending129:false,
        e:null,dead:false,g:5,b:0,p:0,a:0,w:0,zone:0,beacons:5,herbs:1,x:0,
        jewels140:{owned:Array.from({length:12},(_,i)=>i),worn:[],copies:{},dust:0}})
      initJewels140();s.cities66[s.zone].pop=1;s.h=max();openPage('market')
    }""")
    info = p.locator('#actions .linkJ140 small')
    assert info.all_text_contents() == ['У колекції 12/120', 'Мандрівний купець · 320 ⬡']
    ev("s.jewels140.merchant=s.day;render()")
    assert info.nth(1).inner_text() == 'Мандрівний купець · ✓'
    assert re.fullmatch(r'Новий день через \d\d:\d\d:\d\d', p.locator('#dayTimer63').inner_text())
    assert ev("""()=>getComputedStyle($('time')).backgroundColor!=='rgba(0, 0, 0, 0)'""")
    assert ev("""()=>{
      const meters=document.querySelectorAll('#hud .meters142 i')
      return [...meters].map(el=>el.textContent).join('/')==='HP/XP' &&
        meters[0].getBoundingClientRect().right+8<meters[1].getBoundingClientRect().left &&
        $('hud').style.getPropertyValue('--health')==='100%' &&
        $('hud').style.getPropertyValue('--xp')==='0%'
    }""")
    ev("s.x=need();render()")
    assert ev("$('hud').style.getPropertyValue('--xp')==='100%'")
    for id_, short in [('buyPotion', 6), ('shop', 20), ('armor', 15)]:
        card = p.locator(f'#actions [data-id="{id_}"]')
        assert card.is_visible() and card.is_disabled(), (id_, w)
        assert 'Бракує '+str(short) in card.inner_text(), card.inner_text()
        card.evaluate('x=>x.click()')
    assert ev('[s.g,s.p,s.w,s.a]') == [5, 0, 0, 0]
    ev("selectTab133('trade')")
    assert not p.locator('#actions .listing:visible').count()
    ev("selectTab133('main')")
    for lang in [1, 2, 0, 3, 4]:
        for graphics in (True, False):
            ev("([lang,graphics])=>{L.value=lang;art=graphics;render()}", [lang, graphics])
            assert ev("""()=>{
              const x=s=>document.querySelector(s).getBoundingClientRect().left
              return Math.abs(x('.listing .product')-x('.linkJ140 span:nth-child(2)'))<1 &&
                [...document.querySelectorAll('.listing,.linkJ140,.meters142')].every(e=>e.clientWidth>0&&e.scrollWidth<=e.clientWidth+1)
            }"""), (lang, graphics, w)
    ev("s.g=11;art=true;L.value=1;render()")
    p.locator('#actions [data-id=buyPotion]').click()
    assert ev('[s.g,s.p]') == [0, 1]
    assert p.locator('#actions [data-id=buyPotion]').is_visible()
    ev("s.g=2367;s.b=1000000000000000;openPage('banking')")
    maximum=p.locator('#actions [data-source153="take"]')
    maximum.click()
    assert p.locator('#actions [data-id="bankAmount130"]').input_value()=='999999999997633'
    assert p.locator('#actions [data-id="bankTake130"]').is_enabled()
    assert p.locator('#actions [data-id="bankPut130"]').is_disabled()
    assert ev('[s.g,s.b]')==[2367,1000000000000000]
    assert ev("""()=>[...document.querySelectorAll('#actions .amount153 button,#actions .balance153,#actions input')]
      .every(e=>e.clientWidth+1>=e.scrollWidth && e.getBoundingClientRect().right<=innerWidth+1)"""),(w,'max withdrawal')
    # Test the actual four points and the rim, not the text box of a font glyph.
    ev("()=>{Object.assign(s,{k:200,smith:10,g:2367,b:0})}")
    for screen in ('market', 'hero', 'bag', 'forge', 'starShop'):
        ev("""screen=>{
          openPage(screen==='starShop'?'forge':screen)
          if(screen==='bag')document.querySelector('#innTabs74 [data-bag77=gear]').click()
          if(screen==='starShop'){s.room='starShop';render()}
        }""", screen)
        seal = p.locator('#actions .linkJ140 .seal142')
        assert seal.is_visible(), (w, screen)
        assert seal.evaluate("""seal=>{
          const rim=seal.querySelector('circle'),star=seal.querySelector('path')
          if(!rim||!star||seal.textContent.trim())return false
          const center=el=>{
            const box=el.getBoundingClientRect()
            return [box.left+box.width/2,box.top+box.height/2]
          }
          const [x,y]=center(rim)
          const size=star.getBoundingClientRect()
          return Math.abs(center(seal.parentElement)[1]-y)<.05 &&
            size.width>18 && Math.abs(size.width-size.height)<.05 &&
            [seal,star].every(el=>Math.hypot(center(el)[0]-x,center(el)[1]-y)<.05)
        }"""), (w, screen, 'off-center reliquary star')
    assert not errors, errors
    p.close()
    print('PASS', w, h, 'market, HUD, timers, bank, five languages and five reliquary links')


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'))
        for size in [(320, 640), (360, 720), (375, 780), (384, 765), (1366, 768)]:
            check(browser, *size)
        browser.close()
