"""Rebuild the offline inventories after a change to the Next games."""
import hashlib
import json
import re
from pathlib import Path

labs=Path(__file__).resolve().parent/'labs'
for game in ('clairiere','estran','faubourgs'):
    folder=labs/(game if game=='faubourgs' else game+'-next')
    html=(folder/'index.html').read_text()
    files={'index.html','app.svg','app-192.png','app-512.png','app.webmanifest',
           '../clairiere-next/panorama.wgsl'}
    files.update(re.findall(r'(?:src|href)="([^"]+\.(?:js|css|svg))"',html))
    if game=='faubourgs':
        files.difference_update(['app.svg','app-192.png','app-512.png'])
        files.update(['../clairiere-next/'+x for x in ('bourg.wasm','app-192.png','app-512.png')])
    elif game=='estran':
        files.update('../estran/previews/'+p.name for p in (labs/'estran/previews').glob('*.webp'))
        files.update(['physics-worker.js','refine.js','soil.wasm','support.wasm','flux.wgsl'])
    else:
        files.add('bourg.wasm')
    assets=sorted(files)
    digest=hashlib.sha256((labs/'offline.js').read_bytes())
    for name in assets:
        digest.update(name.encode())
        digest.update((folder/name).read_bytes())
    (folder/'sw.js').write_text("const revision='"+digest.hexdigest()[:16]+"'\nconst assets="+
        json.dumps(assets,indent=1)+"\nimportScripts('../offline.js')\n")
