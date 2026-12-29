"""Offline regression for stable square, trade and tavern menus and forest access on refill."""
from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

fixture = runpy.run_path(str(Path(__file__).with_name('reliquary142-mobile.py')))
start = datetime(2026, 12, 26, 10, tzinfo=timezone.utc)
tiles = 'tavern trade leisure pastime yard wild estate'.split()

setup = """lang=>{
  for(const d of document.querySelectorAll('dialog[open]'))d.close()
  art=true;motion=false;guard79=null;L.value=String(lang)
  Object.assign(s,{identityPending129:false,sex70:1,name70:'Лада',k:35,l:1,r:0,c:0,zone:0,
    dead:false,e:null,room:'',jobs:0,peak:15,beacons:5,secret:-1,g:3198,
    lunchDay:-1,dealDay170:-1,turns:0,turnAt164:Date.now()-turnPeriod164+2000,tipsOff:false})
  s.h=max()
  openPage('square')
}"""

measure = """({ids,root,disabled})=>{
  const menu=$(root),base=menu.getBoundingClientRect(),rects={}
  for(const id of ids){
    const matches=menu.querySelectorAll('button[data-id="'+id+'"]'),el=matches[0]
    if(matches.length!==1||el.disabled!==disabled.includes(id)||(!el.disabled&&!el.onclick)||!el.innerText.trim())
      throw Error('Missing, repeated or incorrectly enabled tile: '+id)
    const r=el.getBoundingClientRect()
    if(!el.checkVisibility()||r.width<44||r.height<44||r.left<0||r.right>innerWidth+1)
      throw Error('Invisible or off-screen tile: '+id)
    rects[id]=[r.left-base.left,r.top-base.top,r.width,r.height,r.top+scrollY]
  }
  return rects
}"""


