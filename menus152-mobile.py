"""Offline navigation artwork checks using Chromium and a synthetic pre-1.52 save.

Set CHROMIUM_BIN to select the browser. MENUS152_PREVIEW saves local screenshots.
The shared game fixture serves only the checked-in HTML and assets.
"""
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parent
fixture = runpy.run_path(str(root / 'reliquary142-mobile.py'))
preview = os.getenv('MENUS152_PREVIEW')
now = datetime(2026, 12, 26, 10, tzinfo=timezone.utc)
stamp = int(now.timestamp() * 1000)
old = dict(identityPending129=False, sex70=0, name70='Лада', k=36, l=15, peak=15,
           g=1568, b=31727, zone=0, r=5, c=2, beacons=5, place='square',
           day=stamp // 14400000, jobs=0, turns=0, turnAt164=stamp,
           load={'from': 0, 'day': stamp // 14400000, 'cost': 100},
           secret=-1, tipsOff=True, smith=30, club=0, tav=1, m=3, property=3)

# Show the same server-only entries as a signed-in hero. No live account,
# actual server command, city purchase, or combat is involved.
setup = """()=>{
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 motion=false
 s.h=max()
 guard79={rev:1}
 window.mockOpened=[]
 societyEntry127=tab=>mockOpened.push(tab)
 city114=()=>mockOpened.push('exchange')
 return [s.k,s.name70,s.g,s.b,s.load?.from,s.turns]
}"""
expected = {
    'trade': 'market forge bazaar114 caravans135 banking cargo74',
    'adventures135': 'boss135 dragon135 raid135 league135 duels135 night135',
    'square': 'tavern trade leisure pastime yard clans132 wild estate adventures135 world135 farm153 work153 stock153',
    'leisure': 'ring seals fair council135',
    'caravans135': 'wagon',
    'estate': 'domain113 land mine132 innOffice',
    'tavern': '',
    'bag': 'gearMarket135 forge market',
    'hero': 'toAccessories127',
    'forge': 'estate starShop',
    'tasks': 'travel',
    'wild': 'tavern market',
    'yard': 'travel',
    'crew': '',
    'market': '',
}
scan = r"""async ([key,lang,enabled,legacy])=>{
 const fail=msg=>{throw Error([key,lang,enabled,innerWidth,msg].join(' / '))}
 L.value=String(lang);art=enabled
 openPage(key)
 if(legacy&&key==='tavern'){s.msg='royal';render()}
 if(key==='trade'||key==='adventures135'||key==='square'){
  const commands=commands79(key==='square'?'hub64':'actions')
  for(const [name,el] of commands){
   if(!['wild','trade','leisure','yard','estate','tavern','adventures135',
    'forge','market','banking','caravans135','cargo74'].includes(el.dataset.id))continue
   if(el.matches('button.row')&&!link129(name,el))fail('navigation replay broken '+name)
  }
 }
 if(s.place!==key||s.room)fail('wrong page')
 if(document.documentElement.scrollWidth>innerWidth+1)fail('document overflow')
 const nodes=Array.from(document.querySelectorAll('#menu .row,#actions button.row'))
 const rows=[],images=new Set()
 for(const el of nodes){
  const id=el.dataset.id,token=el.dataset.motif152
  if(!token)fail(id+' missing motif')
  const img=getComputedStyle(el,'::before')
  const url=img.backgroundImage.match(/url\("([^"]+)"\)/)?.[1]
  if(enabled){
   if(!url||img.content==='none'||Number(img.opacity)===0)fail(id+' missing art')
   images.add(url)
  }else if(url&&img.content!=='none'&&img.display!=='none'&&Number(img.opacity)>0)fail(id+' art still showing')
  const svg=el.querySelector(':scope > svg')
  const path=svg&&Array.from(svg.querySelectorAll('path'),p=>p.getAttribute('d')).join(' ')
  if(!path)fail(id+' missing SVG')
  const css=getComputedStyle(svg),button=getComputedStyle(el)
  const palette=[button.backgroundImage,button.backgroundColor,button.borderTopColor,
   getComputedStyle(el.querySelector('b')||el).color,css.color,css.backgroundColor,css.borderTopColor,css.backgroundImage].join('/')
  const artKey=[url,img.backgroundPosition].join('/')
  rows.push({id,token,path,palette,shape:css.borderRadius,artKey})
 }
 await Promise.all([...images].map(async src=>{
  const pic=new Image()
  pic.src=src
  await pic.decode()
  if(!pic.naturalWidth)fail('invalid image '+src)
 }))
 const visible=new Set()
 const check=()=>{
  for(const el of nodes){
   if(!el.checkVisibility())continue
   const rect=el.getBoundingClientRect(),id=el.dataset.id
   if(rect.height<44||rect.left< -1||rect.right>innerWidth+1)fail(id+' bad tap area')
   for(const piece of [el,...el.querySelectorAll('span,b,small')]){
    if(!piece.getClientRects().length)continue
    const box=piece.getBoundingClientRect()
    if(box.left<rect.left-2||box.right>rect.right+2||piece.scrollWidth>piece.clientWidth+2)fail(id+' clipped horizontally')
    if(piece!==el&&piece.scrollHeight>piece.clientHeight+2&&!getComputedStyle(piece).webkitLineClamp.match(/^\d+$/))
     fail(id+' clipped vertically '+piece.nodeName)
   }
   visible.add(id)
  }
 }
 check()
 // Lands and castle deliberately forward into other rooms, so don't invoke
 // their actions. Each other tab only selects an existing group of controls.
 const tabs=new Set()
 for(const tab of document.querySelectorAll('#sections119 button,#innTabs74 button')){
  if(!tab.checkVisibility())continue
  const name=tab.dataset.motif152,rect=tab.getBoundingClientRect()
  if(!name||tabs.has(name)||!getComputedStyle(tab).getPropertyValue('--scene152'))fail('tab motif '+name)
  tabs.add(name)
  if(tab.scrollWidth>tab.clientWidth+2||rect.left< -1||rect.right>innerWidth+1)fail('tab width '+name)
  if(['lands','castle'].includes(tab.dataset.show119))continue
  tab.click();check()
 }
 return {rows,visible:[...visible]}
}"""


def unique(rows, prop, label):
    seen = {}
    for row in rows:
        value = row[prop]
        assert value and value not in seen, (label, prop, row['id'], seen.get(value))
        seen[value] = row['id']


def check(browser, width):
    state = {'cookies': [], 'origins': [{'origin': fixture['origin'].rstrip('/'),
             'localStorage': [{'name': 'road13', 'value': json.dumps(old)}]}]}
    errors = []
    p = browser.new_page(viewport={'width': width, 'height': 810}, is_mobile=True, has_touch=True,
                         locale='uk-UA', service_workers='block', reduced_motion='reduce', storage_state=state)
    p.set_default_timeout(6500)
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.clock.set_fixed_time(now)
    p.route('**/*', fixture['serve'])
    p.goto(fixture['origin'])
    assert p.evaluate(setup) == [36, 'Лада', 1568, 31727, 0, 0]
    found, visible, scenes = set(), set(), {}

    def record(report, enabled=True):
        for row in report['rows']:
            found.add(row['id'])
            if enabled:
                other = scenes.setdefault(row['artKey'], row['token'])
                assert other == row['token'], ('scene shared by two motifs', other, row['token'])
        visible.update(report['visible'])

    for lang in (1, 0, 2, 3, 4):
        for enabled in (True, False):
            focus = []
            for key, ids in expected.items():
                if not enabled and key not in ('trade', 'adventures135', 'square', 'leisure'):
                    continue
                report = p.evaluate(scan, [key, lang, enabled])
                rows = report['rows']
                keys = {row['id'] for row in rows}
                assert set(ids.split()) <= keys, (width, lang, key, ids, keys)
                record(report, enabled)
                if key in ('trade', 'adventures135', 'square', 'leisure'):
                    assert keys == set(report['visible']), (key, keys, report['visible'])
                    unique(rows, 'token', key)
                    if enabled:
                        unique(rows, 'artKey', key)
                    if key in ('trade', 'adventures135'):
                        unique(rows, 'shape', key)
                        focus.extend(rows)
                    if preview and lang == 1:
                        dest = Path(preview)
                        dest.mkdir(parents=True, exist_ok=True)
                        p.evaluate('scrollTo(0,0)')
                        p.screenshot(path=dest / f'{key}-{width}-art{int(enabled)}.png')
            assert len(focus) == 12
            assert len({row['palette'] for row in focus}) == 1, (width, lang, enabled, 'mixed colors')
            for prop in ['token', 'path'] + (['artKey'] if enabled else []):
                unique(focus, prop, (width, lang, enabled))
    # Changing race must update both hubs together without changing the artwork.
    palettes, designs = set(), {}
    for race in range(6):
        p.evaluate('race=>{s.r=race;render()}', race)
        rows = [row for hub in ('trade', 'adventures135') for row in p.evaluate(scan, [hub, 1, True])['rows']]
        assert len(rows) == 12 and len({row['palette'] for row in rows}) == 1, (width, race)
        palettes.add(rows[0]['palette'])
        for row in rows:
            design = (row['artKey'], row['path'], row['shape'])
            assert designs.setdefault(row['id'], design) == design, (race, row['id'])
    assert len(palettes) == 6, 'missing race palette'
    # Activate the original hit targets and verify they still open their
    # intended destination. City links are intercepted inside this local page.
    p.evaluate('()=>{art=true;L.value=1;openPage("trade")}')
    p.locator('#actions .row[data-id=bazaar114]').tap()
    p.evaluate('openPage("adventures135")')
    for key in expected['adventures135'].split():
        p.locator('#actions .row[data-id="' + key + '"]').tap()
    assert p.evaluate('mockOpened') == ['exchange', 'boss', 'dragon135', 'raid', 'league', 'duels', 'night135']
    assert p.evaluate('[s.k,s.name70,s.g,s.b,s.load.from,s.turns]') == [36, 'Лада', 1568, 31727, 0, 0]
    # Local-only branches that depend on old clan, family and quest records.
    p.evaluate("""()=>{
     guard79=null;city114=null
     Object.assign(s,{beacons:0,clanName:'Ранок',
      children:[{name:'Оля',born:s.day,last:-1,done:-1,skills:[0,0,0]}]})
    }""")
    for key, ids in [('square', ('legacy132', 'hero')), ('tavern', ('guideContinue', 'saga'))]:
        report = p.evaluate(scan, [key, 1, True, True])
        keys = {r['id'] for r in report['rows']}
        assert set(ids) <= keys, (key, ids, keys)
        unique(report['rows'], 'artKey', key)
        record(report)

    # Exercise conditional destination rows independently of the daily hint
    # chosen by the tutorial. Tasks have a dedicated journal on the square.
    p.evaluate("()=>{s.favor={id:2,n:0}}")
    report = p.evaluate(scan, ['tasks', 1, True])
    assert 'favor62' in report['visible']
    record(report)
    for key in ('bag', 'crew', 'travel', 'project', 'wagon', 'hero'):
        p.evaluate("""key=>{
         s.tipsOff=false
         tips64=()=>({key,label:'Місто',fn:()=>{}})
        }""", key)
        report = p.evaluate(scan, ['square', 1, True])
        assert ('route128' if key == 'travel' else key) in report['visible'], key
        record(report)

    assert not errors, errors
    print('PASS', width, 'px, 5 languages,', len(found), 'menu IDs,', len(scenes), 'scenes,', len(visible),
          'visible across tabs, 12 distinct scenes and symbols, one palette per race, graphics on/off and old save')
    p.close()


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--disable-gpu'])
        for width in (320, 390):
            check(browser, width)
        browser.close()
