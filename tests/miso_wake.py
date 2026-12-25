"""Rejoue le bouton Dodo puis Réveil et enregistre le mouvement WebGL réel."""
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
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0].replace('requestAnimationFrame(animate)','')+"""
    resize()
    pet.coat='ginger'
    let clock=0
    const render=document.createElement('canvas'),out=render.getContext('2d')
    render.width=448;render.height=328
    action('rest')
    window.frame=i=>{
      if(i===26)action('rest')
      if(i===82){lookX=x+105*u;lookY=y-145*u}
      animate(clock+=40)
      if(i===24&&nap<.99)throw Error('Sieste')
      if(i===50&&(wake<.3||nap>.01))throw Error('Étirement')
      if(i===85&&(wake!==0||!pet.album.includes('stretch')))throw Error('Retour au repos')
      out.fillStyle='#ebeae9';out.fillRect(0,0,448,328)
      out.drawImage(canvas,x-224,y-282,448,328,0,0,448,328)
      return render.toDataURL()
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=940,height=800))
    page.route('http://localhost/**',serve)
    page.goto('http://localhost/index.html')
    assert page.get_attribute('body','data-renderer')=='3d'
    frames=[]
    for i in range(108):
        png=page.evaluate('i=>frame(i)',i)
        frames.append(Image.open(BytesIO(b64decode(png.split(',')[1]))).convert('RGB'))
    frames[0].save(root/'reveil.webp',save_all=True,append_images=frames[1:],duration=42,loop=0,quality=91)
    browser.close()
