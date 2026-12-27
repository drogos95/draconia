"""Offline Chromium checks for the Reliquary and 120 accessories, 10 relics, 5 charms and 3 forged variants.

Run with python reliquary142-mobile.py. Set CHROMIUM_BIN or CHROMIUM to choose
the browser, DRACONIA_HTML for an alternate build, VAULT_PREVIEW for screenshots.
"""
import base64
from datetime import datetime, timezone
import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright


root = Path(__file__).resolve().parent
source = Path(os.getenv('DRACONIA_HTML', root / 'game.html'))
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg|png))@@', r'/assets/\1', source.read_text(encoding='utf8'))
origin = 'https://reliquary142.invalid/'


def serve(route):
    url = route.request.url
    if url == origin:
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://reliquary142\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg|png)', url):
        asset = root / 'assets' / url.split('/')[-1]
        if asset.is_file():
            return route.fulfill(path=asset)
    route.abort()


def open_game(browser, width, height, errors):
    p = browser.new_page(viewport=dict(width=width, height=height), device_scale_factor=1,
                         locale='uk-UA', is_mobile=True, has_touch=True, reduced_motion='reduce',
                         service_workers='block')
    p.set_default_timeout(5000)
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.clock.set_fixed_time(datetime(2026, 12, 26, 10, tzinfo=timezone.utc))
    p.route('**/*', serve)
    p.goto(origin)
    p.evaluate("""()=>{
      for(const d of document.querySelectorAll('dialog[open]'))d.close()
      art=true;motion=false;guard79=null;L.value=1
    }""")
    return p


def screenshot(locator, name):
    if path := os.getenv('VAULT_PREVIEW'):
        dest = Path(path)
        dest.mkdir(parents=True, exist_ok=True)
        locator.screenshot(path=dest / ('vault142-' + name + '.png'))


# Render the actual catalogue icons in identical cells with no captions, price
# tags or variable frames. Decode the browser screenshot at its original size.
contact_sheet = r"""async ()=>{
 const grid=document.createElement('div')
 grid.id='sample142'
 grid.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;display:grid;grid-template-columns:repeat(12,44px);grid-auto-rows:44px;width:528px;height:528px;background:#0b161c'
 document.body.append(grid)
 // Forging changes the cell but must preserve the original item ID.
 const original=s.made
 try{
  s.made=0
  for(let id=0;id<135;id++)jicon140(grid,id)
  s.made=3
  for(let id=96;id<=98;id++)jicon140(grid,id)
 }finally{s.made=original}
 const icons=[...grid.querySelectorAll('.jewel140')]
 if(icons.length!==138)throw Error('Missing icons')
 const urls=new Set(),coords=new Set()
 for(const [cell,el] of icons.entries()){
  const id=cell<135?cell:cell-39
  if(el.dataset.jewel142!==String(id)||el.dataset.cell142!==String(cell))throw Error('Wrong icon id or cell '+id)
  const r=el.getBoundingClientRect(),style=getComputedStyle(el)
  if(style.backgroundImage==='none')throw Error('Missing art '+id)
  coords.add([style.backgroundImage,style.backgroundPosition,style.backgroundSize].join('|'))
  if(r.width<32||r.height<32)throw Error('Invisible icon '+id)
  for(const node of [el,el.parentElement]){
   const bg=getComputedStyle(node).backgroundImage
   for(const m of bg.matchAll(/url\("([^"]+)"\)/g))urls.add(m[1])
  }
 }
 if(coords.size!==138||!urls.size)throw Error('Repeated or missing sprite positions')
 await Promise.all([...urls].map(async url=>{
  const pic=new Image()
  pic.src=url
  await pic.decode()
 }))
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
}"""

