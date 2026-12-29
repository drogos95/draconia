"""Synthetic server replies. Exercise the shipped navigation, forms and back links without a live account."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
fixture = runpy.run_path(str(root / 'reliquary142-mobile.py'))
marker = " let previous='',presence129"
assert fixture['html'].count(marker) == 1
html = fixture['html'].replace(marker, """
 window.panel153=async tab=>{
  ++epoch
  me={id:7,name:'Лада'};main176={source:'campaign'};guard79={rev:1}
  const v={id:17,pid:17,name:'Мирон',accepted:true,online136:true}
  const look={sex:0,level:15,race:0,job:0,armor:1,weapon:1,wins:16,fires:3,camp15:3,tier118:6,friend15:3}
  const frame={me:7,guild:42,date:'2026-12-29',city:0,rev:1,k:36,done:[],rows:[],stock:[0,0,0],need:0,coins:18,extra:{}}
  rpc=async(op,arg)=>{
   if(op==='friends')return [v,{id:18,name:'Прохач',accepted:false,incoming:true}]
   if(op==='social/sync')return {appearance:look,unread:{17:2}}
   if(op==='social/view')return look
   if(op==='world/person')return {...frame,extra:{name:v.name,guise:look,friend:true,free:true}}
   if(op==='world/people')return {...frame,rows:[{...v,guise:look}]}
   if(op==='town')return {total:1,people:[v]}
   if(op==='social/chat')return {letters:[{mine:false,text:'Добридень!',at:Date.now()}]}
   if(op==='chat/page')return []
   if(op==='trade114/board')return {gold:90,locked:0,xp:2,cap:4,queue:[],stock:[0,0,0,0,0,0,0],
     mine:[],orders:[],recent:[],wood:0,woodLeft:2,contracts:[],rich:[],rank:1,total:90}
   return structuredClone(frame)
  }
  if(!box.open)box.showModal()
  if(tab==='chat')return discuss70('world')
  if(tab==='near')return town(0)
  await world90(tab,{},null,()=>box.close())
 }
"""+marker)
initial = """()=>{
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 L.value=1;art=true;motion=false;syncSquare67=online67()
 Object.assign(s,{name70:'Лада',sex70:0,identityPending129:false,k:36,l:15,peak:15,beacons:5,
  zone:0,r:5,property:3,dead:false,e:null,room:'',secret:-1,tipsOff:true})
 s.h=max();openPage('square')
}"""


def check(browser, width):
    p=browser.new_page(viewport={'width':width,'height':820},locale='uk-UA',has_touch=True,
                       is_mobile=True,service_workers='block',reduced_motion='reduce')
    p.set_default_timeout(3600)
    errors=[]
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8')
            if r.request.url==fixture['origin'] else fixture['serve'](r))
    p.goto(fixture['origin'])
    p.evaluate(initial)
    body=p.locator('#body67')
    def go(tab):
        p.evaluate('t=>panel153(t)', tab)
    def tap(text):
        body.get_by_text(text,exact=True).first.tap()
    def player():
        body.locator('button').filter(has_text='Мирон').first.tap()
    def profile():
        body.get_by_text('Запропонувати шлюб',exact=True).wait_for()
        assert 'Повний профіль' not in body.inner_text()
        assert body.locator('.gearLine140').count()==1
        assert body.locator('.herald133').count()==1
        assert body.get_by_text('Листування',exact=True).count()==1
        assert 'Викликати на дуель' in body.inner_text()
        assert 'Завітати в гості' in body.inner_text()
        assert body.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    go('family')
    tap('З другом-гравцем ›')
    assert body.locator('.players135 [aria-pressed=true]').inner_text()=='Друзі'
    player()
    profile()
    tap('‹ Назад')
    tap('‹ Назад')
    assert 'З ким створити родину?' in body.inner_text()
    for tab in ('near','people'):
        go(tab)
        player()
        profile()
    go('chat')
    tap('Приватні')
    assert 'приватні повідомлення' in body.inner_text().lower()
    assert not any(t in body.inner_text() for t in ('Припинити дружбу','Прохач','Листування'))
    player()
    body.get_by_text('Добридень!',exact=True).wait_for()
    tap('‹ Назад')
    tap('‹ Назад')
    assert body.locator('.rooms70').count()==1
    go('more')
    sections=body.locator('details[name=realm100]')
    assert sections.count()==2
    sections.last.locator('summary').tap()
    tap('Знайомі ›')
    tap('‹ Назад')
    sections.first.locator('summary').tap()
    assert 'Два безкоштовні товари' in body.inner_text()
    for label in ('Торгові ряди ›','Колекційні прикраси ›'):
        assert body.get_by_text(label,exact=True).count()==0
    tap('Біржа п’яти міст ›')
    tap('Торги')
    tap('Поштучно')
    assert 'Фах на сьогодні' in body.inner_text()
    for _ in range(3):tap('‹ Назад')
    assert sections.first.evaluate('e=>e.open')
    assert not errors,errors
    print('PASS',width,'px, family, profiles, private conversations, acquaintances and exchange routes')
    p.close()


if __name__=='__main__':
    with sync_playwright() as engine:
        b=engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN') or os.environ.get('CHROMIUM'),args=['--disable-gpu'])
        for width in (320,390):
            check(b,width)
        b.close()
