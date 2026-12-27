"""Exercise the actual mobile reliquary in an isolated guest profile."""
import os,re
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
source=Path(os.environ.get('DRACONIA_HTML', root/'game.html'))
html=re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source.read_text())
origin='https://fixture.invalid/'
def serve(route):
    url=route.request.url
    if url==origin:
        return route.fulfill(body=html,content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)',url):
        return route.fulfill(path=root/'assets'/url.split('/')[-1])
    route.abort()

def check(browser,w,h):
    p=browser.new_page(viewport={'width':w,'height':h},locale='uk-UA',is_mobile=True,has_touch=True,service_workers='block')
    p.route('**/*',serve)
    p.set_default_timeout(3500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(origin)
    ev=p.evaluate
    ev("""()=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      L.value=1;motion=false;art=true
      Object.assign(s,{name70:'Лада',k:200,l:12,r:0,c:0,zone:0,g:50000,identityPending129:false,sex70:0,kit180:[1,2,3,4,5,6]})
      for(const id of [0,1,2,3,4,5,6,7,11,11,11,11,11])award140(id)
      openPage('hero')
    }""")
    def shot(name):
        if w==390 and os.environ.get('VAULT_PREVIEW'):
            p.screenshot(path=os.environ['VAULT_PREVIEW']+'/'+name+'.png')
    def audit():
        assert not errors,errors
        assert ev("""()=>{const d=$('vault140'),b=d.querySelector('.pageJ140')
          return d.open&&d.scrollWidth<=d.clientWidth+2&&b.scrollWidth<=b.clientWidth+2&&!/undefined|NaN|null/.test(b.innerText)}""")
    def tap(sel):
        p.locator('#vault140 '+sel).first.tap()
        audit()
    def consume(op):
        tap(f'[data-confirm142="{op}"]')
        tap(f'[data-op="{op}"]')
    p.locator('[data-jewel-slot140="3"]').tap()
    audit()
    shot('j-slot')
    tap('[data-item="11"]')
    tap('[data-op="wear"]')
    assert ev('[equipped140(3),level140(11),level140(99)]')==[11,1,4]
    consume('raise')
    assert ev('[level140(11),level140(99),s.g]')==[2,4,49505]
    shot('j-ring')
    for i in range(4):consume('dust')
    assert ev('[s.jewels140.dust,own140(11),level140(11)]')==[4,True,2]
    tap('[data-tab="sets"]')
    shot('j-sets')
    tap('[data-set="0"]')
    tap('[data-op="outfit"]')
    assert ev('setLevels140()[0]')==8
    tap('[data-tab="bag"]')
    shot('j-bag')
    tap('[data-tab="relics"]')
    p.locator('#vault140 .skyCard140').first.wait_for()
    shot('j-relics')
    p.locator('#vault140 header button').tap()
    shot('j-hero')
    ev("openPage('forge')")
    p.locator('#actions .linkJ140').tap()
    tap('[data-item="8"]')
    consume('make')
    assert ev('[s.jewels140.dust,own140(8)]')==[0,True]
    p.locator('#vault140 header button').tap()
    ev("openPage('tavern')")
    assert ev("!!document.querySelector('#actions .linkJ140')")
    ev("document.querySelector('#actions .linkJ140').click()")
    consume('deal')
    assert ev('own140(merchant140())&&s.jewels140.merchant===s.day')
    p.locator('#vault140 header button').tap()
    ev("openPage('bag')")
    p.locator('#actions .linkJ140').tap()
    tap('[data-slot="3"]')
    tap('[data-item="99"]')
    tap('[data-op="wear"]')
    assert ev('[equipped140(3),level140(11),level140(99)]')==[99,2,4]
    p.locator('#vault140 header button').tap()
    for i in range(5):
        ev("v=>{L.value=String(v);art=!!v;openReliquary140()}",i)
        audit()
        tap('[data-tab="sets"]')
        tap('[data-set="11"]')
        tap('[data-item="95"]')
        p.locator('#vault140 header button').tap()
    p.reload()
    assert ev('[equipped140(3),level140(11),level140(99),s.jewels140.dust]')==[99,2,4,0]
    assert not errors,errors
    p.close()
    print('PASS',w,h,'equip, individual upgrade, duplicates, outfit, craft, merchant, 5 languages')
with sync_playwright() as tools:
    b=tools.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
    for wh in [(390,844),(320,655),(768,940)]:check(b,*wh)
    b.close()

