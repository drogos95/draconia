"""Mobile acceptance test for local city campaigns and journal controls."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

fixture = runpy.run_path(str(Path(__file__).with_name('reliquary142-mobile.py')))
setup = """()=>{
 Object.assign(s,{identityPending129:false,sex70:0,name70:'Лада',k:10,l:7,peak:15,x:0,g:1000,
    zone:0,r:0,c:0,beacons:5,day:Math.floor(Date.now()/period),turns:60,turnAt164:Date.now(),
    place:'square',room:'',e:null,dead:false})
 s.h=max()
 openPage('square')
}"""
with sync_playwright() as engine:
    browser=engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),args=['--disable-gpu'])
    for width in (320,390):
        errors=[]
        p=fixture['open_game'](browser,width,760,errors)
        p.evaluate(setup)
        square=p.locator('#hub64 .bulletin151')
        assert p.locator('#menu [data-id=wild]').is_visible()
        assert square.is_visible(),p.evaluate("Array.from(document.querySelectorAll('.bulletin151'),e=>[e.parentElement.id,e.offsetWidth,e.offsetHeight])")
        square.locator('summary').tap()
        assert square.locator('button').count()==2
        for button in square.locator('button').all():
            assert button.bounding_box()['height']>=44
        square.locator('button').first.tap()
        assert p.evaluate('[s.civic151.side,s.civic151.n]')==[0,0]
        p.evaluate("""()=>{
         const task=['work','hunt','win'][pathOf151(s.civic151,crises151)]
         mark64(task);mark64(task)
         openPage('tasks')
        }""")
        tasks=p.locator('#actions .bulletin151')
        p.locator('#sections119 [data-show119=story]').tap()
        assert tasks.is_visible(),p.evaluate("[s.place,s.room,Array.from(document.querySelectorAll('.bulletin151'),e=>[e.parentElement.id,e.offsetWidth,e.offsetHeight]),actions.innerText.slice(0,140)]")
        tasks.locator('summary').tap()
        tasks.locator('button').tap()
        assert p.evaluate('[s.g,s.trust151,s.civic151.n]')==[1035,1,3]
        for lang in (1,0,2,3,4):
            p.evaluate("""lang=>{
             L.value=lang
             s.legacy151={id:2,z:3,n:0,start:10,side:-1}
             delete s.civic151
             openPage('square');render()
            }""",lang)
            square.locator('summary').tap()
            assert square.locator('button').count()==4
            assert square.evaluate("""el=>[el,...el.querySelectorAll('button,section,b,small,summary')].every(
             e=>e.scrollWidth<=e.clientWidth+2 && e.getBoundingClientRect().right<=innerWidth+1)"""),(width,lang)
            if lang==1:
                fixture['screenshot'](square,'stories-'+str(width))
        assert not errors,errors
        p.close()
    browser.close()
print('PASS crisis from square to journal, legendary choices, 320 and 390 px × 5 languages')
