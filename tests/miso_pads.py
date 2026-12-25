"""Coup de patte au ralenti de Miso avec le moteur WebGL du jeu."""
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
    canvas.width=480;canvas.height=420
    window.frame=f=>{
      ctx.fillStyle='#ebeae9';ctx.fillRect(0,0,480,420)
      const hit=max(0,sin(2*PI*f))**2
      pet.wear=0;side=1;turn=.66
      ctx.save();ctx.translate(198,370);ctx.scale(1.62,1.62)
      kitten({time:1+f*1.6,swat:hit,dx:-.5})
      ctx.restore()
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
    for i in range(40):
        data=p.evaluate('f=>frame(f)',i/40)
        frames.append(Image.open(BytesIO(b64decode(data.split(',')[1]))).convert('RGB'))
    def pink(frame):
        colors=frame.crop((0,190,480,400)).getcolors(480*210)
        return sum(n for n,(r,g,b) in colors if r>185 and b>100 and r-g>60 and b>g)
    assert pink(frames[0])==0 and pink(frames[10])>100 and pink(frames[-1])==0
    frames[0].save(root/'coussinets.webp',save_all=True,append_images=frames[1:],duration=40,loop=0,quality=88)
    browser.close()
