"""Force WebGPU initialization failure and a delayed WebGL recovery in Sillage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    t=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    t.route('http://localhost/**',lambda r:r.fulfill(path=root/r.request.url.split('localhost/')[1]))
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.add_init_script("""{
        const get=HTMLCanvasElement.prototype.getContext
        window.attempts=0
        HTMLCanvasElement.prototype.getContext=function(k,...args){
            if(this.id==='scene'&&k==='webgpu')return {}
            if(this.id==='scene'&&k==='webgl2'&&++attempts===1)return null
            return get.call(this,k,...args)
        }
        Object.defineProperty(navigator,'gpu',{value:{
            requestAdapter:async()=>({requestDevice:async()=>({createShaderModule(){throw Error('GPU unavailable')}})}),
            getPreferredCanvasFormat:()=> 'bgra8unorm'
        }})
        const draw=WebGL2RenderingContext.prototype.drawElementsInstanced
        window.frames=0
        WebGL2RenderingContext.prototype.drawElementsInstanced=function(...args){
            if(this.canvas.id==='scene')frames++
            return draw.apply(this,args)
        }
    }""")
    t.goto('http://localhost/labs/sillage/index.html')
    t.wait_for_function('attempts>=2&&frames>1')
    assert not errors,errors
    print(t.evaluate('({attempts,frames})'))
    browser.close()
