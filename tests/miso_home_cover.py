"""Aperçu du duo avec le rendu du jeu et prise d'un doigt immobile."""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0].replace('requestAnimationFrame(animate)','')+"""
    pet.wear=3;pet.duo=true
    resize();update()
    u=1.22;x=tx=.34*w;y=ty=h*.77;palX=x+178*u;palY=y
    facing=turn=-1;palFace=palTurn=1
    let clock=0
    function step(n){while(n--)animate(clock+=50)}
    intro=0
    ctx.fillStyle='#ebeae9';ctx.fillRect(0,0,w,h)
    cat()
    at(palX,palY,.92*u)
    kitten({pal:true,fur:'ginger',dx:-.3})
    end()
    yarn(w*.51,h*.76,.95,0)
    window.cover=canvas.toDataURL('image/webp',.94)
    window.grasp=()=>{
      pet.duo=false;pet.coat='ginger';resize();x=tx=w/2
      step(8)
      const finger={clientX:x+body.hx*u,clientY:y-108*u,pointerId:1,timeStamp:clock}
      canvas.setPointerCapture=()=>{}
      canvas.onpointerdown(finger)
      step(19)
      if(pose!=='grab'||!drag.held||!pet.strokes.some(Boolean))throw Error('Prise')
      oval(finger.clientX,finger.clientY,12,12,'#fffa')
      const data=canvas.toDataURL()
      canvas.onpointerup(finger);step(8)
      if(pose==='grab'||drag)throw Error('Relâchement')
      return data
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=700,height=480),device_scale_factor=1.5)
    page.route('http://localhost/**',serve)
    page.goto('http://localhost/index.html')
    assert page.get_attribute('body','data-renderer')=='3d'
    (root/'duo.webp').write_bytes(b64decode(page.evaluate('cover').split(',')[1]))
    Path('/tmp/miso-grip.png').write_bytes(b64decode(page.evaluate('grasp()').split(',')[1]))
    browser.close()
