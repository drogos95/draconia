"""Exercise the eight profile controls, vector icons and set effects offline."""
from datetime import datetime, timezone
import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright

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


def exercise(browser, width, height, reduced):
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=True,
                            has_touch=True, locale='uk-UA', service_workers='block',
                            reduced_motion='reduce' if reduced else 'no-preference')
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text)
            if msg.type == 'error' and 'attribute d' in msg.text else None)
    page.clock.set_fixed_time(datetime(2026,12,26,10,tzinfo=timezone.utc))
    page.route('**/*', serve)
    page.goto(origin)
    page.evaluate("""()=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      L.value=1;motion=true;art=true
      Object.assign(s,{k:200,l:12,r:0,c:0,zone:0,turns:20,tickets:2,g:82,visited:[0],beacons:5,
        sex70:0,identityPending129:false,name70:'Лада',familiar:0})
      openPage('hero')
      // Isolate the tap-to-open contract, keeping the actual state and render path.
      window.taps140=[]
      openReliquary140=slot=>window.taps140.push(slot)
    }""")
    slots = page.locator('.profile [data-jewel-slot140]')
    assert slots.count() == 8
    assert page.evaluate("""()=>{
      const holder=document.createElement('div')
      holder.innerHTML=Array.from({length:130},(_,id)=>icon140(id)).join('')
      const ids=[...holder.querySelectorAll('[id]')].map(el=>el.id)
      const icons=[...holder.children].map(el=>el.outerHTML.replace(/drj[0-9]+/g,'drj'))
      return new Set(icons).size===130 && new Set(ids).size===ids.length && holder.children.length===130 &&
        [...holder.children].every(el=>el.tagName==='svg'&&el.querySelector('path')) &&
        !icon140(130)&&!icon140(-1)
    }""")
    for n in range(9):
        page.evaluate("""n=>{
          const ids=Array.from({length:n},(_,i)=>56+i)
          s.jewels140={owned:ids,worn:Array.from({length:8},(_,i)=>ids[i]??-1)}
          initJewels140();render()
        }""", n)
        assert page.locator('.profile .railSlot140 svg.jewel140').count() == n
        facts = page.evaluate("""()=>{
          const stage=document.querySelector('.profile .stage72'),fx=stage.querySelector('.regaliaFx140')
          return [+stage.dataset.jewels140||0,!!fx,!!fx?.querySelector('i'),!!fx?.querySelector('svg'),
            !!fx?.getAnimations({subtree:true}).length]
        }""")
        assert facts == [n//2*2, n>=4, n>=6, n==8, n>=4 and not reduced], (n,facts)
    assert page.evaluate("""()=>{
      const scope=document.querySelector('.profile')
      const slots=[...scope.querySelectorAll('[data-jewel-slot140]')]
      const routed=new Set(commands79('actions').values())
      const ids=side=>slots.filter(el=>el.dataset.side===side).map(el=>el.dataset.jewelSlot140).join()
      return ids('left')==='0,3,1,2' && ids('right')==='5,4,6,7' &&
        slots.every(el=>!routed.has(el)&&el.getAttribute('aria-label').includes(name140(56+Number(el.dataset.jewelSlot140))))
    }""")
    for slot in range(8):
        page.locator(f'.profile [data-jewel-slot140="{slot}"]').tap()
    assert page.evaluate('window.taps140') == list(range(8))
    # All sets and six races, both sexes, including a companion and late-game silhouettes.
    issues = page.evaluate("""()=>{
      const bad=[]
      for(let set=0;set<12;set++){
        s.r=set%6;s.sex70=set>>2&1;s.c=set%3;s.familiar=set%7
        const ids=Array.from({length:8},(_,i)=>set*8+i)
        s.jewels140={owned:ids,worn:ids};initJewels140();render()
        const stage=document.querySelector('.profile .stage72'),r=stage.getBoundingClientRect()
        const boxes=[...stage.querySelectorAll('.railSlot140')].map(el=>el.getBoundingClientRect())
        const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
        const pet=stage.querySelector('.pal163')?.getBoundingClientRect()
        if(+stage.dataset.suite140!==set||!stage.querySelector('.regaliaFx140 svg')||boxes.length!==8)bad.push([set,'set'])
        if(document.documentElement.scrollWidth>innerWidth+1)bad.push([set,'overflow'])
        boxes.forEach((a,i)=>{
          if(a.left<r.left||a.right>r.right||a.top<r.top||a.bottom>r.bottom||a.width<43.9||a.height<43.9)bad.push([set,i,'bounds'])
          if(boxes.some((b,j)=>j!==i&&overlaps(a,b)))bad.push([set,i,'overlap'])
          if(pet&&overlaps(a,pet))bad.push([set,i,'pet'])
        })
      }
      return bad
    }""")
    assert not issues, issues
    page.evaluate('()=>{motion=false;render()}')
    assert not page.evaluate("document.querySelector('.regaliaFx140').getAnimations({subtree:true}).length")
    for lang in range(5):
        page.evaluate('lang=>{L.value=lang; art=false; render()}',lang)
        assert slots.count()==8 and slots.locator('svg').count()==0
        assert all(text.strip() for text in slots.all_inner_texts())
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    page.locator('.profile [data-jewel-slot140="7"]').tap()
    assert page.evaluate('taps140.at(-1)===7 && taps140.length===9')
    assert not errors, errors
    print(f'PASS {width}x{height} · reduced={reduced} · 130 icons, 8 controls, 12 sets, all thresholds, 5 languages',flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser=engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                       args=['--disable-gpu'])
        try:
            for size in ((320,640,False),(390,844,True),(412,915,False),(768,1024,False)):
                exercise(browser,*size)
        finally:
            browser.close()
