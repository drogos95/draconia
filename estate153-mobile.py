"""Shared bank input, transfer safety, estate navigation and trading. Offline fixtures only."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

fixture=runpy.run_path(str(Path(__file__).resolve().parent/'reliquary142-mobile.py'))


def check(browser,width):
    errors=[]
    page=fixture['open_game'](browser,width,810,errors)
    ev=page.evaluate
    get=page.locator
    ev("""()=>{
      Object.assign(s,{k:36,l:15,r:5,c:2,turns:0,peak:15,sex70:0,identityPending129:false,
       e:null,dead:false,g:1000,b:225,p:0,a:0,w:0,zone:0,beacons:5,property:3,tav:1,tipsOff:true})
      s.h=max()-1; s.m=2; s.restDay=-1; s.tickets=ticketCap()
      openPage('banking')
    }""")
    amount=get('#actions input[data-id=bankAmount130]')
    put=get('#actions [data-id=bankPut130]')
    take=get('#actions [data-id=bankTake130]')
    assert not get('#actions [data-id=bank],#actions [data-id=withdraw]').count()
    assert get('.amount153 button').count()==5 and put.is_disabled() and take.is_disabled()
    get('.amount153 [data-amount153="100"]').tap()
    assert amount.input_value()=='100' and put.is_enabled() and take.is_enabled()
    assert ev('[s.g,s.b]')==[1000,225]
    assert ev("""()=>[...commands79('actions').keys()].filter(k=>k.includes('bank'))""")==[
      'actions/bankPut130/0','actions/bankTake130/0']
    get('.amount153 [data-source153=take]').tap()
    assert amount.input_value()=='225' and take.is_enabled() and put.is_disabled()
    ev('refreshAt68=Date.now();tick()')
    assert amount.input_value()=='225' and take.is_enabled() and put.is_disabled()
    assert ev('[s.g,s.b]')==[1000,225]
    take.tap()
    assert ev('[s.g,s.b]')==[1225,0] and amount.input_value()=='' and take.is_disabled()
    get('.amount153 [data-source153=put]').tap()
    assert amount.input_value()=='1225' and put.is_enabled() and take.is_disabled()
    put.tap()
    assert ev('[s.g,s.b]')==[0,1225] and amount.input_value()==''
    amount.fill('0')
    assert take.is_disabled()
    amount.fill('50')
    take.tap()
    assert ev('[s.g,s.b]')==[50,1175]
    ev("""()=>{s.g=2100;s.h=max()-1;s.m=2;guard79={rev:1};s.united127=true
      nightEntry126=()=>{window.didSleep=true}
      societyEntry127=tab=>{window.tab153=tab}
      hallEntry127=()=>{}
      openPage('estate')
    }""")
    for shortcut,tab in [('work153','work'), ('stock153','stock'), ('farm153','farm'), ('estate','main')]:
        ev("openPage('square')")
        assert get('#menu [data-group153=city] #local').count()==1
        get('#menu [data-id='+shortcut+']').tap()
        assert ev("s.place==='estate' && s.turns===0")
        assert get('#sections119 [aria-pressed=true]').get_attribute('data-show119')==tab
        assert get('#local').count()==1
    assert not get('#actions [data-id=night126]').count()
    assert get('#actions [data-id=atHome]').is_visible()
    get('#sections119 [data-show119=venues]').tap()
    assert get('#actions [data-id=innOffice]').is_visible() and not get('.market170:visible').count()
    get('#sections119 [data-show119=workshops]').tap()
    assert not get('#actions [data-id=innOffice]').is_visible()
    assert all(x in get('#actions').inner_text() for x in ['Аптека','Академія','Стайня'])
    assert ev("document.documentElement.scrollWidth<=innerWidth+1")
    ev("openPage('tavern')")
    assert not get('#actions [data-id=pastime]').count()
    get('#actions [data-id=night126]').tap()
    assert ev('window.didSleep')
    ev("openPage('adventures135')")
    get('#actions [data-id=night135]').tap()
    assert ev('window.tab153')=='night135'
    ev("()=>{guard79=null;s.turns=0;openPage('wild')}")
    assert get('#actions [data-id=pastime]').is_visible()
    ev("()=>{s.tickets=ticketCap();openPage('leisure')}")
    assert 'максимум квитків' in get('#actions').inner_text()
    ev("()=>{s.load={from:0,day:s.day,cost:15};openPage('trade');openCargo74()}")
    assert get('#actions [data-id=cratePort]').is_visible()
    summary=get('#market59 summary')
    assert '→' not in summary.inner_text()
    summary.tap()
    get('#market59 [data-id=priceNext]').wait_for()
    assert get('#market59 strong').count()>=6
    assert not errors,errors
    print('PASS',width,'bank choices, no implicit transfers, rollover, estate, rest, raids, tickets and cargo')
    page.close()


if __name__=='__main__':
    with sync_playwright() as engine:
        browser=engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                       args=['--disable-gpu'])
        for width in (320,390):
            check(browser,width)
        browser.close()
