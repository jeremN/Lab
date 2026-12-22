from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=800),has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: (errors.append(str(e)),print(e,flush=True)))
    p.on('console',lambda m:(errors.append(m.text[:500]),print(m.text[:500],flush=True)) if m.type=='error' else None)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    p.set_default_timeout(90000)
    p.set_viewport_size(dict(width=760,height=500))
    p.route('http://localhost/labs/braise/scene.html',lambda r:r.fulfill(content_type='text/html',body="""
    <style>body{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>
    <script src="../clairiere/three.min.js"></script><script src="pieces.js"></script>"""))
    p.goto('http://localhost/labs/braise/scene.html')
    p.evaluate("""async()=>{
      const {start,step,spawn,strike}=await import('./vallee.mjs')
      const {makeView}=await import('./maquette.mjs')
      const view=await makeView(document.querySelector('canvas'),{ratio:()=>1,detail:2})
      const s=start(0,1)
      s.units=s.units.filter(u=>u.type==='hq')
      spawn(s,'lab',1,58,27)
      spawn(s,'factory',0,51,22)
      s.fog=false;s.charge[1]=100
      Object.assign(view.cam,{x:59,y:22,angle:0,tilt:.67,span:9})
      view.rebuild(s);view.update()
      strike(s,1,51,22)
      window.advance=n=>{
       for(let i=0;i<n;i++)step(s,.05)
       view.draw(s,[],[])
       return [s.rail.index,s.shots.length]
      }
    }""")
    for n,name in [(14,'rail'),(11,'salve')]:
        fired,shots=p.evaluate('n=>advance(n)',n)
        assert fired>0 and shots>0
        p.screenshot(path=f'/tmp/{name}35.png')
    assert not errors,errors
    b.close()
