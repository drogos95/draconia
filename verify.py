"""Verify the channel without reading the private signing key."""
import sys, base64, hashlib, json, re, zipfile
from pathlib import Path
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec, utils

def check(condition, text):
    if not condition:
        raise ValueError(text)

def sha(data):
    return hashlib.sha256(data).hexdigest()

manifest = json.loads(Path('update.json').read_bytes())
raw = base64.b64decode(manifest['payload'], validate=True)
sig = base64.b64decode(manifest['signature'], validate=True)
check(len(sig) == 64, 'Invalid signature length')
public = Path('public.key').read_text().strip()
pk = serialization.load_der_public_key(base64.b64decode(public, validate=True))
der = utils.encode_dss_signature(int.from_bytes(sig[:32], 'big'), int.from_bytes(sig[32:], 'big'))
pk.verify(der, raw, ec.ECDSA(hashes.SHA256()))
meta = json.loads(raw)
check(meta['app'] == 'draconia' and meta['minShell'] == 1, 'Wrong channel')
source = Path('game.html').read_bytes()
check(sha(source) == meta['sha256'], 'Game hash mismatch')
check(Path('releases', sha(source)+'.html').read_bytes() == source, 'Release mismatch')
assets = {}
for name in set(re.findall(r'@@([a-f0-9]{64}\.(?:webp|jpeg))@@', source.decode())):
    asset = Path('assets', name).read_bytes()
    check(sha(asset) == name.split('.')[0], name)
    assets[name] = base64.b64encode(asset).decode()
archive = Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist/Draconia.zip')
if len(sys.argv)==1 and not archive.exists():
    archive = Path('Draconia.zip')
with zipfile.ZipFile(archive) as z:
    check(z.namelist() == ['Draconia.html'], 'Unexpected ZIP contents')
    game = z.read('Draconia.html').decode()
    bundle = json.loads(game.split('<script id="builtin" type="application/json">')[1].split('</script>')[0])
    check(bundle['html'].encode() == source and bundle['assets'] == assets, 'Bundle mismatch')
    check(Path('launcher.js').read_text().replace('__BASE__',meta['version']).replace('__PUB__',public) in game, 'Launcher mismatch')
print('OK', meta['version'], len(assets), 'assets')
