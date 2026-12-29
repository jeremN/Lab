'use strict'
{ /* Horizon : un trou noir en points. Un rayon de lumière est calculé pour chaque point, à rebours, de l'œil jusqu'au disque. */
  const { VIE, chute, duree, vitesse, mot, propre, doux, borne: B } = GRAVITE, S = $('scene'), K = $('ciel'), g = K.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  const TRI = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
  const CHAMP = `precision highp float;
uniform vec2 taille,centre;uniform float unite,foyer,temps,beta,roulis,ondeA,ondeB,ciel;uniform vec3 oeil,avant,droite,haut,vers;uniform sampler2D mots;
uniform vec4 m[4],n[4]; // m : pose, tour, étirement, chute ; n : reste, demi-largeur, angle de départ, actif
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float nu(vec2 p){return br(p)*.55+br(p*2.1+7.3)*.28+br(p*4.3+19.1)*.17;}
float etoiles(vec3 d){vec2 q=vec2(atan(d.z,d.x)*22.,d.y*24.),c=floor(q);float h=hs(c);if(h<.955)return 0.;vec2 o=vec2(hs(c+3.1),hs(c+8.7))*.6+.2;return smoothstep(.2,.0,length(fract(q)-o))*(.25+.75*hs(c+5.5))*(.75+.25*sin(temps*(1.+3.*hs(c+1.7))+h*90.));}
float onde(float r,float t){return t<0.?0.:exp(-pow((r-2.6-t*5.5)/(.45+t*.35),2.))*max(0.,1.-t/2.2)*1.7;}
// Le disque au rayon r, à l'angle f : x = éclat, y = part d'un mot
vec2 disque(float r,float f){
  float e=0.,mo=0.,fond=1.;
  if(r>2.9&&r<13.){
    float o=2.6*pow(r,-1.5),l=log(r),bord=smoothstep(2.95,3.5,r),cy=6.;float s=0.;
    // deux phases fondues l'une dans l'autre : la matière tourne sans s'enrouler à l'infini
    for(int i=0;i<2;i++){float ph=fract(temps/cy+float(i)*.5),a=f+o*ph*cy*1.7+l*3.2+float(i)*2.4;vec2 c=vec2(cos(a),sin(a));s+=nu(c*(1.6+l*1.5)+vec2(l*7.+float(i)*31.,l*2.))*(1.-abs(2.*ph-1.));}
    float an=.5+.5*sin(l*30.+s*7.);
    e=bord*pow(3./r,1.75)*(1.-smoothstep(7.,13.,r))*(.18+2.3*smoothstep(.28,.78,s)*(.55+.45*an));e+=bord*exp(-pow((r-3.45)/.4,2.))*.75;
  }
  for(int i=0;i<4;i++){if(n[i].w<.5)continue;float r0=1.+(r-1.)*exp(m[i].w);if(r0<4.6||r0>8.6)continue;
    float a=f-n[i].z+m[i].y+m[i].z*(pow(r0,-1.5)-pow(6.6,-1.5));a=mod(a+3.14159265,6.2831853)-3.14159265;float k=n[i].y;if(abs(a)>k+.12)continue;
    float u=.5+.5*a/k,v=(r0-4.6)/4.;float q=(u<0.||u>1.)?0.:texture2D(mots,vec2(u,(float(i)+clamp(v,.02,.98))*.25)).r;float p=m[i].x*n[i].x;
    fond*=1.-.86*p*smoothstep(k+.12,k,abs(a))*smoothstep(0.,.08,v)*smoothstep(1.,.92,v)*(1.-smoothstep(0.,14.,m[i].z));mo=max(mo,q*p*sqrt(max(0.,1.-1./r))*(1.-.35*smoothstep(0.,20.,m[i].z)));}
  e=e*fond+(onde(r,ondeA)+onde(r,ondeB))*smoothstep(2.9,3.3,r)*step(r,16.);return vec2(e,mo);
}
void main(){
  vec2 q=(gl_FragCoord.xy-centre*taille)/unite;float cr=cos(roulis),sr=sin(roulis);q=vec2(q.x*cr-q.y*sr,q.x*sr+q.y*cr);
  vec3 d=normalize(avant*foyer+droite*q.x+haut*q.y);
  // l'œil en mouvement : aberration, puis passage au repère immobile
  float co=dot(d,vers),D=sqrt(1.-beta*beta)/(1.-beta*co),c2=(co-beta)/(1.-beta*co);vec3 pe=d-vers*co;float lp=length(pe);if(beta>.001&&lp>.0001)d=vers*c2+pe/lp*sqrt(max(0.,1.-c2*c2));
  float R=length(oeil),red=sqrt(max(.0005,1.-1./R));vec3 er=oeil/R;float vr=dot(d,er);vec3 v=er*vr*red+(d-er*vr),p=oeil,h=cross(p,v);float h2=dot(h,h),lum=0.,ton=0.,part=0.,reste=1.,mi=99.;bool pris=false;
  for(int i=0;i<170;i++){
    float r=length(p);mi=min(mi,r);float s=dot(p,v);if(r<1.005&&s<0.){pris=true;break;}if(r>34.&&s>0.)break;
    float dt=clamp(r*.06,.022,.9)/max(.06,length(v));vec3 a=p*(-1.5*h2/(r*r*r*r*r)),w=v+a*dt*.5,z=p+w*dt;float rz=length(z);v=w+z*(-1.5*h2/(rz*rz*rz*rz*rz))*dt*.5;
    if(p.y*z.y<0.){vec3 x=mix(p,z,p.y/(p.y-z.y));float x1=length(x.xz);if(x1<17.&&x1>1.02){vec2 e=disque(x1,atan(x.x,x.z));
      if(e.x+e.y>.002){float gr=x1>3.?sqrt(1.-1.5/x1)/(1.-sqrt(.5/(x1*x1*x1))*h.y/red):sqrt(max(0.,1.-1./x1))*.85;gr=clamp(gr*D/red,.05,3.);
        float ec=e.x*pow(gr,2.2)*1.25+e.y*1.7*mix(1.,gr,.6);lum+=reste*ec;ton+=reste*(e.x*pow(gr,2.2)*1.25*(pow(3./x1,.55)*gr*1.05)+e.y*1.7*gr*mix(1.25,.5,smoothstep(3.,1.1,x1)));part+=reste*e.y;reste*=exp(-e.x*1.1-e.y*2.);if(reste<.02)break;}}}
    p=z;
  }
  if(!pris){float b=sqrt(h2)/red,la=max(.045,1.5*R/(unite*foyer));float an=exp(-pow((b-2.62-la)/la,2.))*min(.8,.07/la+.3)*reste*(R>1.5?smoothstep(.12,.0,vr):smoothstep(-.12,.0,vr));lum+=an;ton+=an*.95;float et=etoiles(normalize(v))*reste*ciel;lum+=et;ton+=et*1.15;}
  float t=lum>.001?ton/lum:0.;gl_FragColor=vec4(1.-exp(-lum*1.15),clamp(t*.4,0.,1.),clamp(part,0.,1.),1.);
}`
  const POINTS = `precision highp float;uniform sampler2D t;uniform vec2 taille,grille;uniform float pas,voile;
vec3 chaud(float x){vec3 a=vec3(.36,.1,.07),b=vec3(.86,.33,.1),c=vec3(1.,.72,.38),d=vec3(1.,.95,.85),e=vec3(.62,.8,1.);return x<.25?mix(a,b,x*4.):x<.45?mix(b,c,(x-.25)*5.):x<.62?mix(c,d,(x-.45)/.17):mix(d,e,min(1.,(x-.62)*3.2));}
void main(){vec2 c=floor(gl_FragCoord.xy/pas),f=gl_FragCoord.xy-(c+.5)*pas;vec4 s=texture2D(t,(c+.5)/grille);float l=s.r;
  float r=pas*.56*pow(l,.62),q=1.-smoothstep(r-.55,r+.55,length(f));q*=smoothstep(.035,.08,l);vec3 k=mix(chaud(s.g),vec3(1.,.97,.9),s.b*.35)*(.5+.6*pow(l,.6));vec3 fd=vec3(.043,.039,.051);gl_FragColor=vec4(mix(fd,k,q*voile),1.);}`
  let P1, P2, tex, fbo, tm, L = 0, H = 0, dpr = 1, pas = 4, sur = 2, gw = 0, gh = 0, ok = false
  const lie = (v, f) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) console.error(g.getShaderInfoLog(x)); g.attachShader(p, x) } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p, n) } }
  const texture = f => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, f); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t }
  const prepare = () => { P1 = lie(TRI, CHAMP); P2 = lie(TRI, POINTS); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); tex = texture(g.LINEAR); tm = texture(g.LINEAR); fbo = g.createFramebuffer(); ok = true; ecris(); dimensionne() }
  const dimensionne = () => { if (!ok || !L) return; dpr = Math.min(devicePixelRatio || 1, 3); K.width = Math.round(L * dpr); K.height = Math.round(H * dpr); pas = Math.max(2, Math.round((L < 620 ? 3.1 : 4) * dpr)); gw = Math.ceil(K.width / pas); gh = Math.ceil(K.height / pas); g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, gw * sur, gh * sur, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0) }

  /* ---- les mots, écrits dans une image que le disque emporte ---- */
  const T = document.createElement('canvas'), ct = T.getContext('2d', { willReadFrequently: true }); T.width = 1024; T.height = 512
  const jetes = [null, null, null, null]; let nb = 0, prochain = 0, dernier = null
  const ecris = () => { ct.fillStyle = '#000'; ct.fillRect(0, 0, 1024, 512); ct.fillStyle = '#fff'; ct.textAlign = 'center'; ct.textBaseline = 'middle'; jetes.forEach((j, i) => { if (!j) return; ct.font = '700 108px Geist,sans-serif'; const w = ct.measureText(j.t).width, l = Math.min(1.32, Math.max(.4, w / 108 * 3.7 / 6.6 / 2)); j.l = l; const large = l * 2 * 6.6 / 4 * 128; ct.save(); ct.translate(512, i * 128 + 66); ct.scale(1024 / large, 1); const k = Math.min(1, large * .97 / w); ct.scale(k, k); ct.fillText(j.t, 0, 0); ct.restore() }); g.bindTexture(g.TEXTURE_2D, tm); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, T) }
  const dit = x => { $('etat').textContent = x }
  const jette = (brut, demo) => {
    const t = propre(brut); if (!t || plonge) return false; const i = prochain; prochain = (i + 1) % 4; if (!demo) nb++; jetes[i] = dernier = { t, age: 0, az: cam.az, passe: false }; ecris(); vise.inc = Math.max(vise.inc, haute()); lecture = 5.5; dit(`«\u00a0${t}\u00a0» se pose sur le disque.`); if (calme.matches) { const j = jetes[i]; j.fixe = true; setTimeout(() => { if (jetes[i] !== j) return; avale(j); jetes[i] = null; lance() }, 3200) } lance(); return true
  }
  const avale = j => { if (!j || j.passe) return; j.passe = true; if (j === dernier) dit(`«\u00a0${j.t}\u00a0» est au bord de l’horizon. Il ne ressortira pas.`) }

  /* ---- l'œil ---- */
  const haute = () => L < 620 ? .72 : .5, bas = .17, loin = () => L < 620 ? 23 : L / H < 1.25 ? 21 : 18.5
  const cam = { az: 0, inc: bas, r: 16.5, beta: 0, roul: -.12, tourne: 0 }, vise = { az: 0, inc: bas }; let lecture = 0, plonge = null, arrive = 0, temps = 40, ondes = [-1, -1], qui = 0, voile = 1
  const V = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], N = a => { const l = Math.hypot(...a); return a.map(v => v / l) }
  const image = () => {
    if (!ok || !gw) return; const ci = Math.cos(cam.inc), si = Math.sin(cam.inc), er = [Math.sin(cam.az) * ci, si, Math.cos(cam.az) * ci], o = er.map(v => v * cam.r); let av = er.map(v => -v); const dr0 = N(V(av, [0, 1, 0])); if (cam.tourne) { const c = Math.cos(cam.tourne), s = Math.sin(cam.tourne); av = av.map((v, i) => v * c + dr0[i] * s) } const dr = N(V(av, [0, 1, 0])), ha = V(dr, av), u = P1.u, h = gh * sur, w = gw * sur
    g.bindFramebuffer(g.FRAMEBUFFER, fbo); g.viewport(0, 0, w, h); g.useProgram(P1.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tm); g.uniform1i(u('mots'), 0)
    g.uniform2f(u('taille'), w, h); g.uniform2f(u('centre'), .5, L < 620 ? .56 : .59); g.uniform1f(u('unite'), Math.min(h / 2, w / 2 * 1.25)); g.uniform1f(u('foyer'), 2.2 - .9 * plongee()); g.uniform1f(u('temps'), temps); g.uniform1f(u('beta'), cam.beta); g.uniform1f(u('roulis'), cam.roul); g.uniform1f(u('ondeA'), ondes[0]); g.uniform1f(u('ondeB'), ondes[1]); g.uniform1f(u('ciel'), .9); g.uniform3fv(u('oeil'), o); g.uniform3fv(u('avant'), av); g.uniform3fv(u('droite'), dr); g.uniform3fv(u('haut'), ha); g.uniform3fv(u('vers'), er.map(v => -v))
    const a = [], b = []; for (const j of jetes) { if (!j) { a.push(0, 0, 0, 0); b.push(0, 1, 0, 0); continue } const q = mot(j.fixe ? 1.4 : j.age); a.push(q.pose, q.tour, q.etire, q.chute); b.push(q.reste, j.l, j.az, 1) } g.uniform4fv(u('m[0]'), a); g.uniform4fv(u('n[0]'), b); g.drawArrays(g.TRIANGLES, 0, 3)
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, K.width, K.height); g.useProgram(P2.p); g.bindTexture(g.TEXTURE_2D, tex); g.uniform1i(P2.u('t'), 0); g.uniform2f(P2.u('taille'), K.width, K.height); g.uniform2f(P2.u('grille'), gw, gh); g.uniform1f(P2.u('pas'), pas); g.uniform1f(P2.u('voile'), voile); g.drawArrays(g.TRIANGLES, 0, 3)
  }
  const plongee = () => plonge ? doux(0, .5, plonge.k) : 0

  /* ---- plonger : une vraie chute libre, vue par celui qui tombe ---- */
  const DUREE = 10
  const tombe = () => { if (plonge) return; plonge = { k: 0, r0: cam.r }; S.dataset.p = 'chute'; $('plonger').disabled = $('mot').disabled = $('jeter').disabled = true; dit('Tu tombes. Personne ne te tient.'); if (calme.matches) dedans_(); lance() }
  const dedans_ = () => { plonge.k = 1; plonge.fin = true; voile = 0; S.dataset.p = 'dedans'; $('bilan').textContent = nb ? `Tu y as jeté ${nb > 1 ? nb + ' mots' : 'un mot'}. ${nb > 1 ? 'Aucun n’est ressorti' : 'Il n’est pas ressorti'}.` : 'Rien n’en ressort, même la lumière.'; dit(''); $('remonter').focus({ preventScroll: true }) }
  const remonte = () => { plonge = null; jetes.fill(null); dernier = null; cam.beta = 0; cam.tourne = 0; cam.r = loin(); voile = 1; vise.inc = cam.inc = bas; arrive = calme.matches ? 1 : 0; S.dataset.p = ''; $('plonger').disabled = $('mot').disabled = $('jeter').disabled = false; $('plonger').focus({ preventScroll: true }); dit('Dehors. Tout continue sans toi.'); lance() }

  let rq = 0, av = 0, visible = true, lent = 0, vu = 0
  const boucle = n => {
    rq = 0; if (document.hidden || !visible || !L) { av = 0; return } if (av && n - av < 12 && !plonge && !tire) { rq = requestAnimationFrame(boucle); return } const dt = Math.min(.05, av ? (n - av) / 1e3 : .016); if (av) { lent += ((n - av) - lent) * .06; if (++vu === 50 && lent > 34 && sur === 2) { sur = 1; dimensionne() } } av = n
    if (!calme.matches) temps += dt; ondes = ondes.map(v => v < 0 ? v : v + dt > 2.2 ? -1 : v + dt); lecture = Math.max(0, lecture - dt)
    if (plonge && !plonge.fin) { const T_ = duree(plonge.r0, 1.03); plonge.k = Math.min(1, plonge.k + dt / DUREE); const k = plonge.k, e = 1 - Math.pow(1 - k, 1.75); cam.r = Math.max(1.03, chute(plonge.r0, T_ * e)); cam.beta = vitesse(cam.r) * .985 * doux(0, .16, k); cam.az += dt * .05; cam.inc += (.2 - cam.inc) * dt * .9; cam.roul += (.16 - cam.roul) * dt * .35; cam.tourne = .62 * doux(.5, .97, k); voile = 1 - doux(.93, 1, k); if (k >= 1) dedans_() }
    else if (!plonge) {
      arrive = calme.matches ? 1 : Math.min(1, arrive + dt / 3.6); const a = 1 - Math.pow(1 - arrive, 3); cam.r = 3.4 * Math.pow(loin() / 3.4, a); if (!tire && !lecture && !calme.matches) { vise.az += dt * .035; if (!libre) vise.inc += (bas + .05 * Math.sin(temps * .13) - vise.inc) * dt * .35 }
      const k = calme.matches ? 1 : 1 - Math.exp(-dt * 4.5); cam.az += (vise.az - cam.az) * k; cam.inc += (vise.inc - cam.inc) * k; cam.roul = -.12 * (1 - doux(.3, .5, cam.inc)) + .35 * (1 - a)
    }
    jetes.forEach((j, i) => { if (!j || j.fixe) return; const avant = j.age; j.age += dt; if (j === dernier && avant < 5 && j.age >= 5) dit(`Derrière, la lumière se courbe : «\u00a0${j.t}\u00a0» passe par-dessus.`); if (j === dernier && avant < 8 && j.age >= 8) dit(`L’intérieur tourne plus vite : «\u00a0${j.t}\u00a0» s’étire.`); if (j.age > 11.6) avale(j); if (j.age > VIE) jetes[i] = null })
    image(); if (!calme.matches && !(plonge && plonge.fin)) lance()
  }
  const lance = () => { if (!rq) rq = requestAnimationFrame(boucle) }

  /* ---- les gestes ---- */
  let tire = null, libre = 0
  K.addEventListener('pointerdown', e => { if (plonge) return; tire = { x: e.clientX, y: e.clientY, az: vise.az, inc: vise.inc, d: 0 }; K.setPointerCapture(e.pointerId) })
  K.addEventListener('pointermove', e => { if (!tire) return; const x = e.clientX - tire.x, y = e.clientY - tire.y; tire.d = Math.max(tire.d, Math.hypot(x, y)); vise.az = tire.az - x / L * 3.4; if (e.pointerType === 'mouse') { vise.inc = B(tire.inc + y / H * 2.2, .03, 1.35); libre = 1 } lance() })
  const lache = e => { if (tire && tire.d < 6 && e.type === 'pointerup') onde(); tire = null }; K.addEventListener('pointerup', lache); K.addEventListener('pointercancel', lache)
  const onde = () => { if (calme.matches || plonge) return; ondes[qui] = 0; qui = 1 - qui; lance() }
  K.addEventListener('keydown', e => { const k = { ArrowLeft: [-.22, 0], ArrowRight: [.22, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (plonge) return; if (k) { e.preventDefault(); vise.az += k[0]; vise.inc = B(vise.inc + k[1], .03, 1.35); libre = 1; lance() } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onde() } })
  const IDEES = ['regrets', 'lundi', 'réunion', 'doutes', 'brouillon 7', 'le reste']; let idee = 0
  $('forme').addEventListener('submit', e => { e.preventDefault(); const c = $('mot'); if (jette(c.value || IDEES[idee++ % IDEES.length])) c.value = ''; libre = 0 })
  $('plonger').onclick = tombe; $('remonter').onclick = remonte; addEventListener('keydown', e => { if (e.key === 'Escape' && S.dataset.p === 'dedans') remonte() })
  document.addEventListener('visibilitychange', () => { av = 0; lance() }); new IntersectionObserver(([q]) => { visible = q.isIntersecting; av = 0; lance() }).observe(S)
  if (g) { K.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false }); K.addEventListener('webglcontextrestored', () => { prepare(); lance() }); prepare(); document.fonts?.load('700 108px Geist').then(() => { ecris(); lance() }) } else S.classList.add('sans')
  surTaille(S, (l, h, un) => { L = l; H = h; if (un) cam.r = 3.4; dimensionne(); lance(); if (un && !calme.matches) setTimeout(() => { if (!nb && !dernier && !plonge && !$('mot').value) { jette('regrets', true); idee = 1 } }, 5200) })
  globalThis.HORIZON = { cam, vise, jette, onde, jetes, get nb() { return nb }, get plonge() { return plonge }, get lent() { return lent }, get sur() { return sur }, avance(s) { for (const j of jetes) if (j) j.age = s; lance() }, lit() { image(); const p = new Uint8Array(K.width * K.height * 4); g.readPixels(0, 0, K.width, K.height, g.RGBA, g.UNSIGNED_BYTE, p); return { p, l: K.width, h: K.height } } }
}
