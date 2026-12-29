"""Exercise the smith, market and dust routes using only local game files."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

fixture = runpy.run_path(str(Path(__file__).resolve().with_name('reliquary142-mobile.py')))


def check(browser, width):
    errors = []
    page = fixture['open_game'](browser, width, 800, errors)
    page.evaluate("""()=>{
      Object.assign(s,{k:36,l:15,peak:15,zone:0,c:0,r:0,sex70:0,identityPending129:false,
        name70:'Лада',jobs:0,beacons:5,smith:35,g:5000,w:0,a:0,shards:60,scales:12,
        made:0,orders:0,runes:0,dead:false,e:null,room:''})
      openPage('trade')
    }""")
    forge = page.locator('#actions button[data-id=forge]')
    assert '0/5' in forge.inner_text() and 'Спорядження' in forge.inner_text()
    link = page.locator('#actions .linkJ140')
    dialog = page.locator('#vault140[open]')
    page.locator('#actions [data-id=market]').tap()
    assert 'Зброя й броня' in page.locator('#actions .outfit130').first.inner_text()
    link.tap()
    assert dialog.locator('[data-filter=buy][aria-pressed=true]').count() == 1
    assert dialog.locator('button[data-item]').count() == 9
    assert not dialog.locator('[data-star153]').count()
    dialog.locator('header button').tap()
    page.evaluate("openPage('trade')")
    forge.tap()
    link.tap()
    assert dialog.locator('[data-filter=craft][aria-pressed=true]').count() == 1
    assert not dialog.locator('[data-star153]').count()
    dialog.locator('header button').tap()
    page.locator('#sections119 [data-show119=gear]').tap()
    page.locator('#actions [data-id=starShop]').tap()
    link.tap()
    assert dialog.locator('[data-star153]').count() == 3
    assert not dialog.locator('button[data-item],[data-filter=buy],[data-confirm142=buy]').count()
    assert 'Мандрівний купець' not in dialog.inner_text()
    assert dialog.locator('[data-confirm142=forge]:enabled').count() == 1
    first = dialog.locator('[data-star153="0"]')
    first.locator('[data-confirm142=forge]').tap()
    assert 'Амулет підмайстра' in first.locator('.verify142').inner_text()
    first.locator('[data-cancel142=forge]').tap()
    assert page.evaluate('[s.g,s.made]') == [5000, 0]
    for i in range(3):
        card = dialog.locator(f'[data-star153="{i}"]')
        card.locator('[data-confirm142=forge]').tap()
        card.locator('[data-op=forge]').tap()
        assert page.evaluate('s.made') == i + 1
    assert page.evaluate('s.g') == 5000 - 30 - 75 - 150
    first.locator('[data-confirm142=rune]').tap()
    first.locator('[data-op=rune]').tap()
    assert page.evaluate('hasRune(0)')
    first.locator('input').fill('Зоряна іскра')
    first.locator('[data-op=name]').tap()
    assert page.evaluate('s.craft0') == 'Зоряна іскра'
    assert 'Зоряна іскра' in first.inner_text()
    assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    dialog.locator('[data-tab=bag]').tap()
    assert dialog.locator('[data-filter=own][aria-pressed=true]').count() == 1
    assert not errors, errors
    page.close()
    print('PASS', width, 'px, market, dust, workshop, confirmation, costs, rune and name')


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'))
        for width in (320, 390):
            check(browser, width)
        browser.close()
