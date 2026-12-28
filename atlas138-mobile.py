"""Offline atlas UI. Use real dialogs and RPC dispatch against an in-memory fixture."""
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', (root / 'game.html').read_text())
anchor = " let previous='',presence129"
assert html.count(anchor) == 1
html = html.replace(anchor, r"""
 window.atlasFixture138=()=>{
  me={id:7,name:'Лада'};guard79={rev:1};main176={source:'campaign'}
  session={access_token:'fixture',expires_at:Date.now()/1000+600}
  const day='2026-12-26',week='2026-12-21'
  const mine={pid:7,name:'Лада',title:'Авалон',zone:0,province:1,emblem:0,people:35,cap:500,
   allies:1,vassals:2,income:325,expense:10,candidate:true,tier:17,kingdom:'Вежі',kingdomId:17,
   empire:'Рута',empireId:21,clan:'Камелот',guild:5}
  const foreign={...mine,pid:9,name:'Вітер',title:'<img src=x>Далекий дім',kingdomId:19,kingdom:'Морська варта'}
  const poll={week,pid:9,name:'Вітер',title:'Вежа',zone:0,votes:2,development:2,economy:3,diplomacy:3,control:1,score:19}
  const previous={...poll,week:'2026-12-14'}
  const zones=Array.from({length:5},(_,zone)=>({zone,players:zone?0:9,clans:zone?0:2,
   provinces:[0,zone?0:9,0],control:[null,zone?null:'Камелот',null],ruler:zone?null:previous}))
  const f=window.fixture138={mine,voted:null,contested:null,guild:5,writes:[],fail:false,errors:[]}
  request=async(path,data,token)=>{
   const {op,arg}=data
   if(path==='/rest/v1/rpc/roads_atlas138'&&token==='fixture'){
    const {zone,province,kind,offset}=arg
    if(![zone,province,offset].every(Number.isInteger))f.errors.push(arg)
    if(op!=='map')f.writes.push([op,arg])
    if(f.fail){f.fail=false;throw Error('Дані змінилися. Онови атлас і перевір результат.')}
    if(op==='vote')f.voted=arg.id
    if(op==='contest')f.contested={zone,province,guild:arg.guild}
    if(op==='emblem')mine.emblem=arg.emblem
    const seat={zone,province:1,id:5,title:'Камелот',fort:'Світло <svg>',emblem:6,members:4,lands:[3,0,0,1,0],tier:4}
    const entries=zone===0&&(province===1||province===-1)
    const lists={
     players:entries?(offset?[{...foreign,title:'Дев’ята садиба'}]:[foreign,mine]):[],
     kingdoms:entries?[{id:19,name:'Морська варта',owner:'Вітер',sigil:2,province:1,capital:'Скеля',cities:2,residents:190,empire:'Рута'}]:[],
     clans:entries?[seat,{...seat,id:6,title:'Зоря'}]:[],
     election:[poll],history:[previous],
     contest:[{week,zone,province:1,title:'Камелот',guild:5,points:4}]
    }
    return structuredClone({...f,day,week,me:7,home:0,zones,zone,province,kind,offset,
     canVote:zone===0&&!f.voted,canContest:!!f.guild&&!f.contested,
     rows:lists[kind],more:kind==='players'&&entries&&offset===0})
   }
   const base={me:7,rev:1,city:0,k:30,done:[],rows:[],extra:{}}
   if(path.endsWith('roads_crown')&&op==='fort')return {...base,extra:{keep:true,parts:[1,0,0,0,0,0]}}
   if(path.endsWith('roads_market')&&op==='wallet')return {coins:8,mine:[{title:'Авалон',kind:'keep',zone:0}]}
   if(path.endsWith('roads_world')&&op==='person')return {...base,extra:{name:arg.id===7?'Лада':'Вітер',title:'Камелот'}}
   if(path.endsWith('roads_realm')&&op==='pact')return {...base,extra:{ready:true,chief:false}}
   if(path.endsWith('roads_clan132'))return {...base,guild:f.guild,clan:{role:'member',tier:1},extra:{title:'Камелот',members:[],stones:0}}
   if(path.endsWith('roads_reliquary140')&&op==='list'&&token==='fixture')return {me:me.id,k:30,items:[]}
   if(path.endsWith('roads_social'))return {unread:{},online136:[9]}
   if(path.endsWith('roads_crown')&&op==='inbox')return base
   if(path.endsWith('roads_realms121')){
    if(op==='list')return {wins:30,rows:[],mine:[]}
    if(op==='view')return {day,wins:30,mine:[],realm:{id:arg.id,name:'Держава '+arg.id,kind:'kingdom',
     towns:[{slot:1,race:0}],owner:'Світлана',sigil:1,mine:arg.id===17,ties:[],residents:20,stock:2,subjects:0}}
   }
   f.errors.push([path,op]);throw Error('Unexpected operation: '+path+'/'+op)
  }
 }
""" + anchor)


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


