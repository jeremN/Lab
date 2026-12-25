"""Rejeu des gestes interrompus avec le vrai moteur, sans changer l'échelle."""
from pathlib import Path
from base64 import b64decode
from io import BytesIO
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0].replace('requestAnimationFrame(animate)','')+"""
    resize();update();intro=0;pet.coat='ginger';pet.wear=3
    x=tx=212;y=ty=284;u=1.2;lookX=x;lookY=y-120*u;next=100
    const capture=document.createElement('canvas'),out=capture.getContext('2d')
    capture.width=500;capture.height=320
    window.frame=i=>{
      const gesture={5:'wash',29:'loaf',53:'stretch',72:'knead'}[i]
      if(gesture)document.querySelector('[data-pose='+gesture+']').click()
      if(i===94)canvas.onpointerdown({clientX:440,clientY:268,pointerId:1,timeStamp:3800})
      if(i===95)canvas.onpointerup({pointerId:1,timeStamp:3840})
      animate((i+1)*40)
      out.fillStyle='#ebeae9';out.fillRect(0,0,500,320);out.drawImage(canvas,0,0)
      return capture.toDataURL()
    }
    canvas.setPointerCapture=()=>{}
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=500,height=680))
    page.route('http://localhost/**',serve)
    page.goto('http://localhost/index.html')
    assert page.get_attribute('body','data-renderer')=='3d'
    frames=[]
    for i in range(150):
        png=page.evaluate('i=>frame(i)',i)
        frames.append(Image.open(BytesIO(b64decode(png.split(',')[1]))).convert('RGB'))
    # At the first frame after a cut, large simultaneous changes of the
    # silhouette indicate a reset to sitting. Allow for GPU edge differences.
    for i,limit in [(29,3400),(53,6500),(72,12000)]:
        delta=ImageChops.difference(frames[i-1],frames[i]).convert('L')
        changed=sum(delta.histogram()[41:])
        assert 0<changed<limit,(i,changed)
    frames[0].save(sys.argv[1] if len(sys.argv)>1 else root/'poses.webp',save_all=True,append_images=frames[1:],duration=40,loop=0,quality=91)
    browser.close()
