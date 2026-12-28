"""Offline profile checks for the twelve 8/8 set effects and their shared atlas."""
from datetime import datetime, timezone
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

fixture = runpy.run_path(str(Path(__file__).with_name('rail140-mobile.py')))

setup = """()=>{
  for(const d of document.querySelectorAll('dialog[open]'))d.close()
  art=true;motion=true;guard79=null;L.value=1
  Object.assign(s,{identityPending129:false,sex70:0,name70:'Лада',k:200,l:12,r:4,c:2,
    zone:0,turns:20,tickets:2,visited:[0],beacons:5,familiar:0,dead:false,e:null,room:'',
    jewels140:{owned:Array.from({length:96},(_,i)=>i),worn:Array(8).fill(-1)}})
  initJewels140()
  openPage('hero')
}"""

check_sets = r"""async ()=>{
  const cells=new Set(),positions=new Set()
  const image=new Image(),canvas=document.createElement('canvas')
  canvas.width=96;canvas.height=80
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const z=el=>Number(getComputedStyle(el).zIndex)||0
  for(let id=0;id<12;id++){
    s.r=id%6;s.sex70=id%2;s.c=id%3
    s.jewels140.worn=Array.from({length:8},(_,i)=>8*id+i)
    render()
    const stage=document.querySelector('.profile .stage72'),fx=stage.querySelector('.regaliaFx140')
    const el=fx?.querySelector('.regaliaArt147'),hero=stage.querySelector('.bearer166')
    if(!el||+stage.dataset.suite140!==id||stage.querySelectorAll('.regaliaArt147').length!==1||
        fx.querySelector('svg')||fx.getAttribute('aria-hidden')!=='true')throw Error('Wrong effect '+id)
    const css=getComputedStyle(el),r=el.getBoundingClientRect(),scene=stage.getBoundingClientRect()
    if(!(Number(css.opacity)>.3&&Number(css.opacity)<.7))throw Error('Incorrect opacity '+id+': '+css.opacity)
    if(css.pointerEvents!=='none'||css.visibility!=='visible'||r.width<scene.width*.4||
        r.height<scene.height*.35||Math.abs(r.left+r.right-scene.left-scene.right)>scene.width*.1)
      throw Error('Incorrect placement or hit area '+id)
    if(!hero||z(fx)>z(hero)||!(fx.compareDocumentPosition(hero)&Node.DOCUMENT_POSITION_FOLLOWING))
      throw Error('Effect must stay behind the hero '+id)
    if(matchMedia('(prefers-reduced-motion:reduce)').matches && fx.getAnimations({subtree:true}).length)
      throw Error('Unexpected motion '+id)
    const url=css.backgroundImage.match(/url\("([^"]+)"\)/)?.[1]
    if(!url)throw Error('Missing image '+id)
    if(!id){image.src=url;await image.decode()}
    if(image.src!==url)throw Error('Expected one atlas')
    // Sample the exact portion selected by CSS. A new position alone does not
    // guarantee that the corresponding cell contains different artwork.
    const [cols,rows]=css.backgroundSize.split(/\s+/).map(v=>parseFloat(v)/100)
    const [x,y]=css.backgroundPosition.split(/\s+/).map(v=>parseFloat(v)/100)
    const w=image.naturalWidth/cols,h=image.naturalHeight/rows
    const left=(image.naturalWidth-w)*x,top=(image.naturalHeight-h)*y
    if(!(left>=-1&&top>=-1&&left+w<=image.naturalWidth+1&&top+h<=image.naturalHeight+1))
      throw Error('Invalid atlas coordinates '+id)
    positions.add(css.backgroundPosition)
    ctx.clearRect(0,0,96,80)
    ctx.drawImage(image,left,top,w,h,0,0,96,80)
    const pixels=ctx.getImageData(0,0,96,80).data
    let visible=0,clear=0
    for(let i=3;i<pixels.length;i+=4){
      if(pixels[i]>40)visible++
      if(pixels[i]<16)clear++
    }
    if(visible<100||clear<100)throw Error('Blank or opaque atlas cell '+id)
    cells.add(canvas.toDataURL())
  }
  if(cells.size!==12||positions.size!==12)throw Error('Repeated set artwork')
  return image.src
}"""


def exercise(browser, width, height, reduced):
    mobile = width < 800
    page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=mobile,
                            has_touch=mobile, locale='uk-UA', service_workers='block',
                            reduced_motion='reduce' if reduced else 'no-preference')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.clock.set_fixed_time(datetime(2026, 12, 26, 10, tzinfo=timezone.utc))
    page.route('**/*', fixture['serve'])
    page.goto(fixture['origin'])
    page.evaluate(setup)
    atlas = page.evaluate(check_sets)
    # Owning all eight, with one slot filled by a different set, must remove
    # the artwork while preserving the six-piece aura and particles.
    page.evaluate('()=>{s.jewels140.worn[7]=7;render()}')
    stage = page.locator('.profile .stage72')
    assert stage.get_attribute('data-jewels140') == '6'
    assert stage.locator('.regaliaFx140 i').count() and not stage.locator('.regaliaArt147').count()
    page.evaluate('()=>{motion=false;s.jewels140.worn[7]=95;render()}')
    assert stage.locator('.regaliaArt147').is_visible()
    assert not stage.locator('.regaliaFx140').evaluate('el=>el.getAnimations({subtree:true}).length')
    slots = page.locator('.profile [data-jewel-slot140]')
    assert slots.count() == 8
    for i in range(8):
        slots.nth(i).click(trial=True)
    page.evaluate('()=>{art=false;render()}')
    assert slots.count() == 8 and not page.locator('.profile .regaliaFx140').count()
    if width == 320:
        # A failed asset request must leave the real Reliquary accessible.
        blocked = []
        def fail(route):
            blocked.append(route.request.url)
            route.abort()
        page.route(atlas, fail)
        page.reload()
        page.evaluate(setup)
        page.evaluate('()=>{s.jewels140.worn=[32,33,34,35,36,37,38,39];render()}')
        slots.first.tap()
        page.locator('#vault140[open]').wait_for()
        assert blocked, 'Expected a request for the missing atlas'
    assert not errors, errors
    page.close()
    print(f'PASS {width}×{height} · 12 distinct set images, 7/8 fallback, motion, controls', flush=True)


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--no-sandbox', '--disable-gpu'])
        try:
            for size in ((320, 640, False), (390, 844, True), (1280, 800, False)):
                exercise(browser, *size)
        finally:
            browser.close()
