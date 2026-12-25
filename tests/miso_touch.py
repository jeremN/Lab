"""Rejeu déterministe des gestes dans le rendu WebGL, avec indicateur de doigt."""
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
    intro=0;resize();u=1;y=ty=h*.629
    pet.coat='ginger'
    canvas.setPointerCapture=()=>{}
    let clock=0, down=false, impact=0
    const render=document.createElement('canvas'),out=render.getContext('2d')
    render.width=512;render.height=422
    const center=x,ground=y
    window.checkGestures=()=>{
      const send=(kind,a,b)=>{
        canvas['onpointer'+kind]({pointerId:1,pressure:.5,timeStamp:clock,clientX:x+a*u,clientY:y-b*u})
        animate(clock+=40)
      }
      send('down',-25,135)
      for(const a of [-14,-35,-16,-36,-15,-35])send('move',a,132)
      if(roll||drag.kind!=='stroke')throw Error('Petits mouvements')
      for(const a of [32,-36,32,-36,32])send('move',a,132)
      if(!roll)throw Error('Roulade')
      send('up',0,135)
      for(let j=0;j<28;j++)animate(clock+=40)
      send('down',0,82)
      for(let j=0;j<8;j++)animate(clock+=40)
      send('move',0,150)
      send('cancel',0,150)
      for(let j=0;j<24;j++)animate(clock+=40)
      if(drag||body.height||Math.abs(body.angle)>.01)throw Error('Annulation')
      pet.duo=true;resize()
      const a=(palX-x)/u,b=(y-palY)/u+115
      send('down',a,b)
      if(drag?.kind!=='friend')throw Error('Sélection du compagnon')
      for(let j=0;j<8;j++)animate(clock+=40)
      if(friend.comfort<.1||body.comfort>.1)throw Error('Caresse du compagnon')
      send('up',a,b)
    }
    window.frame=i=>{
      let p
      if(i>=5&&i<=23)p=[-46+13*sin((i-5)*.49),137+7*cos(i*.55)]
      if(i>=31&&i<=48)p=[-24+16*sin((i-31)*.39),95]
      if(i>=55&&i<=72)p=[7+(i-55)*2,79-(i-55)*1.6]
      if(i>=82&&i<=123){
       const slide=smooth(clip((i-96)/16,0,1))
       p=[5+95*slide-51*smooth(clip((i-111)/12,0,1)),77+136*smooth(clip((i-89)/12,0,1))]
      }
      const e={pointerId:1,pressure:.5,timeStamp:clock}
      if(p){
       e.clientX=center+p[0]*u;e.clientY=ground-p[1]*u
       if(!down)canvas.onpointerdown(e)
       else canvas.onpointermove(e)
      }else if(down)canvas.onpointerup(e)
      down=!!p
      animate(clock+=40)
      impact=max(impact,body.impact)
      if(i===18&&Math.abs(body.cheek)<.15)throw Error('Joue')
      if(i===44&&body.chin<.5)throw Error('Menton')
      if(i===69&&body.back<.5)throw Error('Dos')
      if(i<82&&body.height)throw Error('Portage involontaire')
      if(i===111&&(Math.abs(body.height-((ground-h*.12)/u-250))>.01||Math.abs(body.lag)<.05))throw Error('Inertie '+[body.height,body.lag,drag?.kind])
      if(i===153&&(drag||body.height||impact<.3||Math.abs(body.impact)>.02))throw Error('Réception')
      out.fillStyle='#ebeae9';out.fillRect(0,0,512,422)
      out.drawImage(canvas,center-256*u,ground-382*u,512*u,422*u,0,0,512,422)
      if(p){
       out.fillStyle='#ffffff88';out.strokeStyle='#4b3929aa';out.lineWidth=2
       out.beginPath();out.arc(256+p[0],382-p[1],12,0,2*PI);out.fill();out.stroke()
      }
      return render.toDataURL()
    }
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport=dict(width=940,height=688))
    page.route('http://localhost/**',serve)
    page.goto('http://localhost/index.html')
    assert page.get_attribute('body','data-renderer')=='3d'
    frames=[]
    for i in range(154):
        png=page.evaluate('i=>frame(i)',i)
        frames.append(Image.open(BytesIO(b64decode(png.split(',')[1]))).convert('RGB'))
    frames[0].save(root/'caresses.webp',save_all=True,append_images=frames[1:],duration=40,loop=0,quality=90)
    page.evaluate('checkGestures()')
    print('Caresse, portage, réception, roulade, annulation et compagnon OK')
    browser.close()
