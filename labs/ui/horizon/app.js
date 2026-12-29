'use strict'
{ /* Horizon : un trou noir en points. Un rayon de lumière est calculé pour chaque point, à rebours, de l'œil jusqu'au disque. */
  const { chute, duree, vitesse, doux, borne: B } = GRAVITE, S = $('scene'), K = $('ciel'), g = K.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  const TRI = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
  const CHAMP = `precision highp float;
uniform vec2 taille,centre;uniform float unite,foyer,temps,beta,roulis,ondeA,ondeB,ciel;uniform vec3 oeil,avant,droite,haut,vers;
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float nu(vec2 p){return br(p)*.55+br(p*2.1+7.3)*.28+br(p*4.3+19.1)*.17;}
float etoiles(vec3 d){vec2 q=vec2(atan(d.z,d.x)*22.,d.y*24.),c=floor(q);float h=hs(c);if(h<.955)return 0.;vec2 o=vec2(hs(c+3.1),hs(c+8.7))*.6+.2;return smoothstep(.2,.0,length(fract(q)-o))*(.25+.75*hs(c+5.5))*(.75+.25*sin(temps*(1.+3.*hs(c+1.7))+h*90.));}
float onde(float r,float t){return t<0.?0.:exp(-pow((r-2.6-t*5.5)/(.45+t*.35),2.))*max(0.,1.-t/2.2)*1.7;}
// L'éclat du disque au rayon r, à l'angle f
float disque(float r,float f){
  float e=0.;
  if(r>2.9&&r<13.){
    float o=2.6*pow(r,-1.5),l=log(r),bord=smoothstep(2.95,3.5,r),cy=6.;float s=0.;
    // deux phases fondues l'une dans l'autre : la matière tourne sans s'enrouler à l'infini
    for(int i=0;i<2;i++){float ph=fract(temps/cy+float(i)*.5),a=f+o*ph*cy*1.7+l*3.2+float(i)*2.4;vec2 c=vec2(cos(a),sin(a));s+=nu(c*(1.6+l*1.5)+vec2(l*7.+float(i)*31.,l*2.))*(1.-abs(2.*ph-1.));}
    float an=.5+.5*sin(l*30.+s*7.);
    e=bord*pow(3./r,1.75)*(1.-smoothstep(7.,13.,r))*(.18+2.3*smoothstep(.28,.78,s)*(.55+.45*an));e+=bord*exp(-pow((r-3.45)/.4,2.))*.75;
  }
  return e+(onde(r,ondeA)+onde(r,ondeB))*smoothstep(2.9,3.3,r)*step(r,16.);
}
void main(){
  vec2 q=(gl_FragCoord.xy-centre*taille)/unite;float cr=cos(roulis),sr=sin(roulis);q=vec2(q.x*cr-q.y*sr,q.x*sr+q.y*cr);
  vec3 d=normalize(avant*foyer+droite*q.x+haut*q.y);
  // l'œil en mouvement : aberration, puis passage au repère immobile
  float co=dot(d,vers),D=sqrt(1.-beta*beta)/(1.-beta*co),c2=(co-beta)/(1.-beta*co);vec3 pe=d-vers*co;float lp=length(pe);if(beta>.001&&lp>.0001)d=vers*c2+pe/lp*sqrt(max(0.,1.-c2*c2));
  float R=length(oeil),red=sqrt(max(.0005,1.-1./R));vec3 er=oeil/R;float vr=dot(d,er);vec3 v=er*vr*red+(d-er*vr),p=oeil,h=cross(p,v);float h2=dot(h,h),lum=0.,ton=0.,reste=1.,mi=99.;bool pris=false;
  for(int i=0;i<170;i++){
    float r=length(p);mi=min(mi,r);float s=dot(p,v);if(r<1.005&&s<0.){pris=true;break;}if(r>34.&&s>0.)break;
    float dt=clamp(r*.06,.022,.9)/max(.06,length(v));vec3 a=p*(-1.5*h2/(r*r*r*r*r)),w=v+a*dt*.5,z=p+w*dt;float rz=length(z);v=w+z*(-1.5*h2/(rz*rz*rz*rz*rz))*dt*.5;
    if(p.y*z.y<0.){vec3 x=mix(p,z,p.y/(p.y-z.y));float x1=length(x.xz);if(x1<17.&&x1>2.9){float e=disque(x1,atan(x.x,x.z));
      if(e>.002){float gr=sqrt(1.-1.5/x1)/(1.-sqrt(.5/(x1*x1*x1))*h.y/red);gr=clamp(gr*D/red,.05,3.);
        float ec=e*pow(gr,2.2)*1.25;lum+=reste*ec;ton+=reste*ec*pow(3./x1,.55)*gr*1.05;reste*=exp(-e*1.1);if(reste<.02)break;}}}
    p=z;
  }
  if(!pris){float b=sqrt(h2)/red,la=max(.045,1.5*R/(unite*foyer));float an=exp(-pow((b-2.62-la)/la,2.))*min(.8,.07/la+.3)*reste*(R>1.5?smoothstep(.12,.0,vr):smoothstep(-.12,.0,vr));lum+=an;ton+=an*.95;float et=etoiles(normalize(v))*reste*ciel;lum+=et;ton+=et*1.15;}
  float t=lum>.001?ton/lum:0.;gl_FragColor=vec4(1.-exp(-lum*1.15),clamp(t*.4,0.,1.),0.,1.);
}`
  const POINTS = `precision highp float;uniform sampler2D t;uniform vec2 taille,grille;uniform float pas,voile;
vec3 chaud(float x){vec3 a=vec3(.36,.1,.07),b=vec3(.86,.33,.1),c=vec3(1.,.72,.38),d=vec3(1.,.95,.85),e=vec3(.62,.8,1.);return x<.25?mix(a,b,x*4.):x<.45?mix(b,c,(x-.25)*5.):x<.62?mix(c,d,(x-.45)/.17):mix(d,e,min(1.,(x-.62)*3.2));}
void main(){vec2 c=floor(gl_FragCoord.xy/pas),f=gl_FragCoord.xy-(c+.5)*pas;vec4 s=texture2D(t,(c+.5)/grille);float l=s.r;
  float r=pas*.56*pow(l,.62),q=1.-smoothstep(r-.55,r+.55,length(f));q*=smoothstep(.035,.08,l);vec3 k=chaud(s.g)*(.5+.6*pow(l,.6));vec3 fd=vec3(.043,.039,.051);gl_FragColor=vec4(mix(fd,k,q*voile),1.);}`
  let P1, P2, tex, fbo, L = 0, H = 0, dpr = 1, pas = 4, sur = 2, gw = 0, gh = 0, ok = false
  const lie = (v, f) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) console.error(g.getShaderInfoLog(x)); g.attachShader(p, x) } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p, n) } }
  const texture = f => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t }
  const prepare = () => { P1 = lie(TRI, CHAMP); P2 = lie(TRI, POINTS); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); tex = texture(g.LINEAR); fbo = g.createFramebuffer(); ok = true; dimensionne() }
  const dimensionne = () => { if (!ok || !L) return; dpr = Math.min(devicePixelRatio || 1, 3); K.width = Math.round(L * dpr); K.height = Math.round(H * dpr); pas = Math.max(2, Math.round((L < 620 ? 3.1 : 4) * dpr)); gw = Math.ceil(K.width / pas); gh = Math.ceil(K.height / pas); g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, gw * sur, gh * sur, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0) }

  /* ---- l'œil ---- */
  const dit = x => { $('etat').textContent = x }
  /* La promenade : décalage dans l'image, distance, roulis, hauteur au-dessus du disque (en radians) */
  const VUES = [[.02, .02, 17, -.12, .16], [.16, -.12, 10.5, -.34, .12], [.05, .04, 15, -.1, .5], [0, 0, 24, .1, .22], [-.15, .1, 11.5, .3, .19], [0, 0, 16, -.2, .95], [-.05, -.03, 13, .14, .07]], DUREE_VUE = 9
  const vue = t => { const n = VUES.length, q = ((t / DUREE_VUE) % n + n) % n, i = q | 0, u = q - i, P = [-1, 0, 1, 2].map(o => VUES[(i + o + n) % n]), L_ = L < 620, v = P[1].map((b, j) => { const a = P[0][j], c = P[2][j], d = P[3][j]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u) }); return { x: v[0] * (L_ ? 1.3 : 1), y: v[1] * (L_ ? .6 : 1), r: Math.max(9, v[2]) * (L_ ? 1.2 : L / H < 1.25 ? 1.12 : 1), roul: v[3], inc: B(v[4], .05, 1.3) } }
  const cam = { az: 0, inc: .16, r: 17, beta: 0, roul: -.12, tourne: 0, x: 0, y: 0 }, vise = { az: 0, inc: .16 }; let plonge = null, arrive = 0, temps = 40, visite = 0, main = 0, ondes = [-1, -1], qui = 0, voile = 1
  const V = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], N = a => { const l = Math.hypot(...a); return a.map(v => v / l) }
  const image = () => {
    if (!ok || !gw) return; const ci = Math.cos(cam.inc), si = Math.sin(cam.inc), er = [Math.sin(cam.az) * ci, si, Math.cos(cam.az) * ci], o = er.map(v => v * cam.r); let av = er.map(v => -v); const dr0 = N(V(av, [0, 1, 0])); if (cam.tourne) { const c = Math.cos(cam.tourne), s = Math.sin(cam.tourne); av = av.map((v, i) => v * c + dr0[i] * s) } const dr = N(V(av, [0, 1, 0])), ha = V(dr, av), u = P1.u, h = gh * sur, w = gw * sur
    g.bindFramebuffer(g.FRAMEBUFFER, fbo); g.viewport(0, 0, w, h); g.useProgram(P1.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, null)
    g.uniform2f(u('taille'), w, h); g.uniform2f(u('centre'), .5 + cam.x, .5 + cam.y); g.uniform1f(u('unite'), Math.min(h / 2, w / 2 * 1.25)); g.uniform1f(u('foyer'), 2.2 - .9 * plongee()); g.uniform1f(u('temps'), temps); g.uniform1f(u('beta'), cam.beta); g.uniform1f(u('roulis'), cam.roul); g.uniform1f(u('ondeA'), ondes[0]); g.uniform1f(u('ondeB'), ondes[1]); g.uniform1f(u('ciel'), .9); g.uniform3fv(u('oeil'), o); g.uniform3fv(u('avant'), av); g.uniform3fv(u('droite'), dr); g.uniform3fv(u('haut'), ha); g.uniform3fv(u('vers'), er.map(v => -v))
    g.drawArrays(g.TRIANGLES, 0, 3)
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, K.width, K.height); g.useProgram(P2.p); g.bindTexture(g.TEXTURE_2D, tex); g.uniform1i(P2.u('t'), 0); g.uniform2f(P2.u('taille'), K.width, K.height); g.uniform2f(P2.u('grille'), gw, gh); g.uniform1f(P2.u('pas'), pas); g.uniform1f(P2.u('voile'), voile); g.drawArrays(g.TRIANGLES, 0, 3)
  }
  const plongee = () => plonge ? doux(0, .5, plonge.k) : 0

  /* ---- plonger : une vraie chute libre, vue par celui qui tombe ---- */
  const DUREE = 10
  const tombe = () => { if (plonge) return; plonge = { k: 0, r0: cam.r }; S.dataset.p = 'chute'; $('plonger').disabled = true; dit('Tu tombes.'); if (calme.matches) dedans_(); lance() }
  const dedans_ = () => { plonge.k = 1; plonge.fin = true; voile = 0; S.dataset.p = 'dedans'; dit('Tu as franchi l’horizon.'); $('remonter').focus({ preventScroll: true }) }
  const remonte = () => { plonge = null; cam.beta = 0; cam.tourne = 0; voile = 1; main = 0; arrive = calme.matches ? 1 : 0; S.dataset.p = ''; $('plonger').disabled = false; $('plonger').focus({ preventScroll: true }); dit('Tu es ressorti.'); lance() }

  let rq = 0, av = 0, visible = true, lent = 0, vu = 0
  const boucle = n => {
    rq = 0; if (document.hidden || !visible || !L) { av = 0; return } if (av && n - av < 12 && !plonge && !tire) { rq = requestAnimationFrame(boucle); return } const dt = Math.min(.05, av ? (n - av) / 1e3 : .016); if (av) { lent += ((n - av) - lent) * .06; if (++vu === 50 && lent > 34 && sur === 2) { sur = 1; dimensionne() } } av = n
    if (!calme.matches) temps += dt; ondes = ondes.map(v => v < 0 ? v : v + dt > 2.2 ? -1 : v + dt);
    if (plonge && !plonge.fin) { const T_ = duree(plonge.r0, 1.03); plonge.k = Math.min(1, plonge.k + dt / DUREE); const k = plonge.k, e = 1 - Math.pow(1 - k, 1.75); cam.r = Math.max(1.03, chute(plonge.r0, T_ * e)); cam.beta = vitesse(cam.r) * .985 * doux(0, .16, k); cam.az += dt * .05; cam.x *= 1 - dt * .9; cam.y *= 1 - dt * .9; cam.inc += (.2 - cam.inc) * dt * .9; cam.roul += (.16 - cam.roul) * dt * .35; cam.tourne = .62 * doux(.5, .97, k); voile = 1 - doux(.93, 1, k); if (k >= 1) dedans_() }
    else if (!plonge) {
      arrive = calme.matches ? 1 : Math.min(1, arrive + dt / 3.6); const a = 1 - Math.pow(1 - arrive, 3); if (!tire) main = Math.max(0, main - dt)
      const libre = tire || main > 0; if (!libre && !calme.matches && arrive >= 1) visite += dt; const p = vue(visite); if (!libre && !calme.matches) { vise.az += dt * .035; vise.inc += (p.inc - vise.inc) * (1 - Math.exp(-dt * .8)) }
      const k = calme.matches ? 1 : 1 - Math.exp(-dt * 4.5); cam.az += (vise.az - cam.az) * k; cam.inc += (vise.inc - cam.inc) * k; cam.x = p.x; cam.y = p.y; cam.r = 3.4 * Math.pow(p.r / 3.4, a); cam.roul = p.roul + .4 * (1 - a)
    }
    image(); if (!calme.matches && !(plonge && plonge.fin)) lance()
  }
  const lance = () => { if (!rq) rq = requestAnimationFrame(boucle) }

  /* ---- les gestes ---- */
  let tire = null
  K.addEventListener('pointerdown', e => { if (plonge) return; tire = { x: e.clientX, y: e.clientY, az: vise.az, inc: vise.inc, d: 0 }; K.setPointerCapture(e.pointerId) })
  K.addEventListener('pointermove', e => { if (!tire) return; const x = e.clientX - tire.x, y = e.clientY - tire.y; tire.d = Math.max(tire.d, Math.hypot(x, y)); vise.az = tire.az - x / L * 3.4; if (e.pointerType === 'mouse') { vise.inc = B(tire.inc + y / H * 2.2, .03, 1.35) } main = 5; lance() })
  const lache = e => { if (tire && tire.d < 6 && e.type === 'pointerup') onde(); tire = null }; K.addEventListener('pointerup', lache); K.addEventListener('pointercancel', lache)
  const onde = () => { if (calme.matches || plonge) return; ondes[qui] = 0; qui = 1 - qui; lance() }
  K.addEventListener('keydown', e => { const k = { ArrowLeft: [-.22, 0], ArrowRight: [.22, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (plonge) return; if (k) { e.preventDefault(); vise.az += k[0]; vise.inc = B(vise.inc + k[1], .03, 1.35); main = 5; lance() } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onde() } })
  $('plonger').onclick = tombe; $('remonter').onclick = remonte; addEventListener('keydown', e => { if (e.key === 'Escape' && S.dataset.p === 'dedans') remonte() })
  document.addEventListener('visibilitychange', () => { av = 0; lance() }); new IntersectionObserver(([q]) => { visible = q.isIntersecting; av = 0; lance() }).observe(S)
  if (g) { K.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false }); K.addEventListener('webglcontextrestored', () => { prepare(); lance() }); prepare() } else S.classList.add('sans')
  surTaille(S, (l, h, un) => { L = l; H = h; if (un) cam.r = 3.4; dimensionne(); lance() })
  globalThis.HORIZON = { cam, vise, get ondes() { return ondes }, va(t) { visite = t; main = 0; arrive = 1; vise.inc = cam.inc = vue(t).inc; lance() }, get plonge() { return plonge }, get lent() { return lent }, get sur() { return sur }, lit() { image(); const p = new Uint8Array(K.width * K.height * 4); g.readPixels(0, 0, K.width, K.height, g.RGBA, g.UNSIGNED_BYTE, p); return { p, l: K.width, h: K.height } } }
}
