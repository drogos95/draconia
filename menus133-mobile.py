from playwright.sync_api import sync_playwright
from pathlib import Path
import os

# Offline, no credentials. Optionally set CHROMIUM_BIN to an installed Chromium.
root=Path(__file__).resolve().parent

with sync_playwright() as engine:
 browser=engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
 for width in (320,390):
  page=browser.new_page(viewport=dict(width=width,height=800))
  page.set_default_timeout(3000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**/*',lambda route:route.abort())
  page.goto((root/'game.html').as_uri())
  result=page.evaluate("""()=>{
    const ok=(value,name)=>{if(!value)throw Error(name+' on '+s.place+'/'+s.room+' tab='+tab())}
    const find=selector=>document.querySelector(selector)
    const tab=()=>find('#sections119 button[aria-pressed=true]')?.dataset.show119
    const hit=selector=>{
      const el=find(selector)
      ok(el&&el.offsetHeight&&el.offsetWidth&&!el.disabled,selector)
      el.click()
    }
    const active=(id,key='show119')=>hit('[data-'+key+'="'+id+'"]')
    const action=id=>hit('#actions [data-id="'+id+'"]')
    const back=()=>hit('#back')
    const help=key=>{
      openGuide119()
      const topic=find('#guideBody119 details[open]')?.dataset.topic
      ok(topic===key,'expected '+key+' got '+topic)
      hit('#guideClose119')
    }
    for(const d of document.querySelectorAll('dialog'))d.close()
    L.value=1;motion=false;art=true
    Object.assign(s,{k:16,l:13,turns:45,place:'square',room:'',sex70:0,identityPending129:false,r:0,h:12,g:100000,b:0,property:3,road15:{...newHome127(),tier118:12,village118:{people:15,stock:3}},zone:0,beacons:5,grain:10,herbs:12,wagonLevel:2,mineLv:2,load:{from:0,day:s.day,cost:16}})
    const visible=e=>e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0
    const menu=selector=>{
      const e=find(selector)
      ok(visible(e)&&getComputedStyle(e).backgroundImage.includes('0.76'),'menu opacity '+selector)
    }
    const start={...s}
    for(const r of [0,1,2,3,4,5]){
      Object.assign(s,{r,k:18,clanName:'Авалон',fort:2})
      openPage('square')
      const fort=find('#hub64 [data-id=legacy132]')
      ok(fort&&fort.innerText.includes('Спадщина форту'),'legacy fort label')
      menu('header');menu('footer');menu('#path62 .quest62')
      openPage('hero');active('main')
      menu('#actions .profile');menu('#sections119 button[aria-pressed=true]')
      hit('#gear');menu('dialog[open]');dialog.close()
      for(const [wins,numeral] of [[0,'0'],[4,'IV'],[18,'XVIII'],[200,'CC'],[3888,'MMMDCCCLXXXVIII']]){
        art=wins!==4
        s.k=wins;render()
        const row=find('#actions .profile .herald133')
        const flag=row.querySelector('.score115')
        ok(visible(flag)&&flag.textContent===numeral&&row.querySelectorAll('.flag115').length===1,'dragon count')
        ok(row.querySelector('.clan133').innerText.includes('Без клану'),'private fort is separate')
        heroClanChanged133('Камелот')
        ok(row.querySelector('.clan133 span').textContent==='Клан · Камелот','live clan update')
        ok(document.documentElement.scrollWidth<=innerWidth,'profile overflow')
      }
    }
    Object.assign(s,start);art=true
    Object.assign(s,{clanName:'Авалон',fort:2,holds:undefined,sieges:undefined})
    openPage('travel')
    ok(!find('.plan').innerText.includes('undefined'),'legacy fort map')
    ok(!find('[data-id=depart]'),'no duplicate square link')
    hit('[data-pin129="1"]')
    ok(visible(find('[data-id=depart]')),'route button visible after selection')
    openPage('bag');active('stock','bag77');help('stock133')
    action('market');ok(tab()==='main','bag shop');ok(find('#actions [data-id=buyPotion]')?.offsetHeight,'potion available')
    back();ok(s.place==='bag'&&bagPage77==='stock','back to stock from market')
    action('estate');ok(tab()==='stock','estate stock');back();ok(bagPage77==='stock','back to stock from estate')
    openPage('trade');action('cargo74');ok(tab()==='trade','cargo link');back()
    openPage('tavern');active('stories','tab74');action('market')
    ok(tab()==='trade'&&find('#actions [data-id=buyer62]')?.offsetHeight,'herb sale')
    back();ok(tavern74==='stories','stories on return')
    openPage('square');hit('#path62 [data-id=saga]');active('story');help('journal133')
    openPage('estate');active('work');help('production133')
    action('mine132');help('production133');back();ok(tab()==='work','mine return')
    active('farm');help('farm')
    active('lands')
    for(const [key,topic] of Object.entries({trade:'village',people:'village',land:'orders133',accounts:'council133',orders:'orders133',council:'council133'})){
      active(key,'district132')
      help(topic)
    }
    back()
    openPage('crew');active('hire');hit('#crew [data-id=hire570]')
    active('team');help('crew')
    ok(visible(find('#crew [data-id=escort570]'))&&!visible(find('#crew [data-id=send570_5]')),'companion actions')
    active('trips')
    ok(visible(find('#crew [data-id=send570_5]'))&&!visible(find('#crew [data-id=escort570]')),'trip actions')
    active('supply');ok(visible(find('#crew [data-id^=supply113_]')),'supplies')
    ok(document.documentElement.scrollWidth<=innerWidth,'crew overflow')
    active('main');help('pet')
    ok(![...find('#actions').querySelectorAll('h3')].some(e=>e.textContent.toLowerCase()==='вихованці'),'no double pets')
    openPage('hero');active('main');action('toAccessories127')
    ok(s.place==='bag'&&bagPage77==='gear','hero equipment')
    action('forge');ok(s.place==='forge'&&tab()==='gear','direct smithy')
    ok(visible(find('#actions [data-id^=engrave113_]')),'runes available')
    back();ok(s.place==='bag'&&bagPage77==='gear','back to equipment')
    action('gearMarket135');ok(s.place==='market'&&tab()==='main','gear shop')
    back();ok(s.place==='bag'&&bagPage77==='gear','shop return')
    openPage('wild')
    ok(find('#actions [data-id=royal]').offsetHeight&&find('#actions [data-id=tavern]').offsetHeight,'direct rest and tavern')
    ok(!find('#actions [data-id=tavern]').innerText.includes('5 ⬡'),'different rest options')
    action('tavern');back();ok(s.place==='wild','rest return')
    const errors=[]
    for(const l of [0,1,2,3,4])for(const n of [0,2,5]){
     L.value=l;s.beacons=n
     openPage('square')
     const el=find('#path62 [data-id=saga]')
     ok(el.innerText.includes(text62('log')),'visible journal')
     if(el.scrollWidth>el.clientWidth+1)errors.push([l,n,el.innerText])
    }
    return {errors}
  }""")
  assert not errors,errors
  assert not result['errors'],result
  print('PASS',width,'mobile profiles, 6 palettes, tabs, map, journal, 5 languages, cargo, herbs, help')
  page.close()
 browser.close()
