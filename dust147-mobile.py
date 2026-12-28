"""Exercise the duplicate confirmation and dispatch without connecting to a real account."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

fixture = runpy.run_path(str(Path(__file__).with_name('reliquary142-mobile.py')))
setup = """lang=>{
  L.value=String(lang)
  const owned=Array.from({length:21},(_,i)=>32+i)
  Object.assign(s,{identityPending129:false,sex70:0,name70:'Лада',k:36,l:1,r:5,c:2,zone:0,
    dead:false,e:null,room:'',jewels140:{owned,worn:owned.slice(0,8),levels:{32:7,41:3},rev:14,
      copies:Object.fromEntries(owned.slice(0,20).map(id=>[id,id===32?999:1])),dust:6}})
  initJewels140()
  openPage('hero')
  window.requests147=[]
  send79=async command=>{
    requests147.push(command)
    await new Promise(resolve=>setTimeout(resolve,35))
    if(window.deny147||!actJewel140(command))return false
    s=structuredClone(s)
    guard79={rev:guard79.rev+1}
    return true
  }
  if(lang!==1)guard79={rev:20}
  openReliquary140()
}"""


def exercise(browser, lang):
    errors = []
    p = fixture['open_game'](browser, 320, 640, errors)
    ev = p.evaluate
    ev(setup, lang)
    panel = p.locator('#vault140[open]')
    button = '[data-confirm142=dustall]'
    confirm = '[data-op=dustall]'
    state = 'JSON.stringify(s.jewels140)'

    def click(selector):
        panel.locator(selector).tap()
        ev(fixture['layout'])
        assert not errors, errors

    click('[data-filter=copies]')
    before = ev(state)
    assert '1018' in panel.locator('[data-filter=copies]').inner_text()
    if lang == 1:
        assert panel.locator(button).inner_text() == 'Розібрати всі дублікати'
    # Search results are a view only. The quote must cover all inventory pages.
    panel.locator('input[type=search]').fill(ev('name140(32)'))
    assert panel.locator('[data-item]').count() == 1
    click(button)
    text = panel.locator('.verify142').inner_text()
    assert '1018' in text and '+3058' in text and '6 → 3064' in text, text
    click('[data-cancel142=dustall]')
    assert before == ev(state) and ev('requests147.length') == 0
    click(button)
    ev('()=>{s.jewels140.rev++}')
    click(confirm)
    assert ev('requests147.length') == 0 and ev('s.jewels140.copies[32]') == 999
    if lang == 2:
        ev('()=>{window.deny147=true}')
        click(button)
        click(confirm)
        p.wait_for_function("!$('vault140').hasAttribute('aria-busy')")
        assert ev('requests147.length') == 1 and ev('s.jewels140.copies[32]') == 999
        ev('()=>{window.deny147=false;requests147.length=0}')
    if lang == 3:
        ev("()=>{s.jewels140.dust=99999}")
        click('[data-filter=copies]')
        assert panel.locator(button).is_disabled()
        assert ev('requests147.length') == 0 and ev('s.jewels140.copies[32]') == 999
        ev("()=>{s.jewels140.dust=6}")
        click('[data-filter=copies]')
    click(button)
    # A second tap while acknowledgement is pending cannot send a second request.
    panel.locator(confirm).evaluate('b=>{b.click();b.click()}')
    p.wait_for_function("!$('vault140').hasAttribute('aria-busy')")
    ev(fixture['layout'])
    assert panel.locator(button).count() == 0
    assert ev('requests147') == ([] if lang == 1 else [f"jewel140/dustall/0/15/{ev('s.day')}"])
    assert ev("""()=>{
      const j=s.jewels140
      return j.dust===3064&&j.rev===16&&!Object.keys(j.copies).length&&
       j.owned.length===21&&j.levels[32]===7&&j.levels[41]===3&&setLevels140()[4]===8
    }""")
    click('[data-filter=own]')
    assert panel.locator('[data-slot] .jewel140').count() == 8
    assert not errors, errors
    p.close()
    print('PASS bulk salvage · language', lang, flush=True)


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--no-sandbox', '--disable-gpu'])
        try:
            for language in range(5):
                exercise(browser, language)
        finally:
            browser.close()
