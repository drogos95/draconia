"""Regression checks for market entry, mentor duels and map markers on touch screens."""
from datetime import datetime, timezone
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.environ.get('DRACONIA_HTML', root / 'game.html'))
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source.read_text())
origin = 'https://fixture.invalid/'


def serve(route):
    url = route.request.url
    if url == origin:
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        path = root / 'assets' / url.split('/')[-1]
        if path.is_file():
            return route.fulfill(path=path)
    route.abort()


def market(page):
    # A lit beacon and an available herb buyer used to send the regular market
    # button to the city-trade tab. Cargo is an independent direct shortcut.
    page.evaluate("""()=>{
      Object.assign(s,{beacons:5,herbs:2,beaconTrade:{},tipsOff:true,load:{from:2,day:s.day,cost:10}})
      openPage('trade')
      if(!awake62()||already62()) throw Error('Need a buyer in this city')
    }""")
    tab = page.locator('#sections119 [aria-pressed=true]')
    shop = page.locator('#actions [data-id=buyPotion]')
    cargo = page.locator('#actions [data-id=crateSell]')
    page.locator('#actions [data-id=market]').tap()
    expect(tab).to_have_text('Покупки')
    expect(shop).to_be_visible()
    expect(cargo).to_be_hidden()
    page.locator('#sections119 [data-show119=trade]').tap()
    page.evaluate('render()')
    expect(tab).to_have_text('Торгівля в містах')
    expect(cargo).to_be_visible()
    expect(shop).to_be_hidden()
    page.locator('#back').tap()
    page.locator('#actions [data-id=cargo74]').tap()
    expect(tab).to_have_attribute('data-show119', 'trade')
    expect(cargo).to_be_visible()
    page.evaluate("()=>{openPage('square');openPage('market')}")
    expect(tab).to_have_attribute('data-show119', 'main')
    assert page.evaluate('s.load.from===2 && s.herbs===2')


def mentors(page):
    # Stable IDs must select the same portraits in old saves and new duels.
    names = [('Радан', 'Эйра', 'Велемир'), ('Радан', 'Ейра', 'Велемир'),
             ('Radan', 'Eira', 'Velemir'), ('Radan', 'Eira', 'Welemir'),
             ('Radan', 'Eira', 'Velemir')]
    for lang in (1, 0, 2, 3, 4):
        for level, key in enumerate(('rook', 'reed', 'ember'), 1):
            page.evaluate("""([level,lang])=>{
              L.value=lang; Object.assign(s,{e:null,l:level,home:s.zone})
              s.x=need();openPage('yard')
            }""", [level, lang])
            duel = page.locator('#actions [data-id=duel]')
            name = names[lang][level - 1]
            expect(duel).to_contain_text(name)
            if lang == 1:
                expect(page.locator('#actions')).to_contain_text('Переможи наставника в рідному місті')
                assert 'Переможи наставника' in page.evaluate("t('goTrain')")
            duel.tap()
            expect(page.locator('#title')).to_have_text(name)
            expect(page.locator('#banner')).to_have_attribute('data-opponent', key)
            assert page.evaluate('s.e.mentor && s.e.type') == key


def goose(page):
    # A pending encounter is stored as a numeric ID. Both outcomes must use the new name.
    for lang in range(5):
        name = ('Клюв де Кря', 'сер Клюв де Кря', 'Kliuv de Kria', 'Kliuv de Kria', 'Kliuv de Kria')[lang]
        for choice in (-1, 0, 1):
            page.evaluate("""([lang,choice])=>{
                L.value=lang
                Object.assign(s,{e:null,mailSeen:0,fable:{id:0,choice,due:choice<0?0:s.day}})
                openPage('square')
            }""", [lang, choice])
            card = page.locator('#roadCard')
            expect(card).to_be_visible()
            expect(card).to_contain_text(name)
            expect(card.locator('button')).to_have_count(2 if choice < 0 else 1)
            assert card.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        assert page.evaluate("""name=>[t('joke'),life66('a'),words(...epilogue66[0])]
            .every(text=>text.includes(name))""", name)
    page.evaluate("()=>{s.fable=null;L.value=1;render()}")


def atlas(page):
    page.evaluate("()=>{s.e=null; L.value=1; openPage('travel')}")
    page.locator('[data-pin129="1"]').tap()
    expect(page.locator('.chart .pin.selected')).to_have_attribute('data-pin129', '1')
    expect(page.locator('.chart .pin.selected i:visible')).to_have_count(0)
    assert page.evaluate("""()=>{
      const color=k=>getComputedStyle(document.querySelector('.chart .pin.'+k+' span')).backgroundColor
      return color('selected')!==color('current') && getComputedStyle($('over'),'::before').content==='none'
    }""")
    assert page.evaluate("""()=>{
      const topic=guideTopics119().flatMap(([,rows])=>rows).find(([key])=>key==='map')
      const line=document.querySelector('.chart .trail')
      return topic[2].includes('пунктир') && line && getComputedStyle(line).strokeDasharray!=='none'
    }""")
    page.locator('[data-id=ocean138]').tap()
    target = page.locator('[data-overseas139="2"]')
    expect(target).to_have_text('Підземний світ')
    # Tap the painted gate, not the caption. Its pseudo-element is above the button.
    x, y = target.evaluate(r"""async el=>{
      const c=getComputedStyle(el,'::before'),img=new Image()
      img.src=c.backgroundImage.slice(5,-2);await img.decode()
      const r=el.getBoundingClientRect()
      if(c.maskImage==='none')throw Error('No edge blending')
      return [r.left+parseFloat(c.left)+parseFloat(c.width)/2,
        r.bottom-parseFloat(c.bottom)-parseFloat(c.height)/2]
    }""")
    page.touchscreen.tap(x, y)
    expect(target).to_have_attribute('aria-pressed','true')
    expect(page.locator('[data-course139="2"]')).to_have_count(1)
    page.locator('[data-id=continent139]').tap()
    page.locator('[data-id=region138]').tap()
    assert page.evaluate("""()=>{
      const points=[...document.querySelectorAll('.region138map [data-province138]')]
      return points.length===3 && points.every(el=>{
        const c=getComputedStyle(el,'::before')
        return c.transform==='none' && c.borderRadius==='50%'
      })
    }""")
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')


def exercise(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=True,
                            has_touch=True, locale='uk-UA', service_workers='block')
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.clock.set_fixed_time(datetime(2026,12,26,10,tzinfo=timezone.utc))
    page.route('**/*', serve)
    page.goto(origin)
    page.evaluate("""()=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      L.value=1;motion=false;art=true
      Object.assign(s,{k:200,l:12,r:0,zone:0,turns:20,tickets:2,g:82,visited:[0],
        sex70:0,identityPending129:false,name70:'Лада'})
    }""")
    market(page)
    mentors(page)
    goose(page)
    atlas(page)
    assert not errors, errors
    print(f'PASS {width}x{height} · shopping, cargo, 15 localized mentor duels, both goose endings, Valoria and Underworld',flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--disable-gpu'])
        try:
            for size in ((320,640), (390,844), (412,884)):
                exercise(browser, *size)
        finally:
            browser.close()
