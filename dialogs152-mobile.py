"""Offline menus for the kingdom, clan and world. Server replies are synthetic."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
fixture=runpy.run_path(str(root/'reliquary142-mobile.py'))
preview=os.getenv('MENUS152_PREVIEW')
marker=" let previous='',presence129"
assert fixture['html'].count(marker)==1
html=fixture['html'].replace(marker,"""
 window.mockMenus152=async tab=>{
  ++epoch
  me={id:7,name:'Лада'};main176={source:'campaign'};guard79={rev:1}
  const frame={me:7,guild:42,date:'2026-12-29',city:0,rev:42,k:36,done:[],rows:[],
   extra:{title:'Клен',chief:7,members:[{pid:7,name:'Лада'}],stones:12},
   clan:{tier:3,role:'chief',requests:[],log:[],points:3,ranks134:[{id:'chief',name:'Голова',rights:['review','upgrade','note']}]}}
  rpc=async op=>structuredClone(frame)
  if(!box.open)box.showModal()
  await world90(tab,{},null,()=>box.close())
 }
"""+marker)
initial="""()=>{
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 L.value=1;art=true;motion=false;syncSquare67=online67()
 Object.assign(s,{name70:'Лада',sex70:0,identityPending129:false,k:36,l:15,peak:15,beacons:5,
  zone:0,r:5,property:3,dead:false,e:null,room:'',secret:-1,tipsOff:true})
 s.h=max()
 s.road15={...s.road15,tier118:18,village118:{people:8}}
 openPage('estate')
 enterRoom68('domain113')
}"""
inspect=r"""async els=>{
 const images=new Set(),keys=new Set(),scenes=new Set(),palettes=new Map()
 for(const el of els){
  const key=el.dataset.motif152,style=getComputedStyle(el),box=el.getBoundingClientRect()
  if(!el.checkVisibility()||box.left< -1||box.right>innerWidth+1||el.clientWidth+2<el.scrollWidth)
   throw Error('Bad geometry '+key)
  if(!key||keys.has(key)||!style.getPropertyValue('--scene152'))throw Error('Bad theme '+key)
  keys.add(key)
  if(el.dataset.district132){
   const active=el.getAttribute('aria-pressed')
   const colors=[style.backgroundImage,style.backgroundColor,style.borderTopColor,
    getComputedStyle(el.querySelector('svg')).color,getComputedStyle(el.querySelector('span')).color].join('/')
   if(palettes.has(active)&&palettes.get(active)!==colors)throw Error('Mixed district palette '+key)
   palettes.set(active,colors)
  }else{
   const css=getComputedStyle(el,'::before')
   const src=css.backgroundImage.match(/url\("([^"]+)"\)/)?.[1]
   if(!src||css.content==='none'||Number(css.opacity)===0)throw Error('Background '+key)
   images.add(src)
   scenes.add(css.backgroundImage+' '+css.backgroundPosition)
  }
 }
 if(palettes.size){
  if(els.filter(el=>el.getAttribute('aria-pressed')==='true').length!==1||
     palettes.get('true')===palettes.get('false'))throw Error('District selection')
 }else if(scenes.size!==els.length)throw Error('Repeated background')
 await Promise.all([...images].map(async src=>{const pic=new Image();pic.src=src;await pic.decode()}))
 return [...keys]
}"""


def run(browser,width):
 errors=[]
 p=browser.new_page(viewport={'width':width,'height':830},locale='uk-UA',has_touch=True,
                    is_mobile=True,service_workers='block',reduced_motion='reduce')
 p.set_default_timeout(5000)
 p.on('pageerror',lambda error:errors.append(str(error)))
 p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8')
         if r.request.url==fixture['origin'] else fixture['serve'](r))
 p.goto(fixture['origin'])
 p.evaluate(initial)
 def shot(key):
  if preview:
   path=Path(preview)
   path.mkdir(parents=True,exist_ok=True)
   p.screenshot(path=path/f'{key}-{width}.png')
 districts=p.locator('.districtNav132 button')
 assert districts.count()==8,districts.count()
 districts.evaluate_all(inspect)
 shot('districts')
 for btn in districts.all():
  btn.tap()
  assert btn.get_attribute('aria-pressed')=='true'
  districts.evaluate_all(inspect)
 p.evaluate("mockMenus152('guild')")
 clan=p.locator('#net67 .menu132 button')
 assert clan.count()==10,(clan.count(),p.locator('#body67').inner_text()[:230])
 assert p.locator('#net67').get_attribute('data-motif152')=='clans132'
 clan.evaluate_all(inspect)
 shot('clan')
 clan.nth(5).tap()
 assert p.locator('#net67').get_attribute('data-motif152')=='pact'
 p.evaluate("mockMenus152('more')")
 assert p.locator('#net67').get_attribute('data-motif152')=='more'
 sections=p.locator('#net67 details[name=realm100]')
 assert sections.count()==2
 found=[]
 for i,fold in enumerate(sections.all()):
  fold.locator('summary').tap()
  found.extend(fold.locator('button').evaluate_all(inspect))
  shot('world'+str(i))
 assert len(found)==len(set(found))==7,found
 assert not errors,errors
 print('PASS',width,'px, eight estate districts, ten clan destinations, guild-to-pact transition, seven world destinations')
 p.close()


if __name__=='__main__':
 with sync_playwright() as engine:
  browser=engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),args=['--disable-gpu'])
  for width in (320,390):
   run(browser,width)
  browser.close()
