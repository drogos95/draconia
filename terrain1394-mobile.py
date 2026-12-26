"""Run the actual client offline. Compare both cameras in CSS pixels, without taking screenshots."""
from datetime import datetime, timezone
import math
import os
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.environ.get('DRACONIA_HTML', root / 'game.html'))
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source.read_text())


def serve(route):
    url = route.request.url
    if url == 'https://fixture.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://fixture\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


# Use the DOM, not the constants that generate its coordinates, for both projections.
measure = r'''async (world) => {
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  const host=document.querySelector(world?'.worldChart139':'#continent139.chart')
  const geom=(n)=>{
    if(!n)throw Error('missing terrain or Valoria')
    const rect=n.getBoundingClientRect()
    return [rect.left,rect.top,rect.width,rect.height]
  }
  const terrain=host.querySelector('.terrain1394')
  const tile=terrain?.querySelector('.valoria1394')
  const rect=geom(host), base=geom(terrain), focus=geom(tile)
  const styles=(child,pseudo=null)=>{
    const c=getComputedStyle(child,pseudo)
    return [c.backgroundImage,c.backgroundSize,c.backgroundPosition,c.backgroundRepeat,c.maskImage,
      c.maskPosition,c.maskSize,c.maskComposite,c.objectPosition,c.objectFit]
  }
  const imageSources=[styles(tile),styles(tile,'::before'),styles(terrain)]
  const urls = [...new Set(imageSources.flat(2).flatMap(s=>s.match(/https:\/\/fixture\.invalid\/assets\/[a-f\d]{64}\.(?:webp|jpeg)/g)??[]))]
  await Promise.all(urls.map(url=>{const img=new Image();img.src=url;return img.decode()}))
  const key=world?'data-capital1394':'data-pin129'
  const markers=[...host.querySelectorAll('['+key+']')].map(g=>{
    const [x,y,w,h]=geom(g)
    const px=x+w/2,py=y+h/2
    const c=getComputedStyle(g,'::before'),transform=new DOMMatrix(c.transform)
    const width=parseFloat(c.width),height=parseFloat(c.height)
    const sx=x+parseFloat(c.left)+transform.e
    const sy=y+h-parseFloat(c.bottom)-height+transform.f
    const hit=document.elementFromPoint(px,py)?.closest('[data-capital1394],[data-pin129],[data-id]')?.dataset
    return [+g.getAttribute(key),px,py,[sx,sy,width,height],styles(g,'::before'),hit?{...hit}:{}]
  }).sort((a,b)=>a[0]-b[0])
  const selected=host.querySelector(world?'[data-overseas139][aria-pressed=true]':'[data-pin129][aria-pressed=true]')
  const journey=document.querySelector('[data-course139]')
  return {rect,base,focus,markers,imageSources,urls,
    selected:selected?+selected.getAttribute(world?'data-overseas139':'data-pin129'):null,
    journey:journey?+journey.dataset.course139:null,layer:layer139,target,course:course139,
    state:[s.place,s.zone,s.turns,s.tickets,s.g,s.visited,s.fleet138??null],
    overflow:document.documentElement.scrollWidth>innerWidth+1}
}'''


def camera(view, world):
    data=view.evaluate(measure,world)
    assert data['layer']==(0 if world else 1) and not data['overflow'], data
    assert [j for j, *_ in data['markers']]==list(range(5)),data['markers']
    for key in ('rect','base','focus'):
        box=data[key]
        assert box[2]>0 and box[3]>0, (key,box)
    assert len(data['urls'])==2, 'Both terrain textures must resolve'
    return data


