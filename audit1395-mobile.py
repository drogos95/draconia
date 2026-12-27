"""Exercise the actual mobile menus, timed refreshes and a local bank transfer offline."""
from datetime import datetime, timezone
import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.environ.get('DRACONIA_HTML', root / 'game.html'))
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source.read_text())


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        file = root / 'assets' / url.split('/')[-1]
        if file.is_file():
            return route.fulfill(path=file)
    return route.abort()


menus = r"""lang => {
  L.value=lang
  const pages=['square','hero','bag','crew','banking','forge','wild','leisure','tasks',
     'fair','tavern','estate','trade','adventures135','caravans135','market','yard','travel']
  let checks=0
  for(const pg of pages){
    openPage(pg)
    const tabs=Array.from($('sections119').children,b=>b.dataset.show119)
    for(const id of tabs.length?tabs:['']){
      // These two controls start actions instead of filtering the current menu.
      if(pg==='estate'&&(id==='lands'||id==='castle'))continue
      if(id)selectTab133(id)
      const at=lang+'/'+pg+'/'+id
      if(s.place!==pg||document.documentElement.scrollWidth>innerWidth+1)throw Error('layout '+at)
      if(id&&$('sections119').querySelector('[aria-pressed=true]')?.dataset.show119!==id)
        throw Error('tab '+at)
      if(/\b(?:undefined|NaN|null)\b|\[object Object\]/.test($('main64').innerText))
        throw Error('label '+at)
      for(const el of document.querySelectorAll('button,input')){
        const r=el.getBoundingClientRect()
        if(!r.width||!r.height)continue
        if(r.left < -1||r.right > innerWidth+1)throw Error('control '+at+' '+el.dataset.id)
        if(!(el.textContent.trim()||el.getAttribute('aria-label')))throw Error('unlabelled '+at)
      }
      checks++
    }
  }
  return checks
}"""


def exercise(browser, width, art):
    p = browser.new_page(viewport=dict(width=width, height=694), is_mobile=True,
                         has_touch=True, locale='uk-UA', service_workers='block')
    p.set_default_timeout(3000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.clock.set_fixed_time(datetime(2026, 12, 26, 10, tzinfo=timezone.utc))
    p.route('**/*', serve)
    p.goto('https://fixture.invalid/')
    p.evaluate("""graphics=>{
      for(const dialog of document.querySelectorAll('dialog'))dialog.close()
      motion=false;art=graphics
      Object.assign(s,{k:200,l:12,r:0,zone:0,turns:20,tickets:2,g:8234567,b:35000,
                       visited:[0],sex70:0,identityPending129:false,name70:'Лада'})
      openPage('square')
    }""", art)
    checks = sum(p.evaluate(menus, lang) for lang in range(5))
    # On an unchanged scene no data attribute should be written again.
    changes = p.evaluate("""()=>{
      L.value=1;openPage('square')
      const observer=new MutationObserver(()=>{})
      observer.observe($('banner'),{attributes:true})
      render()
      const writes=observer.takeRecords().map(r=>r.attributeName).filter(k=>k.startsWith('data-'))
      observer.disconnect()
      return writes
    }""")
    assert not changes, changes
    p.evaluate("""()=>{
      s.turnAt164=Date.now()-turnPeriod164+1000
      openPage('banking')
    }""")
    field = p.locator('#actions input[data-id=bankAmount130]')
    put = p.locator('#actions [data-id=bankPut130]')
    field.fill('123')
    field.evaluate('e=>e.setSelectionRange(1,2)')
    before = p.evaluate('[s.g,s.b,s.turns]')
    p.clock.set_fixed_time(datetime(2026, 12, 26, 10, 0, 2, tzinfo=timezone.utc))
    p.evaluate('tick()')
    assert field.evaluate('e=>[e.value,e===document.activeElement,e.selectionStart,e.selectionEnd]') == ['123', True, 1, 2]
    assert p.evaluate('[s.g,s.b,s.turns]') == [before[0], before[1], before[2]+15]
    assert put.is_enabled()
    put.tap()
    assert p.evaluate('[s.g,s.b]') == [before[0]-123, before[1]+123]
    assert field.input_value() == '' and put.is_disabled()
    field.fill('9999999999999999')
    field.blur()
    p.evaluate('refreshAt68=Date.now();tick()')
    assert field.input_value() == '9999999999999999' and put.is_disabled()
    assert field.evaluate('e=>e!==document.activeElement')
    p.evaluate("openPage('square');openPage('banking')")
    assert field.input_value() == ''
    assert not errors, errors
    print(f'{width}px, art={art}: {checks} menu views, 5 languages, scene attributes, timers and bank OK')
    p.close()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                 args=['--no-sandbox', '--disable-gpu'])
    exercise(browser, 320, True)
    exercise(browser, 412, False)
    browser.close()
