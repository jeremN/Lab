"""Exercise the same spectrum in all three actual WebGL scenes and a real Worker."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'http://localhost/labs/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader'])
    for path in ('havres/index.html#large', 'estran-next/index.html?gpu=0', 'flottaison/index.html?quality=mobile'):
        errors = []
        page = browser.new_page(viewport={'width': 640, 'height': 480}, reduced_motion='reduce')
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text[:1200]) if m.type == 'error' else None)
        page.context.route('http://localhost/**',lambda r: r.fulfill(
            path=root/r.request.url.split('localhost/')[1].split('?')[0]))
        page.add_init_script("""{
         const original=WebGL2RenderingContext.prototype.shaderSource
         window.spectrum=0
         WebGL2RenderingContext.prototype.shaderSource=function(shader,source){
          if (source.includes('vec3 labWave(')) window.spectrum++
          original.call(this,shader,source)
         }
        }""")
        try:
            page.goto(url+path)
            page.wait_for_function('!!window.LabSwell')
            if path.startswith('flottaison'):
                # Read height and both analytic slopes directly from the vertex
                # shader, without quantising them to the screen colour format.
                result = page.evaluate(r"""()=>{
                  const gl = document.createElement('canvas').getContext('webgl2')
                  const program=gl.createProgram()
                  function compile(type,src){
                   const shader=gl.createShader(type)
                   gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src)
                   gl.compileShader(shader)
                   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
                   gl.attachShader(program,shader)
                  }
                  compile(gl.VERTEX_SHADER,LabSwell.waveGLSL+`
                   out vec3 sampleValue;
                   void main(){
                    float i=float(gl_VertexID);
                    sampleValue=labWave(vec2(i*.2-2.,1.4-i*.17),5.+i*.11,1.3,vec2(.6,.8),.9);
                    gl_Position=vec4(0.,0.,0.,1.);
                   }`)
                  compile(gl.FRAGMENT_SHADER,'out vec4 color; void main(){color=vec4(1.);}')
                  gl.transformFeedbackVaryings(program,['sampleValue'],gl.INTERLEAVED_ATTRIBS)
                  gl.linkProgram(program)
                  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
                  gl.useProgram(program)
                  const buffer=gl.createBuffer(), a=new Float32Array(24*3)
                  gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,buffer)
                  gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,a.byteLength,gl.STREAM_READ)
                  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,buffer)
                  gl.enable(gl.RASTERIZER_DISCARD)
                  gl.beginTransformFeedback(gl.POINTS)
                  gl.drawArrays(gl.POINTS,0,24)
                  gl.endTransformFeedback()
                  gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,a)
                  let error=0
                  for(let i=0;i<24;i++){
                   const h=(dx,dz)=>LabSwell.level(i*.2-2+dx,1.4-i*.17+dz,5+i*.11,1.3,.9,Math.atan2(.8,.6))
                   const e=1e-4
                   error=Math.max(error,Math.abs(a[i*3]-h(0,0)),
                    Math.abs(a[i*3+1]-(h(e,0)-h(-e,0))/(2*e)),
                    Math.abs(a[i*3+2]-(h(0,e)-h(0,-e))/(2*e)))
                  }
                  return error
                }""")
                assert result < .0001, result
                print('max shader error',result)
            if path.startswith('havres'):
                assert page.evaluate('!!voxel && Number.isFinite(seaSurface(p.x,p.y))')
                page.evaluate('p.v=18; voxel.draw(.53)')
            if path.startswith('estran'):
                page.evaluate("""paused=false;accumulator=ticks=0;sea.waves=.15;
                    sea.incidence=18;sea.launchWave(2);physics.invalidate();physics.advance(.1)""")
                page.wait_for_function('ticks>0 && !physics.busy',polling=80)
                assert page.evaluate('physics.parallel && sea.depth.every(Number.isFinite)')
            page.wait_for_function('window.spectrum>0',timeout=15000)
            page.wait_for_timeout(350)
            assert not errors, errors
            print(path, 'spectrum compiled', flush=True)
        finally:
            if errors:
                print(errors[:3], flush=True)
            page.close()
    browser.close()
