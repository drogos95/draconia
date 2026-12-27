"""Offline browser regression for the reported 1.39.3 mobile problems."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.environ.get('DRACONIA_HTML', root / 'game.html'))
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source.read_text())

def serve(route):
    if route.request.url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    p = root / 'assets' / route.request.url.split('/')[-1]
    if route.request.url.startswith('https://fixture.invalid/assets/') and p.is_file():
        return route.fulfill(path=p)
    return route.abort()

def exercise(browser, width, height):
    page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=True,
                            has_touch=True, reduced_motion='no-preference', service_workers='block')
    page.set_default_timeout(4800)
    page.route('**/*', serve)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('https://fixture.invalid/')
    page.evaluate("""() => {
        L.value=1; motion=true; art=true;
        Object.assign(s,{k:1,l:13,peak:13,sex70:0,zone:0,home:0,r:0,c:0,beacons:5,age65:1,turns:45,tickets:3,
            g:10000,p:15,e:null,identityPending129:false,name70:'Лада',tipsOff:false})
        s.h=max(); for(const d of document.querySelectorAll('dialog'))d.close()
        openPage('travel')
    }""")
    checks = {}
    checks['map badge'] = page.evaluate("""() => {
        const el=document.querySelector('[data-pin129="0"]');
        return !el.querySelector('.watchStar130')&&getComputedStyle(el.querySelector('span'),'::after').content==='none'
    }""")
    checks['map remains usable'] = page.evaluate("document.querySelector('[data-pin129=\"0\"]').classList.contains('current')")
    checks['map event described'] = 'Попіл' in page.locator('.news1394').inner_text()
    if os.environ.get('DRACONIA_SCREENSHOTS'):
        page.locator('#continent139').screenshot(path=f'/tmp/draconia-map-{width}.png')
    page.locator('[data-id=ocean138]').tap()
    checks['underworld art'] = page.evaluate("""() => {
        const el=document.querySelector('[data-overseas139="2"]'),p=getComputedStyle(el,'::before');
        return p.backgroundImage.includes('5547a329')&&p.filter.includes('hue-rotate')&&!p.filter.includes('sepia')&&p.maskImage.includes('radial-gradient')
    }""")
    if os.environ.get('DRACONIA_SCREENSHOTS'):
        page.locator('.worldChart139').screenshot(path=f'/tmp/draconia-world-{width}.png')
    page.evaluate("""()=>{s.load={from:1,day:s.day,cost:16};openPage('trade')}""")
    page.locator('#actions [data-id=market]').tap()
    checks['market first purchases'] = page.locator('[data-show119=main][aria-pressed=true]').count()==1
    page.locator('[data-show119=trade]').tap()
    checks['manual trade'] = page.locator('[data-show119=trade][aria-pressed=true]').count()==1
    # Full rerender from a timer retains the current selection; a fresh entry does not.
    page.evaluate('render()')
    checks['trade retained on render'] = page.locator('[data-show119=trade][aria-pressed=true]').count()==1
    page.evaluate("openPage('trade')")
    page.locator('#actions [data-id=market]').tap()
    checks['market reentry purchases'] = page.locator('[data-show119=main][aria-pressed=true]').count()==1
    page.evaluate("openPage('trade')")
    page.locator('#actions [data-id=cargo74]').tap()
    checks['explicit cargo opens trade'] = page.locator('[data-show119=trade][aria-pressed=true]').count()==1
    page.evaluate("""()=>{delete s.load; s.l=2;s.x=need();s.zone=s.home;openPage('yard')}""")
    checks['mentor name'] = page.locator('#actions [data-id=duel]').inner_text().find('Ейра')!=-1
    page.evaluate("""()=>{Object.assign(s,{k:7,l:15,zone:4,turns:45,guard:0,m:1,tipsOff:false});
        s.h=max();go('wild');spawn(true);s.e.wait=0;s.e.wave=2;s.e.h=Math.floor(s.e.full*.66);render()
    }""")
    checks['cover readable'] = page.evaluate("""() => {
        const el=document.querySelector('[data-id=cover78]');
        if(!el || !el.classList.contains('on'))return false;
        const css=getComputedStyle(el)
        const luminance=rgb=>rgb.match(/[0-9.]+/g).slice(0,3).reduce((sum,v,i)=>{
            const t=Number(v)/255
            return sum+[.2126,.7152,.0722][i]*(t<=.04045?t/12.92:((t+.055)/1.055)**2.4)
        },0)
        const ratio=(luminance(css.color)+.05)/(luminance(css.backgroundColor)+.05)
        return css.backgroundImage==='none'&&Number(css.opacity)===1&&ratio>=4.5
    }""")
    if os.environ.get('DRACONIA_SCREENSHOTS'):
        page.locator('[data-id=cover78]').scroll_into_view_if_needed()
        page.screenshot(path=f'/tmp/draconia-cover-{width}.png')
    # Scroll so the opponent portrait is behind the sticky header before attacking.
    page.locator('#actions [data-id=attack]').scroll_into_view_if_needed()
    page.evaluate("scrollTo(0,document.querySelector('#notice').offsetTop)")
    page.locator('#actions [data-id=attack]').click()
    checks['visible combat FX'] = page.evaluate("""() => {
        const el=document.querySelector('#combatFx1394');
        if(!el||!el.querySelector('i'))return false;
        const a=el.getBoundingClientRect(),header=document.querySelector('header').getBoundingClientRect();
        return a.height>0&&a.top>=header.bottom-1&&a.bottom<=innerHeight+1&&getComputedStyle(el).position==='fixed'
    }""")
    checks['fx survives render'] = page.evaluate("""()=>{render();return !!document.querySelector('#combatFx1394 i')}""")
    if os.environ.get('DRACONIA_SCREENSHOTS'):
        page.wait_for_timeout(145)  # Capture a visible frame of the attack.
        page.screenshot(path=f'/tmp/draconia-combat-{width}.png')
    page.evaluate("motion=false;render()")
    checks['motion opt out'] = page.evaluate("!document.querySelector('#combatFx1394 i')")
    checks['no JS errors'] = not errors
    print(width,height,checks,'errors:',errors,flush=True)
    page.close()
    return all(checks.values())

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
    results=[exercise(browser,*size) for size in [(360,740),(390,844),(412,915)]]
    browser.close()
    assert all(results)
