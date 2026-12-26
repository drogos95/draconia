"""Run after node site/build.cjs. All requests stay local, including the signed update."""
import base64
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


root = Path(__file__).resolve().parents[1]
site = root / 'dist/site'
manifest = (root / 'update.json').read_bytes()
info = json.loads(base64.b64decode(json.loads(manifest)['payload']))
version, old = info['version'], '1.34.0'
release = f"releases/{info['sha256']}.html"
origin = 'https://fixture.invalid'
channel = 'https://raw.githubusercontent.com/drogos95/draconia/main/'
shell = (site / 'play.html').read_text()
# Keep the real public key, package, signature checks, IndexedDB and reload flow.
assert version != old and shell.count(f"BASE='{version}'") == 1
shell = shell.replace(f"BASE='{version}'", f"BASE='{old}'")
hero = dict(l=5, k=5, g=2525, h=12, x=14, w=1, a=0, r=1, c=2,
            place='square', sex70=1, name70='Марена')


def exercise(browser, width, defer):
    state = {'cookies': [], 'origins': [{'origin': origin, 'localStorage': [
        {'name': 'road13', 'value': json.dumps(hero)}]}]}
    page = browser.new_page(viewport={'width': width, 'height': 740}, is_mobile=True,
                            has_touch=True, service_workers='block', storage_state=state)
    page.set_default_timeout(6000)
    errors, requests, paused = [], [], []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    cors = {'Access-Control-Allow-Origin': origin}

    def serve(route):
        url = route.request.url.split('?', 1)[0]
        requests.append(url)
        if url == origin + '/play':
            return route.fulfill(body=shell, content_type='text/html; charset=utf-8')
        if url.startswith(origin + '/') and re.fullmatch(r'/assets/[a-f0-9]{64}\.(?:webp|jpeg)', urlsplit(url).path):
            return route.fulfill(path=site / urlsplit(url).path[1:])
        if url == channel + 'update.json':
            return route.fulfill(body=manifest, content_type='application/json', headers=cors)
        if url == channel + release:
            # Keep the first download pending until the real settings dialog is open.
            if requests.count(url) == 1:
                paused.append(route)
                return
            return route.fulfill(path=root / 'game.html', headers=cors)
        return route.abort()

    page.route('**/*', serve)
    settings = page.locator('#prefs119[open]')
    status = settings.locator('#rsStatus')
    apply = settings.locator('#rsApply')
    current = page.locator('#files119 b')

    def ready():
        expect(settings).to_be_visible()
        expect(apply).to_be_visible()
        expect(apply).to_be_enabled()
        expect(apply).to_have_text('Застосувати оновлення')
        expect(status).to_contain_text(f'Оновлення {version} готове. Натисни')
        expect(status).to_contain_text('Застосувати оновлення')
        assert page.evaluate("()=>!localStorage.getItem('roads.active')")
        assert requests.count(channel + release) == 1

    try:
        with page.expect_request(channel + release):
            page.goto(origin + '/play')
            page.locator('#gear').click()
            settings.locator('#filesTitle119').click()
            expect(current).to_have_text('Draconia Reborn · ' + old)
        expect(apply).to_be_disabled()
        assert len(paused) == 1
        paused.pop().fulfill(path=root / 'game.html', headers=cors)
        ready()

        # Observe the game's real save decision across the navigation.
        page.evaluate("""() => {
          const can=Roads.canRefresh
          Roads.canRefresh=()=>{
            const result=can()
            sessionStorage.checks=(sessionStorage.checks||'')+(result?'Y':'N')
            return result
          }
        }""")
        if defer:
            with page.expect_response(channel + 'update.json?*'):
                settings.locator('#rsCheck').click()
            ready()
            page.evaluate('()=>{moving=true}')
            apply.click()
            expect(settings).to_be_visible()
            expect(apply).to_be_enabled()
            expect(status).to_contain_text('дочекайся збереження')
            assert page.evaluate("()=>sessionStorage.checks==='N'&&!localStorage.getItem('roads.active')")
            assert requests.count(origin + '/play') == 1
            page.evaluate('()=>{moving=false}')

        # Unflushed progress must survive both the backup and the actual restart.
        page.evaluate('()=>{s.g+=10}')
        with page.expect_event('framenavigated', predicate=lambda frame: frame == page.main_frame):
            apply.click()
        expect(current).to_have_text('Draconia Reborn · ' + version)
        assert requests.count(origin + '/play') == 2
        assert requests.count(channel + release) == 1
        checks, active, rollback, *saves = page.evaluate("""()=>[
          sessionStorage.checks,localStorage['roads.active'],localStorage['roads.rollback'],
          s,JSON.parse(localStorage.road13),JSON.parse(localStorage['roads.before'])
        ]""")
        assert checks == ('NY' if defer else 'Y'), checks
        assert (active, rollback) == (version, old)
        expected = dict(hero, g=hero['g'] + 10)
        for saved in saves:
            for key in ('name70', 'sex70', 'r', 'l', 'k', 'g', 'place'):
                assert saved[key] == expected[key], (key, saved[key], expected[key])
        assert not errors, errors
        print('PASS', width, old, '→', version, 'defer + retry' if defer else 'apply', 'hero preserved')
    finally:
        page.close()


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    exercise(browser, 320, defer=True)
    exercise(browser, 390, defer=False)
    browser.close()
