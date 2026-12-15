"""Integration checks with Chromium's software WebGPU adapter and WebGL."""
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

def two_fingers(t):
    cdp=t.context.new_cdp_session(t)
    cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':2})
    def touch(what,*points):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+what,touchPoints=[
            dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]))
    touch('Start',(360,310))
    touch('Move',(390,330))
    touch('Start',(390,330),(510,330))
    touch('Move',(405,290),(580,360))
    touch('End')
    assert not t.evaluate("document.querySelector('#strokePreview polyline').points.length")
    cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':False})
    cdp.detach()

def walls(t,beach):
    t.select_option('#gpuTool','wallLine' if beach else 'Mur')
    items='objects' if beach else 'state.items'
    initial=t.evaluate(items+'.length')
    def drag(x,y,u,v):
        t.mouse.move(x,y)
        t.mouse.down()
        t.mouse.move(u,v,steps=3)
        assert t.evaluate("!!document.querySelector('#wallGuide path')")
        t.mouse.up()
    drag(359,350,455,350)
    assert t.evaluate(items+'.length')==initial+1
    gap="""()=>{const a=objects.slice(-2).map(endPoints);return Math.hypot(a[0][1].x-a[1][0].x,a[0][1].z-a[1][0].z)}""" if beach else """()=>{
        const [a,b]=state.items.slice(-2);return Math.hypot(a.points[1][0]-b.points[0][0],a.points[1][1]-b.points[0][1])}"""
    drag(458,350,520,393)
    assert t.evaluate(items+'.length')==initial+2
    assert t.evaluate(gap)<1e-5,t.evaluate(gap)
    t.evaluate("document.querySelector('#gpuUndo').click()")
    t.click('#gpuSnap')
    drag(458,350,520,393)
    assert t.evaluate(gap)>.001
    t.click('#gpuSnap')
    for _ in range(2):t.evaluate("document.querySelector('#gpuUndo').click()")
    assert t.evaluate(items+'.length')==initial

def place(t,kind,items,angle):
    t.select_option('#gpuTool',kind)
    before=t.evaluate(items+'.length')
    t.mouse.move(442,330)
    t.mouse.down()
    t.mouse.move(504,383,steps=4)
    assert t.evaluate("!!document.querySelector('#placementGuide polygon')")
    assert t.evaluate(items+'.length')==before
    t.mouse.up()
    assert not t.evaluate("document.querySelector('#placementGuide')")
    assert t.evaluate(items+'.length')==before+1
    assert t.evaluate(f"Math.abs({items}.at(-1).{angle})>.01")
    t.evaluate("document.querySelector('#gpuUndo').click()")
    assert t.evaluate(items+'.length')==before
    two_fingers(t)
    assert t.evaluate(items+'.length')==before
    assert not t.evaluate("document.querySelector('#placementGuide')")

