"""Standalone offline smoke test of the actual chart, journal and player saves."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', (root / 'game.html').read_text())

def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()

def run(browser, width):
    page = browser.new_page(viewport=dict(width=width, height=782), is_mobile=True,
                            has_touch=True, service_workers='block', locale='uk-UA')
    page.set_default_timeout(4000)
    page.route('**/*', serve)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('https://fixture.invalid/')
    page.evaluate("""()=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      L.value=1;motion=false;art=true
      Object.assign(s,{k:0,l:9,r:0,turns:20,g:82,zone:2,tickets:2,sex70:0,identityPending129:false,name70:'Лада'})
      openPage('travel')
    }""")
    def click(selector):
        page.locator(selector).click()
    def sea(name):
        click('[data-sea138="'+name+'"]')
    def snap(name):
        if os.getenv('ATLAS_SHOTS'):
            page.screenshot(path=os.environ['ATLAS_SHOTS']+'/'+name+str(width)+'.png')
    def fit():
        assert page.evaluate("""()=>[...document.querySelectorAll('dialog[open], .sea138, .worldChart139, .coast139, .region138')].every(el=>el.scrollWidth<=el.clientWidth+1)&&document.documentElement.scrollWidth<=innerWidth""")
    def world():
        if not page.locator('[data-id=voyage139]').is_visible():
            click('[data-id=ocean138]')
        page.locator('.worldChart139').wait_for()
    def check_course(selected=None, ship=None):
        # Read both the selected button and the actual SVG. A caption alone
        # cannot tell us whether another course was drawn over the preview.
        chart = page.locator('.worldChart139')
        state = chart.evaluate("""map=>({
          pressed:[...map.querySelectorAll('[data-overseas139][aria-pressed=true]')].map(b=>+b.dataset.overseas139),
          courses:[...map.querySelectorAll('[data-course139]')].map(g=>+g.dataset.course139),
          paths:[...new Set([...map.querySelectorAll('svg path')].map(p=>seaway139.indexOf(p.getAttribute('d'))).filter(i=>i>=0))],
          ships:[...map.querySelectorAll('[data-ship-port139]')].map(g=>+g.dataset.shipPort139),
          berth:s.fleet138?.dest??-1
        })""")
        routes = [] if selected is None else [selected]
        assert state['pressed']==state['courses']==state['paths']==routes, (selected, state)
        assert state['ships']==([] if ship is None else [ship]), (ship, state)
        assert state['berth']==(-1 if ship is None else ship), (ship, state)
    def launch(route=None):
        world()
        if route is not None:
            click(f'[data-overseas139="{route}"]')
        click('[data-id=voyage139]')
        page.locator('dialog[open] .sea138').wait_for()
        fit()
    snap('map')
    click('[data-pin129="0"]')
    click('[data-id=region138]')
    assert page.locator('[data-province138]').count()==3
    snap('provinces')
    click('[data-id=continent139]')
    world()
    check_course()
    launch()
    assert not page.locator('[data-sea138=sail]').count()
    sea('route4')
    assert '200' in page.locator('.sea138 section').inner_text()
    snap('locked')
    click('.seaClose138')
    page.evaluate("s.k=1;render()")
    launch(0)
    snap('routes')
    sea('sail')
    snap('away')
    sea('site0')
    sea('answer1')
    assert page.locator('[data-sea138=answer1]').is_disabled()
    sea('answer0')
    assert 'Перламутровий ключ' in page.locator('.sea138 section').inner_text()
    sea('trade')
    assert page.evaluate('s.fleet138.marks')==4
    page.reload()
    page.evaluate("()=>{for(const d of document.querySelectorAll('dialog'))d.close();openPage('travel')}")
    # A different preview must not replace the actual voyage after reloading.
    launch(3)
    assert 'Перламутровий ключ' in page.locator('.sea138 section').inner_text()
    assert not page.locator('[data-sea138=trade]').count()
    sea('return')
    sea('upgrade')
    assert page.evaluate('s.fleet138.ship')==1
    sea('sail')
    sea('site1')
    sea('answer1')
    assert not page.locator('[data-sea138=trade]').count()
    sea('return')
    click('.seaClose138')
    assert page.evaluate('[s.zone,s.g,s.turns,s.tickets]')==[2,82,20,2]
    # Preview a different coast while away, then tap the actual ship to
    # resume. Exercise every berth, including those beside the map edges.
    page.evaluate("s.k=200;render()")
    world()
    for port in range(5):
        page.locator(f'[data-overseas139="{port}"]').tap()
        check_course(port)
        launch()
        sea('sail')
        page.locator('[data-sea138=site0]').wait_for()
        click('.seaClose138')
        check_course(port, port)
        marker = page.locator('[data-ship-port139]')
        berth = marker.get_attribute('transform')
        preview = (port+1)%5
        page.locator(f'[data-overseas139="{preview}"]').tap()
        check_course(preview, port)
        assert marker.get_attribute('transform')==berth, port
        marker.tap()
        check_course(port, port)
        launch()
        page.locator(f'[data-coast139="{port}"] [data-sea138=site0]').wait_for()
        sea('return')
        page.locator('[data-sea138=sail]').wait_for()
        click('.seaClose138')
        assert not marker.count() and page.evaluate('s.fleet138.dest')==-1
    # Validate every destination and all replies including the text-only layout.
    result = page.evaluate("""async()=>{
      art=false;s.k=200;openPage('travel')
      const press=id=>{
        const b=document.querySelector('dialog[open] [data-sea138="'+id+'"]')
        if(!b||b.disabled)throw Error(id)
        b.click()
      }
      if(!document.querySelector('[data-id=voyage139]')?.offsetWidth)document.querySelector('[data-id=ocean138]').click()
      document.querySelector('[data-id=voyage139]').click()
      for(let i=0;i<5;i++)for(let j=0;j<3;j++){
       press('route'+i);press('sail');await Promise.resolve()
       press('site'+j);press('answer'+answers138[i*3+j]);await Promise.resolve()
       if(!document.querySelector('dialog[open] .sea138 section').innerText.includes(offshore138()[i][3+j][4]))throw Error('missing item')
       press('return');await Promise.resolve()
      }
      return [s.fleet138.ports,s.fleet138.finds,s.fleet138.dest,s.zone,s.g,s.turns,s.tickets]
    }""")
    assert result==[31,32767,-1,2,82,20,2], result
    fit()
    assert not errors, errors
    page.close()
    print('PASS',width,'no default route, 5 course previews and ship returns, logbook, thresholds, 15 encounters, trade cap, reload, shipyard and unchanged travel costs')

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    for width in [320,390]:
        run(browser,width)
    browser.close()
