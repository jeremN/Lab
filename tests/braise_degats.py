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
      const {start,step,spawn,order}=await import('./vallee.mjs')
      const {makeView}=await import('./maquette.mjs')
      const view=await makeView(document.querySelector('canvas'),{ratio:()=>1,detail:2})
      const s=start()
      s.fog=false;s.units=s.units.filter(u=>u.type==='hq')
      const factory=spawn(s,'factory',1,14,22)
      factory.hp=30
      const u=spawn(s,'twin',0,10,22)
      order(s,u,13,22)
      Object.assign(view.cam,{x:12,y:22,angle:0,tilt:.6,span:8})
      view.rebuild(s);view.update()
      window.advance=n=>{
       for(let i=0;i<n;i++)step(s,.05)
       view.draw(s,[],[])
       return [s.shots.length,s.scars.length]
      }
    }""")
    for n,name,expected in [(2,'tir',[2,0]),(9,'chute',[0,1]),(31,'ruines',[0,1])]:
        assert p.evaluate('n=>advance(n)',n)==expected
        p.screenshot(path=f'/tmp/{name}34.png')
    assert not errors,errors
    b.close()
