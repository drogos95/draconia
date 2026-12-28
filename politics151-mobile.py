"""Local mobile clan screens, using mocked server replies and no player account."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
src=Path(os.getenv('DRACONIA_HTML',root/'game.html')).read_text()
marker=" let previous='',presence129"
assert src.count(marker)==1
src=src.replace(marker, """
 window.politicsFixture=async()=>{
  ++epoch
  me={id:7,name:'Лада'};main176={source:'campaign'};guard79={rev:1}
  session={access_token:'fixture',expires_at:Date.now()/1000+3600}
  window.consent151=false
  window.confirm=()=>consent151
  const clan={me:7,guild:42,date:'2026-12-29',city:0,rev:42,k:14,done:[],rows:[],
   extra:{title:'Клен',chief:7,members:[{pid:7,name:'Лада'}],stones:12},
   clan:{tier:3,role:'chief',requests:[],log:[],points:3}}
  window.c151=[]
  const rival='Біла Вежа',treaty={id:2,name:rival,blocked:null}
  window.a151={me:7,guild:42,day:'2026-12-29',chief:true,wins:14,home:0,points:3,
   history:[],ally:treaty,claim:null,routes:[0,1,2,3,4].map(zone=>({
    zone,leader:zone===1?rival:null,score:zone===1?1:0,ours:0,theirs:zone===1?1:0,
    held:zone===1?[1]:[],owner:zone===2?rival:null,access:zone===2}))}
  request=async(path,data)=>{
   if(path.endsWith('/roads_clan132'))return structuredClone(clan)
   if(path.endsWith('/roads_realm'))return {...clan,extra:{ready:false},coins:0,stock:[2,2,2],change114:0}
   if(!path.endsWith('/roads_politics151'))return {}
   c151.push(data)
   const {op,arg}=data
   if(window.fail151)throw Error('Немає зв’язку.')
   if(op==='patrol'){
    a151.claim={zone:arg.zone,province:arg.province}
    a151.routes[arg.zone].ours=2
   }else if(op==='betray'){
    a151.points-=2;a151.ban=a151.ally.blocked='2027-01-05'
    a151.history.push({title:'Клен',victim:rival,day:a151.day,zone:arg.zone})
   }else if(op!=='read')throw Error('Wrong RPC')
   return structuredClone(a151)
  }
  box.showModal()
  await world90('guild',{view132:'wars'},null,()=>box.close())
 }
"""+marker)

def check(b,width):
 origin='https://offline151.invalid/'
 p=b.new_page(viewport={'width':width,'height':740},is_mobile=True,has_touch=True,service_workers='block')
 p.set_default_timeout(4000)
 p.route('**/*',lambda r:r.fulfill(body=src,content_type='text/html; charset=utf-8') if r.request.url==origin else r.abort())
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(origin)
 ev=p.evaluate
 ev("""async()=>{
  for(const d of document.querySelectorAll('dialog[open]'))d.close()
  L.value=1;art=true;syncSquare67=online67()
  await politicsFixture()
 }""")
 assert not ev('c151.length')
 view=p.locator('#body67')
 def tap(text):
  view.get_by_text(text,exact=True).tap()
 tap('Торгові шляхи ›')
 assert ev('c151')==[{'op':'read','arg':{}}]
 assert view.locator('details').count()==6
 target=view.locator('details').nth(2)
 if not target.evaluate("el=>el.open"):target.locator("summary").tap()
 assert target.locator('button').count()==3
 assert view.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
 target.locator('button').nth(1).tap()
 assert ev('c151.length')==1
 ev('consent151=true')
 target.locator('button').nth(1).tap()
 assert ev('c151.at(-1)')=={'op':'patrol','arg':{'zone':1,'province':1,'guild':42,'day':'2026-12-29'}}
 assert view.locator('details button').count()==1
 ev('consent151=false')
 target.locator('button').tap()
 assert ev('c151.length')==2
 ev('consent151=true')
 target.locator('button').tap()
 assert ev('c151.at(-1)')=={'op':'betray','arg':{'zone':1,'pact':2,'guild':42,'day':'2026-12-29'}}
 assert view.locator('details button').count()==0
 assert '2027-01-05' in view.inner_text()
 assert view.evaluate('el=>el.scrollWidth<=el.clientWidth+1')
 tap('Дипломатія')
 tap('‹ Назад')
 tap('Каравани')
 tap('‹ Назад')
 ev('()=>{a151.chief=false;a151.ally.blocked=null;a151.ban=null}')
 tap('Оновити')
 assert not view.locator('details button').count()
 ev('()=>{a151.claim=null;fail151=false}')
 tap('Оновити')
 if not target.evaluate("el=>el.open"):target.locator("summary").tap()
 ev('fail151=true')
 target.locator('button').nth(0).tap()
 assert ev("c151.at(-1).op")=='patrol'
 ev('fail151=false')
 tap('Перевірити стан')
 assert ev("c151.at(-1).op")=='read'
 assert not errors,errors
 p.close()
 print('PASS',width,'clan routes, patrol, alliance, chief, confirmation, navigation and lost reply')

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),args=['--disable-gpu'])
 for width in (320,390):
  check(b,width)
 b.close()
