"""Contrôle du mode duo à temps simulé avec le moteur du jeu."""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0].replace('requestAnimationFrame(animate)','')+"""
    pet.duo=true
    resize()
    let clock=0
    window.shot=id=>{
      if(id==='sleep')action('rest')
      else if(['duet','spar','boop','race'].includes(id))document.querySelector('[data-pair='+id+']').click()
      else gesture(id,3)
      for(let j=0;j<24;j++)animate(clock+=50)
      if(![x,y,palX,palY,turn,palTurn].every(Number.isFinite))throw Error('Pose invalide')
      if(id==='sleep'&&nap<.9)throw Error('Sommeil')
      if(id==='duet'&&!shared)throw Error('Interaction absente')
      return canvas.toDataURL()
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=480,height=680))
    page.route('http://localhost/**',serve)
    page.goto('http://localhost/index.html')
    assert page.get_attribute('body','data-renderer')=='3d'
    for name in ['duet','spar','boop','race','belly','loaf','sleep']:
        data=page.evaluate('id=>shot(id)',name)
        Path('/tmp/miso4-'+name+'.png').write_bytes(b64decode(data.split(',')[1]))
    browser.close()
