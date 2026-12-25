"""Boucle au ralenti des deux allures de Miso avec le moteur WebGL du jeu."""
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
      u=1.17;y=234;pet.wear=0;pace=1
      for(const i of [0,1]){
        const center=180+i*380,traveled=cycle*f*(i+1)
        pet.coat=i?'ginger':'black'
        if(i)x=-traveled*u;else palX=-traveled*u*.84
        stride=2*PI*f*(i+1)
        ctx.fillStyle='#b9b9b9'
        for(let j=0;j<7;j++)ctx.fillRect(center-153+((j+f*3*(i+1))%7)*cycle*u/3,y+22,7,2)
        ctx.save();ctx.translate(center,y);ctx.scale(u,u)
        kitten({pal:!i,phase:stride,running:1,dx:-.55,time:1+f*2})
        ctx.restore()
        ctx.fillStyle=ink;ctx.font='600 17px system-ui';ctx.textAlign='center'
        ctx.fillText(i?'Galop':'Marche',center,290)
      }
      return canvas.toDataURL()
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    p=browser.new_page()
    p.route('http://localhost/**',serve)
    p.goto('http://localhost/index.html')
    assert p.get_attribute('body','data-renderer')=='3d'
    frames=[]
    for i in range(48):
        data=p.evaluate('f=>frame(f)',i/48)
        frames.append(Image.open(BytesIO(b64decode(data.split(',')[1]))).convert('RGB'))
    frames[0].save(root/'allures.webp',save_all=True,append_images=frames[1:],duration=42,loop=0,quality=88)
    browser.close()
