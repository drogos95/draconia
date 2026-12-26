"""Mobile estate → castle → bureau regression. No accounts, network or live writes."""
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


root = Path(__file__).resolve().parent
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', (root / 'game.html').read_text())
anchor = " let previous='',presence129"
assert html.count(anchor) == 1
# Keep real click capture, route flush, RPC dispatch, registration form and dialog history.
# Only the disposable page has a synthetic account and the local transport below.
html = html.replace(anchor, r"""
 window.startCastle137=mode=>{
  const old=mode==='old'||mode==='retained'
  const wins=mode==='retained'?9:old?10:mode==='early'?15:16
  const tier=old?5:mode==='early'?11:12
  me={id:7,name:'Лада'}; session={access_token:'fixture',expires_at:Date.now()/1000+600}
  guard79={rev:1}; main176={source:'campaign'}
  const wallet={wins,rev:42,coins:8,jobs:0,eligible137:false,
    mine:old?[{kind:'keep',title:'Старий двір',zone:3,visits:19,fund:4}]:[]}
  const fixture=window.castle137={wallet,writes:[],routes:[],unexpected:[],fail:false}
  const parts=old?[2,1,1,0,0,1]:[0,0,0,0,0,0]
  request=async(path,data)=>{
   const endpoint=path.split('/').pop(),{op,arg}=data
   if(endpoint==='roads-guard'&&['navigate129',''].includes(data.cmd)){
    fixture.routes.push(...data.via||[])
    return {rev:guard79.rev+1,state:structuredClone(s),
     view:{trail:structuredClone(trail),navGroup,tavern74,office74,innZone74,bagPage77,
      table79,editor79,openBed,ledger60,journal,gateOpen,barnOpen,priceOrigin,pricesOpen}}
   }
   if(endpoint==='roads_crown'&&op==='fort'&&!arg.do){
    const keep=wins>=10&&wallet.mine.some(v=>v.kind==='keep')
    return {me:7,rev:5,k:wins,city:0,rows:[],done:[],extra:{keep,open:false,parts}}
   }
   if(endpoint==='roads_market'&&op==='wallet')return structuredClone(wallet)
   if(endpoint==='roads_market'&&op==='build'){
    fixture.writes.push(structuredClone(arg))
    if(fixture.fail){fixture.fail=false;throw Error('Стан змінився. Онови дані замку.')}
    if(wallet.eligible137&&arg.free137===true&&arg.rev===wallet.rev&&!wallet.mine.length){
     wallet.mine.push({kind:'keep',title:arg.title,zone:arg.zone,visits:0,fund:0})
     wallet.rev++
     return structuredClone(wallet)
    }
   }
   if(endpoint==='roads_social'&&op==='sync')return {unread:{},online136:[]}
   if(endpoint==='roads_crown'&&op==='inbox')return {me:7,rows:[]}
   fixture.unexpected.push([endpoint,op])
   throw Error('Unexpected operation: '+endpoint+'/'+op)
  }
  Object.assign(s,{k:wins,l:10,sex70:1,identityPending129:false,r:0,h:12,g:40,zone:0,property:0,
    tav:1,inCity:0,cash:0,united127:true,road15:{...newHome127(),tier118:tier}})
  openPage('square')
 }
""" + anchor)


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


