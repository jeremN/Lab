"""Boucle au ralenti des deux allures de Miso avec le moteur Canvas du jeu."""
from pathlib import Path
from base64 import b64decode
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0]+"""
    canvas.width=760;canvas.height=310
    ctx.lineJoin=ctx.lineCap='round'
    window.frame=f=>{
      ctx.fillStyle='#ebeae9';ctx.fillRect(0,0,760,310)
      u=1.17;y=234;standing=1;run=1;gaze=-.55;t=1
      for(const i of [0,1]){
        x=185+i*380;pace=i;pet.coat=i?'ginger':'black'
        stride=2*PI*f*(i+1)
        ctx.fillStyle='#b9b9b9'
        for(let j=0;j<7;j++)ctx.fillRect(x-153+((j+f*3*(i+1))%7)*cycle*u/3,y+22,7,2)
        cat()
        ctx.fillStyle=ink;ctx.font='600 17px system-ui';ctx.textAlign='center'
        ctx.fillText(i?'Galop':'Marche',x,290)
      }
      return canvas.toDataURL()
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page()
    p.route('http://localhost/**',serve)
    p.goto('http://localhost/index.html')
    frames=[]
    for i in range(48):
        data=p.evaluate('f=>frame(f)',i/48)
        frames.append(Image.open(BytesIO(b64decode(data.split(',')[1]))).convert('RGB'))
    frames[0].save(root/'allures.webp',save_all=True,append_images=frames[1:],duration=42,loop=0,quality=88)
    browser.close()
