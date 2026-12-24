"""Rejoue deux déplacements courts, une pause, un repas et une sieste."""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0].replace('requestAnimationFrame(animate)','')+"""
    resize()
    window.check=coat=>{
      pet.coat=coat
      x=tx=w/2;y=ty=h*.629
      const poses=[]
      const shot=()=>{
        const c=document.createElement('canvas')
        c.width=320;c.height=280
        c.getContext('2d').drawImage(canvas,x-160,y-245,320,280,0,0,320,280)
        poses.push(c.toDataURL())
      }
      let clock=previous
      const frames=n=>{
        for(let i=0;i<n;i++)animate(clock+=20)
      }
      frames(5);shot()
      aim(x-100,y);frames(10);shot()
      frames(30);shot()
      if(standing!==1||Math.abs(x-tx)>2*u)throw Error('Arrêt debout')
      aim(x+110,y)
      for(let i=0;i<18;i++){
        frames(1)
        if(standing!==1)throw Error('Assise pendant le demi-tour')
        if(i===4||i===13)shot()
      }
      frames(100);shot()
      if(standing!==0||Math.abs(x-tx)>2*u)throw Error('Retour en position assise')
      action('food');frames(16);shot()
      action('rest');frames(60);shot()
      return poses
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    for coat in ['black','ginger']:
        p=browser.new_page(viewport=dict(width=720,height=700))
        p.route('http://localhost/**',serve)
        p.goto('http://localhost/index.html')
        for i,png in enumerate(p.evaluate('coat=>check(coat)',coat)):
            Path(f'/tmp/miso-{coat}-{i}.png').write_bytes(b64decode(png.split(',')[1]))
        p.close()
    browser.close()
