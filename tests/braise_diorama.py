"""Use the browser's projected marker position as an independent input reference."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True)
    p.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    p.goto('http://localhost/labs/braise/classique.html')
    p.tap('#pause')
    p.tap('#incline')
    p.tap('#resume')
    p.reload()
    for w,h in [(390,844),(1280,800),(812,390),(320,640)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(200)
        result=p.evaluate("""()=>{
          const table=document.querySelector('#table'), dot=document.createElement('i')
          table.append(dot)
          const main=document.querySelector('main').getBoundingClientRect()
          const front=document.getElementById('cut').getBoundingClientRect()
          let error=0
          for(const [a,b] of [[.1,.1],[.5,.25],[.89,.9],[.16,.83]]){
            dot.style.cssText='position:absolute;width:0;height:0;left:'+100*a+'%;top:'+100*b+'%'
            const {x,y}=dot.getBoundingClientRect()
            const q=position({clientX:x,clientY:y})
            error=Math.max(error,Math.abs(q.x-W*(portrait?1-b:a)),Math.abs(q.y-H*(portrait?a:b)))
          }
          dot.remove()
          return {error,overflow:front.bottom-main.bottom,tilted:perspective>0}
        }""")
        assert result['tilted'] and result['error']<.25 and result['overflow']<=1,(w,h,result)
    browser.close()
