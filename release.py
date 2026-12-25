"""python release.py 0.20.0 /private/path/signing.pem 'Notes'"""
import sys,hashlib,pathlib,base64,json,re,zipfile
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import ec,utils
P=pathlib.Path
v,key,notes=sys.argv[1:]
assert re.fullmatch(r'\d+\.\d+\.\d+',v)
private=serialization.load_pem_private_key(P(key).read_bytes(),password=None)
enc=lambda b:base64.b64encode(b).decode()
public=enc(private.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo))
assert public==P('public.key').read_text().strip()
game=P('game.html').read_bytes()
assert ('<title>Draconia Reborn · '+v+'</title>').encode() in game
sha=lambda b:hashlib.sha256(b).hexdigest()
digest=sha(game)
p={'app':'draconia','version':v,'minShell':1,'sha256':digest,'notes':notes}
raw=json.dumps(p,ensure_ascii=False,separators=(',',':')).encode()
r,s=utils.decode_dss_signature(private.sign(raw,ec.ECDSA(hashes.SHA256())))
manifest={'payload':enc(raw),'signature':enc(r.to_bytes(32,'big')+s.to_bytes(32,'big'))}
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
P('releases').mkdir(exist_ok=True)
P('releases',digest+'.html').write_bytes(game)
P('update.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(v,len(assets),digest)
