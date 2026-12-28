"""Offline regressions for dungeon results, battle labels, death scenes and atlas layouts."""
from datetime import datetime, timezone
import os
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.environ.get('DRACONIA_HTML', root / 'game.html'))
origin = 'https://world.invalid/'
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source.read_text())


def serve(route):
    url = route.request.url
    if url == origin:
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://world\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


def check_combat(page):
    page.evaluate("""()=>{
      for(const d of document.querySelectorAll('dialog[open]'))d.close()
      L.value=1;motion=false;art=true;Math.random=()=>.5
      Object.assign(s,{identityPending129:false,sex70:0,k:200,l:12,peak:12,r:0,c:0,
        zone:0,g:5000,turns:30,tickets:2,m:1,visited:[0],e:null,dead:false})
      s.h=max();openPage('wild')
    }""")
    for name in ('Бронзовий жук', 'Печерний пацюк'):
        page.locator('[data-id=dungeon]').tap()
        assert page.locator('#title').inner_text() == name
        assert name in page.locator('.vitals143').inner_text()
        assert page.locator('#notice progress').get_attribute('aria-label') == name + ' HP'
        page.evaluate('()=>{s.e.h=1;render()}')
        page.locator('[data-id=attack]').tap()
        assert page.evaluate('!s.e&&!s.dead')
        assert page.locator('#title').inner_text() == name
    # Repeat a hidden passage result in all five languages, then check old and new encounters.
    page.evaluate("""()=>{
      for(let lang=0;lang<5;lang++){
        L.value=lang
        for(let z=0;z<5;z++){
          Object.assign(s,{e:null,msg:'victory',lastEnemy:'ogre',lastPassage:1,lastDen:passageArt[z][1]})
          render()
          if($('title').textContent!==passageName('archons',z))throw Error('Hidden passage '+lang+'/'+z)
        }
        for(const modern of [false,true]){
          s.e={type:'wolf',h:240,full:240};s.h=8;s.m=1;s.guard=0
          if(modern)Object.assign(s.e,{round115:0,balance141:1})
          render()
          const labels=document.querySelectorAll('.vitals143>span')
          if(labels.length!==2||!labels[0].innerText.includes(t('wolf'))||
             !labels[0].innerText.includes('240/240')||!labels[1].innerText.includes('1/3')||
             lang===1&&!labels[1].innerText.includes('Твоя мана'))throw Error('Vitals '+lang)
        }
      }
      Object.assign(s,{e:null,place:'wild',k:49,zone:4,l:15,h:1,m:2})
      spawn(true);s.e.wait=0;render()
      if(!document.querySelector('#notice .vitals143')||!document.querySelector('#notice progress'))
        throw Error('Dragon warning erased the status row')
    }""")
    print('PASS dungeon victories, hidden passages, dragon and wolf vitals')


def check_afterlife(page):
    scenes = page.evaluate("""()=>{
      L.value=1
      const wall=()=>getComputedStyle(document.body,'::before')
      Object.assign(s,{e:null,place:'wild',msg:'dead',h:0,dead:true,sp:0})
      render();const ferry=[wall().backgroundImage,wall().backgroundPosition]
      s.sp=3;render();const gate=[wall().backgroundImage,wall().backgroundPosition]
      s.dead=false;s.h=max();openPage('square')
      return [ferry,gate,wall().backgroundImage]
    }""")
    ferry, gate, town = scenes
    assert 'd04809f9' in ferry[0] and 'd04809f9' in gate[0] and ferry[1] != gate[1]
    assert 'd04809f9' not in town and 'dabe9dce' in town
    print('PASS ferryman, gate and restored town background')


def check_atlas(page):
    page.evaluate("""()=>{
      Object.assign(s,{k:200,zone:0,l:15,tickets:1,turns:15})
      for(let z=0;z<5;z++){
        s.zone=z;openPage('travel')
        if(!document.querySelector('.plan').innerText.includes(t('leisure')+' · '+hallName121(z)))
          throw Error('Wrong map hint for '+z)
        openPage('leisure')
        if(!$('actions').innerText.includes(hallName121(z)))throw Error('Missing service '+z)
      }
      openPage('travel')
      $('pin79').hidden=false;$('pin79').textContent='✓ Героя збережено'
    }""")
    for w,h in [(550,320),(740,350),(844,390),(960,540)]:
        page.set_viewport_size(dict(width=w,height=h))
        for key, selector in [('continent139','#continent139'), ('ocean138','.worldChart139'),
                              ('region138','.region138map')]:
            page.locator('[data-id='+key+']').tap()
            board = page.locator(selector)
            for offset in (0,9999):
                page.evaluate('offset=>scrollTo(0,offset)',offset)
                assert board.evaluate("""el=>{
                  const r=el.getBoundingClientRect(), controls=document.querySelector('.scales139')
                  return r.width>=235&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&
                    r.right<=controls.getBoundingClientRect().left&&Math.abs(r.width-r.height)<1&&
                    document.documentElement.scrollWidth<=innerWidth+1&&
                    [...el.querySelectorAll('button span')].every(label=>{
                      const a=label.getBoundingClientRect(),button=label.closest('button')
                      return a.x>=r.x&&a.right<=r.right&&a.y>=r.y&&a.bottom<=r.bottom&&
                        button.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))
                    })
                }"""), (w, h, key, offset)
    # In very narrow landscape windows the navigation scrolls out of the way.
    page.set_viewport_size(dict(width=480,height=320))
    for key, selector in [('continent139','#continent139'), ('ocean138','.worldChart139'),
                          ('region138','.region138map')]:
        page.locator('[data-id='+key+']').tap()
        board = page.locator(selector)
        assert board.evaluate("""el=>{
          el.scrollIntoView({block:'center',behavior:'instant'})
          const r=el.getBoundingClientRect()
          return r.top>=0&&r.bottom<=innerHeight+1&&[...el.querySelectorAll('button')].every(b=>{
            const a=b.getBoundingClientRect()
            return b.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))
          })
        }"""), key
    page.set_viewport_size(dict(width=360,height=760))
    assert page.locator('.region138map').evaluate("el=>getComputedStyle(el).position!=='fixed'")
    print('PASS five city services, landscape world, continent and province maps, portrait restore')


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                     args=['--no-sandbox','--disable-gpu'])
    page = browser.new_page(viewport=dict(width=360,height=740),is_mobile=True,has_touch=True,
                            locale='uk-UA',service_workers='block')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.clock.set_fixed_time(datetime(2026,12,27,10,tzinfo=timezone.utc))
    page.route('**/*',serve)
    page.goto(origin)
    check_combat(page)
    check_afterlife(page)
    check_atlas(page)
    assert not errors, errors
    browser.close()
