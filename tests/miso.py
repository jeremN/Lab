from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for w,h in [(390,844),(1280,800),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
  p.goto('http://localhost/labs/miso/index.html')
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
  p.tap('[data-key=play]')
  p.mouse.move(w*.82,h*.66)
  p.mouse.down()
  p.mouse.move(w*.28,h*.54,steps=6)
  p.mouse.up()
  p.wait_for_timeout(4000)
  assert state()['play']>56,state()
  p.tap('#diary')
  p.tap('.close')
  assert not errors,errors
  print(w,'ok',flush=True)
  p.close()