def verify(local, world):
    assert local['imageSources']==world['imageSources'], 'Different texture, scale, or mask'
    assert local['focus'][2]>world['focus'][2]>0, (local['focus'],world['focus'])
    # Find one transform between both complete terrain layers. It has to reproduce
    # all four corners of the inset map and all five capitals in the other view.
    bx,by,bw,bh=world['base']
    ax,ay,aw,ah=local['base']
    assert abs(aw/bw-ah/bh)*max(bw,bh)<1, 'Nonuniform scaling'
    def remap(x,y):
        return (ax+(x-bx)*aw/bw,ay+(y-by)*ah/bh)
    rect_error=[]
    x,y,w,h=world['focus']
    a,b,c,d=local['focus']
    for u,v in ((0,0),(1,1),(1,0),(0,1),(.5,.5),(.5,.97)):
        rect_error.append(math.dist(remap(x+w*u,y+h*v),(a+c*u,b+d*v)))
    assert max(rect_error)<1, ('terrain shifted',rect_error)
    errors=[]
    for (i,x,y,large,sa,worldhit),(j,u,v,small,sb,localhit) in zip(world['markers'],local['markers']):
        assert i==j
        errors.append(math.dist(remap(x,y),(u,v)))
        assert sa==sb, ('inconsistent sprite',i,sa[1:3],sb[1:3])
        sx,sy,sw,sh=large
        lx,ly,lw,lh=small
        errors.append(math.dist(remap(sx,sy),(lx,ly)))
        errors.append(math.dist(remap(sx+sw,sy+sh),(lx+lw,ly+lh)))
        assert worldhit.get('capital1394')==str(i) or worldhit.get('id')=='home139', (i,worldhit)
        assert localhit.get('pin129')==str(i), (i,localhit)
        for view,px,py in ((world,x,y),(local,u,v)):
            tx,ty,tw,th=view['rect']
            assert tx<=px<=tx+tw and ty<=py<=ty+th, ('marker outside map',i,view['rect'],px,py)
    assert max(errors)<1, ('capital mismatch in local CSS pixels', errors)
    return max(rect_error),max(errors)


def exercise(browser,w,h):
    p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=True,
                       has_touch=True,locale='uk-UA',service_workers='block')
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.clock.set_fixed_time(datetime(2026,12,26,10,tzinfo=timezone.utc))
    p.route('**/*',serve)
    p.goto('https://fixture.invalid/')
    p.evaluate("""()=>{
      for(const d of document.querySelectorAll('dialog'))d.close()
      L.value=1;motion=false;art=true
      Object.assign(s,{k:200,l:12,r:0,zone:0,turns:20,tickets:2,g:82,visited:[0],
        sex70:0,identityPending129:false,name70:'Лада'})
      openPage('travel')
    }""")
    def tap(k):
        p.locator(k).tap()
    def tab(k):
        tap('#actions [data-id="'+k+'"]')
    start=camera(p,False)
    assert start['selected'] is None
    # The old southern hit area extended over the bay west of the delta.
    x,y,w_map,h_map=start['rect']
    for u,v in ((.24,.88),(.1,.93),(.27,.82)):
        p.touchscreen.tap(round(x+u*w_map),round(y+v*h_map))
        assert p.evaluate('layer139===1 && target===null'), 'sea selected a mainland route'
    tap('[data-pin129="1"]')
    local=camera(p,False)
    assert local['target']==local['selected']==1
    tab('ocean138')
    empty=camera(p,True)
    assert empty['selected'] is None and empty['journey'] is None
    results=[verify(local,empty)]
    for z in (4,2):
        tap(f'[data-overseas139="{z}"]')
        world=camera(p,True)
        results.append(verify(local,world))
        assert world['selected']==world['course']==world['journey']==z
        if z==4:
            tab('home139')
        else:
            tap('#back')
        again=camera(p,False)
        assert again['selected']==again['target']==1 and again['course']==z
        assert again['state']==world['state']==start['state']
        results.append(verify(again,world))
        tab('ocean138')
        p.evaluate('render()')
        repeated=camera(p,True)
        results.append(verify(again,repeated))
        assert repeated['selected']==repeated['journey']==repeated['course']==z
        assert repeated['state']==start['state']
        for a,b in ((start,local),(local,again),(empty,world),(world,repeated)):
            for key in ('base','focus','rect'):
                assert a[key]==b[key], ('coordinate drift',key,a[key],b[key])
            assert [m[:4] for m in a['markers']]==[m[:4] for m in b['markers']], 'marker drift'
    # Real touch events over each visible world capital should open the same
    # regional camera even after toggling motion and the map was reconstructed.
    p.evaluate('()=>{motion=true;render()}')
    for i in range(5):
        far=camera(p,True)
        _,mx,my,*_=far['markers'][i]
        p.touchscreen.tap(round(mx),round(my))
        near=camera(p,False)
        results.append(verify(near,far))
        assert near['target']==1 and near['course']==2 and near['state']==start['state']
        tab('ocean138')
    tab('continent139')
    assert p.evaluate('[s.place,s.zone,s.turns,s.tickets,s.g,s.visited,s.fleet138??null]')==start['state']
    assert not errors,errors
    print(f'PASS {w}x{h} · shared terrain · {len(results)} comparisons · max terrain error {max(x[0] for x in results):.4f} px · max capital error {max(x[1] for x in results):.4f} px · route, back, rerender and state',flush=True)
    p.close()


with sync_playwright() as engine:
    browser=engine.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'))
    try:
        for w,h in ((320,640),(390,844),(412,884),(768,1024)):
            exercise(browser,w,h)
    finally:
        browser.close()
