"""Planche des deux pelages, générée avec le moteur du jeu."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode

root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0]+"""
    canvas.width=1080;canvas.height=600
    ctx.lineJoin=ctx.lineCap='round'
    ctx.fillStyle='#ebeae9';ctx.fillRect(0,0,1080,600)
    pet.wear=0;u=1.65;y=454
    t=1;x=309;turn=facing=-1;gaze=.6;cat()
    pet.wear=3;t=2;x=788;turn=facing=1;gaze=-.5;pet.coat='ginger';standing=1;run=.78;stride=3.9;reach=.35;
    ctx.save();ctx.scale(0,0)
    for(let i=0;i<10;i++){t+=.05;cat()}
    ctx.restore();cat()
    yarn(532,439,1.52,-.65)
    window.cover=canvas.toDataURL('image/webp',.96)
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    p=browser.new_page()
    p.route('http://localhost/**',serve)
    p.goto('http://localhost/index.html')
    (root/'duo.webp').write_bytes(b64decode(p.evaluate('window.cover').split(',')[1]))
    browser.close()
