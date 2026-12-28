"""Offline mobile UI checks for equipment, companions and recruitment."""
from datetime import datetime, timezone
import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.getenv("DRACONIA_HTML", root / "game.html"))
html = re.sub(r"@@([a-f0-9]{64}\.(?:webp|jpeg|png))@@", r"/assets/\1", source.read_text(encoding="utf8"))
origin = "https://gear143.invalid/"


def serve(route):
    url = route.request.url
    if url == origin:
        return route.fulfill(body=html, content_type="text/html; charset=utf-8")
    if re.fullmatch(r"https://gear143\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg|png)", url):
        return route.fulfill(path=root / "assets" / url.split("/")[-1])
    return route.abort()


setup = """()=>{
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close()
 motion=false;art=true;L.value=1;guard79=null
 Object.assign(s,{k:200,r:3,c:2,l:12,sex70:1,g:20000,beacons:5,familiar:3,crew:[],identityPending129:false})
 openPage('crew')
}"""

companions = r"""()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const pets=[...document.querySelectorAll('#actions .familiar .petArt')]
 check(pets.length===7,'pet count')
 const ids=new Set()
 for(const frame of pets){
  const picture=frame.querySelector('.pal163')
  const box=frame.getBoundingClientRect(),image=picture.getBoundingClientRect()
  check(box.width>=60&&image.width>40&&getComputedStyle(frame).clipPath==='none','frame')
  for(const edge of ['left','right','top','bottom']){
   check(Math.abs(image[edge]-box[edge])>=7,'sprite inset '+edge)
  }
  check(getComputedStyle(picture).backgroundImage.includes('/assets/'),'portrait')
  ids.add(picture.dataset.pal)
 }
 check(ids.size===7,'pet variety')
 for(let lang=0;lang<5;lang++)for(let funds of [29,30]){
  L.value=lang;s.g=funds;openPage('crew');selectTab133('hire')
  const hires=[...document.querySelectorAll('#crew button[data-id^=hire57]')]
  check(hires.length===3,'offers')
  for(const button of hires){
   check(button.disabled===(funds<30),'recruitment price')
   const effect=button.querySelector('.hireBenefit143')
   const text=document.createRange()
   text.selectNodeContents(button.firstChild)
   const a=text.getBoundingClientRect(),b=effect.getBoundingClientRect()
   check(a.height&&a.bottom<=b.top+1&&b.width,'separate bonus row')
   check(button.firstChild.textContent.includes('30\u00a0⬡'),'currency')
   check(b.height<26&&effect.scrollWidth<=effect.clientWidth+1,'bonus wrapping')
  }
 }
 L.value=1;document.querySelector('#crew button[data-id=hire571]').click()
 check(s.crew.length===1&&s.crew[0].role===1&&s.g===0,'purchase')
}"""

equipment = """()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 const labels=['0','I','II','III','IV','V','VI','VII']
 const badges=selector=>{
  const all=[...document.querySelectorAll(selector)]
  check(all.length===2,'badge pair')
  for(const el of all){
   const host=el.parentElement.getBoundingClientRect(),badge=el.getBoundingClientRect()
   check(badge.width>=18&&badge.height>=15,'visible numeral')
   const gap=el.closest('.gear140')?4:2
   check(host.right-badge.right>=gap&&host.bottom-badge.bottom>=gap,'inset')
  }
 }
 s.g=10000
 for(const [i,name] of labels.entries()){
  s.a=i;s.w=i;openPage('bag')
  const rows=[...document.querySelectorAll('#actions .line .tier143')]
  check(rows.length===2&&rows.every(el=>el.textContent==='Щабель '+name),'owned '+i)
  if(i)badges('#actions .gear140 .mark130')
  if(i===7)break
  openPage('market')
  badges('#actions .listing .thumb .mark130')
  for(const [key,base] of [['armor',2],['shop',4]]){
   const btn=document.querySelector('#actions .listing[data-id='+key+']')
   check(btn.querySelector('.tier143').textContent==='Щабель '+name+' → '+labels[i+1],'tier '+key)
   check(btn.querySelector('.increase143 span').textContent==='+'+base*i+' → +'+base*(i+1),'bonus '+key)
   check(btn.scrollWidth<=btn.clientWidth+1&&btn.getBoundingClientRect().right<=innerWidth,'fit '+key)
  }
 }
 art=false;s.a=0;s.w=0;openPage('market')
 check(!document.querySelector('.listing .thumb')&&document.querySelector('.listing .tier143'),'text mode')
 art=true
}"""

daggers = """async ()=>{
 const holder=document.createElement('div'),artwork=new Set(),urls=new Set()
 document.body.append(holder)
 let markup=''
 for(const [r,id] of [[0],[1],[2],[3],[4],[5],[1,9],[0,18]]){
  for(const sex of [0,1])for(const rank of outfitRanks123(r,id)){
   markup+=sprite('w',1,r,sex,rank,2,id)
  }
 }
 if(/NaN|undefined|Infinity/.test(markup))throw Error('invalid geometry')
 holder.innerHTML=markup
 for(const icon of holder.children){
  const blade=icon.querySelector('.detail182'),style=getComputedStyle(blade)
  const grip=getComputedStyle(icon,'::after')
  if(!style.maskImage.includes('linear-gradient')||!style.clipPath.includes('polygon')||
     grip.content==='none'||grip.transform==='none'||grip.backgroundImage==='none')
   throw Error('missing detail '+icon.dataset.art)
  artwork.add(icon.dataset.art)
  urls.add(style.backgroundImage.slice(5,-2))
 }
 holder.remove()
 for(const url of urls){
  const image=new Image()
  image.src=url
  await image.decode()
 }
 return artwork.size
}"""

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN") or os.getenv("CHROMIUM"))
    for width, dpr in [(320, 1), (360, 2), (768, 1)]:
        page = browser.new_page(viewport=dict(width=width, height=778), device_scale_factor=dpr,
                                locale="uk-UA", is_mobile=True, has_touch=True, service_workers="block")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.clock.set_fixed_time(datetime(2026, 12, 26, 10, tzinfo=timezone.utc))
        page.route("**/*", serve)
        page.goto(origin)
        page.evaluate(setup)
        page.evaluate(companions)
        page.evaluate(equipment)
        if dpr == 2:
            assert page.evaluate(daggers) == 192
        assert not errors, errors
        page.close()
    browser.close()
print("PASS gear 0–VII, 192 dagger poses, seven portraits, recruitment in five languages")
