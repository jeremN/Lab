"""Generate the two contact sheets directly from the WebGL renderer."""
from pathlib import Path
from base64 import b64decode
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def local(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.name=='portraits.js':
        route.fulfill(content_type='application/javascript',body=path.read_text()+"""
window.contactSheet=async()=>{
 Object.defineProperty(window,'innerWidth',{value:1200,configurable:true})
 Object.defineProperty(window,'innerHeight',{value:820,configurable:true})
 const board=document.createElement('canvas')
 board.width=1440;board.height=1140
 const ctx=board.getContext('2d')
 for(const close of [false,true]){
  const h=close?360:780
  renderer.setPixelRatio(1)
  renderer.setSize(360,h,false);target.setSize(360,h)
  paper.uniforms.px.value.set(1/360,1/h)
  Object.defineProperty(window,'innerWidth',{value:360,configurable:true})
  Object.defineProperty(window,'innerHeight',{value:h,configurable:true})
  for(let i=0;i<4;i++){
   pose=(close?['','-appui','-revers','-course']:['-appui','-course','-elan','-revers'])[i]
   if(!close&&id==='mica')pose=['','','','-elan'][i]
   await choose()
   view=close?3:0
   yaw=(close?[.19,-.14,2.18,-.23]:[id==='mica'?.28:-.28,id==='mica'?-.66:-.18,id==='mica'?.89:.47,2.64])[i]
   tilt=.017
   zoom=close?.91:i===2&&id==='mica'?1:9.6/(i===1&&id==='mica'?6.89:i===2?7.56:6.35)
   if(!close&&id==='mica'){
    yaw=[0,Math.PI/2,Math.PI,-.33][i]
    zoom=i===3?1:9.6/6.35
   }
   express(close?i:0)
   ctx.drawImage(canvas,i*360,close?780:0)
  }
 }
 return board.toDataURL('image/webp',.94).split(',')[1]
}
""")
    else:route.fulfill(path=path)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(reduced_motion="reduce",viewport=dict(width=1200,height=820))
    page.route(url+'**',local)
    for name in ['mica','rune']:
        page.goto(url+'labs/epreuves/portraits.html#'+name)
        page.wait_for_selector('h1:text-is("'+name.capitalize()+'")')
        page.wait_for_selector('#paint[aria-pressed=true]')
        data=page.evaluate('contactSheet()')
        (root/'labs/epreuves'/(name+'.webp')).write_bytes(b64decode(data))
    browser.close()
