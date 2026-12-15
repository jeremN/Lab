"""Profile selection, shaders and worker timing on desktop and touch screens."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/Lab/'

def serve(route):
    file = root / route.request.url.removeprefix(url)
    if file.is_file():
        route.fulfill(path=file)
    else:
        route.fulfill(status=404)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    for mobile in [False, True]:
        errors = []
        page = browser.new_page(has_touch=mobile, viewport=dict(width=390 if mobile else 900, height=700))
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.context.route(url+'**', serve)
        page.add_init_script("""
          Object.defineProperty(navigator,'hardwareConcurrency',{value:12})
          Object.defineProperty(navigator,'deviceMemory',{value:8})
          window.requestAnimationFrame=f=>{if(f.name==='frame')window.tick=f;else setTimeout(f,10)}
        """)
        page.goto(url+'labs/estran/index.html')
        run = page.evaluate
        assert run('graphics.level') == (1 if mobile else 2)
        run('for(let i=0;i<1200;i++)graphics.sample(16)')
        assert run('graphics.level') == (2 if mobile else 3)
        run('for(let i=0;i<40;i++)graphics.sample(60)')
        assert run('graphics.level') == (1 if mobile else 2)
        # At rest the shore shader moves without modifying stored water.
        run("""()=>{
            const saved=sea.depth.slice()
            sea.mode='hold'
            sea.waves=0
            updateWater()
            water.material.uniforms.t.value=1.5
            renderBeach()
            if(!ocean.array.some(Boolean)||!saved.every((d,i)=>d===sea.depth[i]))
                throw Error('Ressac ou volume incorrect')
        }""")
        assert run("board.diorama && !objects.length && sea.eastOnly && sea.direction==='east'")
        run('restore(fort());document.querySelector("#home").click()')
        run('paused=false;accumulator=ticks=0')
        if not page.is_visible('#sea'):
            page.click('#quickToggle')
        page.click('#sea')
        page.select_option('#direction', 'north')
        page.locator('#waveSize').fill('5')
        assert page.inner_text('#waveName') == 'Géante'
        page.click('#swell')
        assert run("!sea.live && sea.pulse.size===5 && sea.pulse.side==='north'")
        expected = 0
        for level in [3, 0, 1, 2, 3]:
            run("""q=>{
              const menu=document.querySelector('#quality')
              menu.value=String(q);menu.onchange()
              detailLevel();animateLife(1,0);renderBeach()
              physics.advance(.1*(q===3 ? .5:1))
            }""", level)
            page.wait_for_function('!physics.busy', polling=50, timeout=10000)
            expected += 3 if level == 3 else 6
            assert run('physics.parallel && ticks') == expected
            assert run('sea.pulse.tick') == expected
            assert run('water.material.uniforms.tier.value') == level
            assert run('renderer.getContext().getError()') == 0
            assert run('!!water.material.uniforms.bedView.value') == (level==3)
            assert run('water.material.uniforms.pixelSize.value.x>0') == (level==3)
            assert run('deposits.mesh.visible') == (level>0)
            assert run('sea.depth.every(d=>Number.isFinite(d)&&d>=0)')
        run("""()=>{
            size=1
            objects=[segment('wall',{x:-2,z:0},{x:2,z:0}),segment('paving',{x:0,z:-2},{x:0,z:2})]
            rebuild()
        }""")
        assert run('sea.passages.size===1 && structures.children[0].userData.bases.length===2')
        assert run('garden.mesh.count>0 && crabs[0].detail.visible && birds[0].detail.visible')
        assert run('deposits.mesh.count>0 && castBed.image.data.some(x=>x>0)')
        run("look.sand='coral';applyCoast(coast);updateWater();renderBeach()")
        assert run('dry.getHex()===sandLooks.coral.color')
        run('objects.pop();rebuild();renderBeach()')
        assert run('sea.passages.size===0 && structures.children[0].userData.bases.length===1')
        page.screenshot()
        # Exercise the actual worker, including reseeding after breached walls.
        run("""()=>{
            restore(fort())
            sea.mode='hold'
            sea.direction='all'
            sea.erosion=false
            ticks=accumulator=0
        }""")
        before = run('objects.length')
        run("document.querySelector('#sea').click()")
        assert page.is_checked('#waveDamage')
        page.click('#swell')
        run("""async()=>{
            for(let i=0;i<24;i++){
                physics.advance(.2)
                while(physics.busy)await new Promise(r=>setTimeout(r,5))
            }
        }""")
        assert run('physics.parallel && objects.length') < before
        assert run('physics.parallel && !objects.some(o=>o.kind==="wall")')
        run("document.querySelector('#undo').click()")
        assert run('!sea.pulse && objects.length') == before
        run("document.querySelector('#sea').click()")
        page.uncheck('#waveDamage')
        page.click('#swell')
        assert run('sea.pulse.size===5 && !sea.waveBase')
        assert not errors, errors
        page.close()
    print('OK')
