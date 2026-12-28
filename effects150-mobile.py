"""Offline profile checks for set artwork, divine rank and the five personal spheres."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

fixture = runpy.run_path(str(Path(__file__).with_name('reliquary142-mobile.py')))

setup = """()=>{
  if(typeof ownSphere150!=='function')throw Error('No personal sphere reader')
  window.ownSphere150=()=>window.fixtureSphere150
  window.fixtureSphere150=null
  motion=true
  Object.assign(s,{identityPending129:false,sex70:0,name70:'Лада',k:199,l:12,r:5,c:2,zone:0,
    dead:false,e:null,room:'',jewels140:{owned:Array.from({length:96},(_,i)=>i),worn:Array(8).fill(-1)}})
  initJewels140()
  openPage('hero')
}"""

scene = """([rank,id,sphere])=>{
  s.k=rank
  window.fixtureSphere150=sphere
  s.jewels140.worn=Array.from({length:8},(_,i)=>id==null?-1:8*id+i)
  initJewels140()
  render()
  const st=document.querySelector('.profile .stage72'), box=st.getBoundingClientRect()
  const god=rank>=200, expected=god?sphere:null
  const sets=st.querySelectorAll('.regaliaArt147'), gods=st.querySelectorAll('.sphereArt150')
  if(st.hasAttribute('data-divine150')!==god||st.getAttribute('data-sphere150')!==(expected==null?null:String(expected))||
     gods.length!==Number(expected!=null)||sets.length!==Number(id!=null)||
     (id!=null&&(+st.dataset.suite140!==id||st.dataset.jewels140!=='8')))
    throw Error('Wrong rank, set or sphere '+JSON.stringify([rank,id,sphere,st.dataset]))
  const left=st.querySelector('[data-side=left]').getBoundingClientRect().right
  const right=st.querySelector('[data-side=right]').getBoundingClientRect().left
  for(const el of [...sets,...gods]){
    const css=getComputedStyle(el), r=el.getBoundingClientRect()
    if(css.pointerEvents!=='none'||!el.closest('[aria-hidden=true]')||!el.checkVisibility({opacityProperty:true})||
       r.width<box.width*.25||r.height<box.height*.1||r.left<left-1||r.right>right+1)
      throw Error('Invisible effect or rail overlap '+JSON.stringify([rank,id,sphere,r,left,right]))
  }
  if((!motion||matchMedia('(prefers-reduced-motion:reduce)').matches)&&
     [...sets,...gods].some(el=>el.getAnimations({subtree:true}).length))throw Error('Unexpected animation')
  if(sets.length){
    const r=sets[0].getBoundingClientRect()
    return [r.height/box.height,(r.top+r.height/2-box.top)/box.height]
  }
}"""


def exercise(browser, width):
    errors = []
    p = fixture['open_game'](browser, width, 800, errors)
    p.evaluate(setup)
    stage = p.locator('.profile .stage72')
    for i in range(12):
        # A stale sphere must disappear below 200, including after rebirth.
        normal = p.evaluate(scene, [199, i, i % 5])
        divine = p.evaluate(scene, [200, i, i % 5])
        assert divine[0] < normal[0] and divine[1] > .65, (i, normal, divine)
    p.evaluate(scene, [200, 8, None])
    # Keep the hero and gear identical to detect missing or repeated sphere images.
    shots = set()
    for sphere in (None, 0, 1, 2, 3, 4):
        p.evaluate(scene, [200, None, sphere])
        shots.add(stage.screenshot())
    assert len(shots) == 6, 'Missing or repeated sphere artwork'
    p.emulate_media(reduced_motion='no-preference')
    p.evaluate('motion=false')
    p.evaluate(scene, [1000, 11, 0])
    stage.locator('[data-jewel-slot140="7"]').tap()
    p.locator('#vault140[open]').wait_for()
    p.evaluate("()=>{$('vault140').close();art=false;render()}")
    assert not p.locator('.profile .regaliaFx140,.profile .sphereArt150').count()
    assert p.locator('.profile [data-jewel-slot140]').count() == 8
    assert not errors, errors
    p.close()
    print('PASS', width, 'px, 12 sets, five spheres, divine rank, motion and accessory taps', flush=True)


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--no-sandbox', '--disable-gpu'])
        try:
            for width in (320, 390):
                exercise(browser, width)
        finally:
            browser.close()
