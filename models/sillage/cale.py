"""Render six projections using the dock's textured game mesh and material."""
import base64,sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
root=here.parents[1]
folder=root/'labs/sillage'
adapter="""
window.projectDock=()=>{
 const id=canvas.dataset.hull
 const ships=[[id,document.getElementById('callsign').textContent.split(' / ')[0],'SILLAGE',null,length]],selected=0
 const scene=new T.Scene(),starField=new T.Group()
 const rootMesh=mesh.clone()
 rootMesh.rotation.z=Math.PI/2
 if(id==='carrier'&&swarm)rootMesh.add(swarm.clone())
 if(['dard','survey','lab','carrier','courier','cistern','tender','supply','destroyer','flagship','corvette','frigate','vigie-a','vigie-c','tanker'].includes(id)){
  rootMesh.userData.wide=true
  rootMesh.geometry.computeBoundingBox()
  scene.environment=world.environment
 }
 const bounds=new T.Box3().setFromObject(rootMesh),size=bounds.getSize(new T.Vector3())
 rootMesh.position.copy(bounds.getCenter(new T.Vector3())).negate()
 rootMesh.userData.length=size.y
 rootMesh.userData.radius=size.length()/2
 const roots=[rootMesh]
 scene.add(new T.HemisphereLight(0xc8e1ff,0xa9907a,1.3))
 const key=new T.DirectionalLight(0xffeed9,3.8)
 key.position.set(-2,1,5)
 scene.add(key)
 renderer.setPixelRatio(1)
 renderer.localClippingEnabled=false
 renderer.shadowMap.enabled=false
 renderer.toneMappingExposure=1
""" + (here/'planches.js').read_text().replace('cam.position.set(-1,wide', "cam.position.set(id==='vigie-c'?1:-1,wide").replace("'02   PROFIL',[-1,0,0]", "'02   PROFIL',[id==='vigie-c'?1:-1,0,0]").replace('L/985','L/985,size.z/654').replace('cam.fov=18','cam.up.set(0,0,1);cam.fov=18') + """
 return window.sheetReady()
}
"""
def local(r):
    path=root/r.request.url.split('localhost/')[1].split('?')[0]
    if path==folder/'dock.js':
        r.fulfill(content_type='application/javascript',body=path.read_text().replace('  renderer.render(world,camera)',adapter+'  renderer.render(world,camera)'))
    elif path.is_file():r.fulfill(path=path)
    else:r.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for ship in sys.argv[1:] or ('bastide','orque','cathedrale'):
        kind={"cabestan":"hauler","etau":"salvager","basalte":"miner","elingue":"fork","spectre":"lab","prisme":"survey","fleche":"courier","essaim":"carrier","soute":"cistern","nourrice":"tender","noria":"supply","foudre":"destroyer","citadelle":"flagship","epervier":"corvette","vigie":"frigate","vigie-a":"vigie-a","vigie-c":"vigie-c","atlas":"tanker"}.get(ship,ship)
        p=browser.new_page(viewport=dict(width=1320,height=880),reduced_motion='reduce')
        p.set_default_timeout(120000)
        p.route('http://localhost/**',local)
        p.on('pageerror',lambda e:print(e,flush=True))
        p.goto('http://localhost/labs/sillage/index.html#'+('tanker' if ship=='atlas' else ship))
        p.wait_for_selector(f'#dock[data-model="blender"][data-hull="{kind}"][data-relief^="{ship}"]')
        p.wait_for_function('!!window.projectDock')
        if ship in ('etau','prisme','fleche','essaim','nourrice','citadelle'):
            # Inspect the open telescope and leave the vise teeth visible.
            position=55 if ship=='etau' else 100
            p.eval_on_selector('#grip',"(el,x)=>{el.value=x;el.dispatchEvent(new Event('input'))}",position)
            p.wait_for_selector(f'#dock[data-grip="{position}"]')
        p.screenshot(path='/tmp/'+ship+'41.png')
        data=p.evaluate('window.projectDock()')
        assert data.startswith('data:image/webp;base64,')
        (folder/'planches'/(ship+'.webp')).write_bytes(base64.b64decode(data.split(',')[1]))
        p.close()
        print(ship,flush=True)
    browser.close()