def trace(t,kind,changed,restored):
    t.select_option('#gpuTool',kind)
    t.mouse.move(368,354)
    t.mouse.down()
    t.mouse.move(512,373,steps=6)
    assert t.evaluate("document.querySelector('#strokePreview polyline').points.length>2")
    t.mouse.up()
    assert t.evaluate(changed)
    for button,check in [('Undo',restored),('Redo',changed),('Undo',restored)]:
        t.evaluate(f"document.querySelector('#gpu{button}').click()")
        assert t.evaluate(check)
    two_fingers(t)
    assert t.evaluate(restored)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-webgpu','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for gpu in [True,False]:
        t=browser.new_page(viewport={'width':886 if gpu else 390,'height':660 if gpu else 844},has_touch=not gpu)
        errors=[]
        t.on('pageerror',lambda e: errors.append(str(e)))
        t.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
        t.context.route(url+'**',serve)
        t.add_init_script("""window.requestAnimationFrame=f=>{if(f.name==='frame')window.tick=f;else setTimeout(()=>f(performance.now()),20)}
          localStorage.setItem('clairiere-v1','original')
          localStorage.setItem('estran-v1','original')""")
        if not gpu:
            t.add_init_script("Object.defineProperty(navigator,'gpu',{value:undefined})")
        E=t.evaluate
        t.goto(url+'labs/clairiere-next/index.html')
        t.wait_for_function("!document.querySelector('#generate').disabled",polling=50)
        t.wait_for_function("bounce.bakes>0" if gpu else "document.querySelector('#compute').textContent.includes('WebGL')",polling=60)
        assert E('district.ready')=='Rust / WASM'
        assert E("key==='clairiere-next-v1'&&state.items.filter(q=>q.kind==='Maison').length===8")
        if gpu:
            assert E('Math.min(...bounce.data)<120')
        E('tick(1000)')
        assert E("document.querySelector('#quality').options.length===6")
        if gpu:
            E("document.querySelector('#openGPU').click()")
            t.wait_for_function("document.querySelector('#gpuState').textContent.startsWith('WebGPU')",polling=80,timeout=45000)
            walls(t,False)
            place(t,'Maison','state.items','a')
            E("window.initialPaths=state.items.length")
            trace(t,'Chemin',"state.items.length===initialPaths+1&&state.items.at(-1).points.length>2","state.items.length===initialPaths")
            E('window.oldTime=state.time;window.oldCycle=state.cycle;state.cycle=true')
            before=E('state.items.length')
            E("document.querySelector('#gpuTool').value='Tour'")
            t.mouse.click(271,460)
            assert E('state.items.length')==before+1
            E("document.querySelector('#gpuUndo').click()")
            assert E('state.items.length')==before
            t.wait_for_timeout(500)
            assert E("!document.querySelector('#gpuState').textContent.includes('interrompu')")
            E("state.cycle=oldCycle;state.time=oldTime")
            E("document.querySelector('#closer').click();document.querySelector('#nativeView').close()")
            t.wait_for_function('!gpuView.active',polling=60)
            E("tick(1400)")
            assert E("!renderer.getContext().isContextLost()")
        else:
            assert E("document.querySelector('#openGPU').disabled")
        assert E("""()=>{
          const village=JSON.parse(copy()),house=village.items.find(q=>q.kind==='Maison')
          Object.assign(house,{sag:.3,twist:.14,overhang:.45,lean:.1,bulge:.5})
          village.weather=3
          const v=readVillage({format:'clairiere-2',village})
          return v.weather===3&&v.items.find(q=>q.kind==='Maison').overhang===.45
        }""")
        assert E("""()=>{
          const before=copy()
          state.items=[{kind:'Maison',x:0,z:0,a:0,w:4,d:2,h:2.6,roof:0},{kind:'Chemin',w:.8,points:[[.3,-4],[.3,4]]}]
          rebuild()
          const passage=volumes[0].arch&&Math.abs(volumes[0].passage-.3)<.001
          state.items.pop();rebuild()
          const closed=!volumes[0].arch
          state=JSON.parse(before);load()
          return passage&&closed
        }""")
        E("window.priorVillage=copy();district.generate(155)")
        assert E("copy()!==priorVillage")
        E("document.querySelector('#undo').click()")
        assert E("copy()===priorVillage")
        E("district.generate(271)")
        assert E("copy()===priorVillage&&localStorage.getItem('clairiere-v1')==='original'")
        assert E("readVillage({format:'clairiere-2',village:JSON.parse(copy())}).items.length===state.items.length")
        assert not errors,errors
        t.goto(url+'labs/estran-next/index.html'+('' if gpu else '?gpu=0'))
        assert E("key==='estran-next-v1'")
        E("paused=false;accumulator=ticks=0;sea.launchWave(2);physics.invalidate()")
        for i in range(24 if gpu else 2):
            E("physics.advance(.1)")
            t.wait_for_function('!physics.busy',polling=60,timeout=10000)
            if gpu and E("document.querySelector('#solverInfo').textContent.startsWith('WebGPU')"):
                break
            t.wait_for_timeout(160)
        backend=E("document.querySelector('#solverInfo').textContent")
        print(backend,flush=True)
        assert backend.startswith('WebGPU' if gpu else 'Processeur')
        assert E("sea.depth.every(d=>Number.isFinite(d)&&d>=0)&&sea.pulse.tick===ticks")
        E("""const menu=document.querySelector('#quality');menu.value='3';menu.onchange()
          detailLevel();animateLife(1,0);renderBeach();save()""")
        assert E("renderer.getContext().getError()===0&&localStorage.getItem('estran-v1')==='original'")
        E("restore(fort());window.countBefore=objects.length;document.querySelector('#releaseSand').click()")
        assert E("sea.loose&&objects.length<countBefore&&Math.max(...heights)>1.4")
        E("travel(undo,redo)")
        assert E("objects.length===countBefore")
        assert E("async()=>!!(await archSand.ready)&&!!(await soilReady)")
        assert E("""()=>{
          const before=snapshot()
          heights.fill(.25);objects=[{kind:'wall',x:0,z:0,size:1,len:2,angle:0}]
          rebuild();sea.erosion=true;sea.depth.fill(.8)
          const balanced=damLoad(objects[0])
          sea.depth.fill(0,81*N)
          settleBuildings(0,true)
          const cracked=objects[0].damage>0&&structures.children[0].userData.cracks.length>0
          for(let i=0;i<55&&objects.length;i++)settleBuildings(0,true)
          const broken=!objects.length
          restore(before)
          return !balanced&&cracked&&broken
        }""")
        E("""heights.fill(.25);objects=[{kind:'gate',x:0,z:0,size:1,angle:0}]
          rebuild();document.querySelector('#releaseSand').click();save()""")
        assert E("archSand.dump().length>0&&!archSand.check(0)&&!sea.blocked[80*N+80]")
        assert E("readBeach({...JSON.parse(localStorage.getItem(key)),format:'estran-1'}).vaults.length===archSand.dump().length")
        E("window.held=snapshot();for(const [i] of archSand.dump())heights[i]-=.65")
        assert E("archSand.check(0)&&!archSand.dump().length")
        E("restore(held)")
        assert E("archSand.dump().length===held.vaults.length")
        E("save()")
        if not gpu:
            t.reload()
            assert E("archSand.dump().length>0&&!archSand.check(0)")
        if gpu:
            E("document.querySelector('#openGPU').click()")
            t.wait_for_function("document.querySelector('#gpuState').textContent.startsWith('WebGPU')",polling=80,timeout=45000)
            E("document.querySelector('#gpuTool').value='tower'")
            t.mouse.click(442,330)
            assert E("objects.length===1")
            E("document.querySelector('#gpuUndo').click()")
            assert E("objects.length===0")
            walls(t,True)
            place(t,'stairs','objects','angle')
            E("window.startGround=heights.slice()")
            trace(t,'add',"heights.some((h,i)=>h>startGround[i])","heights.every((h,i)=>h===startGround[i])")
            E("window.startTick=ticks;tick(2000)")
            t.wait_for_function('ticks>window.startTick',polling=80)
            t.wait_for_timeout(650)
            assert E("!document.querySelector('#gpuState').textContent.includes('interrompu')")
            E("document.querySelector('#nativeView').close()")
        assert not errors,errors
        t.close()

    # Compare both time steps against the CPU solver in a sealed basin.
    t=browser.new_page()
    t.context.route(url+'**',serve)
    t.goto(url+'index.html')
    t.add_script_tag(url=url+'labs/estran/hydro.js')
    t.add_script_tag(url=url+'labs/estran-next/cycle.js')
    result=t.evaluate("""async()=>{
 const w=new Worker('labs/estran-next/physics-worker.js')
 const n=33,mid=16*n+16,m=new Shore(n,new Float32Array(n*n).fill(1))
 m.erosion=false;m.mode='low';m.depth[mid-1]=.55
 for(let j=0;j<n;j++)m.blocked[j*n+16]=1
 const run=(steps,precise=false)=>new Promise((resolve,reject)=>{
  w.onmessage=e=>resolve(e.data);w.onerror=e=>reject(Error(e.message))
  w.postMessage({seed:m.seed(),steps,rain:0,drying:1,storm:0,offset:0,precise,buffer:new ArrayBuffer(n*n*4*Shore.fields.length)})
 })
 let r=await run(6)
 for(let i=0;i<20&&!r.backend.startsWith('WebGPU');i++){
  await new Promise(resolve=>setTimeout(resolve,200));r=await run(6)
 }
 const results=[r.backend]
 for(const precise of [true,false]){
  r=await run(6,precise)
  const d=new Float32Array(r.buffer,n*n*4,n*n)
  const cpu=new Shore(n,m.bed.slice());Object.assign(cpu,structuredClone(m.seed()));cpu.advance(6,0,1,precise)
  const wet=new Float32Array(r.buffer,n*n*8,n*n)
  results.push([d.reduce((a,b)=>a+b)+.025*wet.reduce((a,b)=>a+b),d[mid+1],Math.max(...d.map((v,i)=>Math.abs(v-cpu.depth[i])))])
 }
 m.loose=true;m.bed[mid-3]=1.8
 r=await run(6)
 const h=new Float32Array(r.buffer,0,n*n)
 results.push([h.reduce((a,b)=>a+b),h[mid-3]])
 return results
}""")
    assert result[0].startswith('WebGPU')
    for mass,leak,error in result[1:3]:
        assert abs(mass-.55)<1e-5 and leak==0 and error<1e-5
    volume,peak=result[3]
    assert abs(volume-1089.8)<1e-5 and peak<1.8
    for resolution,margin in [(321,0),(513,0),(321,20),(513,40),(161,40)]:
        mass,leak,backend=t.evaluate("""async ([resolution,margin])=>{
          const worker=new Worker('labs/estran-next/physics-worker.js')
          const n=161,mid=80*n+80,m=new Shore(n,new Float32Array(n*n).fill(1))
          m.setBounds(margin,true)
          m.depth[mid-1]=.55;m.mode='hold';m.erosion=false
          for(let j=0;j<n;j++)m.blocked[j*n+80]=1
          const r=await new Promise((resolve,reject)=>{
           worker.onmessage=e=>resolve(e.data);worker.onerror=e=>reject(Error(e.message))
           worker.postMessage({resolution,seed:m.seed(),steps:3,rain:0,drying:1,storm:0,offset:0,precise:false,
            buffer:new ArrayBuffer(n*n*4*Shore.fields.length)})
          })
          worker.terminate()
          const d=new Float32Array(r.buffer,n*n*4,n*n)
          return [d.reduce((a,b)=>a+b),d[mid+1],r.backend]
        }""",[resolution,margin])
        assert abs(mass-.55)<1e-5 and leak==0 and str(resolution) in backend,backend
        if margin:
            assert str(resolution-2*round(margin*resolution/161)) in backend,backend
    print('OK')
