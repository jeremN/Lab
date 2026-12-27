'use strict'
{
  const toile = $('oculus'), scene = $('scene'), dit = $('dit'), qs = $('questions'), ef = $('effort'), pas = $('pas')
  const PI = Math.PI, HAUT = PI / 2, N = 7, R0 = .175, W = .043, large = () => s.l > 860
  const ang = Array.from({ length: N }, (_, k) => HAUT + (k % 2 ? 1 : -1) * (.5 + k * .37)), vit = ang.map((_, k) => (k % 2 ? 1 : -1) * (.035 + k * .006)), cale = new Array(N).fill(0)
  let etat = 'veille', q = -1, n = 5, m = 0, minuteur = 0, vise = -1, fil = 0, ouvre = 0, engage = N, brille = -1, force = 0   // m anneaux calés sur n demandés
  const sommet = `
uniform float uA[7]; uniform float uFil,uO,uB,uN7,uVi,uFo,uS; uniform vec2 uC;
const float R0=.175, W=.043, SOL=-.168;
float mur(vec2 p){                                   // lumière reçue par la pierre en p (centre = l'ouverture)
  float r=length(p), a=atan(p.y,p.x), k=(r-R0)/W;
  float fente=smoothstep(.024,.016,abs(p.x))*step(0.,p.y)*step(r,R0+W*uFil+uO*1.2)*step(.01,uFil);   // le jour avance d'un anneau à chaque étape
  if(r<R0) return .93-.18*fbm(p*5.+vec2(uT*.05,-uT*.03));
  float loin=exp(-max(0.,k)*.13), L;
  if(k<7.){
    int i=int(k); float f=fract(k), da=a-uA[i];
    float chanfrein=smoothstep(.0,.05,f)*smoothstep(.34,.2,f), marche=.30+.30*(1.-f);
    L=(chanfrein*.95+marche)*loin*(.8+.2*sin(a*2.+.8));
    float cran=smoothstep(.986,.996,cos(da*float(18+i*4))); L+=cran*.3*loin*step(.34,f);             // les crans font voir la rotation
    L*=mix(.40,1.,smoothstep(-.6,.4,uN7-float(i)-.5));                                               // les anneaux qu'on n'a pas demandés restent dans l'ombre
    float v=(1.-step(.5,abs(uVi-float(i))))*uFo; L=mix(L,L*mix(.38,1.75,v)+.16*v,uFo);
    float d=abs(r*sin(da)); if(cos(da)>0.) L=max(L,smoothstep(.021,.013,d)*(.98-.04*k)*mix(.55,1.,step(float(i),uN7-.5))*(1.-.5*uFo*(1.-v)));
  } else {
    vec2 q=vec2(abs(p.x),p.y); float v=q.x*.86-q.y*.62, s=fract(v*7.5), gros=step(.5,fract(v*1.875+.12));   // les murs penchés
    L=(.13+.55*smoothstep(.0,.06,s)*smoothstep(.55,.08,s))*mix(1.,.42,gros)*exp(-(r-.47)*1.5);
    L+=.13*bruit(p*vec2(16.,70.))*gros*exp(-(r-.47)*1.3); L*=1.-.5*uFo;
  }
  return max(L,fente);
}
float homme(vec2 p){ p.x+=.004; float t=length(p-vec2(0.,.071))-.0072, y=clamp(p.y,0.,.062), c=abs(p.x)-mix(.0145,.0068,y/.062); c=max(c,max(-p.y,p.y-.064)); return min(t,c); }
void main(){
  float i=float(gl_VertexID);
  if(i<1500.){                                        // la pupille : une Orbe noire, seule chose bleue de la salle
    vec3 n=spirale(i,1500.); float c=cos(uT*.12),s=sin(uT*.12); n.xz=mat2(c,-s,s,c)*n.xz; if(n.z<.05){cache();return;}
    float l=dot(n,normalize(vec3(uP*1.5,1.))), vague=sin(acos(clamp(l,-1.,1.))*13.-uT*(2.+uB*7.))*.5+.5;
    float lit=step(rang(i),smoothstep(.55,1.,l)*(.75+.25*vague)+uB*.45*vague*smoothstep(.1,.8,l));
    vec2 q=uC+vec2(0.,.028)+n.xy*.092; pose(uR*.5+q*uS, lit>.5?2.5:1.7, lit>.5?vec4(.36,.76,1.,1.):vec4(.17,.14,.13,.9)); return;
  }
  vec2 e=semis(i)*uR, p=(e-uR*.5)/uS-uC; float seuil=h1(i*.371), L;
  if(p.y<SOL){
    float y=SOL-p.y;
    if(y<.05){ float m=floor(y/.0125); L=(fract(y/.0125)<.28?.42:.07)*exp(-abs(p.x)*2.6); if(abs(p.x)>.3+m*.018) L*=.25; }
    else{ vec2 q=vec2(p.x+.012*sin(y*90.+uT*1.3)*(.3+y*2.)+.006*sin(y*37.-uT),SOL+y-.05);
      L=mur(q)*.72*exp(-y*1.3); if(length(q-vec2(0.,.028))<.094) L*=.05; if(homme(q-vec2(0.,SOL))<0.) L=0.; }
  } else { L=mur(p); if(length(p-vec2(0.,.028))<.094||homme(p-vec2(0.,SOL))<0.) L=0.; }
  L=clamp(L,0.,1.); if(L*1.12<seuil){cache();return;}
  float br=smoothstep(.15,.95,L); vec3 c=mix(vec3(.52,.38,.27),vec3(1.,.93,.80),br);
  if(abs(p.x)<.03&&p.y<SOL-.05) c=mix(c,vec3(.42,.78,1.),uO*.75);
  if(length(p)<R0) e+=vec2(sin(uT*.6+i),cos(uT*.5+i*1.7))*1.3;
  pose(e,1.05+br*1.6,vec4(c,.55+.45*br));
}`
  const s = Scene(toile, {
    sommet, grains: s => Math.round(borne(s.l * s.h / 7.5, 34000, 165000)),
    avant(s, dt) {
      for (let k = 0; k < N; k++) {
        if (k < m) { const but = HAUT + 2 * PI * Math.round((ang[k] - HAUT) / (2 * PI)); ang[k] = CALME ? HAUT : ang[k] + (but - ang[k]) * (1 - Math.exp(-dt * 9)); cale[k] = 1 }
        else { cale[k] = Math.max(0, cale[k] - dt); const v = etat === 'cherche' && k < n ? (k % 2 ? 1 : -1) * (1.1 + k * .2) * (.35 + .65 * Math.abs(Math.sin(s.t * 2.1 + k))) : vit[k]; ang[k] += v * dt * (1 - cale[k]) }
      }
      const va = (a, b, k) => CALME ? b : a + (b - a) * (1 - Math.exp(-dt * k)); fil = va(fil, m, 7); ouvre = va(ouvre, m === N ? 1 : 0, 3); engage = va(engage, q < 0 ? N : n, 5); if (vise >= 0) brille = vise; force = va(force, vise >= 0 ? 1 : 0, 9)
      s.pose('uA', new Float32Array(ang)); s.pose('uFil', fil < .02 ? 0 : fil); s.pose('uO', ouvre); s.pose('uB', etat === 'cherche' ? 1 : 0); s.pose('uN7', engage); s.pose('uVi', brille); s.pose('uFo', force); s.pose('uC', ...centre()); s.pose('uS', echelle())
    }
  })
  const echelle = () => large() ? s.h : Math.min(s.h, s.l * 1.03), centre = () => large() ? [Math.min(.24, (s.l / 2 - 40) / s.h - .48), .05] : [0, .02]
  // un minuteur, pas l'image : la réponse arrive même si la salle est hors de l'écran
  const attend = d => { clearTimeout(minuteur); minuteur = setTimeout(cran, d) }
  const cran = () => { m++; if (m < n) attend(780); else { m = n; etat = 'dit'; dit.textContent = QUESTIONS[q].r[n]; dit.dataset.e = 'dit' } liste(); s.redessine() }
  const liste = () => {
    if (q < 0) return; const P = QUESTIONS[q].pas
    ;[...pas.children].forEach((l, k) => { const b = l.firstChild; b.disabled = k >= m; l.className = k < m ? 'cale' : k === m && etat === 'cherche' ? 'encours' : k < n ? 'attend' : 'dehors'; b.children[0].textContent = P[k][0]; b.children[1].textContent = k < m ? P[k][1] : ''; b.setAttribute('aria-pressed', k === vise) })
    ;[...qs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === q)); [...ef.children].forEach(b => b.setAttribute('aria-pressed', +b.value === n))
  }
  const cherche = garde => { // garde : on reprend les anneaux déjà calés, on ne refait pas le travail
    vise = -1; clearTimeout(minuteur); if (!garde) m = 0; pas.hidden = false; $('vide').hidden = true
    if (CALME || m >= n) { m = n; etat = 'dit'; dit.textContent = QUESTIONS[q].r[n]; dit.dataset.e = 'dit' } else { etat = 'cherche'; attend(m ? 780 : 1100); if (!garde) { dit.textContent = 'Les anneaux cherchent.'; dit.dataset.e = 'cherche' } else dit.dataset.e = 'cherche' }
    liste(); s.redessine()
  }
  pas.innerHTML = Array.from({ length: N }, () => '<li><button class="nu" type="button" disabled><b></b><span></span></button></li>').join('')
  qs.innerHTML = QUESTIONS.map((x, i) => `<button type="button" value="${i}" aria-pressed="false">${x.q}</button>`).join('')
  qs.onclick = e => { const b = e.target.closest('button'); if (!b) return; q = +b.value; cherche(false); const r = toile.getBoundingClientRect(); if (r.top < -r.height * .4 || r.bottom > innerHeight + r.height * .4) toile.scrollIntoView({ behavior: CALME ? 'auto' : 'smooth', block: 'start' }) }
  ef.onclick = e => { const b = e.target.closest('button'); if (!b || +b.value === n) return; n = +b.value; if (q >= 0) cherche(true); [...ef.children].forEach(x => x.setAttribute('aria-pressed', x === b)) }
  const montre = k => { vise = vise === k ? -1 : k; liste(); s.redessine() }
  pas.onclick = e => { const b = e.target.closest('button'); if (b) montre([...pas.children].indexOf(b.parentElement)) }
  toile.addEventListener('click', e => { const r = toile.getBoundingClientRect(), c = centre(), S = echelle(), x = (e.clientX - r.left - r.width / 2) / S - c[0], y = (r.height / 2 - (e.clientY - r.top)) / S - c[1], k = Math.floor((Math.hypot(x, y) - R0) / W); if (y > -.168 && k >= 0 && k < m) montre(k); else if (vise >= 0) montre(vise) })
  scene.addEventListener('pointermove', e => { const r = toile.getBoundingClientRect(), c = centre(), S = echelle(); s.px = borne((e.clientX - r.left - r.width / 2 - c[0] * S) / r.width * 2, -1, 1); s.py = borne(-(e.clientY - r.top - r.height / 2 + c[1] * S) / r.height * 2, -1, 1); s.redessine() })
  globalThis.OCULUS = { s, ang, get etat() { return etat }, get m() { return m }, get vise() { return vise }, ou: k => { const r = toile.getBoundingClientRect(), c = centre(), S = echelle(), a = .6, d = (R0 + W * (k + .6)) * S; return [r.left + r.width / 2 + c[0] * S + Math.cos(a) * d, r.top + r.height / 2 - c[1] * S - Math.sin(a) * d] } }
}