measure = r"""async data=>{
 const img=new Image()
 img.src='data:image/png;base64,'+data
 await img.decode()
 if(img.width!==528||img.height!==528)throw Error('Unexpected screenshot dimensions')
 const canvas=document.createElement('canvas')
 canvas.width=img.width;canvas.height=img.height
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(img,0,0)
 const features=[]
 for(let id=0;id<138;id++){
  // Ignore the shared rim. Compare the full inner RGB samples and also each
  // 4x4 block's mean luminance, normalized for differences in brightness.
  const px=ctx.getImageData(44*(id%12)+4,44*Math.floor(id/12)+4,36,36).data
  const shape=new Float64Array(81)
  for(let y=0;y<36;y++)for(let x=0;x<36;x++){
   const i=(36*y+x)*4
   shape[(y>>2)*9+(x>>2)]+=(.2126*px[i]+.7152*px[i+1]+.0722*px[i+2])/16
  }
  const avg=shape.reduce((a,b)=>a+b,0)/81
  const deviation=Math.sqrt(shape.reduce((a,b)=>a+(b-avg)**2,0)/81)
  if(deviation<6)throw Error('Blank or low contrast icon '+id)
  features.push({px,shape:shape.map(v=>(v-avg)/deviation)})
 }
 let closest=[Infinity],similar=[-Infinity],pairs=0
 for(let i=0;i<137;i++)for(let j=i+1;j<138;j++){
  const a=features[i],b=features[j]
  let delta=0,correlation=0
  for(let k=0;k<a.px.length;k+=4)for(let c=k;c<k+3;c++)delta+=Math.abs(a.px[c]-b.px[c])
  for(let k=0;k<81;k++)correlation+=a.shape[k]*b.shape[k]
  delta/=36*36*3;correlation/=81
  if(delta<closest[0])closest=[delta,i,j]
  if(correlation>similar[0])similar=[correlation,i,j]
  pairs++
 }
 return {pairs,closest,similar}
}"""


def check_art(browser):
    errors = []
    p = open_game(browser, 720, 680, errors)
    p.evaluate(contact_sheet)
    sheet = p.locator('#sample142')
    screenshot(sheet, 'icons')
    sample = base64.b64encode(sheet.screenshot()).decode('ascii')
    stats = p.evaluate(measure, sample)
    assert not errors, errors
    assert stats['pairs'] == 9453 and stats['closest'][0] > 2 and stats['similar'][0] < .998, stats
    print('PASS 138 rendered icons · 9453 pairs · closest RGB and shape', stats, flush=True)
    p.close()


# Check the same mapping where players actually see the art, including the
# worn slots, set list, detail page and all pages of the full catalogue.
layout = r"""()=>{
 const box=$('vault140')
 if(!box?.open||/undefined|NaN|\bnull\b/.test(box.innerText))throw Error('Invalid dialog')
 const scope=box.querySelector('.pageJ140')
 const nodes=[box,scope,...box.querySelectorAll('button,.tileJ140,.focusJ140,.rowJ140,.slotsJ140')]
 for(const el of nodes){
  const r=el.getBoundingClientRect()
  if(el.matches('button')&&el.offsetWidth&&Math.min(el.offsetWidth,el.offsetHeight)<44)throw Error('Small button '+el.textContent)
  if(el.clientWidth&&(r.left<-1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2))
   throw Error('Overflow '+el.tagName+' '+el.textContent.slice(0,100))
 }
 const ids=[...box.querySelectorAll('button[data-item]')].map(b=>+b.dataset.item)
 if(new Set(ids).size!==ids.length)throw Error('Repeated tiles '+ids)
 for(const tile of box.querySelectorAll('button[data-item]')){
  const name=display142(+tile.dataset.item),label=tile.querySelector('b')?.textContent
  if(label!==name&&!label?.startsWith(name+' · '))throw Error('Incorrect title '+name)
 }
 if(!art){
  if(box.querySelector('.jewel140'))throw Error('Art disabled')
  return ids
 }
 for(const b of box.querySelectorAll('button[data-item],button[data-slot],button[data-set]')){
  const id='item' in b.dataset?+b.dataset.item:'slot' in b.dataset?equipped140(+b.dataset.slot):8*Number(b.dataset.set)
  if(id<0)continue
  const icon=b.querySelector('.jewel140')
  const cell=id>=96&&id<99&&id-96<s.made?id+39:id
  if(!icon||icon.dataset.jewel142!==String(id)||icon.dataset.cell142!==String(cell)||icon.offsetWidth<26||icon.offsetHeight<26)
   throw Error('Incorrect or invisible icon '+id)
 }
 const title=box.querySelector('.focusJ140 h3')
 if(title){
  const pic=box.querySelector('.focusJ140 [data-jewel142]')
  if(!pic||title.textContent!==display142(+pic.dataset.jewel142)
    ||title.getBoundingClientRect().left<pic.getBoundingClientRect().right||title.scrollWidth>title.clientWidth+2)
   throw Error('Mismatched or clipped title '+title.textContent)
 }
 return ids
}"""


