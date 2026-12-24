from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for w,h in [(390,844),(1280,800),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1].split('?')[0]))
  # Partie 1.0 existante, injectée uniquement à la première visite.
  p.add_init_script('''if(!localStorage.getItem('lab.miso.1')){
    localStorage.setItem('lab.miso.1',JSON.stringify({name:'Plume',food:72,rest:84,play:56,love:64,
      born:Date.now()-86400000,time:Date.now(),xp:12,collar:1,sleep:false}))
  }''')
  p.goto('http://localhost/labs/miso/index.html')
  assert p.inner_text('strong')=='Plume' and p.inner_text('#diary b')=='2'
  p.wait_for_timeout(650)
  if w==1280:
   p.add_style_tag(content='header,nav,#hint {display:none}')
   p.screenshot(path='/tmp/salon.png',clip={'x':170,'y':176,'width':940,'height':520})
   p.reload()
   p.wait_for_timeout(500)
  assert not errors,errors
  p.tap('#title');p.fill('input','Tofu');p.tap('#rename button')
  def state():return p.evaluate("JSON.parse(localStorage['lab.miso.1'])")
  p.touchscreen.tap(w//2,int(h*.55))
  assert state()['love']>64,state()
  p.tap('[data-key=food]')
  assert state()['food']>72
  p.tap('[data-key=rest]')
  p.reload()
  assert state()['sleep'] and state()['name']=='Tofu'
  p.tap('[data-key=rest]')
  if w==390:
   p.mouse.move(w*.79,h*.736)
   p.mouse.down()
   assert p.get_attribute('[data-key=play]','aria-pressed')=='true'
   p.mouse.up()
   p.tap('[data-key=play]')
  p.tap('[data-key=play]')
  p.mouse.move(w*.82,h*.66)
  p.mouse.down()
  p.mouse.move(w*.28,h*.54,steps=6)
  p.mouse.up()
  p.wait_for_timeout(4000)
  assert state()['play']>56,state()
  assert state()['collar']==1
  p.tap('#diary')
  p.tap('.close')
  assert not errors,errors
  print(w,'ok',flush=True)
  p.close()
