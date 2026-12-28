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
      const image=new Image(),poses=new Set(),royals=new Map()
      const sample=document.createElement('canvas')
      sample.width=64;sample.height=96
      const mask=sample.getContext('2d',{willReadFrequently:true})
      for(const [race,lineage] of [[0],[1],[2],[3],[4],[5],[1,9],[0,18]]){
        for(let job=0;job<3;job++)for(let sex=0;sex<2;sex++){
          for(const rank of outfitRanks123(race,lineage)){
            const m=costume16(race,sex,rank,job,lineage),id=m.sheet+'-'+m.frame
            const src=new URL(m.image.slice(4,-1),location).href
            if(image.src!==src){
              image.src=src;await image.decode()
              if(image.naturalWidth!==m.W||image.naturalHeight!==m.H)throw Error('Atlas dimensions '+id)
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
            if(rank>=17&&rank<=19){
              // Compare the alpha silhouettes, independent of costume colour, scale or atlas address.
              mask.clearRect(0,0,64,96)
              mask.drawImage(image,m.x,m.y,m.w,m.h,0,0,64,96)
              const alpha=mask.getImageData(0,0,64,96).data.filter((v,i)=>i%4===3).map(v=>Number(v>=128))
              const key=[race,lineage,job,sex].join('/')
              if(!royals.has(key))royals.set(key,[])
              const seen=royals.get(key)
              for(const [other,prior] of seen){
                let different=0,union=0
                for(let i=0;i<alpha.length;i++){
                  different+=alpha[i]^prior[i];union+=alpha[i]|prior[i]
                }
                if(!union||different/union<.02)throw Error('Repeated silhouette '+key+' '+other+' and '+id)
              }
              seen.push([id,alpha])
              const face=g.getImageData(m.l,m.t,m.d,m.d)
              if(!face.data.some((v,i)=>i%4===3&&v>128))throw Error('Empty portrait '+id)
            }
            poses.add(id)
          }
        }
      }
      if(royals.size!==48||[...royals.values()].some(group=>group.length!==3))throw Error('Incomplete royal outfits')
      return poses.size
    }""")
    assert counts == 576, counts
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
              for(const sex of [0,1])for(const c of [0,1,2])for(const rank of [0,16,18,19,29]){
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
        previews = page.evaluate("""()=>{
          let count=0
          for(const language of [0,1,2,3,4]){
            L.value=language
            for(const [k,goal,showArt=true] of [[19,20],[26,30],[29,30],[30,35],[34,35],[35,40],[39,40],
                 [40,45],[44,45],[45,70],[199,200],[200,0],[26,30,false],[30,35,false],[35,40,false]]){
              art=showArt
              Object.assign(s,{k,r:0,lineage121:undefined,c:0,sex70:k%2,place:'hero'})
              render();selectTab133('main')
              const book=document.querySelector('#actions .book:not(.skyRanks122)')
              if(book.childElementCount!==1)throw Error('Eager preview')
              for(let i=0;i<3;i++)book.firstElementChild.click()
              const next=book.querySelector('.nextLook144'),label=[language,k,goal,art]
              if(book.querySelectorAll('.nextLook144').length!==Number(!!goal))throw Error('Preview count '+label)
              if(goal){
                const rank=rankFromWins77(goal),pose=next.querySelector('.person16')
                const m=costume16(s.r,s.sex70,rank,s.c,s.lineage121)
                if(next.querySelector('strong').textContent!==titles71()[rank]||
                   !next.textContent.includes(k+'/'+goal)||!next.clientWidth||next.scrollWidth>next.clientWidth+1||
                   (art?pose?.dataset.grade!==String(rank)||pose.dataset.set!==m.sheet+'-'+m.frame||!pose.offsetHeight:!!pose))
                  throw Error('Preview '+label+' '+next.innerText)
              }
              if(art&&[26,30,35,40].includes(k)){
                const dye=getComputedStyle(document.querySelector('#actions .profile .body190'),'::after')
                const tinted=dye.maskImage!=='none'&&dye.backgroundImage.includes('radial-gradient')&&+dye.opacity>0
                if(tinted!==(k===26))throw Error('Unexpected outfit finish '+label)
              }
              count++
            }
          }
          art=true;L.value=1;render();selectTab133('main')
          return count
        }""")
        print('PASS',width,previews,'rank previews across all five languages')
    browser.close()
