"""Local browser checks for treasury UI. All RPCs are stubbed, no live changes."""
from pathlib import Path
import os
import re

from playwright.sync_api import sync_playwright, expect


root=Path(__file__).resolve().parent
source=Path(os.environ.get('DRACONIA_HTML', root / 'game.html'))
html=re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@',r'/assets/\1',source.read_text())
origin='https://fixture.invalid/'


def serve(route):
    url=route.request.url
    if url==origin:
        return route.fulfill(body=html,content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)',url):
        file=root/'assets'/url.split('/')[-1]
        if file.is_file():
            return route.fulfill(path=file)
    route.abort()


setup="""()=>{
  for(const d of document.querySelectorAll('dialog'))d.close()
  L.value=1;motion=false;art=true
  Object.assign(s,{k:12,place:'hero',e:null,night126:false,room:null,dead:false,sex70:0,r:0,c:0,jewels140:{owned:[16,48,96,104],copies:{16:2,48:1,96:3,104:1}}})
  initJewels140()
  openReliquary140()
  const box=$('vault140')
  window.visit140=async tab=>{
    box.querySelector('nav [data-tab='+tab+']').click()
    while(box.querySelector('.worldVault140[aria-busy=true]'))await new Promise(r=>setTimeout(r,10))
  }
  window.calls140=[]
  window.reload140=false
  const items=Array.from({length:10},(_,i)=>({id:i,required:gate140(120+i),owner:null,available:true,level:1}))
  Object.assign(items[1],{name:'<img src=x onerror=alert(1)>',owner:42,heldSince:1758001001,available:false})
  Object.assign(items[2],{name:'Лада',owner:75,heldSince:1758201001,available:true})
  let offers=[{id:31,owner:21,name:'Ганна',give:104,want:16}],sea=1
  worldJ140=async(fn,op,args)=>{
    calls140.push([fn,op,args])
    if(!window.reload140)return null
    if(window.pause140)await new Promise(resolve=>window.continue140=resolve)
    if(window.reject140)throw Error('stale140')
    if(fn==='reliquary140'){
      if(op==='claim')Object.assign(items[args.id],{owner:7,name:'Лія',available:false,heldSince:1760800000})
      if(op==='release')Object.assign(items[args.id],{owner:null,name:'',available:true,heldSince:null})
      return {me:7,k:12,items,history:op==='history'?[{owner:14,name:'Інший герой',since:1748000000,until:1758000000}]:[]}
    }
    if(fn!=='exchange140')throw Error(fn)
    if(window.board143&&op==='list'){
     const first=args.before??301
     const rows=Array.from({length:100},(_,i)=>({id:first-i-1,owner:500+first-i,name:'Лот '+(first-i-1),give:104,want:16}))
     return {me:7,offers:rows,sea:0,total:300,next:first>101?first-100:null}
    }
    if(op==='offer')offers.unshift({id:32,owner:7,name:'Лія',...args})
    if(['cancel','accept'].includes(op))offers=offers.filter(o=>o.id!==args.id)
    if(op==='sea')sea--
    return {me:7,offers,sea,prize:op==='sea'?16:undefined}
  }
}"""


