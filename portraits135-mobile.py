"""Check profile footing against the actual costumes, with no server or saved campaign."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.webp)@@', r'/assets/\1', (root/'game.html').read_text())


def serve(route):
    path = route.request.url
    if path == 'https://fixture.invalid/':
        return route.fulfill(body=html,content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.webp',path):
        return route.fulfill(path=root/'assets'/path.split('/')[-1])
    return route.abort()


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    page = browser.new_page(viewport=dict(width=320,height=780),service_workers='block')
    page.route('**/*',serve)
    page.goto('https://fixture.invalid/')
    counts = page.evaluate("""async ()=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      motion=false;art=true;L.value=1
      Object.assign(s,{k:18,l:10,sex70:0,r:0,place:'square',room:'',identityPending129:false})
      openPage('hero');selectTab133('main')
      const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
      const image=new Image(),poses=new Set()
      for(const [race,lineage] of [[0],[1],[2],[3],[4],[5],[1,9],[0,18]]){
        for(let job=0;job<3;job++)for(let sex=0;sex<2;sex++){
          for(const rank of outfitRanks123(race,lineage)){
            const m=costume16(race,sex,rank,job,lineage),id=m.sheet+'-'+m.frame
            const src=new URL(m.image.slice(4,-1),location).href
            if(image.src!==src){
              image.src=src;await image.decode()
              canvas.width=m.W;canvas.height=m.H;g.drawImage(image,0,0)
            }
            const node=document.createElement('template')
            node.innerHTML=bearer166(race,sex,rank,job,1,1,lineage)
            const el=node.content.firstChild
            const pct=k=>parseFloat(el.style.getPropertyValue('--'+k+'135'))/100
            for(const side of ['l','r']){
              const x=Math.round(m.x+m.w/2+(pct(side+'x')-.5)*m.h)
              const y=Math.round(m.y+pct(side+'y')*m.h)
              const w=Math.ceil(m.h*.035),h=Math.ceil(m.h*.016)
              const strip=g.getImageData(x-w,y-h,w*2,h*2)
              if(!strip.data.some((v,i)=>i%4===3&&v>128))throw Error('Detached '+id+' '+side)
            }
            poses.add(id)
          }
        }
      }
      return poses.size
    }""")
    assert counts == 480, counts
    for width in (320,390,768):
        page.set_viewport_size(dict(width=width,height=780))
        checked = page.evaluate("""()=>{
          const profile=document.querySelector('#actions .profile')
          const peer=document.createElement('div')
          document.body.append(peer)
          peer.style='position:absolute;top:0;width:90%;max-width:520px'
          let count=0
          for(const parent of ['profile','sheet71','world90']){
            for(const [r,lineage] of [[0],[1],[2],[3],[4],[5],[1,9],[0,18]]){
              for(const sex of [0,1])for(const c of [0,1,2])for(const rank of [0,16,29]){
                let scene
                if(parent==='profile'){
                  Object.assign(s,{r,lineage121:lineage,c,sex70:sex,k:milestones[rank]})
                  render()
                  scene=document.querySelector('#actions .profile .stage72')
                }else{
                  peer.className=parent
                  peer.innerHTML=doll71(r,sex,1,1,rank,c,stage118(rank),4,rank,milestones[rank],lineage)
                  scene=peer.firstElementChild
                }
                const fit=scene.querySelector('.bearer166')
                const box=scene.getBoundingClientRect(),bounds=fit.getBoundingClientRect()
                const body=fit.querySelector('.body190').getBoundingClientRect()
                const shadows=getComputedStyle(fit,'::before').backgroundImage
                if(!shadows.includes('radial-gradient')||!bounds.height||
                   Math.abs(bounds.width-bounds.height)>1||Math.abs(body.bottom-bounds.bottom)>1||
                   body.top<box.top||body.bottom>=box.bottom||body.bottom<box.bottom-.07*box.height)
                  throw Error([parent,r,lineage,c,sex,rank,bounds.width,bounds.height,body.bottom,box.bottom,shadows])
                count++
              }
            }
          }
          peer.remove()
          return count
        }""")
        print('PASS',width,checked,'private and public profiles,',counts,'costumes')
    browser.close()