def exercise(browser, width, height):
    errors = []
    p = open_game(browser, width, height, errors)
    p.evaluate("""()=>{
      const ids=Array.from({length:8},(_,i)=>i)
      Object.assign(s,{identityPending129:false,sex70:0,name70:'Лада',k:200,l:12,r:0,c:0,zone:0,
       g:50000,kit180:[],made:0,smith:30,orders:0,runes:0,scales:50,shards:100,
       loot:[0,0,0,0,0,0,1,0],vaultWins:[6,3,3,2,1],amulet:-1,dead:false,e:null,room:'',jewels140:{
        owned:[...ids,11],worn:ids,copies:{11:2},dust:24}})
      initJewels140()
      openPage('hero')
    }""")
    dialog = p.locator('#vault140[open]')
    ev = p.evaluate

    def audit():
        assert not errors, errors
        assert ev("s.place==='hero'"), 'Action navigated away from the profile'
        return ev(layout)

    def tap(selector):
        dialog.locator(selector).first.tap()
        return audit()

    def tab(name):
        return tap(f'[data-tab="{name}"]')

    def choose(mode):
        tab('bag')
        return tap(f'button[data-filter="{mode}"]')

    def detail(item):
        tap(f'button[data-item="{item}"]')
        icon = dialog.locator(f'.focusJ140 .jewel140[data-jewel142="{item}"]')
        assert icon.count() == 1 and icon.is_visible(), item

    def act(operation):
        before = ev('s.jewels140.rev')
        if operation in ('buy', 'raise', 'dust', 'make', 'deal', 'forge', 'rune', 'refine'):
            pending = f'[data-confirm142="{operation}"]'
            state = 'JSON.stringify([s.g,s.shards,s.scales,s.jewels140,s.loot,s.kit180,s.made,s.runes])'
            unchanged = ev(state)
            tap(pending)
            assert ev(state) == unchanged
            if operation == 'buy':
                shot('confirm')
                tap('[data-cancel142="buy"]')
                assert ev(state) == unchanged
                tap(pending)
        tap(f'[data-op="{operation}"]')
        assert ev('s.jewels140.rev') == before + 1, operation

    def shot(name):
        if width in (320, 390) and os.getenv('VAULT_PREVIEW'):
            # Let the browser's transient tap highlight clear in proof screenshots.
            p.wait_for_timeout(210)
            screenshot(p, ('320-' if width == 320 else '') + name)

    slots = p.locator('.profile button[data-jewel-slot140]')
    assert slots.count() == 8
    for slot in range(8):
        assert p.locator(f'.profile [data-jewel-slot140="{slot}"] .jewel140[data-jewel142="{slot}"]').is_visible()
    shot('hero')
    p.locator('.profile [data-jewel-slot140="3"]').tap()
    ids = audit()
    assert 11 in ids and all(item % 8 == 3 for item in ids), ids
    detail(11)
    shot('detail')
    act('wear')
    assert ev('equipped140(3)') == 11
    price = ev('price140(11)')
    act('raise')
    assert ev('[level140(11),s.g]') == [2, 50000 - price]
    act('off')
    assert ev('equipped140(3)') == -1
    assert choose('copies') == [11]
    detail(11)
    dust = ev('s.jewels140.dust+shards140(11)')
    act('dust')
    assert ev('[s.jewels140.dust,s.jewels140.copies[11],level140(11)]') == [dust, 1, 2]

    # One native dialog must reach the shop, forge and travelling merchant.
    own = choose('own')
    assert sorted(own) == [3, 11], own
    shot('inventory')
    buy = choose('buy')
    assert set(range(96, 104)) <= set(buy), buy
    shot('shop')
    detail(96)
    price = ev('s.g-price140(96)')
    act('buy')
    assert ev('[s.g,level140(96)]') == [price, 1]
    act('wear')
    assert ev('equipped140(0)') == 96
    act('forge')
    assert ev('s.made') == 1
    assert dialog.locator('.focusJ140 [data-jewel142="96"][data-cell142="135"]').is_visible()
    act('rune')
    assert ev('hasRune(0)')
    act('refine')
    assert ev('s.loot[linked183(0)]') == 2
    dialog.locator('input').first.fill('Сонячна печатка')
    act('name')
    assert ev('s.craft0') == 'Сонячна печатка'
    shot('legacy')
    for item in (97, 98):
        choose('buy')
        detail(item)
        assert dialog.locator(f'.focusJ140 [data-jewel142="{item}"][data-cell142="{item}"]').is_visible()
        act('forge')
        assert dialog.locator(f'.focusJ140 [data-jewel142="{item}"][data-cell142="{item + 39}"]').is_visible()
    choose('buy')
    shot('forged')
    craft = choose('craft')
    assert craft and not set(craft).intersection([*range(8), 11, *range(96, 104), 106]), craft
    item = craft[0]
    detail(item)
    dust = ev('id=>s.jewels140.dust-makeCost140(id)', item)
    act('make')
    assert ev('id=>[own140(id),s.jewels140.dust]', item) == [True, dust]
    offers = choose('buy')
    merchant = ev('merchant140()')
    assert offers.count(merchant) == 1
    detail(merchant)
    price = ev('s.g-merchantCost140()')
    act('deal')
    assert ev('[own140(merchant140()),s.jewels140.merchant===s.day,s.g]') == [True, True, price]
    assert dialog.locator('[data-confirm142="deal"]:enabled').count() == 0
    choose('amulets')
    shot('charms')
    for item in range(130, 135):
        assert dialog.locator(f'.jewel140[data-jewel142="{item}"]').is_visible(), item
    act('amuon')
    assert ev('s.amulet') >= 0
    act('amuoff')
    assert ev('s.amulet') == -1

    tab('sets')
    assert dialog.locator('[data-set]').count() == 12
    assert tap('[data-set="0"]') == list(range(8))
    shot('set')
    act('outfit')
    assert ev('setLevels140()[0]') == 8
    choose('all')
    search = dialog.locator('input[type="search"]')
    search.fill('  ' + ev('setName140(2).toUpperCase()') + '  ')
    assert audit() == list(range(16, 24))
    shot('search')
    search.fill('Сонячна печатка')
    assert audit() == [96]
    search.fill(ev('name140(106)'))
    assert audit() == [106]
    detail(106)
    assert not dialog.locator('[data-confirm142="make"]').count()
    tap('.pageJ140>.rowJ140 button')
    assert search.input_value() == ev('name140(106)')
    search.fill('___nomatch142___')
    assert not audit()
    search.fill('')
    seen = audit()
    for _ in range(120):
        nxt = dialog.get_by_role('button', name='›', exact=True)
        if not nxt.count() or nxt.first.is_disabled():
            break
        nxt.first.tap()
        seen.extend(audit())
    assert sorted(seen) == list(range(120)), seen
    for page, expected in [('relics', range(120, 130)), ('exchange', range(16, 24))]:
        tab(page)
        cards = dialog.locator('[data-world-item140]')
        cards.first.wait_for()
        assert cards.count() == len(expected)
        shot(page)
        for key in expected:
            assert dialog.locator(f'[data-world-item140="{key}"] [data-jewel142="{key}"]').count() == 1
        if page == 'relics':
            cards.last.scroll_into_view_if_needed()
            shot('medallion')
    dialog.locator('header button').tap()

    ev("openPage('bag')")
    assert p.locator('#actions .linkJ140').count() == 1
    assert p.locator('#actions .piece180,#actions [data-id^="kit180_"],#actions button.relic.amu').count() == 0
    p.locator('#actions .linkJ140').tap()
    assert dialog.locator('button[data-filter="buy"]').count()
    assert dialog.locator('button[data-filter="craft"]').count()
    dialog.locator('header button').tap()
    for lang in range(5):
        ev("i=>{L.value=i;art=i!==0;openPage('hero');openReliquary140()}", lang)
        audit()
        choose('craft')
        choose('buy')
        tab('sets')
        tap('[data-set="11"]')
        tap('[data-item="95"]')
        dialog.locator('header button').tap()
    assert not errors, errors
    p.close()
    print(f'PASS {width}x{height} · 120 catalogue items, profile, filters, purchases, crafting, outfits and five languages', flush=True)


if __name__ == '__main__':
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),
                                         args=['--no-sandbox', '--disable-gpu'])
        try:
            check_art(browser)
            for size in ((320, 640), (390, 844), (768, 1024)):
                exercise(browser, *size)
        finally:
            browser.close()
