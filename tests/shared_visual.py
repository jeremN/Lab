"""Render all nine streamed parts under fixed lighting. Compare against a known baseline."""
import argparse
from io import BytesIO
from pathlib import Path
from shutil import which
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--reference', type=Path, default=root/'tests/shared_parts.png')
parser.add_argument('--output', type=Path, default=Path('/tmp/lab-parts.png'))
parser.add_argument('--record', action='store_true')
args = parser.parse_args()
names = sorted(p.name[:-7] for p in (root/'labs/shared/assets').glob('*.glb.gz'))
assert len(names) == 9
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 600, 'height': 600}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text[:900]) if m.type == 'error' else None)
    page.route('http://localhost/**', lambda r: r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    page.route('http://localhost/labs/shared/start', lambda r: r.fulfill(content_type='text/html',
        body='<style>body{margin:0}</style><script src="../clairiere/three.min.js"></script>'))
    page.goto('http://localhost/labs/shared/start')
    loaded = page.evaluate("""async names=>{
      const {modelStream}=await import('./stream.js')
      const {atmosphere}=await import('./light.js')
      const T=THREE, scene=new T.Scene(), r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
      r.setSize(600,600)
      document.body.append(r.domElement)
      scene.background=new T.Color(0x14252e)
      const sun=new T.DirectionalLight(0xffeed9,2.4)
      sun.position.set(1,2,2)
      scene.add(sun,new T.HemisphereLight(0xe4f6ff,0xd7b792,1.3))
      const haze=atmosphere(T,scene)
      haze.update({night:.2,storm:.1,fog:.25,distance:8})
      const camera=new T.OrthographicCamera(-3,3,3,-3,.01,50)
      camera.position.z=8
      let done=0
      const stream=modelStream(T,{invalidate(){done++}})
      const parts=names.map(id=>{
        const mesh=new T.Mesh()
        stream.update(id,mesh,1)
        return mesh
      })
      for(let i=0;i<200 && done<names.length;i++)await new Promise(resolve=>setTimeout(resolve,25))
      if(done!==names.length)return done
      parts.forEach((mesh,i)=>{
        const group=new T.Group()
        scene.add(group)
        mesh.geometry.computeBoundingSphere()
        const {center,radius}=mesh.geometry.boundingSphere
        mesh.position.copy(center).negate()
        group.add(mesh)
        group.scale.setScalar(.91/radius)
        group.rotation.set(.43,-.54,0)
        group.position.set((i%3-1)*2,(1-Math.floor(i/3))*2,0)
      })
      r.render(scene,camera)
      window.exposeClimate = climate => {
        stream.climate(climate)
        r.render(scene,camera)
        return r.info.programs.length
      }
      return done
    }""", names)
    assert loaded == 9 and not errors, (loaded,errors)
    image = page.locator('canvas').screenshot()
    programs = page.evaluate('exposeClimate({age:1,wet:1,salt:.85})')
    exposed = page.locator('canvas').screenshot()
    assert programs == page.evaluate('exposeClimate({age:0,wet:0,salt:0})')
    assert image == page.locator('canvas').screenshot(), 'État initial non restauré'
    assert not errors, errors
    browser.close()
args.output.write_bytes(image)
if args.record:
    args.reference.write_bytes(image)
reference = Image.open(args.reference).convert('RGB')
current = Image.open(BytesIO(image)).convert('RGB')
assert current.size == reference.size == (600,600)
for i, name in enumerate(names):
    x, y = 200*(i%3), 200*(i//3)
    bounds = (x,y,x+200,y+200)
    tile = current.crop(bounds)
    assert max(ImageStat.Stat(tile).stddev) > 5, name + ' absent'
    aged = Image.open(BytesIO(exposed)).convert('RGB').crop(bounds)
    assert max(ImageStat.Stat(ImageChops.difference(tile, aged)).mean) > .5, name + ' sans patine'
    difference = ImageChops.difference(tile, reference.crop(bounds))
    error = sum(ImageStat.Stat(difference).mean)/3
    print(name, round(error,3))
    assert error <= 3, name + ' modifié'