def exercise(page, mode):
    page.goto('https://fixture.invalid/')
    page.evaluate("""mode=>{
      for(const dialog of document.querySelectorAll('dialog'))dialog.close()
      L.value=1; art=true; motion=false
      if(!window.startCastle137)online67()
      startCastle137(mode)
    }""", mode)
    box = page.locator('#net67')
    body = box.locator('#body67')
    back = body.locator('button.back74')
    register = body.get_by_role('button', name='Назвати замок · безкоштовно ›')
    bureau = body.get_by_role('button', name='Бюро замовлень ›')
    castle = page.locator('[data-show119=castle]')

    def panel(title):
        expect(body.locator(':scope > h3')).to_have_text(title)
        assert box.evaluate("""el=>document.documentElement.scrollWidth<=innerWidth &&
            el.scrollWidth<=el.clientWidth+1 && [...el.querySelectorAll('button,input,select')]
            .filter(b=>b.offsetWidth).every(b=>b.scrollWidth<=b.clientWidth+1)"""), (title, mode)

    page.locator('#menu [data-id=estate]').click()
    page.locator('[data-show119=venues]').click()
    expect(page.locator('#title')).to_have_text('Мої заклади')
    expect(page.locator('#actions [data-id=venueKeep132]')).to_have_count(0)
    assert 'Бюро замовлень' not in page.locator('#actions').inner_text()
    expect(castle).to_have_text('Управління замком')
    castle.click()
    panel('Управління замком')
    assert page.evaluate("()=>castle137.routes.includes('hub64/estate/0')")
    assert '1 200' not in body.inner_text() and 'Заснувати замок' not in body.inner_text()

    if mode == 'early':
        expect(register).to_have_count(0)
        expect(bureau).to_have_count(0)
        expect(body).to_contain_text('15/16')
        expect(body).to_contain_text('Малий замок')
        body.get_by_role('button', name='До оселі ›').click()
        expect(page.locator('[data-show119=main]')).to_have_attribute('aria-pressed', 'true')
    elif mode == 'retained':
        expect(body).to_contain_text('Старий двір')
        expect(body).to_contain_text('Замок збережено')
        expect(register).to_have_count(0)
        expect(bureau).to_have_count(0)
        back.click()
    else:
        if mode == 'new':
            # A local tier alone must not allow registration before the server agrees.
            expect(body).to_contain_text('Дочекайся синхронізації')
            expect(register).to_have_count(0)
            page.evaluate('()=>{castle137.wallet.eligible137=true}')
            body.get_by_role('button', name='Оновити', exact=True).click()
            register.click()
            panel('Назва замку')
            title = body.locator('input')
            city = body.get_by_label('Місто')
            submit = body.get_by_role('button', name='Зберегти без оплати')
            title.fill('А')
            submit.click()
            expect(box.locator('#status67')).to_contain_text('2–24')
            selected = city.locator('option[value="2"]').text_content()
            prompts = []

            def confirm(dialog):
                prompts.append(dialog.message)
                if len(prompts) == 1:
                    dialog.dismiss()
                else:
                    dialog.accept()

            for attempt in range(3):
                title.fill(' Авалон ')
                city.select_option('2')
                page.once('dialog', confirm)
                submit.click()
                assert len(prompts) == attempt+1 and '«Авалон»' in prompts[-1] and selected in prompts[-1]
                if attempt == 0:
                    panel('Назва замку')
                    assert page.evaluate('()=>!castle137.writes.length')
                    page.evaluate('()=>{castle137.fail=true}')
                elif attempt == 1:
                    expect(box.locator('#status67')).to_contain_text('Стан змінився')
                    expect(bureau).to_have_count(0)
                    register.click()
            expect(box.locator('#status67')).to_contain_text('Назву збережено')
            assert page.evaluate('()=>castle137.writes') == [dict(kind='keep', title='Авалон',
                    zone=2, free137=True, rev=42)] * 2
            owner = '«Авалон» · ' + selected
        else:
            owner = '«Старий двір»'
        panel('Управління замком')
        expect(body).to_contain_text(owner)
        expect(body).to_contain_text('Облоги вимкнено')
        expect(body).to_contain_text('Укріплення й гарнізон · '+('5' if mode == 'old' else '0')+'/18')
        expect(register).to_have_count(0)
        bureau.click()
        panel('Бюро замовлень')
        expect(body).to_contain_text(owner)
        expect(body).to_contain_text('Вільні замовлення · '+('4' if mode == 'old' else '0')+'/10')
        if mode == 'old':
            expect(body).to_contain_text('Виконано замовлень 19')
        expect(body.get_by_role('button', name='Розмістити замовлення · −40 ⬡')).to_have_count(1)
        back.click()
        panel('Управління замком')
        expect(bureau).to_have_count(1)
        back.click()

    expect(box).not_to_be_visible()
    if mode != 'early':
        expect(page.locator('[data-show119=venues]')).to_have_attribute('aria-pressed', 'true')
    if mode != 'new':
        assert page.evaluate('()=>!castle137.writes.length')
    assert page.evaluate('()=>[s.g,castle137.wallet.coins,castle137.unexpected]') == [40, 8, []]
    page.locator('#back').click()
    expect(page.locator('#menu [data-id=estate]')).to_be_visible()


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    for width in (320, 390):
        page = browser.new_page(viewport=dict(width=width, height=760), is_mobile=True,
                                has_touch=True, service_workers='block')
        page.set_default_timeout(4000)
        errors = []
        page.on('pageerror', lambda exc: errors.append(str(exc)))
        page.route('**/*', serve)
        try:
            for mode in ('new', 'old', 'early', 'retained'):
                exercise(page, mode)
                assert not errors, errors
                print('PASS', width, mode, 'castle, bureau access and return')
        finally:
            page.close()
    browser.close()
