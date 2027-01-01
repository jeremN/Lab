"""Depuis la racine du Lab, lancer python3 -m http.server 8732."""
from playwright.sync_api import sync_playwright
from shutil import which
import json, struct

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
    for mobile in [True, False]:
        page = browser.new_page(viewport=dict(width=390 if mobile else 1280, height=844), has_touch=mobile)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text[:500]+str(m.location)) if m.type == 'error' else None)
        page.add_init_script('window.requestAnimationFrame = f => f.name==="animate"?0:setTimeout(f,20)')
        page.goto('http://localhost:8732/labs/epreuves/studio35.html')
        page.wait_for_function('people.length===1',polling=80)
        page.click('#pair')
        page.wait_for_function('people.length===2',polling=80)
        page.evaluate('pause=true;update(current,.2);draw()')
        page.screenshot(path='/tmp/studio-'+str(mobile)+'.jpg')
        # Les huit visages restent distincts et les cols ne suivent pas le menton.
        assert page.evaluate("""() => people.every(p=>{
          const skin=p.skin.geometry.attributes
          for(let i=0;i<skin.position.count;i++){
            // Aucun détail facial sur la nuque, même avec la coiffure courte.
            if(skin.position.getZ(i)<0 && skin.uv.getY(i)<.95)return false
          }
          for(const mesh of [p.flow,p.hat,p.short,p.fixed]){
            const a=mesh.geometry.attributes
            if(!mesh.material.map||a.uv.count!==a.position.count)return false
            if(!a.color.array.every(Number.isFinite))return false
            if(!a.uv.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1))return false
          }
          const seen=new Set()
          const uv=p.flow.geometry.attributes.uv
          const bands=new Set()
          for(let i=0;i<uv.count;i++)if(uv.getY(i)<.99)bands.add(Math.floor(8*uv.getX(i)))
          if(bands.size!==8)return false
          for(let j=0;j<expressions.length;j++){
            p.expression=j;update(p,.2)
            const a=p.ctx.getImageData(240,480,544,438).data
            let sum=0
            for(let k=0;k<a.length;k+=32)sum+=a[k]
            seen.add(sum)
            if(!p.skin.geometry.attributes.position.array.every(Number.isFinite))return false
            if(Math.abs(p.group.quaternion.clone().multiply(p.collar.quaternion).w-1)>.00001)return false
          }
          return seen.size===8&&p.body.geometry.attributes.uv.count===p.body.geometry.attributes.position.count
        })""")
        for who in ('rune','mica'):
            page.click('#'+who)
            page.wait_for_function('current.name==="'+who+'"',polling=80)
            with page.expect_download() as job:
                page.click('#fit')
            result=json.loads(job.value.path().read_bytes())
            assert result['format']=='face-lab/v1' and result['palette']==(6 if who=='rune' else 0)
            assert page.evaluate('current.skin.geometry.attributes.position.count')==160*145
            page.click('#hair')
            page.click('#coat')
            page.select_option('#mood',index=3)
            page.select_option('#pose',index=2)
            page.wait_for_function('current.transition===1',polling=80)
            page.evaluate('''() => {
              const x=document.querySelector('#amount')
              x.value='53';x.dispatchEvent(new Event('input'))
            }''')
            page.wait_for_function('!current.busy',polling=80)
            assert page.evaluate('''() => {
              for(let i=0;i<8;i++)update(current,.1)
              draw()
              return current.to.every(Number.isFinite)&&current.short.visible&&current.amount===.53
            }''')
        for ext in ['glb','png']:
            with page.expect_download(timeout=60000) as dl:
                page.click('#'+ext)
            buf=dl.value.path().read_bytes()
            assert len(buf)>1000
            if ext=='glb':
                assert buf[:4]==b'glTF'
                size=struct.unpack_from('<I',buf,12)[0]
                doc=json.loads(buf[20:20+size])
                assert 'toyxyz' in str(doc.get('nodes', []))
                assert len(doc['meshes'])>=4 and len(doc['images'])>=6
            print(mobile,ext,len(buf))
        assert not errors,errors
        page.close()
    browser.close()
