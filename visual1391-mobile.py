"""Offline Chromium regression tests for the creator and trading on small screens."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = re.sub(r'@@([a-f0-9]{64}\.(?:jpeg|webp))@@', r'/assets/\1',
                (root / 'game.html').read_text())


def serve(route):
    url = route.request.url
    if url == 'https://game.invalid/':
        return route.fulfill(body=source, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://game\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    route.abort()


def play(browser, width, height):
    errors = []
    page = browser.new_page(viewport=dict(width=width, height=height),
                            has_touch=True, is_mobile=True, service_workers='block')
    page.route('**/*', serve)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(4500)
    page.goto('https://game.invalid/')
    tap = page.tap
    evaluate = page.evaluate
    evaluate("""()=>{
        $('create70').close()
        L.value=1;motion=false;art=true;character70(true)
    }""")
    name = page.locator('.intro70 input')
    assert name.evaluate("""e=>{
        const ctx=document.createElement('canvas').getContext('2d')
        ctx.font=getComputedStyle(e).font
        return ctx.measureText(e.placeholder).width<=e.clientWidth-14
    }""")
    name.fill('А')
    tap('#create70 .buttons70 button.on')
    assert evaluate("""()=>{
        const error=$('nameError70').getBoundingClientRect()
        return document.activeElement.matches('input[aria-invalid=true]') &&
          error.height>0 && error.top>=$('create70').getBoundingClientRect().top &&
          error.bottom<=document.querySelector('.buttons70').getBoundingClientRect().top
    }""")
    name.fill('Артур')
    tap('#create70 .buttons70 button.on')
    assert evaluate("!$('create70').open && s.name70==='Артур'")
    evaluate("""()=>{
        Object.assign(s,{k:16,l:13,turns:45,h:12,g:100000,property:3,herbs:12,grain:10})
        openPage('square')
    }""")
    tap('#hub64 [data-id=trade]')
    tap('#actions [data-id=market]')
    if page.locator('[data-show119=main][aria-pressed=false]').count():
        tap('[data-show119=main]')
    tap('#actions [data-id=buyPotion]')
    assert evaluate('s.p===1')
    # The regular armour purchase dialog still needs two readable tap targets.
    gold = evaluate('s.g')
    page.locator('#actions .outfit130').first.tap()
    assert page.locator('#purchase182 button').count() == 2
    assert evaluate("""()=>[...document.querySelectorAll('#purchase182 button')].every(el=>{
        const text=document.createRange()
        text.selectNodeContents(el)
        return text.getClientRects().length===1 && el.offsetHeight>=44
    })""")
    tap('#purchase182 button:not(.on)')
    page.wait_for_function("!document.getElementById('purchase182')")
    assert evaluate('s.g') == gold
    # Market and bag share a single vault. Cancel the first quote and
    # complete the purchase from the second entry point.
    for place in ('market', 'bag'):
        if place == 'bag':
            tap('footer [data-id=bag]')
            tap('#innTabs74 [data-bag77=gear]')
        assert page.locator('#actions [data-id^="kit180_"],#actions .piece180').count() == 0
        tap('#actions .linkJ140')
        tap('#vault140 [data-filter="buy"]')
        tap('#vault140 [data-item="96"]')
        tap('#vault140 [data-confirm142="buy"]')
        assert evaluate('s.g') == gold
        for selector in ('[data-cancel142="buy"]', '[data-op="buy"]'):
            assert page.locator('#vault140 ' + selector).evaluate(
                'e=>e.offsetHeight>=44 && e.scrollWidth<=e.clientWidth+1')
        if place == 'market':
            tap('#vault140 [data-cancel142="buy"]')
            assert evaluate('[s.g,own140(96)]') == [gold, False]
        else:
            tap('#vault140 [data-op="buy"]')
            assert evaluate('[s.g,level140(96),equipped140(0)]') == [gold-180, 1, 96]
        assert evaluate('s.place') == place
        tap('#vault140 header button')
    tap('footer [data-id=square]')
    tap('#hub64 [data-id=trade]')
    tap('#actions [data-id=forge]')
    for lang in range(5):
        evaluate('i=>{L.value=i;s.r=i;render()}', lang)
        assert page.locator('[data-id=work] small').evaluate("""el=>{
            const rgb=getComputedStyle(el).color.match(/[0-9]+/g).map(Number)
            return Math.min(...rgb.slice(0,3))>180 && el.scrollWidth<=el.clientWidth+1
        }""")
        assert evaluate('document.documentElement.scrollWidth<=innerWidth')
    tap('#actions [data-id=work]')
    assert evaluate('s.jobs===4')
    assert not errors, errors
    print('PASS', width, 'creator validation, purchase, bag, five forge palettes and work')
    page.close()


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),
                                     args=['--no-sandbox', '--disable-gpu'])
    for size in [(320, 640), (390, 844)]:
        play(browser, *size)
    browser.close()
