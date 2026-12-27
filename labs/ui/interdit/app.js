'use strict'
{
  const cu = $('ressemblance'), dit = $('dit'), plie = $('plie'), scene = $('scene'), reperes = [...document.querySelectorAll('#reperes button')]
  const petit = matchMedia('(max-width:700px)').matches, N = petit ? 40000 : 62000, NAPPE = petit ? 52000 : 105000, ASTRE = petit ? 5000 : 9000, TOTAL = N + NAPPE + ASTRE
  const corps = CORPS.sculpte(N), plein = (v, k) => { const t = new Float32Array(TOTAL * k); t.set(v); return t }
  const LIEUX = ['Tessane', 'Ysmar', 'Ocre-Neuve', 'Vauxlune']
  const sommet = `
in vec3 aP,aN,aQ,aM; in float aK; uniform float uV,uW,uO,uPli,uSaut,uLieu,uS,uNb,uNap; uniform vec2 uCe;
const float Q=.76; const vec3 L=normalize(vec3(-.82,.46,.34));
// la nappe d'espace : un sol qui se replie comme une vague au-dessus du navigateur
vec3 nappe(vec2 p,float th){ float c=.95,l=1.9; float s=p.y-c; if(s<=0.||th<.001) return vec3(p.x,0.,p.y); float k=th/l, a=k*min(s,l); vec3 q=vec3(p.x,(1.-cos(a))/k,c+sin(a)/k); if(s>l){ q.y+=sin(th)*(s-l); q.z+=cos(th)*(s-l); } return q; }
vec2 vue(vec3 w){ float f=1./(1.+w.z*.62); return vec2(w.x*f,.015+(w.y-.47)*f); }
void main(){
  float i=float(gl_VertexID), al=h1(i*.619), g=rang(i);
  if(i<uNb){
    float v=smoothstep(0.,1.,clamp(uV*1.35-al*.35,0.,1.)), o=smoothstep(0.,1.,clamp((uO*1.5-.5*al)*1.,0.,1.));
    vec3 s0=spirale(i,uNb); float a=uT*.10*(1.-v), c=cos(a), s=sin(a);
    float vag=sin(acos(clamp(dot(s0,normalize(vec3(.4,.8,.45))),-1.,1.))*10.-uT*1.1);
    vec3 p=mix(s0*(.74+.012*vag),aP,v), n=normalize(mix(s0,aN,v));
    float ry=mix(-.24+.10*sin(uT*.23)+uP.x*.14,.20*sin(uT*.21)+uP.x*.22,uO), cy=cos(ry), sy=sin(ry); mat2 m=mat2(cy,-sy,sy,cy);
    p.xz=m*p.xz; n.xz=m*n.xz;
    // le vent : il prend d'abord le côté qu'il ne touche pas
    float cote=.5-.6*p.x+.44*(fbm(p.xy*3.2)-.5), pris=smoothstep(cote-.02,cote+.06,uW*1.25-.06*al), t=fract(uT*(.10+.12*al)+al*7.), vie=1.;
    vec3 e=p; if(pris>.5){ e.x+=t*t*1.5+t*.35+.12*sin(p.y*5.+t*6.+uT); e.y+=.16*sin(p.x*3.4+uT*.7+al*4.)*t-.10*t*t+(al-.5)*.28*t; vie=1.-t; }
    // le sarcophage
    vec3 q=aQ, r=aM; q.xz=m*q.xz; r.xz=m*r.xz; float bob=.018*sin(uT*.7); q.y+=bob; q*=Q; q.y+=.145;
    vec3 tour=vec3(cos(al*40.+o*9.),0.,sin(al*40.+o*9.))*(.55*sin(o*3.14159))*(.4+al);
    vec3 w=mix(e,q,o)+tour; n=normalize(mix(n,r,o));
    float fente=uSaut*smoothstep(0.,.5,o); w.x=mix(w.x,w.x*.02,fente); w.y=mix(w.y,w.y*(1.+1.9*al),fente);
    if(n.z<-.08&&fente<.3){cache();return;}
    if(pris>.5&&o<.2&&al>.62){cache();return;}
    float l=max(0.,dot(n,L)); l*=mix(1.,.55+.45*smoothstep(-.75,.35,p.y),v*(1.-o));
    float lum=l*1.04+.05+.10*vag*(1.-v)*l, contre=pow(1.-max(0.,n.z),2.5)*smoothstep(.1,.9,n.x)*.75;
    if(pris>.5&&o<.5) lum=max(lum,.30)*vie+.12;
    vec2 ec=uR*.5+(uCe+w.xy*.47)*uS;
    float loin=length(vec2(aQ.x/.165,(aQ.y-.44)/.245)), lueur=exp(-max(0.,loin-1.)*1.5)*o*step(0.,aQ.z), souffle=.86+.14*sin(uT*.9);
    vec3 epice=vec3(1.,.45,.13);
    if(aK>.5&&aK<1.5){                                             // le visage, derrière la vitre
      if(o>.5&&loin>1.0){cache();return;}
      float vu=mix(lum,(.10+1.15*pow(max(0.,dot(n,normalize(vec3(-.55,.35,.62)))),1.5))*souffle*(1.-.8*smoothstep(.35,1.,loin)),o);
      if(g>vu+contre*(1.-o)){ if(o>.4||h1(i*.33)>.34){cache();return;} pose(ec,1.3,vec4(.30,.19,.12,.85)); return; }
      vec3 co=mix(mix(vec3(.70,.44,.25),vec3(1.,.90,.74),smoothstep(.1,.95,lum)),mix(vec3(.80,.22,.05),vec3(1.,.72,.36),smoothstep(.3,1.2,vu)),o);
      pose(ec,mix(1.35+.95*lum,1.25,o),vec4(co,mix(1.,vie,pris*(1.-o))*.95)); return; }
    if(aK>1.5&&aK<2.5&&o>.5){                                      // la brume d'épice, dans la vitre
      float b=fbm(aQ.xy*9.+vec2(0.,-uT*.22)); if(al>.12+.95*b*b){cache();return;} pose(ec+vec2(sin(uT*.6+i),cos(uT*.5+i))*2.,1.5,vec4(epice,.55*souffle)); return; }
    lum+=lueur*.55*souffle; if(aK>2.5) lum=mix(lum,.95,o);
    float bleu=step(h1(i*.913),.10)*(1.-smoothstep(.05,.8,uV))*step(.15,1.-l);
    if(bleu>.5){ pose(ec,2.1,vec4(.25,.66,.95,.9)); return; }
    if(g>lum+contre){ if((pris>.5&&o<.5)||h1(i*.33)>mix(.34,.16,o)){cache();return;} pose(ec,1.3,vec4(.30,.19,.12,.85)); return; }
    float br=smoothstep(.1,.95,lum); vec3 co=mix(mix(vec3(.70,.44,.25),vec3(1.,.90,.74),br),epice*1.05,lueur*.62);
    co=mix(co,vec3(1.,.86,.62),fente);
    pose(ec,1.3+mix(.95,.55,o)*br,vec4(co,(.6+.4*br)*mix(1.,vie,pris*(1.-o)))); return;
  }
  i-=uNb; float vu=smoothstep(.45,1.,uO); if(vu<.01){cache();return;}
  if(i<uNap){                                                      // l'espace, en lignes de niveau autour de chaque monde
    vec2 u=semis(i); vec2 p=vec2((u.x-.5)*5.2,pow(u.y,1.35)*5.8-.35); 
    float d1=length((p-vec2(0.,.42))*vec2(1.,1.15)), d2=length((p-vec2(0.,3.40))*vec2(1.,1.15));
    float ch=1.7/(d1+.35)+1.7/(d2+.35)+.9*bruit(p*.7+uLieu*7.)+.25*bruit(p*2.3+uLieu*3.); float f=fract(ch*3.1-uT*.05*(1.+uSaut*4.));
    float ligne=smoothstep(.24,.03,abs(f-.5)), lu=ligne*.80+.05; lu*=exp(-abs(p.x)*.30)*(1.+.7*smoothstep(.0,.3,uPli)); 
    vec3 w=nappe(p,uPli*3.05); if(w.z<-.75){cache();return;}
    float ombre=smoothstep(.0,.42,length((p-vec2(0.,.42))*vec2(1.,1.5))); if(uPli<.5||p.y<1.) lu*=.25+.75*ombre;
    float dessous=step(1.9,uPli*3.05)*step(1.2,p.y); lu*=1.+.8*dessous;
    float etoile=step(.9965,h1(i*1.31+uLieu)); lu+=etoile; 
    if(al>lu*vu){cache();return;}
    vec2 q=vue(w); vec2 b=vec2(q.x,q.y-.115)/(.47*Q); b.y-=.0; float large=b.y>.28?.36*sqrt(max(0.,1.-pow(max(0.,b.y-.45)/.45,2.))):mix(.49,.17,pow(clamp((.28-b.y)/1.5,0.,1.),1.5)); if(b.y>-1.27&&abs(b.x)<large&&(w.z>.45||p.y>1.)&&uSaut<.25){cache();return;}   // le corps cache ce qu'il a derrière lui
    float pr=1./(1.+max(w.z,-.4)*.62); vec3 co=mix(vec3(.55,.37,.23),vec3(1.,.87,.68),ligne); co=mix(co,vec3(1.,.55,.22),exp(-d1*3.2)*.8*(1.-dessous)+exp(-d2*3.2)*.8*dessous);
    pose(uR*.5+(uCe+q)*uS,(1.+.9*pr+.5*dessous)*(1.+etoile*1.3),vec4(co,vu*(.35+.6*pr)*mix(1.,.0,smoothstep(-.35,-.75,w.z)))); return; }
  i-=uNap;                                                         // l'astre du lieu, à l'horizon
  vec3 s=spirale(i,uN-uNb-uNap); if(s.z<0.){cache();return;} float k=mod(uLieu,4.);
  vec2 ou=k<.5?vec2(-.52,.27):k<1.5?vec2(.50,.17):k<2.5?vec2(.40,.33):vec2(-.44,.14); ou.x*=min(1.,uR.x/uS*.62); float ra=k<.5?.085:k<1.5?.19:k<2.5?.05:.13;
  float l=dot(s,normalize(k<1.5?vec3(-.9,.35,-.05):vec3(.85,.4,.1))); l+=.12*sin(s.y*22.+3.*bruit(s.xy*3.+uLieu)); 
  if(g>l*1.1||g>1.5){cache();return;} float disp=smoothstep(.0,.5,uPli); if(al<disp){cache();return;}
  pose(uR*.5+(uCe+ou+s.xy*ra)*uS,1.25,vec4(mix(vec3(.72,.50,.33),vec3(1.,.90,.75),clamp(l,0.,1.)),.85*vu));
}`
  let v = +cu.value / 100, but = v, lieu = 0, pli = 0, saut = 0, voyage = -1, bouge = 0
  const s = Scene($('sable'), {
    sommet, grains: TOTAL, donnees: { aP: [3, plein(corps.A, 3)], aN: [3, plein(corps.B, 3)], aQ: [3, plein(corps.C, 3)], aM: [3, plein(corps.D, 3)], aK: [1, plein(corps.K, 1)] },
    avant(s, dt) {
      const d = but - v; v += CALME ? d : Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * 3.4, .05) * dt)
      if (voyage >= 0) { voyage += dt; const t = voyage; pli = doux(t / 2.1) * (1 - doux((t - 2.7) / 2.1)); saut = doux((t - 1.75) / .5) * (1 - doux((t - 2.75) / .8)); if (t > 2.35 && !bouge) { bouge = 1; lieu++; annonce() } if (t > 4.9) { voyage = -1; pli = saut = 0; plie.disabled = false } }
      const e = CORPS.etape(v); s.pose('uV', e.visage); s.pose('uW', e.vent); s.pose('uO', e.navigateur); s.pose('uPli', pli); s.pose('uSaut', saut); s.pose('uLieu', lieu); s.pose('uNb', N); s.pose('uNap', NAPPE)
      s.pose('uCe', 0, doux(e.navigateur) * .015 + .02); s.pose('uS', Math.min(s.h, s.l * 1.12)); $('cadre').style.setProperty('--nuit', doux(e.navigateur).toFixed(3))
    }
  })
  const DIT = [[8, 'Une sphère. Personne ne s’y trompe.'], [24, 'Quelque chose se lève. On cherche déjà des yeux.'], [40, 'Un visage se devine. On baisse la voix.'], [57, 'Assez proche pour qu’on lui parle. Le bleu a disparu.'], [68, 'Trop proche. Le vent se lève.'], [80, 'Le sable reprend le visage.'], [95, 'Dans le vent, quelque chose se referme.'], [101, 'Pour se passer des machines, l’humain en est devenu une.']]
  const lit = () => { const x = +cu.value, t = DIT.find(d => x < d[0])[1]; if (dit.textContent !== t) dit.textContent = t; cu.setAttribute('aria-valuetext', t); reperes.forEach(b => b.setAttribute('aria-pressed', Math.abs(+b.value - x) < 6)); plie.classList.toggle('la', x >= 95); plie.tabIndex = x >= 95 ? 0 : -1; if (x < 95 && voyage >= 0) { voyage = -1; pli = saut = 0; plie.disabled = false } but = x / 100; s.redessine() }
  const annonce = () => dit.textContent = `De ${LIEUX[(lieu + 3) % 4]} à ${LIEUX[lieu % 4]}, sans bouger.`
  cu.addEventListener('input', lit); reperes.forEach(b => b.onclick = () => { cu.value = b.value; lit() })
  plie.onclick = () => { if (voyage >= 0) return; if (CALME) { lieu++; annonce(); return s.redessine() } bouge = 0; voyage = 0; plie.disabled = true; dit.textContent = 'L’espace se replie.' }
  scene.addEventListener('pointermove', e => { const r = scene.getBoundingClientRect(); s.px = ((e.clientX - r.left) / r.width - .5) * 2; s.redessine() })
  lit(); globalThis.INTERDIT = { get v() { return v }, get lieu() { return lieu }, get voyage() { return voyage }, s, va(x) { cu.value = x; lit() } }
}
