"""Province atlas pins, using local assets and synthetic paged RPC replies only."""
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', (root / 'game.html').read_text())
anchor = " let previous='',presence129"
assert html.count(anchor) == 1
html = html.replace(anchor, r"""
 window.testHoldings139=()=>{
  session={access_token:'fixture',expires_at:Date.now()/1000+600}
  guard79={rev:1};me={id:7};main176={source:'campaign'}
  window.hits139=[];window.reverse139=false
  request=async(path,{op,arg})=>{
   if(!path.endsWith('/roads_atlas138')||op!=='map')throw Error(path)
   hits139.push(arg)
   const {zone,province,kind,offset}=arg
   const zones=Array.from({length:5},(_,zone)=>({zone,players:9,clans:9,provinces:[0,9,0],control:[null,'Камелот',null]}))
   const ids=province===0?[]:offset?[10]:[1,2,3,4,5,6,7,9]
   if(reverse139)ids.reverse()
   const rows=ids.map(id=>{
    const title=id===1?'<img src=x>Авалон':'Вежа '+id
    const common={zone,province:1,title,emblem:id,tier:7}
    if(kind==='clans')return {...common,id,fort:'Резиденція '+id,members:5,lands:[0,1,2,2,0]}
    if(kind==='kingdoms')return {id,name:title,sigil:id%6,province:1,owner:'Король '+id,capital:'Скеля',cities:2,residents:150}
    return {...common,pid:id,name:'Лицар '+id,people:50,cap:80,income:140,expense:50,allies:1,vassals:2}
   })
   return {...arg,rows,zones,me:7,home:0,guild:5,more:ids.length===8}
  }
 }
""" + anchor)


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


def exercise(page):
    page.goto('https://fixture.invalid/')
    page.evaluate("""()=>{
      for(const e of document.querySelectorAll('dialog'))e.close()
      L.value=1;art=true;motion=false
      if(!window.testHoldings139)online67()
      testHoldings139()
      return atlasEntry138(0,1)
    }""")
    panel = page.locator('#body67 .atlas138')
    chart = panel.locator('.holdings139')
    pins = chart.locator('button')
    nearby = panel.locator('.nearby139')
    current = panel.locator('.chosen139')

    def check():
        assert chart.evaluate("""root=>{
          const chart=root.getBoundingClientRect()
          const boxes=[...root.querySelectorAll('button')].map(b=>b.getBoundingClientRect())
          return !root.closest('.atlas138').querySelector('img,script')&&
            Math.abs(chart.width-chart.height)<1&&
            boxes.every((p,i)=>p.width>=44&&p.height>=44&&p.left>=chart.left&&p.right<=chart.right&&
              p.top>=chart.top&&p.bottom<=chart.bottom&&boxes.slice(i+1).every(q=>
                q.left>=p.right||p.left>=q.right||q.top>=p.bottom||p.top>=q.bottom))
        }""")
        return pins.evaluate_all("els=>els.map(b=>[b.title,b.style.left,b.style.top])")

    def choose_tab(key):
        panel.locator('[data-atlas138="'+key+'"]').click()

    for kind in ('players', 'clans', 'kingdoms'):
        if kind != 'players':
            choose_tab(kind)
        expect(panel.locator('section[id^=holding139-]')).to_have_count(8)
        expect(panel).to_contain_text('Сторінка 1')
        positions = check()
        assert 1 < len(positions) < 8
        initial = page.evaluate('hits139.length')
        found = []
        for i in range(len(positions)):
            pin = pins.nth(i)
            if pin.get_attribute('aria-expanded') is not None:
                pin.tap()
                expect(nearby).to_be_visible()
                buttons = nearby.get_by_role('button')
                count = int(pin.inner_text())
                expect(buttons).to_have_count(count)
                for n in range(count):
                    if n:
                        pin.tap()
                    buttons.nth(n).click()
                    expect(nearby).to_be_hidden()
                    expect(current).to_be_in_viewport()
                    found.append(current.get_attribute('id'))
            else:
                pin.press('Enter')
                expect(current).to_be_in_viewport()
                expect(current).to_be_focused()
                assert current.get_attribute('id') == pin.get_attribute('aria-controls')
                found.append(current.get_attribute('id'))
        assert set(found) == {f'holding139-{kind}-{i}' for i in (1, 2, 3, 4, 5, 6, 7, 9)}
        assert initial == page.evaluate('hits139.length')
        page.evaluate('reverse139=!reverse139')
        panel.get_by_role('button', name='Оновити', exact=True).click()
        assert check() == positions
        panel.get_by_role('button', name='Наступні ›').click()
        expect(pins).to_have_count(1)
        expect(panel).to_contain_text('Сторінка 2')
        pins.tap()
        expect(current).to_have_id('holding139-'+kind+'-10')
        panel.get_by_role('button', name='‹ Попередні').click()
    for zone in range(1, 5):
        panel.get_by_label('Земля', exact=True).select_option(str(zone))
        expect(chart).to_have_count(0)
        panel.get_by_label('Провінція', exact=True).select_option('1')
        expect(chart).to_have_attribute('data-zone139', str(zone))
        check()
    panel.get_by_label('Провінція', exact=True).select_option('0')
    expect(pins).to_have_count(0)
    expect(panel).to_contain_text('Тут ще не засновано жодного королівства.')
    page.evaluate('art=false')
    panel.get_by_label('Провінція', exact=True).select_option('1')
    expect(chart).to_have_count(0)
    expect(panel.get_by_role('button', name='Відвідати державу ›')).to_have_count(8)


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    for width in (320, 390):
        page = browser.new_page(viewport=dict(width=width, height=760), is_mobile=True,
                                has_touch=True, service_workers='block')
        errors = []
        page.set_default_timeout(4500)
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.route('**/*', serve)
        try:
            exercise(page)
            assert not errors, errors
            print('PASS', width, 'holdings pins, neighbours, stable positions, pagination, empty, no graphics')
        finally:
            page.close()
    browser.close()
