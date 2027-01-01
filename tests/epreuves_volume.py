from playwright.sync_api import sync_playwright
import json,struct
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
 t.set_default_timeout(60000)
 t.goto('http://localhost:8732/labs/epreuves/studio.html')
 t.wait_for_function('!!current',timeout=60000)
 def tap(k):t.locator('#'+k).tap()
 def tab(k):t.locator('[data-tab='+k+']').tap()
 def save(k):
  t.wait_for_function('!dirty')
  t.screenshot(path='/tmp/z'+k+'.jpg',quality=95)
  print(k,errors,flush=True)
 tap('pause')
 save('mob')
 tab('actor')
 t.select_option('#pose','appel');tap('full')
 t.wait_for_function("current.poses.appel&&!current.busy&&!current.transition")
 save('ma')
 tap('pair')
 t.wait_for_function('people.length===2')
 tab('art');tap('face')
 save('duo')
 tap('pair');t.wait_for_function('people.length===1')
 tap('rune');t.wait_for_function('current.rune')
 t.set_viewport_size(dict(width=1280,height=810))
 tap('compare')
 save('desk')
 tap('compare');tab('actor');t.select_option('#mood',index=5)
 save('joy')
 tab('out')
 for k in ['png','glb']:
  with t.expect_download(timeout=60000) as dl:tap(k)
  dl.value.save_as('/tmp/export5.'+k)
  print(k,flush=True)
 with open("/tmp/export5.glb","rb") as f:
  header=f.read(20)
  assert header[:4]==b"glTF"
  model=json.loads(f.read(struct.unpack_from("<I",header,12)[0]))
  assert len(model["meshes"])>=8 and len(model["images"])>=4
 print(errors)
 assert not errors
 for i in range(4):
  tap('strip')
 t.wait_for_selector('#book[open]')
 t.fill('#dialogue','Une lumière sur la crête.')
 t.select_option('#layout',index=2)
 tap('swap')
 with t.expect_download() as dl:tap('publish')
 dl.value.save_as('/tmp/planche6.png')
 with open('/tmp/planche6.png','rb') as f:
  assert struct.unpack('>II',f.read(24)[16:24])==(1600,2200)
 tap('back')
 assert not errors
