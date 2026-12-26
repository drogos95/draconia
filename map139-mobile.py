"""Offline mobile coverage of the world, continent and province maps."""
from datetime import datetime, timezone
import os
from pathlib import Path
import re

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', (root / 'game.html').read_text())
layers = ('ocean138', 'continent139', 'region138')


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


def exercise(page, art):
    # Avoid day rollover and ticket refills in the middle of a journey.
    page.clock.set_fixed_time(datetime(2026, 12, 26, 10, tzinfo=timezone.utc))
    page.goto('https://fixture.invalid/')
    lands, provinces, destinations = page.evaluate("""graphics=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      L.value=1; motion=false; art=graphics
      Object.assign(s,{k:200,l:13,r:0,zone:2,turns:20,tickets:1,g:82,visited:[2],
        roadCount:3,sex70:0,identityPending129:false,name70:'Лада'})
      openPage('travel')
      return [provinces138.map((_,z)=>land138(z)),
        provinces138.map((rows,z)=>rows.map((_,i)=>province138(z,i))),
        offshore138().map(r=>r[0])]
    }""", art)
    actions = page.locator('#actions')

    def button(key):
        return actions.locator(f'[data-id="{key}"]')

    def check_fit():
        issues = page.evaluate("""()=>{
          const nodes = document.querySelectorAll(
            'html,#actions,.atlas,.plan,.region138,.region138story,dialog[open],.sea138,#actions button')
          const issues = [...nodes].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
            .map(el=>[el.className||el.id||el.tagName,el.clientWidth,el.scrollWidth,el.innerText.slice(0,60)])
          for(const button of document.querySelectorAll('[data-pin129],[data-province138],[data-overseas139]')){
            if(!button.offsetWidth)continue
            const b=button.getBoundingClientRect()
            if(b.left < -1 || b.right > innerWidth+1)issues.push([button.innerText,b.left,b.right])
          }
          return issues
        }""")
        assert not issues, issues

    def verify_layer(active):
        for key in layers:
            expect(button(key)).to_be_visible()
            expect(button(key)).to_have_attribute('aria-pressed', str(key == active).lower())
            panel = page.locator('#' + button(key).get_attribute('aria-controls'))
            if key == active:
                expect(panel).to_be_visible()
            else:
                expect(panel).to_be_hidden()
        for key, attr, n in zip(layers, ('overseas139', 'pin129', 'province138'), (5, 5, 3)):
            expect(actions.locator(f'[data-{attr}]:visible')).to_have_count(n if key == active else 0)
        check_fit()

    def switch(key, keyboard=False):
        control = button(key)
        if keyboard:
            control.focus()
            control.press('Enter')
            expect(control).to_be_focused()
            expect(control).to_be_in_viewport()
            assert control.evaluate("""el=>{
              const b=el.getBoundingClientRect()
              return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
            }"""), f'{key} hidden behind header or navigation'
        else:
            control.tap()
        verify_layer(key)

    def travel_state():
        return page.evaluate('[s.place,s.zone,s.tickets,s.turns,s.g,s.visited,s.fleet138??null]')

    def check_province(zone, index):
        selected = actions.locator('[data-province138][aria-pressed=true]')
        expect(selected).to_have_count(1)
        expect(selected).to_have_attribute('data-province138', str(index))
        expect(actions.locator('.region138story')).to_contain_text(provinces[zone][index])

    verify_layer('continent139')
    before = travel_state()
    assert len(set(sum(provinces, []))) == 15
    if art:
        chart = actions.locator('#continent139')
        expect(chart.locator('[data-land139]')).to_have_count(5)
        # Start partially scrolled. Selecting a route must neither reset the scroll
        # position nor pull the departure button into view on the next frame.
        page.evaluate('scrollTo(0, 48)')
        bounds = chart.bounding_box()
        assert page.evaluate('scrollY') > 0
        # Fixed points on the painted land, deliberately outside the capital buttons.
        for zone, (u, v) in enumerate(((.50, .64), (.14, .68), (.72, .83), (.28, .11), (.88, .60))):
            x = round(bounds['x'] + u * bounds['width'])
            y = round(bounds['y'] + v * bounds['height'])
            hit = page.evaluate('([x,y])=>document.elementFromPoint(x,y)?.dataset.land139', [x, y])
            assert hit == str(zone), (zone, x, y, hit)
            page.touchscreen.tap(x, y)
            expect(chart.locator('[aria-pressed=true]')).to_have_attribute('data-pin129', str(zone))
            page.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))')
            assert chart.bounding_box() == bounds, (zone, bounds, chart.bounding_box())
            assert travel_state() == before
            # Include projecting labels, since these are part of the tap target too.
            collisions = chart.evaluate("""chart=>{
              const pins=[...chart.querySelectorAll('[data-pin129]')]
              const boxes=pins.map(pin=>[pin,pin.querySelector('span')].map(el=>el.getBoundingClientRect()))
              const overlaps=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom
              const issues=[]
              boxes.forEach(([button,label],i)=>{
                if(button.height<44||button.width<44)issues.push([i,'small target'])
                for(const b of [button,label]){
                  if(!pins[i].contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
                    issues.push([i,'obscured'])
                  for(let j=0;j<i;j++)if(boxes[j].some(a=>overlaps(a,b)))issues.push([i,j])
                }
              })
              return issues
            }""")
            assert not collisions, (zone, collisions)
        page.evaluate('scrollTo(0, 0)')

    for zone, names in enumerate(provinces):
        pin = actions.locator(f'[data-pin129="{zone}"]')
        expect(pin).to_have_accessible_name(re.compile(re.escape(lands[zone])))
        pin.tap()
        expect(pin).to_have_attribute('aria-pressed', 'true')
        if zone != 2:
            expect(button('depart')).to_be_visible()
            expect(actions.locator('.plan')).to_contain_text('1 квиток')
        else:
            expect(button('depart')).to_be_hidden()
        switch('region138', keyboard=zone == 0)
        check_province(zone, 0)
        for index, name in enumerate(names):
            province = actions.locator(f'[data-province138="{index}"]')
            province.tap()
            check_province(zone, index)
            expect(actions.locator('.region138story')).to_contain_text('Ресурс')
            assert travel_state() == before, (zone, name, travel_state())
            check_fit()
        if art:
            # Touch bare territory near the outer corners, away from the labels.
            for i in range(3):
                parcel = actions.locator(f'[data-parcel139="{i}"]')
                bounds = parcel.bounding_box()
                parcel.tap(position=dict(x=bounds['width']-14 if i == 1 else 14,
                                         y=bounds['height']-14 if i == 2 else 14))
                expect(actions.locator('.region138map')).to_have_attribute('data-selected139', str(i))
                assert travel_state() == before
        if zone == 1:
            button('road139').tap()
            verify_layer('continent139')
        else:
            switch('continent139', keyboard=zone == 0)
        expect(pin).to_have_attribute('aria-pressed', 'true')

    # Selecting the same land twice zooms in. Back restores its route.
    actions.locator('[data-pin129="4"]').tap()
    verify_layer('region138')
    check_province(4, 2)
    page.evaluate('render()')
    verify_layer('region138')
    check_province(4, 2)
    page.evaluate("followPage('wild')")
    assert page.evaluate('s.place') == 'wild'
    page.locator('#back').tap()
    verify_layer('region138')
    check_province(4, 2)
    page.locator('#back').tap()
    verify_layer('continent139')
    expect(actions.locator('[data-pin129="4"]')).to_have_attribute('aria-pressed', 'true')
    expect(button('depart')).to_be_visible()
    # Changing land clears the previous preview even without opening the new one.
    actions.locator('[data-pin129="0"]').tap()
    actions.locator('[data-pin129="4"]').tap()
    switch('region138')
    check_province(4, 0)
    switch('continent139')
    assert travel_state() == before

    switch('ocean138', keyboard=True)
    expect(button('home139')).to_be_visible()
    for index, name in enumerate(destinations):
        dest = actions.locator(f'[data-overseas139="{index}"]')
        dest.tap()
        expect(dest).to_have_attribute('aria-pressed', 'true')
        expect(actions.locator('[data-overseas139][aria-pressed=true]')).to_have_count(1)
        expect(actions.locator('.route139')).to_contain_text(name)
        check_fit()
        if index == 0:
            button('voyage139').focus()
            button('voyage139').press('Enter')
        else:
            button('voyage139').tap()
        expect(page.locator(f'[data-sea138="route{index}"]')).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('.sea138 section')).to_contain_text(name)
        if art:
            expect(page.locator(f'.coast139[data-coast139="{index}"] .mapPin')).to_have_count(3)
        check_fit()
        if index == 0:
            page.keyboard.press('Escape')
            expect(button('voyage139')).to_be_focused()
        else:
            page.locator('.seaClose138').tap()
        expect(dest).to_have_attribute('aria-pressed', 'true')
        assert travel_state() == before, travel_state()
    button('home139').tap()
    verify_layer('continent139')

    def journey(zone, fare, tickets, turns):
        actions.locator(f'[data-pin129="{zone}"]').tap()
        if fare:
            expect(actions.locator('.plan')).to_contain_text(fare)
        button('depart').tap()
        page.wait_for_function('()=>s.place==="square"')
        assert travel_state()[:5] == ['square', zone, tickets, turns, 82], travel_state()
        assert zone in travel_state()[5]
        page.locator('footer [data-id=travel]').tap()
        verify_layer('continent139')

    journey(1, '1 квиток', 0, 20)
    journey(2, '1 хід', 0, 19)
    page.evaluate('()=>{s.charter78=1; s.seal78=s.k; s.turns=0; render()}')
    journey(3, None, 0, 0)
    assert page.evaluate('s.freeRoad78===s.k')
    actions.locator('[data-pin129="4"]').tap()
    expect(button('depart')).to_be_hidden()
    switch('region138')
    actions.locator('[data-province138="2"]').tap()
    assert travel_state()[:5] == ['travel', 3, 0, 0, 82]


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    for width, art in ((320, True), (390, True), (320, False)):
        page = browser.new_page(viewport=dict(width=width, height=760), is_mobile=True,
                                has_touch=True, service_workers='block', locale='uk-UA')
        page.set_default_timeout(4000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', serve)
        try:
            exercise(page, art)
            assert not errors, errors
            print('PASS', width, 'graphics' if art else 'text', 'map layers, 15 provinces, 5 destinations, focus and fares')
        finally:
            page.close()
    browser.close()
