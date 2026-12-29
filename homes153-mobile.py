"""Compare home lighting on the hero card, public profile and player directory."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

fixture = runpy.run_path(str(Path(__file__).with_name('reliquary142-mobile.py')))
check = """()=>{
  const peer=document.createElement('div')
  peer.style='position:absolute;top:0;width:92%;max-width:520px'
  document.body.append(peer)
  const inspect=(scene,phase)=>{
    scene.dataset.hour=String(phase)
    const bg=getComputedStyle(scene,'::before'), hero=scene.querySelector('.bearer166')
    const body=getComputedStyle(hero)
    const match=bg.filter.match(/brightness\\(([.0-9]+)\\)/)
    if(!match||Number(match[1])<.88||bg.backgroundBlendMode!=='normal'||bg.backgroundImage==='none'||
       body.opacity!=='1'||!body.filter.includes('contrast(0.')||!hero.offsetHeight||
       !getComputedStyle(hero,'::before').backgroundImage.includes('radial-gradient'))throw Error('Home lighting '+phase)
    return [bg.filter,bg.backgroundImage,bg.backgroundPosition,bg.backgroundSize,body.filter].join('|')
  }
  let n=0
  for(const [r,k,tier] of [[0,0,0],[1,7,5],[5,36,12],[4,36,18],[5,200,29]]){
    Object.assign(s,{r,k,l:1,peak:15,c:2,sex70:0,e:null,dead:false,place:'square',room:'',beacons:5,
      identityPending129:false,road15:{...s.road15,tier118:tier},property:tier>=12?3:0})
    s.h=max()
    openPage('hero');selectTab133('main')
    const scene=document.querySelector('#actions .profile .stage72'),phases=new Set()
    if(homeTier118()!==tier)throw Error('Unexpected tier '+homeTier118())
    for(const phase of [0,1,2,3]){
      const own=inspect(scene,phase)
      phases.add(own)
      for(const view of ['sheet71','world90']){
        peer.className=view
        peer.innerHTML=doll71(r,s.sex70,s.a,s.w,rankIndex(),s.c,profileHome116(),undefined,tier,k)
        if(inspect(peer.firstElementChild,phase)!==own)throw Error([view,phase,r,tier])
        n++
      }
    }
    if(phases.size!==4)throw Error('Lost time of day')
  }
  peer.remove()
  return n
}"""

if __name__ == '__main__':
    with sync_playwright() as engine:
        browser=engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'))
        for width in (320,390,768):
            errors=[]
            page=fixture['open_game'](browser,width,810,errors)
            assert page.evaluate(check)==40
            assert not errors,errors
            print('PASS',width,'px, matching homes for 5 tiers, 4 phases and 3 profile views')
            page.close()
        browser.close()
