"""Local mobile regression for weather after changing estate tabs and rooms."""
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', (root / 'game.html').read_text())


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


exercise = r"""async () => {
  for (const dialog of document.querySelectorAll('dialog')) dialog.close()
  L.value=1; art=true; motion=innerWidth>320
  Object.assign(s,{k:18,l:13,sex70:0,identityPending129:false,r:0,h:12,g:100000,
    zone:0,property:3,tav:1,cash:80,inCity:0,mineLv:2,united127:true,
    road15:{...newHome127(),tier118:12,village118:{people:15,stock:3}}})
  // Only server heroes see castle management. No login or backend calls in this fixture.
  guard79={rev:1}; hallEntry127=()=>{}; societyEntry127=()=>{}
  const bar=$('banner'), layer=$('weather'), pictures=new Set()
  const check=(ok,reason)=>{
    if(!ok) throw Error([innerWidth,s.place,s.room,estateTab132,$('title').innerText,
      'climate='+climate(),'layer='+layer.dataset.sky,'hidden='+layer.hidden,reason].join(' · '))
  }
  function hit(selector){
    const button=document.querySelector(selector)
    check(button?.offsetWidth&&!button.disabled,'missing '+selector)
    button.click()
  }
  function scene(place,outside,room=''){
    check(s.place===place&&s.room===room,'expected '+place+'/'+room)
    const visible=layer.checkVisibility({opacityProperty:true,visibilityProperty:true})
    check(visible===outside, outside?'weather not restored':'weather leaking indoors')
    check(layer.hidden!==outside,'incorrect hidden flag')
    check(Boolean(bar.dataset.light)===outside,'incorrect outdoor lighting')
    if(outside){
      check(layer.dataset.sky===String(climate()),'weather changed between scenes')
      check(getComputedStyle(layer,'::before').backgroundImage!=='none','missing weather artwork')
    }else{
      check(!layer.dataset.sky,'stale weather effect')
      check(!$('over').innerText.toLowerCase().includes(t('sky'+climate()).toLowerCase()),'outdoor weather caption')
    }
    const image=getComputedStyle(bar,'::before').backgroundImage.match(/url\("([^"]+)"\)/)
    if(image)pictures.add(image[1])
  }
  function tab(id,outside){
    hit('#sections119 [data-show119="'+id+'"]')
    check(estateTab132===id,'inactive tab '+id)
    scene('estate',outside)
  }
  function room(id,outside){
    hit('#actions [data-id="'+id+'"]')
    scene('estate',outside,id)
    hit('#back')
    scene('estate',outside)
  }
  for(const sky of [1,3,2]){
    // Use a future game day so clock() will not replace it with today's date.
    const day=Array.from({length:44},(_,i)=>s.day+i+1).find(d=>climate(s.zone,d)===sky)
    check(day!==undefined,'missing weather day')
    s.day=day
    openPage('square'); scene('square',true)
    openPage('estate'); scene('estate',true)
    const homeCaption=$('over').innerText
    tab('venues',false)
    check($('title').innerText==='Мої заклади','wrong venue title')
    check(!document.querySelector('#actions [data-id=venueKeep132]'),'duplicate bureau in inns')
    const castle=document.querySelector('#sections119 [data-show119=castle]')
    check(castle?.offsetWidth&&castle.innerText.includes('Управління замком'),'castle menu')
    room('innOffice',false)
    tab('farm',true)
    room('land',true)
    tab('work',false)
    room('mine132',false)
    tab('stock',false)
    tab('main',true)
    check($('over').innerText===homeCaption,'stale home caption')
    hit('#sections119 [data-show119=lands]')
    scene('estate',true,'domain113')
    hit('#back'); scene('estate',true)
    for(const id of ['venues','farm','stock','main','venues']){
      const outside=id==='farm'||id==='main'
      tab(id,outside)
      render()
      check(estateTab132===id,'lost selection on redraw')
      scene('estate',outside)
    }
    for(const place of ['wild','tavern','square','banking','forge','wild','square']){
      openPage(place)
      scene(place,place==='square'||place==='wild')
    }
  }
  // The final home shows its throne room instead of the outside of the building.
  s.k=200; s.road15.tier118=29
  openPage('estate')
  check(homeTier118()===29,'throne room fixture')
  // A public profile and a visit have separate weather layers from the banner.
  for(const tier of [29,12]){
    const stage=stage118(tier), expected=tier===29?'':String(climate())
    const visit=document.createElement('div')
    campPic15(visit,0,stage,29,tier)
    check(visit.dataset.sky===expected,'incorrect weather on a visit')
    const portrait=document.createElement('div')
    portrait.innerHTML=doll71(0,0,1,1,29,0,stage,0,tier)
    check(portrait.firstElementChild.dataset.sky===expected,'incorrect portrait weather')
  }
  tab('main',false)
  tab('farm',true)
  tab('main',false)
  openPage('square'); scene('square',true)
  check(pictures.size>=3,'local scenery not loaded')
  await Promise.all([...pictures].map(src=>{const image=new Image();image.src=src;return image.decode()}))
}"""


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    for width in (320, 390):
        page = browser.new_page(viewport=dict(width=width, height=800), is_mobile=True,
                                has_touch=True, service_workers='block')
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.route('**/*', serve)
        try:
            page.goto('https://fixture.invalid/')
            page.evaluate(exercise)
            assert not errors, errors
        finally:
            page.close()
        print('PASS', width, 'rain, snow, fog, indoor rooms, outdoor scenes, estate tabs and castle menu')
    browser.close()
