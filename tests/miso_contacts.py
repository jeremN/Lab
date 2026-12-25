"""Check the approach from both sides, then record a greeting with the real rig."""
from base64 import b64decode
from io import BytesIO
from pathlib import Path
from PIL import Image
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
    window.pair=(id,right)=>{
      palX=w*(right?.84:.16)
      x=tx=w*(right?.72:.28)
      document.querySelector('[data-pair='+id+']').click()
      for(let j=0;j<90&&!shared;j++){
        animate(clock+=50)
        if(!shared&&contact)throw Error('Contact prématuré')
      }
      if(!shared||Math.abs(x-palX)<110*u||turn*palTurn>-.6)throw Error('Approche incorrecte '+id)
      if(!pet.album.includes(id))throw Error('Souvenir absent')
      if(id==='spar'){
        let high=0
        for(let i=0;i<22;i++){
          animate(clock+=50)
          high=Math.max(high,Math.min(pairPose(true).hit,pairPose(false).hit))
        }
        if(high<.95)throw Error('Pattes décalées')
      }
    }
    const c=document.createElement('canvas'),out=c.getContext('2d')
    c.width=532;c.height=318
    window.record=()=>{
      animate(clock+=45)
      out.fillStyle='#ebeae9';out.fillRect(0,0,c.width,c.height)
      out.drawImage(canvas,(x+palX)/2-266,y-280,c.width,c.height,0,0,c.width,c.height)
      return c.toDataURL()
    }
    """)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    for w,h in [(844,390),(320,568),(1280,800)]:
        page=browser.new_page(viewport=dict(width=w,height=h))
        page.route('http://localhost/**',serve)
        page.goto('http://localhost/index.html')
        assert page.get_attribute('body','data-renderer')=='3d'
        page.evaluate("pair('spar',true);pair('boop',false)")
        print(w,'OK',flush=True)
        if w==1280:
            frames=[]
            for _ in range(50):
                png=page.evaluate("record()")
                frames.append(Image.open(BytesIO(b64decode(png.split(',')[1]))).convert('RGB'))
            frames[0].save(root/'museaux.webp',save_all=True,append_images=frames[1:],duration=45,loop=0,quality=91)
        page.close()
    browser.close()
