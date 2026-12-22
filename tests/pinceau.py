"""Actualisation locale du littoral, reprise, annulation et comparaison des coûts."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url='http://localhost/'
def serve(route):
    path=root/route.request.url.removeprefix(url).split('?')[0]
    if path.is_file():
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport={'width':960,'height':660},has_touch=True)
    errors=[]
    t.on('pageerror',lambda e: errors.append(str(e)))
    t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    t.context.route(url+'**',serve)
    t.add_init_script("""window.requestAnimationFrame=f=>{if(f.name==='frame')window.tick=f;else setTimeout(()=>f(performance.now()),20)}""")
    E=t.evaluate
    t.goto(url+'labs/estran-next/index.html?gpu=0')
    E("""()=>{
      paused=true;physics.invalidate();choose('dig');document.getElementById("strength").value=175
      heights.fill(.28);objects=[];sea.depth.fill(0);archSand.load()
      for(let i=0;i<heights.length;i++){
       const x=i%N*step-8,z=Math.floor(i/N)*step-8
       heights[i]=Math.min(.28,Math.max(-.8,(-x+.16*Math.cos(z*2))*.52))
       sea.depth[i]=sea.blocked[i]?0:Math.max(0,-heights[i])
      }
      yaw=0;pitch=.92;distance=10;cameraView();updateGround();rebuild();tick(1000)
      window.initial=snapshot()
    }""")
    t.wait_for_selector('#arrival',state='detached')
    stats=E("""()=>{
      const a={x:0,z:0},p=brushFlow.bounds(a,a,1,'dig',sea.margin,N,step).draw
      function measure(box){
       const times=[]
       for(let i=0;i<25;i++){
        const start=performance.now()
        updateGround(0,box)
        times.push(performance.now()-start)
       }
       return times.sort((a,b)=>a-b)[12]
      }
      return [(p.x1-p.x0+1)*(p.z1-p.z0+1),N*(N-2*sea.margin),measure(p),measure()]
    }""")
    print('cells local/full, median ms local/full',stats,flush=True)
    t.mouse.move(350,366)
    t.mouse.down()
    t.mouse.move(539,366,steps=10)
    assert E("!!action.local&&heights.some((v,i)=>v!==initial.h[i])")
    E("window.startDepth=sea.depth.slice();tick(1200)")
    assert E("sea.depth.every((v,i)=>v===startDepth[i])")
    E("paused=false;tick(1300);tick(1400);tick(1500);tick(1600)")
    assert E("sea.depth.some((v,i)=>Math.abs(v-startDepth[i])>.001)")
    assert E("""sea.depth.every((v,i)=>{
     const {x0,x1,z0,z1}=action.local.flow,x=i%N,z=Math.floor(i/N)
     return (x>=x0&&x<=x1&&z>=z0&&z<=z1)||v===startDepth[i]
    })""")
    t.screenshot(path='/tmp/pinceau60.png')
    t.mouse.up()
    assert E("!action&&heights.every((v,i)=>verts.getY(i)===v||i<N*sea.margin||i>=N*(N-sea.margin))")
    E("paused=true;travel(undo,redo)")
    assert E("heights.every((v,i)=>v===initial.h[i])&&sea.depth.every((v,i)=>v===initial.water.depth[i])")
    t.set_viewport_size(dict(width=390,height=844))
    E("distance=7;cameraView();choose('rake');requestDraw();tick(1700)")
    t.touchscreen.tap(118,402)
    E("tick(1900);save()")
    assert E("sea.ridges.some(v=>Math.abs(v)>.001)")
    t.screenshot(path='/tmp/rateau60.png')
    t.reload()
    assert E("sea.ridges.some(v=>Math.abs(v)>.001)")
    assert not errors,errors
    browser.close()
