"""Entrée, suivi du doigt et arrêt sur le fond unique, à temps simulé."""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]/'labs/miso'
def serve(route):
    file=root/route.request.url.split('/')[-1].split('?')[0]
    if file.name!='miso.js':
        return route.fulfill(path=file)
    route.fulfill(content_type='application/javascript',body=file.read_text().split('\nresize();update();save()')[0].replace('requestAnimationFrame(animate)','')+"""
    resize();update()
    let clock=0
    function step(n){while(n--)animate(clock+=50)}
    step(1)
    window.verify=()=>{
      const initial=u
      canvas.setPointerCapture=()=>{}
      const at=(a,b)=>({clientX:a,clientY:b,pointerId:1,timeStamp:clock})
      canvas.onpointerdown(at(x,y-90*u))
      step(20)
      if(u!==initial||pose!=='grab')throw Error('Maintien')
      step(21)
      if(u!==initial)throw Error("Zoom pendant contact")
      canvas.onpointerup(at(x,y-90*u))
      step(1)
      if(u<initial*.95)throw Error('Saut de cadrage')
      const finger=at(w*.17,h*.4)
      canvas.onpointerdown(finger)
      canvas.onpointerup(finger)
      step(92)
      if(intro||u>=initial||Math.abs(x-(finger.clientX+86*u))>3||Math.abs(y-finger.clientY)>3||standing>.05)
        throw Error('Arrêt '+[intro,u,x,y,tx,ty,standing])
      return canvas.toDataURL()
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    for width,height in [(390,844),(1160,800)]:
        page=browser.new_page(viewport=dict(width=width,height=height))
        page.route('http://localhost/**',serve)
        page.goto('http://localhost/index.html')
        assert page.get_attribute('body','data-renderer')=='3d'
        assert not page.locator('#room,#view').count()
        data=page.evaluate('verify()')
        Path(f'/tmp/miso-cursor-{width}.png').write_bytes(b64decode(data.split(',')[1]))
        page.close()
        print(width,'OK',flush=True)
    browser.close()
