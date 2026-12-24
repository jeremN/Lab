"""Render both directions through the real WebGL rig, including a frontal pose."""
from pathlib import Path
from base64 import b64decode
from io import BytesIO
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0]+"""
    canvas.width=620;canvas.height=300
    ctx.lineJoin=ctx.lineCap='round'
    window.frame=i=>{
      ctx.fillStyle='#ebeae9';ctx.fillRect(0,0,620,300)
      u=1.1;y=264;t=i/30
      turn=palTurn=clip(1.65*cos(2*PI*i/72),-1,1)
      facing=palFace=turn<0?-1:1
      gaze=-cos(2*PI*(i+5)/72)
      x=160;cat()
      at(460,y,u);ctx.scale(palFace,1)
      kitten({fur:'ginger',pal:true,time:t,dx:gaze*palFace,blink:i===52})
      end()
      return canvas.toDataURL()
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page()
    page.route('http://localhost/**',serve)
    page.goto('http://localhost/index.html')
    assert page.get_attribute('body','data-renderer')=='3d'
    frames=[]
    for i in range(72):
        data=page.evaluate('i=>frame(i)',i)
        frames.append(Image.open(BytesIO(b64decode(data.split(',')[1]))).convert('RGB'))
    for i in [0,18,36,54]:
        for x in [0,310]:
            part=frames[i].crop((x,0,x+310,300))
            assert sum(part.convert('L').histogram()[:200])>8000
    assert ImageChops.difference(frames[0],frames[36]).getbbox()[2]>500
    frames[0].save(root/'tour.webp',save_all=True,append_images=frames[1:],duration=45,loop=0,quality=91)
    browser.close()
