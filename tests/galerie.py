"""Tunnel sous une dune, réglage tactile et restauration des voûtes."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright

class Public(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):
        super().__init__(*args,directory=Path(__file__).resolve().parents[1],**kw)
    def log_message(self,*args):pass

with ThreadingHTTPServer(('127.0.0.1',0),Public) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:550]) if m.type=='error' else None)
    p.goto(f'http://127.0.0.1:{server.server_port}/labs/estran-next/index.html')
    p.wait_for_function("typeof sea!=='undefined' && !!document.querySelector('#sea').onclick")
    p.set_default_timeout(19000)
    E=p.evaluate
    p.wait_for_function('!!window.sandProbe')
    E("paused=true;physics.invalidate();save()")
    E("""()=>{
      choose('dig')
      objects=[];sea.depth.fill(0);archSand.load()
      for(let i=0;i<heights.length;i++){
        const x=i%N*step-8,z=Math.floor(i/N)*step-8
        heights[i]=.28+1.47*clamp((2.5-Math.hypot(x*.76,z)+.13*Math.sin(x*3+z))*.96,0,1)
      }
      yaw=0;distance=4.8;pitch=.36;cameraView();updateGround();rebuild();requestDraw()
      if($('#offsetBrush'))$('#offsetBrush').checked=false
    }""")
    p.tap('#adjust')
    p.select_option('#bore','arch')
    p.tap('#tuning button')
    p.tap('#raiseCut')
    assert E("$('#cutLevel').value==7")
    p.tap('#lowerCut')
    assert E("$('#cutLevel').value==6")
    E("""()=>{
     const a=snapshot(),idx=80*N+83
     for(const mode of ['ball','arch','flat']){
       $('#bore').value=mode
       archSand.sculpt(0,0,.39,.75,false)
       window[mode+'Data']=[heights[idx],new Map(archSand.dump()).get(idx)]
       restore(a)
     }
     $('#bore').value='arch'
    }""")
    assert E("ballData[0]>archData[0]&&flatData[0]===archData[0]&&ballData[1]===archData[1]&&flatData[1]!==archData[1]")
    p.touchscreen.tap(195,390)
    assert E("archSand.dump().length>0")
    E("travel(undo,redo)")
    assert E("!archSand.dump().length")
    p.set_viewport_size(dict(width=1120,height=740))
    E('distance=10;pitch=.39;cameraView();requestDraw()')
    p.wait_for_timeout(500)
    def point(z):
        return E(f"()=>{{const v=new T.Vector3(0,.75,{z}).project(camera);return [560+560*v.x,370-370*v.y]}}")
    p.mouse.move(*point(-2.6))
    p.mouse.down()
    p.mouse.move(*point(2.6),steps=6)
    p.mouse.up()
    assert E("archSand.dump().length>0&&!sea.blocked[80*N+80]&&heights[80*N+80]<.4")
    p.mouse.move(*point(0))
    p.wait_for_timeout(400)
    p.screenshot(path='/tmp/galerie57.png')
    p.set_viewport_size(dict(width=390,height=844))
    E("distance=4.8;yaw=.2;pitch=.27;cameraView();requestDraw();save()")
    p.wait_for_timeout(500)
    p.screenshot(path='/tmp/voute57.png')
    count=E("archSand.dump().length")
    E("choose('rake')")
    assert not p.is_visible('#sliceBar')
    p.reload()
    p.wait_for_function('!!window.archSand')
    assert E('archSand.dump().length')==count
    assert not errors,errors
    browser.close()
