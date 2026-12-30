'use strict'
{
  const { bord, fleche, rayon, halo, textes, borne: B } = COURSE, piste = $('piste'), vue = $('vue'), cv = $('ciel'), T = [$('t1'), $('t2'), $('t3')]
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }), c2 = gl ? null : cv.getContext('2d'); let W = 0, H = 0, D = 1, p = 0, cible = 0, rq = 0, av = 0, u
  if (gl) {
    const V = '#version 300 es\nvoid main(){gl_Position=vec4(vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3))[gl_VertexID],0,1);}', F = `#version 300 es
precision highp float;uniform vec2 uT;uniform vec4 uB;uniform float uH;out vec4 o;
float alea(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}
void main(){
 vec2 q=vec2(gl_FragCoord.x-uT.x*.5,uT.y-gl_FragCoord.y);float s=uB.x,R=uB.z,d=length(vec2(q.x,max(0.,R-s*(q.y-uB.y))))-R-max(0.,s*(q.y-uB.y)-R*.55)*.5; /* distance au bord, positive côté ciel ; passé le centre, tout est planète */
 if(uB.w>.5)d=-9e4;
 float c=exp(-pow(q.x/max(uT.x*.31,uH*1.35),2.)),u=max(d,0.)/(uH*(.4+.6*c)),v=u+.13*(1.-c)*(1.-u);
 vec3 h=mix(vec3(1.,.992,.955),vec3(1.,.872,.655),smoothstep(0.,.27,v));h=mix(h,vec3(.992,.680,.350),smoothstep(.2,.5,v));h=mix(h,vec3(.930,.460,.240),smoothstep(.47,.7,v));h=mix(h,vec3(.835,.330,.285),smoothstep(.62,.86,v));
 float a=1.-smoothstep(.56,1.18,u);a*=a*(3.-2.*a);
 float e=min(d,0.)/uT.y;vec3 n=vec3(.004,.010,.030)+vec3(0.,.120,.330)*exp(e*21.)+vec3(.05,.300,.460)*exp(e*95.)+vec3(.45,.500,.420)*exp(e*430.);
 float k=smoothstep(.9,-.9,d);vec4 r=mix(vec4(h*a,a),vec4(n,1.),k);r.rgb+=(alea(gl_FragCoord.xy)-.5)/200.*r.a;o=vec4(clamp(r.rgb,0.,r.a),r.a);
}`
    const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, F]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(P, x) } gl.linkProgram(P); gl.useProgram(P); u = ['uT', 'uB', 'uH'].map(n => gl.getUniformLocation(P, n))
  }
  const dessine = () => {
    const b = bord(p), f = fleche(b.y, W, H), R = rayon(f, W), y = b.y * H, h = halo(b.y, W, H)
    if (gl) { gl.uniform2f(u[0], W * D, H * D); gl.uniform4f(u[1], b.sens, y * D, R * D, b.nuit ? 1 : 0); gl.uniform1f(u[2], h * D); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    else { c2.setTransform(D, 0, 0, D, 0, 0); c2.clearRect(0, 0, W, H); c2.save(); c2.shadowColor = '#f0803c'; c2.shadowBlur = h * D; c2.fillStyle = '#00030a'; c2.beginPath(); if (b.nuit) c2.rect(0, 0, W, H); else { c2.arc(W / 2, y + b.sens * R, R, b.sens > 0 ? Math.PI : 0, b.sens > 0 ? 0 : Math.PI); c2.lineTo(W / 2 - b.sens * -R, y + b.sens * 9 * H); c2.lineTo(W / 2 + b.sens * -R, y + b.sens * 9 * H) } c2.fill(); c2.restore() }
    textes(p).forEach((v, i) => T[i].classList.toggle('vu', v)); document.documentElement.classList.toggle('sombre', b.sens > 0 ? b.y < .04 : b.y > .1)
  }
  const lit = () => { const r = piste.getBoundingClientRect(); cible = B(-r.top / Math.max(1, r.height - H), 0, 1) }
  /* Le bord suit la page avec un léger retard, pour que la molette ne donne pas d'à-coups */
  const tour = n => { rq = 0; const dt = av ? Math.min(.05, (n - av) / 1e3) : .016; av = n; p += (cible - p) * (calme.matches ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(cible - p) < 2e-5) p = cible; dessine(); if (p !== cible) rq = requestAnimationFrame(tour); else av = 0 }
  const lance = () => { lit(); if (!rq) rq = requestAnimationFrame(tour) }
  addEventListener('scroll', lance, { passive: true }); surTaille(vue, (w, h, premier) => { W = w; H = h; D = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(w * D); cv.height = Math.round(h * D); if (gl) gl.viewport(0, 0, cv.width, cv.height); lit(); if (premier || calme.matches) p = cible; dessine(); lance() })
  const R = $('place'); R.addEventListener('focus', () => { if (!T[2].classList.contains('vu')) scrollTo({ top: piste.offsetTop + piste.offsetHeight - H, behavior: calme.matches ? 'auto' : 'smooth' }) }); R.onclick = () => { const o = R.getAttribute('aria-pressed') !== 'true'; R.setAttribute('aria-pressed', o); R.textContent = o ? 'C’est réservé' : 'Réserver une place' }
  document.documentElement.classList.add('pret'); globalThis.LEVER = { get p() { return p }, get cible() { return cible }, gl: !!gl, lis: (x, y) => { dessine(); const q = new Uint8Array(4); gl.readPixels(Math.round(x * cv.width), Math.round((1 - y) * cv.height), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, q); return [...q] } }
}
