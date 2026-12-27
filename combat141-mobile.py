"""Offline Chromium regression for 1.41 combat warnings and shield forecasts.

Run with python combat141-mobile.py. CHROMIUM or CHROMIUM_BIN selects a browser,
DRACONIA_HTML selects an alternate build and BATTLE_SHOTS enables screenshots.
"""
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.getenv('DRACONIA_HTML', root / 'game.html')).read_text(encoding='utf-8')
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source)
origin = 'https://combat141.invalid/'


def serve(route):
    url = route.request.url
    if url == origin:
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://combat141\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        asset = root / 'assets' / url.split('/')[-1]
        if asset.is_file():
            return route.fulfill(path=asset)
    return route.abort()


# Use the actual combat code and controls. Set HP from the current counter
# calculation, so the fixture also works after tuning enemy damage.
encounter = r"""([language,kind])=>{
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 L.value=language;motion=false;art=kind!=='plain';journal=[];guard79=null
 Object.assign(s,{identityPending129:false,sex70:1,place:'wild',c:1,k:1,peak:7,l:7,
  w:1,a:1,r:0,zone:1,tipsOff:kind==='plain',dead:false,g:10,h:8,p:1,m:1,
  guard:0,room:'',reprieve:false,e:{type:'wolf',h:240,full:240,style78:2,round115:0,balance141:1}})
 if(kind==='dragon'){
  Object.assign(s,{k:49,l:15,peak:15,zone:4,turns:5,m:2,h:1,e:null})
  spawn(true);s.e.wait=0;s.e.technique=1
 }else if(kind==='legacy')delete s.e.balance141
 else if(kind==='plain')s.h=forecast115(false).hi
 else s.h=prepared141('shield',()=>forecast115(false)).hi+1
 render()
 scrollTo(0,0)
}"""

check = r"""kind=>{
 const buttons=[...document.querySelectorAll('#actions button[data-id]')].filter(b=>b.offsetWidth)
 const find=id=>buttons.find(b=>b.dataset.id===id)
 const fail=message=>{throw Error(message)}
 const nodes=[...buttons,$('notice'),...document.querySelectorAll('#actions .reply115,#notice .tempo115,#notice .exposed141')]
 for(const el of nodes){
  const r=el.getBoundingClientRect()
  if(el.offsetWidth&&(r.left < -1 || r.right>innerWidth+1 || el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2))
   fail('Clipped '+el.textContent)
 }
 for(const [i,a] of buttons.entries()){
  const x=a.getBoundingClientRect()
  for(const b of buttons.slice(i+1)){
   const y=b.getBoundingClientRect()
   if(Math.min(x.right,y.right)>Math.max(x.left,y.left)+1&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+1)
    fail('Overlap '+a.dataset.id+' / '+b.dataset.id)
  }
 }
 const forecast=find('shield').querySelector('.reply115')
 if(kind==='legacy'){
  if(forecast)fail('New shield preview in a saved fight')
  return
 }
 const moves=buttons.filter(b=>b.dataset.suggest==='yes')
 if(moves.length!==(s.tipsOff?0:1)||moves.some(b=>b.disabled))fail('Invalid suggested control')
 const attack=find('attack').querySelector('.reply115')
 const normal=text=>text.replaceAll('\u2060','').replaceAll('\u00a0',' ')
 const range=r=>r.lo+(r.hi===r.lo?'':'–'+r.hi)+' HP'
 const danger=forecast115(false),guarded=prepared141('shield',()=>forecast115(false))
 const label=(danger.fatal?['Смерть','Загибель','Fatal','Śmierć','Tödlich']:
  ['Риск гибели','Ризик загибелі','May be fatal','Ryzyko śmierci','Lebensgefahr'])[+L.value]
 if(!attack?.offsetWidth||attack.dataset.safety!=='danger'||!attack.textContent.includes(label)||
    !normal(attack.textContent).includes(range(danger)))fail('Missing risk label or counter range')
 if(!forecast?.offsetWidth||!normal(forecast.textContent).includes(range(guarded)))fail('Wrong shield preview')
 for(const line of [attack,forecast]){
  const text=line.firstChild
  const hp=text.data.match(/\d+(?:\u2060?–\u2060?\d+)?[ \u00a0]HP/)
  if(!hp)fail('Missing HP range')
  const bounds=document.createRange()
  bounds.setStart(text,hp.index);bounds.setEnd(text,hp.index+hp[0].length)
  if(bounds.getClientRects().length!==1)fail('HP range wraps across lines')
 }
 if(kind==='plain'&&(!danger.lethal||danger.fatal))fail('Expected a possible but uncertain defeat')
 if(kind==='wolf'&&moves[0].dataset.id!=='shield')fail('Safe shield not suggested')
 if(kind==='dragon'&&!find('cover78'))fail('Missing cover on breath')
 return [guarded.lo,guarded.hi]
}"""


def run(browser):
    page = browser.new_page(is_mobile=True, has_touch=True, service_workers='block')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', serve)
    page.set_default_timeout(5000)
    page.goto(origin)
    shots = os.getenv('BATTLE_SHOTS')
    if shots:
        Path(shots).mkdir(parents=True, exist_ok=True)
    for width, height in ((320, 640), (360, 740), (390, 844), (740, 360)):
        page.set_viewport_size(dict(width=width, height=height))
        for language in range(5):
            for kind in ('wolf', 'dragon'):
                page.evaluate(encounter, [language, kind])
                page.evaluate(check, kind)
                if shots and language == 1:
                    page.screenshot(path=Path(shots) / f'combat141-{width}-{kind}.png')
        assert not errors, errors
        print(f'PASS {width}x{height} · shield, breath, risk labels and layout in five languages')

    page.set_viewport_size(dict(width=320, height=640))
    for kind in ('legacy', 'plain', 'wolf'):
        page.evaluate(encounter, [1, kind])
        expected = page.evaluate(check, kind)
    # A real tap spends the last MP. The preview must still agree with the
    # next available strike and casting itself must not progress the enemy.
    page.locator('#actions [data-id=shield]').tap()
    actual = page.evaluate("""()=>{
     const r=forecast115(false)
     return [s.m,s.guard===guardLength(),s.e.round115,r.lo,r.hi,s.h]
    }""")
    assert actual[:3] == [0, True, 0] and actual[3:5] == expected, (actual, expected)
    assert not page.locator('#actions [data-id=fire]:visible,#actions [data-id=shield]:visible').count()
    page.locator('#actions [data-id=attack]').tap()
    hero, turn = page.evaluate('[s.h,s.e?.round115]')
    assert turn == 1 and hero > 0 and expected[0] <= actual[-1] - hero <= expected[1], (hero, turn, expected)
    assert not errors, errors
    print('PASS last-MP shield, live counter, disabled art and tips, pre-update encounter')


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM') or os.getenv('CHROMIUM_BIN'),
                                         args=['--no-sandbox', '--disable-gpu'])
        try:
            run(browser)
        finally:
            browser.close()