def exercise(page):
    page.goto('https://fixture.invalid/')
    assert page.evaluate("""async()=>{
      for(const e of document.querySelectorAll('dialog'))e.close()
      L.value=1;art=true;motion=false
      Object.assign(s,{r:0,sex70:0,k:30,l:11,g:40,zone:0,identityPending129:false})
      if(!window.atlasFixture138)online67()
      await atlasEntry138(0,1)
      if($('net67').open)return false
      atlasFixture138()
      openPage('travel')
      return true
    }""")
    root = page.locator('#body67')
    panel = root.locator('.atlas138')
    back = root.locator('.back74')
    def tab(key):
        panel.locator('[data-atlas138="'+key+'"]').click()
        expect(panel.locator('[data-atlas138="'+key+'"]')).to_have_attribute('aria-pressed', 'true')
        layout()

    def button(text):
        return panel.get_by_role('button', name=text, exact=True).first

    def layout():
        expect(panel).to_be_visible()
        assert panel.evaluate("""root=>root.closest('dialog').scrollWidth<=root.closest('dialog').clientWidth+1&&
          [...root.querySelectorAll('section,button,select')].every(e=>e.scrollWidth<=e.clientWidth+1)&&
          !root.querySelector('img,script')&&!root.innerText.includes('undefined')"""), panel.inner_text()[:400]

    def visit(label, content):
        button(label).click()
        expect(root).to_contain_text(content)
        back.click()
        layout()

    # The map should show the same region and registered castle as the atlas.
    summary = page.locator('.plan .mapFacts139')
    expect(summary).to_contain_text('Правитель · Вітер')
    expect(summary).to_contain_text('Замки 9 · Резиденції кланів 2')
    page.locator('[data-id=region138]').click()
    facts = page.locator('.region138story .mapFacts139')
    expect(facts).to_contain_text('Замки 0 · Вільна провінція')
    page.locator('[data-province138="1"]').click()
    expect(facts).to_contain_text('Замки 9 · Контроль клану «Камелот»')
    expect(facts).to_contain_text('Твій замок «Авалон»')
    page.get_by_role('button', name='Володіння й клани ›').click()
    layout()
    expect(panel).to_contain_text('<img src=x>Далекий дім')
    assert page.evaluate("()=>guideContext119($('body67').querySelector('h3').textContent)==='politics138'")
    visit('Вітер ›', 'Вітер #9')
    visit('Зв’язки · Морська варта ›', 'Держава 19')
    visit('Імперія · Рута ›', 'Держава 21')
    button('Наступні ›').click()
    expect(panel).to_contain_text('Дев’ята садиба')
    button('‹ Попередні').click()
    tab('kingdoms')
    expect(panel).to_contain_text('Столиця «Скеля»')
    visit('Відвідати державу ›', 'Держава 19')
    tab('clans')
    expect(panel).to_contain_text('Світло <svg>')
    visit('Мій клан ›', 'Кланова резиденція')
    visit('Дипломатія ›', 'Дипломатія')
    tab('rule')
    expect(panel).to_contain_text('Підсумок 19')
    panel.get_by_label('Земля', exact=True).select_option('3')
    button('Голосування · Центральні землі ›').click()
    button('Обрати кандидата ›').click()
    for approve in (False, True):
        page.once('dialog', lambda dlg: dlg.accept() if approve else dlg.dismiss())
        button('Віддати голос').click()
        assert page.evaluate('()=>fixture138.writes.length') == int(approve)
    expect(button('Віддати голос')).to_have_count(0)
    back.click()
    visit('✓ Мій кандидат ›', 'Вітер #9')
    tab('history')
    expect(panel).to_contain_text('14.12.2026')
    tab('contest')
    panel.get_by_label('Провінція', exact=True).select_option('1')
    page.once('dialog', lambda dlg: dlg.accept())
    button('Підтримати клан · +1').click()
    expect(panel).to_contain_text('Сьогодні підтримано')
    expect(button('Підтримати клан · +1')).to_have_count(0)
    tab('mine')
    expect(panel).to_contain_text('Васали 2')
    visit('Управління замком ›', 'Укріплення й гарнізон')
    visit('Зв’язки · Вежі ›', 'Держава 17')
    visit('Королівства й союзи ›', 'Карта володінь')
    visit('Дипломатія клану ›', 'До понеділка')
    visit('Сусіди ›', '<img src=x>')
    panel.locator('summary').click()
    layout()
    expect(panel.locator('.badges138 button')).to_have_count(16)
    button('Вежа · Аметист').click()
    button('Зберегти герб').click()
    page.evaluate('()=>{fixture138.fail=true}')
    button('Оновити').click()
    root.get_by_role('button', name='Оновити атлас').click()
    assert page.evaluate('()=>fixture138.mine.emblem') == 15
    (vote, ballot), (contest, claim), (emblem, arg) = page.evaluate('()=>fixture138.writes')
    assert vote == 'vote' and ballot['week'] == '2026-12-21' and ballot['id'] == 9 and ballot['zone'] == 0
    assert contest == 'contest' and claim['guild'] == 5 and claim['province'] == 1 and claim['day'] == '2026-12-26'
    assert emblem == 'emblem' and arg['emblem'] == 15
    page.locator('#leave67').click()
    # A trip changes the current city, never the server's home or voting district.
    page.evaluate("()=>{s.zone=3; openPage('travel')}")
    for key in ('atlas138', 'politics138'):
        page.locator(f'[data-id={key}]').click()
        expect(panel.get_by_label('Земля', exact=True)).to_have_value('3')
        back.click()
    for key in ('mine138', 'estateAtlas138'):
        if key == 'estateAtlas138':
            page.evaluate("()=>openPage('estate')")
        page.locator(f'[data-id={key}]').click()
        expect(panel).to_contain_text('Центральні землі')
        tab('rule')
        expect(panel.get_by_label('Земля', exact=True)).to_have_value('0')
        back.click()
    page.evaluate("""()=>{fixture138.mine=null; fixture138.guild=null;return atlasEntry138(2,0,'mine')}""")
    expect(panel).to_contain_text('Зареєструй замок')
    expect(panel.locator('.badges138')).to_have_count(0)
    visit('Знайти клан ›', 'Знайти')
    back.click()
    expect(page.locator('#net67')).to_be_hidden()
    page.evaluate("()=>atlasEntry138(3,0,'rule')")
    expect(panel).to_contain_text('За минулий тиждень')
    back.click()
    expect(page.locator('#net67')).to_be_hidden()
    assert page.evaluate('()=>fixture138.errors') == []


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    for width in (320, 390):
        page = browser.new_page(viewport=dict(width=width, height=760), is_mobile=True,
                                has_touch=True, service_workers='block')
        page.set_default_timeout(3000)
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.route('**/*', serve)
        try:
            exercise(page)
            assert not errors, errors
            print('PASS', width, 'atlas, governor, influence, heraldry, profiles, diplomacy and return')
        finally:
            page.close()
    browser.close()