def exercise(browser,w,h):
    page=browser.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,service_workers='block')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',serve)
    page.set_default_timeout(3600)
    page.goto(origin)
    page.evaluate(setup)
    def select(selector):
        return page.locator('#vault140 '+selector)
    def tap(selector):
        select(selector).tap()
        expect(select('.worldVault140')).to_have_attribute('aria-busy','false')
    def layout(step):
        failures=page.evaluate("""()=>[...document.querySelectorAll('#vault140,#vault140 .worldVault140,#vault140 button,#vault140 .skyCard140,#vault140 .skyItem140,#vault140 .skyChoose140')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth])""")
        assert not failures,(w,step,failures)
        if os.getenv('DRACONIA_SCREENSHOTS'):
            page.screenshot(path=f'/tmp/worldtabs-{w}-{step}.png')
    page.evaluate("visit140('relics')")
    expect(select('[data-world-item140]')).to_have_count(10)
    expect(select('[data-world-op140=claim]')).to_have_count(0)
    layout('offline')
    page.evaluate("visit140('exchange')")
    expect(select('[data-world-item140]')).to_have_count(8)
    layout('preview')
    page.evaluate("()=>{window.reload140=true;return visit140('relics')}")
    expect(select('[data-world-op140=claim]')).to_have_count(3)
    expect(select('img[src=x]')).to_have_count(0)
    layout('online')
    tap('[data-world-item140="121"] [data-world-op140=history]')
    expect(select('.skyLog140')).to_contain_text('Інший герой')
    assert page.evaluate('calls140.at(-1)')==['reliquary140','history',{'id':1}]
    page.evaluate("""()=>{
      window.pause140=true
      const b=document.querySelector('[data-world-item140="122"] [data-world-op140=claim]')
      b.click();b.click()
    }""")
    expect(select('.worldVault140 button:enabled')).to_have_count(0)
    page.evaluate('()=>{window.pause140=false;continue140()}')
    expect(select('[data-world-op140=claim]')).to_have_count(1)
    assert page.evaluate("calls140.filter(c=>c[1]==='claim').length") == 1
    tap('[data-confirm140=release]')
    tap('[data-world-op140=release]')
    assert page.evaluate('calls140.at(-1)')==['reliquary140','release',{'id':2}]
    page.evaluate("visit140('exchange')")
    layout('exchange')
    tap('[data-world-op140=sea]')
    expect(select('[data-world-item140="16"]')).to_be_visible()
    assert page.evaluate('calls140.at(-1)')==['exchange140','sea',{}]
    choices=select('.skyChoose140 select')
    give=choices.nth(0)
    want=choices.nth(1)
    assert give.evaluate("el=>[...el.options].map(o=>+o.value)")==[16,48,104]
    for num in ('48','104','16'):
        give.select_option(num)
        assert want.evaluate("""(el,id)=>el.options.length>0&&[...el.options].every(o=>+o.value!==id&&rarity140(+o.value)===rarity140(id)&&gate140(+o.value)<=s.k)""",int(num))
    want.select_option('104')
    tap('[data-world-op140=offer]')
    assert page.evaluate('calls140.at(-1)')==['exchange140','offer',{'give':16,'want':104}]
    tap('[data-world-op140=cancel]')
    assert page.evaluate('calls140.at(-1)')==['exchange140','cancel',{'id':32}]
    tap('[data-confirm140=accept]')
    tap('[data-world-op140=accept]')
    assert page.evaluate('calls140.at(-1)')==['exchange140','accept',{'id':31}]
    page.evaluate("()=>{window.board143=true;return visit140('exchange')}")
    ids=page.evaluate("""async()=>{
        const root=document.querySelector('#vault140'), ids=[]
        for(let n=0;n<30;n++){
            const rows=root.querySelectorAll('[data-offer140]')
            if(rows.length!==10)throw Error('unbounded page')
            ids.push(...Array.from(rows,r=>+r.dataset.offer140))
            const next=root.querySelector('[data-page143="next"]')
            if(!next)break
            next.click()
            while(root.querySelector('[aria-busy=true]'))await new Promise(resolve=>setTimeout(resolve,5))
        }
        return ids
    }""")
    assert ids==list(range(300,0,-1)),(len(ids),ids[:2],ids[-2:])
    assert [v[2] for v in page.evaluate("calls140.filter(c=>c[2]?.before)")]==[{'before':201},{'before':101}]
    expect(select('[data-page143=next]')).to_have_count(0)
    layout('last 300')
    page.evaluate("""()=>{for(let i=0;i<10;i++)document.querySelector('#vault140 [data-page143=prev]').click()}""")
    expect(select('[data-offer140="101"]')).to_be_visible()
    page.evaluate("window.board143=false")
    page.evaluate('window.reject140=true')
    tap('[data-world-op140=list]')
    expect(select('.skyStatus140')).to_contain_text('недоступна')
    page.evaluate("()=>{window.reject140=false;art=false;return visit140('relics')}")
    expect(select('.skyList140 svg')).to_have_count(0)
    layout('plain')
    for lang in (0,2,3,4):
        page.evaluate('i=>{L.value=i;art=true;return visit140("relics")}',lang)
        expect(select('[data-world-item140]')).to_have_count(10)
        layout('relics-'+str(lang))
        page.evaluate('visit140("exchange")')
        layout('trade-'+str(lang))
    page.evaluate('''()=>{
        window.pause140=true
        document.querySelector('#vault140 [data-tab=relics]').click()
        document.querySelector('#vault140 [data-tab=sets]').click()
        window.pause140=false
        window.continue140()
    }''')
    expect(select('.worldVault140')).to_have_count(0)
    expect(select('[data-tab=sets]')).to_have_attribute('aria-pressed','true')
    assert not errors,errors
    print(f'PASS {w}x{h} · previews, claim, history, release, lock, sea, trade filters, post, cancel, accept, error',flush=True)
    page.close()


if __name__=='__main__':
    with sync_playwright() as engine:
        browser=engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),args=['--disable-gpu'])
        try:
            for w,h in ((320,640),(390,844),(768,1024)):
                exercise(browser,w,h)
        finally:
            browser.close()
