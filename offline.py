"""Pack a standalone build without changing the signed update channel."""
import sys,hashlib,pathlib,base64,json,re,zipfile
P=pathlib.Path
v=sys.argv[1]
public=P('public.key').read_text().strip()
enc=lambda b:base64.b64encode(b).decode()
game=P('game.html').read_bytes()
assert ('Draconia Reborn · '+v+' ·').encode() in game
sha=lambda b:hashlib.sha256(b).hexdigest()
digest=sha(game)
assets={}
for n in set(re.findall(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@',game.decode())):
 data=P('assets',n).read_bytes()
 assert sha(data)==n.split('.')[0]
 assets[n]=enc(data)
out=P('dist');out.mkdir(exist_ok=True)
pack=json.dumps(dict(html=game.decode(),assets=assets),ensure_ascii=False).replace('<',r'\u003c')
boot=P('launcher.js').read_text().replace('__BASE__',v).replace('__PUB__',public)
launcher='<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Draconia Reborn</title><body style="background:#101b20;color:#efd39a">Draconia Reborn…<script id="builtin" type="application/json">'+pack+'</script><script>'+boot+'</script></body></html>'
(out/'Draconia.html').write_text(launcher)
with zipfile.ZipFile(out/'Draconia.zip','w',8) as z:z.write(out/'Draconia.html','Draconia.html')
print(v,len(assets),digest)