def exercise(browser, width, height, lang):
    errors = []
    if width < 800:
        p = fixture['open_game'](browser, width, height, errors)
    else:
        p = browser.new_page(viewport=dict(width=width, height=height), locale='uk-UA',
                             reduced_motion='reduce', service_workers='block')
        p.on('pageerror', lambda error: errors.append(str(error)))
        p.set_default_timeout(5000)
        p.route('**/*', fixture['serve'])
        p.clock.set_fixed_time(start)
        p.goto(fixture['origin'])
    ev = p.evaluate
    ev(setup, lang)
    case = (width, height, lang)
    wild = p.locator('#menu [data-id=wild]')
    forest = p.locator('#actions [data-id=forest]')

    def layout(ids, root='menu', disabled=()):
        return ev(measure, dict(ids=list(ids), root=root, disabled=list(disabled)))

    def compare(root='menu', disabled=()):
        now = layout(baseline, root, disabled)
        for key in baseline:
            assert max(abs(x-y) for x, y in zip(baseline[key], now[key])) <= 1, (
                case, ev('[s.turns,s.tipsOff]'), key, baseline[key], now[key])

    def advance(seconds):
        p.clock.set_fixed_time(start + timedelta(seconds=seconds))
        ev('tick()')

    def click(selector):
        target = p.locator(selector)
        if width < 800:
            target.tap()
        else:
            target.click()
        assert not errors, (case, errors)

    baseline = layout(tiles)
    for turns, tips_off in [(15, False), (15, True), (0, True), (0, False)]:
        ev('([n,off])=>{s.turns=n;s.tipsOff=off;render()}', [turns, tips_off])
        compare()
        if not turns:
            assert '00:00:02' in wild.inner_text(), (case, wild.inner_text())
        if not tips_off:
            for key in tiles:
                p.locator(f'#menu [data-id={key}]').click(trial=True)

    epoch = ev('render78')
    advance(1)
    assert ev('render78') == epoch and '00:00:01' in wild.inner_text(), case
    compare()
    advance(2)
    assert ev('s.turns') == 15, case
    compare()

    # The longer mentor hint must not push the outskirts down when training unlocks.
    ev("()=>{s.l=14;s.x=0;s.turns=0;s.h=max();s.lunchDay=s.day;s.tipsOff=false;render()}")
    baseline = layout(tiles)
    ev("()=>{s.x=need();render()}")
    assert ev("ready() && $('menu').querySelector('[data-id=yard]').dataset.suggest==='yes'"), case
    compare()
    ev("()=>{s.tipsOff=true;render()}")
    compare()

    # Open the depleted square again. Only the fight should be unavailable.
    ev(setup, lang)
    click('#menu [data-id=wild]')
    assert ev("s.place==='wild' && !s.turns && !commands79('actions').has('actions/forest/0')"), case
    assert forest.is_visible() and forest.is_disabled(), case
    market = '#actions [data-id=market]'
    assert '+5' in p.locator(market).inner_text(), case
    click(market)
    deal = '#actions [data-id^=deal170_0_]'
    assert ev("s.place==='market' && s.g===3198 && !s.turns"), case
    assert p.locator(deal).is_visible() and p.locator(deal).is_enabled(), case
    click('#back')
    assert ev("s.place==='wild'"), case
    click('#actions [data-id=tavern]')
    click('#actions [data-id=supper]')
    assert ev("s.turns===3 && s.lunchDay===s.day && s.g===3198"), case
    click('#back')
    assert ev("s.place==='wild'") and forest.is_enabled(), case

    # Waiting in the wilderness must work too, even after using the free meal.
    ev('()=>{s.turns=0;render()}')
    assert forest.is_visible() and forest.is_disabled(), case
    advance(4)
    assert ev("s.turns===15 && s.place==='wild' && commands79('actions').has('actions/forest/0')"), case
    assert forest.is_visible() and forest.is_enabled(), case

    if lang == 1:
        ev("()=>{s.load=null;openPage('trade')}")
        baseline = layout(['market', 'forge', 'banking'], 'actions')
        ev("()=>{s.load={from:0,day:s.day,cost:100};render()}")
        compare('actions')
        assert p.locator('#actions [data-id=cargo74]').is_visible(), case

        ev("()=>{s.load=null;s.h=max();s.m=3;s.turns=0;s.lunchDay=-1;openPage('tavern')}")
        assert not p.locator('#actions [data-id=pastime]').count()
        baseline = layout(['cheap', 'royal', 'supper'], 'actions', ['cheap', 'royal'])
        for turns in [15, 3, 0]:
            ev('n=>{s.turns=n;if(n===3)s.lunchDay=s.day;render()}', turns)
            compare('actions', ['cheap', 'royal', 'supper'])

    # Render the extra tiles seen by an online character, with a local callback.
    ev(setup, lang)
    ev("""()=>{
      guard79={rev:1}
      societyEntry127=tab=>{window.lastTab148=tab}
      render()
    }""")
    baseline = layout(tiles + ['clans132', 'adventures135', 'world135'])
    assert ev('''()=>{
      const y=document.querySelector('#menu [data-id=wild]').getBoundingClientRect()
      return $('menu').firstElementChild.dataset.group153==='adventure' &&
        y.bottom<=document.querySelector('footer').getBoundingClientRect().top &&
        y.top>=0 && (innerWidth>589 || $('banner').offsetWidth>=innerWidth-1) &&
        $('turnTimer164').hidden && $('menu').querySelectorAll('.timer148').length===1
    }'''),case
    for turns, tips_off in [(15, False), (15, True), (0, True), (0, False)]:
        ev('([n,off])=>{s.turns=n;s.tipsOff=off;render()}', [turns, tips_off])
        compare()
    assert '00:00:02' in wild.inner_text(), case
    click('#menu [data-id=clans132]')
    assert ev("window.lastTab148==='guild'"), case
    advance(6)
    assert ev('s.turns') == 15, case
    compare()
    assert not errors, (case, errors)
    p.close()
    print('PASS stable square, forest, lunch, market, refill, clan', case, flush=True)


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--no-sandbox', '--disable-gpu'])
        try:
            for language in range(5):
                exercise(browser, 320, 640, language)
            exercise(browser, 390, 844, 1)
            exercise(browser, 1280, 800, 1)
        finally:
            browser.close()
