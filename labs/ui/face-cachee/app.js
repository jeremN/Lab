'use strict'
{
  const toile = $('face'), dit = $('dit'), ask = $('demande'), champ = $('question'), dis = $('apprend'), rep = $('reponse'), ex = $('exemples'), noms = $('noms')
  const EX = ['Comment tresser un panier en osier\u00a0?', 'Où ma grand-mère cachait-elle ses clés\u00a0?', 'Quel temps faisait-il à Oran en mai 1911\u00a0?', 'Combien font 17 fois 23\u00a0?']
  let ry = -.5, rx = .18, vy = .12, vise = null, cours = null, chute = 0, prise = null, im = 0
  const appris = [], poses = [], uL = new Float32Array(24), uM = new Float32Array(32)
  const sommet = `
uniform vec2 uRo; uniform vec4 uQ; uniform float uCh,uS; uniform vec2 uCe; uniform float uL[24],uMa[32];
float n3(vec3 p){ return (bruit(p.xy*1.7+p.z*1.3)+bruit(p.yz*1.7+p.x*1.3+9.)+bruit(p.zx*1.7+p.y*1.3+21.))/3.; }
float relief(vec3 n){ float a=n3(n*2.2), b=n3(n*5.+3.), c=n3(n*13.+7.), t=a*.6+b*.28+c*.12, g=fract(t*9.); return t+.035*smoothstep(.15,.75,g); }   // des gradins, comme une roche karstique
float sait(vec3 n){ float d=dot(n,normalize(vec3(.5,.38,.78))); return smoothstep(-.02,.42,d+.75*(n3(n*2.6+11.)-.5)+.25*(n3(n*8.)-.5)); }
float dite(vec3 n){ float m=0.; for(int j=0;j<6;j++){ vec3 a=vec3(uL[j*4],uL[j*4+1],uL[j*4+2]); m=max(m,uL[j*4+3]*smoothstep(.955,.992,dot(n,a)+.02*(n3(n*9.)-.5))); } return m; }   // ce que tu lui as appris
mat3 tour(){ float a=cos(uRo.x),b=sin(uRo.x),c=cos(uRo.y),d=sin(uRo.y); return mat3(1.,0.,0.,0.,c,d,0.,-d,c)*mat3(a,0.,-b,0.,1.,0.,b,0.,a); }
void main(){
  float i=float(gl_VertexID); const float NB=52000., R=.315; vec2 C=uCe;
  if(i<NB){
    vec3 n=spirale(i,NB); mat3 M=tour(); vec3 w=M*n; if(w.z<-.12){cache();return;}
    float h=relief(n), di=dite(n), k=max(sait(n),di);
    vec3 t1=normalize(cross(n,vec3(.3,1.,.2))), t2=cross(n,t1); const float E=.02;
    vec3 g=t1*(relief(normalize(n+t1*E))-h)/E+t2*(relief(normalize(n+t2*E))-h)/E, nn=M*normalize(n-g*.42), p=w*R*(1.+(h-.5)*.17); if(nn.z<-.05){cache();return;}
    float l=max(0.,dot(nn,normalize(vec3(-.55,.62,.45)))), bas=max(0.,dot(nn,vec3(0.,-.9,.25)))*.55, lum=(l*1.05+bas)*k+di*.45, bord=pow(1.-max(0.,w.z),3.)*.5*k;
    if(rang(i)>lum+bord){ if(h1(i*.53)>.17*(1.-k*.7)){cache();return;} pose(uR*.5+(C+p.xy)*uS,1.25,vec4(.17,.22,.25,.9)); return; }
    pose(uR*.5+(C+p.xy)*uS,1.25+.9*lum,vec4(mix(mix(vec3(.45,.58,.66),vec3(.96,.96,.92),smoothstep(.1,.85,lum)),vec3(1.,.72,.46),di*(1.-sait(n)*.8)),.92)); return;
  }
  i-=NB;
  if(i<1020.){                                                 // la question tombe, en rouge : c'est la seule chose humaine ici
    if(i>=700.){ int j=int((i-700.)/40.); if(uMa[j*4+3]<.5){cache();return;} vec3 n=vec3(uMa[j*4],uMa[j*4+1],uMa[j*4+2]),w=tour()*n; if(w.z<.02){cache();return;} vec3 s=spirale(mod(i-700.,40.),40.); pose(uR*.5+(C+w.xy*R*(1.+(relief(n)-.5)*.17))*uS+s.xy*2.6,1.5,vec4(1.,.27,.16,.9)); return; }   // les questions déjà posées
    if(uQ.w<.5){cache();return;}
    vec3 n=uQ.xyz, w=tour()*n; float r=R*(1.+(relief(n)-.5)*.17), a=h1(i*.7), b=h1(i*1.9), haut=mix(.55,0.,uCh);
    if(i<420.){ vec3 p=w*(r+haut+a*.34*(1.-.55*uCh)); if(w.z<-.05&&length(p.xy)<R){cache();return;} pose(uR*.5+(C+p.xy)*uS+(b-.5)*1.6,1.3*(1.-a)+.7,vec4(1.,.27,.16,(1.-a)*.85)); return; }
    float ag=fract(uT*.55+floor(a*3.)/3.), q=6.2831853*b; vec3 u=normalize(cross(w,vec3(.1,1.,.3))), v=cross(w,u), p=normalize(w+(u*cos(q)+v*sin(q))*ag*.34)*r*1.01;
    if(p.z<0.||uCh<.98){cache();return;} pose(uR*.5+(C+p.xy)*uS,1.5,vec4(1.,.27,.16,(1.-ag)*.9)); return;
  }
  i-=1020.; const float TB=-.405;
  if(i<17000.){                                                // le puits de lumière qui porte le globe
    vec2 q=semis(i); float y=TB+q.y*.36, k=(y-TB)/.36, x=(q.x-.5)*2.*mix(.17,.30,k); if(length(vec2(x,y))<R*.99){cache();return;}
    float d=exp(-pow(x/mix(.10,.20,k),2.)*1.4)*(1.-k*.85)*.62*(.75+.35*bruit(vec2(x*18.,y*5.-uT*.16))); if(d<h1(i*.61)){cache();return;} pose(uR*.5+(C+vec2(x,y))*uS,1.15,vec4(.62,.80,.90,.55)); return;
  }
  i-=17000.; vec2 q=semis(i); float z=q.y, X=(q.x-.5)*2., seuil=h1(i*.43), bande=fract(X*38.);     // la table, un bloc strié
  if(z<.52){ float f=z/.52, x=X*.62*mix(1.,.62,f), y=mix(TB-.055,TB+.018,f), o=length(vec2(x/.17,(y-TB)/.021)), anneau=smoothstep(.22,.0,abs(o-1.)), lum=(.22+.62*exp(-x*x*16.))*step(.38,bande)+anneau*.95; if(o<.95) lum=.95; if(lum<seuil){cache();return;}
    pose(uR*.5+(C+vec2(x,y))*uS,1.2+.6*anneau,vec4(mix(vec3(.38,.47,.52),vec3(.93,.97,1.),clamp(lum,0.,1.)),.85)); return; }
  float f=(z-.52)/.48, x=X*.62, lum=(.14+.42*exp(-x*x*9.))*step(.38,bande)*(1.-f*.9); if(lum<seuil){cache();return;} pose(uR*.5+(C+vec2(x,TB-.055-f*.2))*uS,1.15,vec4(.36,.44,.49,.8));
}`
  const echelle = () => Math.min(s.h * 1.02, s.l * 1.3), CY = .09, tourne = n => { const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx), x = a * n[0] + b * n[2], z = -b * n[0] + a * n[2]; return [x, c * n[1] - d * z, d * n[1] + c * z] }
  const s = Scene(toile, {
    sommet, grains: 52000 + 1020 + 17000 + 22000,
    avant(s, dt) {
      if (vise) { const f = CALME ? 1 : 1 - Math.exp(-dt * 3.2); ry += Math.atan2(Math.sin(vise[0] - ry), Math.cos(vise[0] - ry)) * f; rx += (vise[1] - rx) * f; chute = CALME ? 1 : Math.min(1, chute + dt * .8) }
      else if (!prise) { ry += (CALME ? 0 : vy) * dt; rx += (.18 - rx) * dt * .4; vy += (.12 - vy) * dt * .8 }
      appris.slice(-6).forEach((a, j) => { a.f = CALME ? 1 : Math.min(1, (a.f || 0) + dt * .7); uL.set([...a.d, doux(a.f)], j * 4) }); poses.slice(-8).forEach((d, j) => uM.set([...d, 1], j * 4))
      const q = cours ? cours.d : [0, 0, 1], c = doux(chute); s.pose('uRo', ry, rx); s.pose('uQ', q[0], q[1], q[2], cours ? 1 : 0); s.pose('uCh', c >= .999 ? 1 : c); s.pose('uCe', 0, CY); s.pose('uS', echelle()); s.pose('uL', uL); s.pose('uMa', uM); etiquette()
    }
  })
  /* Les noms de terrains suivent le globe ; ceux qui se toucheraient attendent leur tour */
  const LIEUX = [...SAVOIR.T, ...Object.values(SAVOIR.OMBRE).map(o => ({ ...o, nuit: 1 }))]; noms.innerHTML = LIEUX.map(l => `<span class="${l.nuit ? 'nuit' : ''}">${l.nom}</span>`).join(''); const ns = [...noms.children]; let larges = null
  document.fonts?.ready.then(() => { larges = null; s.redessine() })
  const etiquette = () => {
    larges ||= ns.map(e => e.offsetWidth); const S = echelle(), pris = [], P = LIEUX.map((l, i) => [i, ...tourne(l.d)]).sort((a, b) => (LIEUX[b[0]].nom === cours?.terrain) - (LIEUX[a[0]].nom === cours?.terrain) || b[3] - a[3])
    if (cours) { const w = tourne(cours.d); if (w[2] > .3) { pris.o = [s.l / 2 + w[0] * .315 * S, s.h / 2 - (CY + w[1] * .315) * S, 14]; pris.push(pris.o) } }
    for (const [i, x, y, z] of P) { const ici = pris.o && LIEUX[i].nom === cours.terrain, X = ici ? pris.o[0] : s.l / 2 + x * .315 * S, Y = ici ? pris.o[1] + 34 : s.h / 2 - (CY + y * .315) * S, w = larges[i] / 2 + 3, la = (ici || z > .42) && X > w && X < s.l - w && pris.every(p => Math.abs(p[0] - X) > p[2] + w || Math.abs(p[1] - Y) > 24); if (la) pris.push([X, Y, w]); ns[i].style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-50%)`; ns[i].classList.toggle('la', la); ns[i].classList.toggle('ici', LIEUX[i].nom === cours?.terrain) }
  }
  const voir = d => { vise = [-Math.atan2(d[0], d[2]) - .22, Math.asin(d[1]) * .75]; if (matchMedia('(max-width:860px)').matches) { const r = toile.getBoundingClientRect(); if (r.top < -r.height * .3 || r.bottom > innerHeight + r.height * .5) toile.scrollIntoView({ behavior: CALME ? 'auto' : 'smooth', block: 'start' }) } s.redessine() }
  const pose = q => {
    q = q.trim(); if (!q) return champ.focus(); if (typeof SENS === 'undefined') { dit.textContent = 'La carte se déplie encore, réessaie dans un instant.'; return }
    if (cours) poses.push(cours.d); const r = SAVOIR.lis(q, SENS), a = SAVOIR.retrouve(r, appris, SENS); if (a) { r.d = a.d; r.texte = `Une lumière, dans le noir. Tu me l’as dit : «\u00a0${a.texte}\u00a0»`; r.apprend = false; r.su = true }
    cours = r; chute = 0; dit.textContent = r.texte; dis.hidden = !r.apprend; rep.value = ''; voir(r.d);[...ex.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === q))
  }
  ex.innerHTML = EX.map(q => `<button type="button" aria-pressed="false">${q}</button>`).join('')
  ex.onclick = e => { const b = e.target.closest('button'); if (b) { champ.value = b.textContent; pose(b.textContent) } }
  ask.onsubmit = e => { e.preventDefault(); champ.blur(); pose(champ.value) }
  dis.onsubmit = e => { e.preventDefault(); const t = rep.value.trim(); if (!t || !cours) return rep.focus(); if (appris.length === 6) appris.shift(); appris.push({ q: cours.q, v: cours.v, lus: cours.lus, d: cours.d, texte: t.replace(/[.\s]+$/, '') + '.' }); dis.hidden = true; dit.textContent = 'Merci. Une petite lumière de plus. Elle s’éteindra avec cette page. Repose-moi la question.'; champ.focus({ preventScroll: true }); voir(cours.d) }
  toile.addEventListener('pointerdown', e => { prise = [e.clientX, e.clientY, ry, rx]; vise = null; toile.setPointerCapture(e.pointerId) })
  toile.addEventListener('pointermove', e => { if (!prise) return; const n = prise[2] + (e.clientX - prise[0]) * .006; vy = borne((n - ry) * 40, -3, 3); ry = n; if (cours) chute = 1; if (e.pointerType === 'mouse') rx = borne(prise[3] + (e.clientY - prise[1]) * .005, -1, 1); s.redessine() })
  for (const n of ['pointerup', 'pointercancel']) toile.addEventListener(n, () => prise = null)
  toile.addEventListener('keydown', e => { const d = { ArrowLeft: -.2, ArrowRight: .2 }[e.key]; if (d) { e.preventDefault(); vise = null; if (cours) chute = 1; ry += d; s.redessine() } })
  globalThis.FACE = { s, appris, poses, tourne, get cours() { return cours }, get ry() { return ry } }
}
