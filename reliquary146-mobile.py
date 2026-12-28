"""python3 reliquary146-mobile.py — mobile views and simulated acknowledgements, offline."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

# Reuse the local-only request router, fixed clock, viewport and generic layout checks.
fixture = runpy.run_path(str(Path(__file__).with_name('reliquary142-mobile.py')))

setup = """([lang, connection]) => {
 L.value=String(lang)
 Object.assign(s,{identityPending129:false,sex70:0,name70:'Лада',k:200,l:12,r:0,c:0,zone:0,
   g:4680,kit180:[],made:0,runes:0,vaultWins:[6,3,3,2,1],amulet:0,dead:false,e:null,room:'',
   jewels140:{owned:[56,57,58,59,60,61,62,63,40,41,42,43,44,80,83],worn:[56,41,42,43,44,-1,-1,-1],rev:7}})
 initJewels140()
 openPage('hero')
 window.calls146=[]
 if(connection!=='local'){
  guard79={rev:51}
  send79=async cmd=>{
   calls146.push(cmd)
   await new Promise(resolve=>setTimeout(resolve,20))
   if(connection==='interrupt' && calls146.length===2)return false
   if(!cmd.startsWith('jewel140/wear/')||!actJewel140(cmd))return false
   // Real acknowledgements replace both references, even when the account stays the same.
   s=JSON.parse(JSON.stringify(s))
   guard79={rev:guard79.rev+1}
   return true
  }
 }
 openReliquary140()
}"""


def exercise(browser, width, height, lang, connection):
    errors = []
    p = fixture['open_game'](browser, width, height, errors)
    ev = p.evaluate
    ev(setup, [lang, connection])
    box = p.locator('#vault140[open]')

    def audit():
        assert not errors, errors
        ev(fixture['layout'])

    def tap(selector):
        box.locator(selector).first.tap()
        audit()

    audit()
    tap('[data-tab="sets"]')
    tiles = box.locator('button[data-set]')
    assert tiles.count() == 12
    assert tiles.evaluate_all("""nodes=>nodes.every(el=>{
      const n=setLevels140()[+el.dataset.set]
      const tiers=[...el.querySelectorAll('.threshold146')]
      return tiers.length===4&&tiers.every((t,i)=>t.offsetHeight&&t.innerText.trim()&&
        t.dataset.state===(n>=2*i+2?'active':n>=2*i?'next':'locked'))
    })""")
    for mode, first in [('index', 0), ('worn', 5), ('owned', 7)]:
        box.locator('select[data-sort146]').select_option(mode)
        audit()
        assert tiles.first.get_attribute('data-set') == str(first)
    fixture['screenshot'](p, f'sets146-{width}-{lang}')
    state = 'JSON.stringify([s.g,s.amulet,s.jewels140])'
    before = ev(state)
    tap('[data-best146]')
    tap('[data-mode146="magic"]')
    tap('[data-back146]')
    assert tiles.count() == 12 and ev(state) == before
    tap('[data-tab="bag"]')
    tap('[data-filter="amulets"]')
    cards = box.locator('section.lab142')
    assert cards.count() == 5
    assert cards.evaluate_all('els=>els.every(e=>e.offsetHeight>0&&e.offsetHeight<240)')
    fixture['screenshot'](p, f'charms146-{width}-{lang}')
    tap('[data-tab="bag"]')
    tap('[data-filter="own"]')
    tap('[data-best146]')
    for mode in ('attack', 'defense', 'magic', 'gold', 'xp'):
        tap(f'[data-mode146="{mode}"]')
        assert ev(state) == before and ev('calls146.length') == 0
    fixture['screenshot'](p, f'best146-{width}-{lang}')
    target, worn = ev("[bestOutfit146('xp').ids,s.jewels140.worn]")
    changes = sum(a != b for a, b in zip(target, worn))
    assert changes >= 3 and target[0] == 80 and target[3] == 83
    box.locator('[data-apply146]').tap()
    p.wait_for_function("!$('vault140')?.matches('[aria-busy=true]') && !$('vault140')?.querySelector('.pageJ140')?.inert")
    audit()
    after, revision, commands, gold, charm = ev('[s.jewels140.worn,s.jewels140.rev,calls146,s.g,s.amulet]')
    assert gold == 4680 and charm == 0
    if connection == 'interrupt':
        assert len(commands) == 2 and revision == 8, (commands, revision)
        accepted = int(commands[0].split('/')[2])
        assert accepted == target[accepted % 8]
        worn[accepted % 8] = accepted
        assert after == worn
    else:
        assert after == target and revision == 7 + changes, (after, target, revision)
        assert len(commands) == (0 if connection == 'local' else changes)
    for index, cmd in enumerate(commands):
        item = int(cmd.split('/')[2])
        assert item == target[item % 8]
        assert cmd == f"jewel140/wear/{item}/{7+index}/{ev('s.day')}"
    assert not errors, errors
    p.close()
    print('PASS', width, height, lang, connection, 'tiers, sorting, compact charms, preview and outfit commands', flush=True)


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--no-sandbox', '--disable-gpu'])
        try:
            for case in ((320, 640, 1, 'local'), (390, 844, 1, 'online'),
                         (320, 640, 2, 'interrupt'), (390, 844, 2, 'local')):
                exercise(browser, *case)
        finally:
            browser.close()
