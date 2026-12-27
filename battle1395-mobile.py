"""Offline Chromium regression for the local turn and the campaign click handler."""
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent
source = Path(os.getenv('DRACONIA_HTML', root / 'game.html')).read_text()
html = re.sub(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', r'/assets/\1', source)
# Substitute the network boundary only. Keep command capture, send79, unpack79,
# render and CSS unchanged, with the same set of view fields as the client.
fields = re.search(r';\(\{(navGroup,[^\n]+,editor79)\}=v\)', html).group(1)
fixture = r"""
 window.campaignFixture=mode=>{
  me={id:1}
  guard79={rev:1}
  window.sent=[]
  rpc=async(op,arg)=>{
   if(op!=='guard')throw Error('Unexpected RPC')
   sent.push(arg.cmd)
   if(arg.cmd&&(mode==='stale'||mode==='slow'))return {[mode]:true}
   const state=structuredClone(s),view=structuredClone({trail,VIEW_FIELDS})
   const key=arg.cmd.split('/')[1]
   if(mode==='win'){
    state.e=null;state.lastEnemy='wolf';state.msg='victory';state.g+=12
   }else if(mode==='lost'||key==='flee'){
    state.e=null;state.msg=key==='flee'?'escaped':'lost';state.h-=5
   }else if(key==='shield'){
    state.m--;state.guard=2
   }else if(key==='potion'){
    state.h+=5;state.p--
   }else{
    state.e.h-=7;state.h-=2
   }
   return {rev:guard79.rev+1,state,view}
  }
 }
"""
marker = ' send79=async(cmd='
assert html.count(marker) == 1
html = html.replace(marker, fixture.replace('VIEW_FIELDS', fields) + marker)


def serve(route):
    url = route.request.url
    if url == 'https://combat.invalid/':
        return route.fulfill(body=html, content_type='text/html; charset=utf-8')
    if re.fullmatch(r'https://combat\.invalid/assets/[a-f0-9]{64}\.(?:webp|jpeg)', url):
        return route.fulfill(path=root / 'assets' / url.split('/')[-1])
    return route.abort()


turn = r"""async ([action,mode])=>{
 for(const box of document.querySelectorAll('dialog[open]'))box.close()
 L.value='1';motion=mode!=='off';journal=[]
 const c=action.startsWith('art')?+action.at(-1):0
 const hp=mode==='win'?4:100
 Object.assign(s,{sex70:1,identityPending129:false,place:'wild',c,peak:2,
   dead:false,g:10,h:28,p:1,m:3,guard:0,room:'',
   e:{round115:0,type:'wolf',b:false,deep:false,h:hp,full:100,beat:0,technique:c}})
 if(mode==='local')guard79=null
 else campaignFixture(mode)
 $('combatFx1394').replaceChildren()
 render()
 if(mode==='refresh')await send79()
 else{
  const button=commands79('actions').get('actions/'+action+'/0')
  if(!button)throw Error('Missing button '+action)
  button.click()
  if(mode!=='local'&&$('combatFx1394').childElementCount)throw Error('Effect before response')
 }
 await new Promise(resolve=>setTimeout(resolve,0))
 const fx=$('combatFx1394'),animations=fx.getAnimations({subtree:true})
 for(const anim of animations){anim.pause();anim.currentTime=220}
 const visible=[...fx.children].every(el=>{
  const a=el.getBoundingClientRect(),b=fx.getBoundingClientRect()
  return +getComputedStyle(el).opacity>0 && a.width>0 && a.height>0 &&
    a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top
 })
 return {hp:s.e?.h??0,hero:s.h,fx:[...fx.children].map(el=>el.className),
   labels:[...fx.querySelectorAll('b')].map(el=>el.textContent),visible,
   anim:animations.map(a=>a.animationName),calls:window.sent??[]}
}"""


with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM') or os.getenv('CHROMIUM_BIN'),
                                     args=['--no-sandbox', '--disable-gpu'])
    page = browser.new_page(viewport={'width': 390, 'height': 844}, service_workers='block')
    page.route('**/*', serve)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('https://combat.invalid/')
    page.evaluate('online67();void 0')

    def play(action='attack', mode='accepted'):
        result = page.evaluate(turn, [action, mode])
        if mode != 'local':
            expected = ['' if mode == 'refresh' else f'actions/{action}/0']
            if mode in ('stale', 'slow'):
                expected.append('')
            assert result['calls'] == expected, (action, mode, result)
        assert result['visible'] and len(result['anim']) == len(result['fx']), result
        assert not errors, errors
        return result

    local = play(mode='local')
    assert 0 < local['hp'] < 100 and 'slash' in local['anim'] and 'hit' in local['fx'], local
    for width, height in [(390, 844), (360, 740), (740, 360), (412, 820), (768, 1024)]:
        page.set_viewport_size({'width': width, 'height': height})
        hit = play()
        assert hit['hp'] == 93 and hit['hero'] == 26 and 'slash' in hit['anim'], hit
        assert hit['labels'] == ['−7', '-2 HP'], hit
        clear = page.evaluate("""()=>{
          const hp=document.querySelector('#combatFx1394 .wound').getBoundingClientRect()
          return ['over','title'].every(id=>{
            const caption=$(id).getBoundingClientRect()
            return hp.bottom<=caption.top||hp.top>=caption.bottom||hp.left>=caption.right||hp.right<=caption.left
          })
        }""")
        assert clear, f'HP popup overlaps the caption at {width}x{height}'
        if os.getenv('BATTLE_SHOTS'):
            page.screenshot(path=str(Path(os.environ['BATTLE_SHOTS']) / f'battle-{width}.png'))
    page.set_viewport_size({'width': 390, 'height': 844})
    for action, effect in [('fire', 'burst'), ('art0', 'school0'), ('art1', 'school1'),
                           ('art2', 'school2'), ('shield', 'ward'), ('potion', 'heal')]:
        result = play(action)
        assert effect in result['fx'], result
    win = play(mode='win')
    assert win['hp'] == 0 and win['labels'] == ['−4', '+12 ⬡'] and 'slash' in win['anim'], win
    assert not play('flee')['fx']
    lost = play(mode='lost')
    assert 'wound' in lost['fx'] and 'hit' not in lost['fx'], lost
    for mode in ('stale', 'slow', 'refresh', 'off'):
        result = play(mode=mode)
        assert result['hp'] == 93 and not result['fx'], (mode, result)
    page.emulate_media(reduced_motion='reduce')
    for mode in ('local', 'accepted'):
        result = play(mode=mode)
        assert result['hp'] < 100 and not result['fx'], result
    browser.close()
    print('PASS combat FX: local, campaign, terminal turns, resync, motion preferences, five viewports')
