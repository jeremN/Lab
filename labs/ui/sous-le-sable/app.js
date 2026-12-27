'use strict'
{
  const toile = $('sable'), dit = $('dit'), gestes = $('gestes'), boites = $('taches'), M = 3, T = 10, petit = () => s.l < 700
  const PLACES = [[.9, 6], [-3.5, 9.4], [3.7, 8.2]], PETITES = [[.5, 6], [-3.4, 11], [2.7, 9.2]], QUI = [-1.35, 6.6]
  let L = TACHES.neuves(), parle = -1, der = Date.now(), ecrit = ''
  const VITESSE = [1.5, 2.5, 1.9]
  const B = [[-2.6, 10.5, 0], [3.2, 7.4, 2.6], [1.2, 13, 3.6]].map(([x, z, a], i) => ({ x, z, a, etat: 'dessous', bx: -x, bz: 9 + i, h: 0, butte: 0, force: 1, pas: 0, ou: null, delai: 0, tr: Array.from({ length: T }, (_, k) => [x - Math.cos(a) * k * .6, z - Math.sin(a) * k * .6]) }))
  const tr = new Float32Array(M * T * 3), bo = new Float32Array(M * 3), or = new Float32Array(M * 4), coup = [0, 0, -9]
  const sommet = `
uniform float uTr[${M * T * 3}],uBo[${M * 3}],uOr[${M * 4}]; uniform vec3 uCo; uniform float uS2;   // sillages, leurs contours, les orbes (x, z, hauteur, butte), le coup au sol
const float H=1.55, F=1.05; const vec2 QUI=vec2(-1.35,6.6);
float dune(vec2 p){ float a=p.x*.21+p.y*.11+1.1*bruit(p*.13), c=1.-abs(sin(a)); c=pow(c,1.6);
  return c*2.3*smoothstep(5.,17.,p.y)+.6*fbm(p*.16+4.)*smoothstep(2.,9.,p.y)+.012*sin(p.x*7.+p.y*2.2+4.*bruit(p*.7)); }
float sillage(vec2 p){ float m=0.; for(int j=0;j<${M};j++){ vec2 c=p-vec2(uBo[j*3],uBo[j*3+1]); if(dot(c,c)>uBo[j*3+2]) continue;
  for(int k=j*${T};k<j*${T}+${T};k++){ vec2 q=p-vec2(uTr[k*3],uTr[k*3+1]); float f=uTr[k*3+2]; m=max(m,f*exp(-dot(q,q)*(1.7+(1.-f)*1.4))); } } return m; }
float haut(vec2 p){ float d=length(p-uCo.xy), t=uCo.z, y=dune(p)+.85*sillage(p)+.075*sin(d*9.-t*9.)*exp(-d*.55)*exp(-t*.8)*step(d,t*2.4);
  for(int j=0;j<${M};j++){ vec2 q=p-vec2(uOr[j*4],uOr[j*4+1]); float e=dot(q,q), w=uOr[j*4+2]; if(e>9.) continue; float r=sqrt(e); y+=-.42*w*exp(-e*.9)+.16*w*exp(-pow(r-1.35,2.)*5.)+.52*uOr[j*4+3]*exp(-e*1.7); }
  return y; }
vec2 proj(vec3 w){ float z=w.z; return vec2(w.x/z*F,(w.y-H)/z*F+.13); }
void main(){
  float i=float(gl_VertexID), S=uS2; vec3 brun=vec3(.24,.145,.085);
  if(i<${1500 * M}.){                                              // ce qui remonte : une Orbe par tâche
    int j=int(i/1500.); float k=i-float(j)*1500., h=uOr[j*4+2]; vec2 c0=vec2(uOr[j*4],uOr[j*4+1]); if(h<.02){cache();return;}
    vec3 n=spirale(k,1500.); float c=cos(uT*.35+float(j)),s=sin(uT*.35+float(j)); n.xz=mat2(c,-s,s,c)*n.xz;
    vec3 w=vec3(c0.x,dune(c0)-.75+h*1.40,c0.y)+n*.68; if(n.z>.1||w.y<haut(w.xz)-.02){cache();return;}
    float l=dot(n,normalize(vec3(-.75,.55,-.35)))-.16+.13*sin(n.y*(7.+float(j)*3.)-uT*2.4), lit=step(rang(k),l), g=6./c0.y; vec2 q=proj(w);
    pose(uR*.5+q*S,(lit>.5?2.5:3.1)*mix(1.,g,.6),lit>.5?vec4(1.,.96,.86,1.):vec4(.03,.24,.44,1.)); return;
  }
  i-=${1500 * M}.;
  if(i<800.){                                                      // quelqu'un, pour l'échelle
    vec2 q=semis(i)*vec2(.34,1.72)-vec2(.17,0.); float corps=abs(q.x)-mix(.165,.075,clamp(q.y/1.4,0.,1.)); if(q.y>1.42) corps=length(q-vec2(0.,1.55))-.115;
    if(corps>0.){cache();return;} vec2 e=proj(vec3(QUI.x+q.x*.30,haut(QUI)+q.y*.30,QUI.y)); pose(uR*.5+e*S,1.6,vec4(brun*.45,1.)); return;
  }
  // un grain par point d'écran, posé sur le sol puis soulevé par le relief
  vec2 e=semis(i); float y=mix(-uR.y*.5/S,.125,e.y), x=(e.x-.5)*uR.x/S*1.04, z=H*F/(.13-y+.0005); if(z>70.){cache();return;}
  vec2 p=vec2(x/F*z,z); float g=h1(i*.417), m=sillage(p), hh=haut(p), d=.05+z*.004;
  vec3 n=normalize(vec3(haut(p-vec2(d,0.))-haut(p+vec2(d,0.)),2.*d,haut(p-vec2(0.,d))-haut(p+vec2(0.,d))));
  if(dot(n,normalize(vec3(-p.x,H-hh,-z)))<0.){cache();return;}
  float l=dot(n,normalize(vec3(-.80,.42,.34))), ombre=(1.-smoothstep(-.1,.75,l))*.95+.05; vec2 om=p-QUI; if(om.x>0.&&om.x<1.5&&abs(om.y+om.x*.06)<.05-.02*om.x) ombre=.95; ombre*=mix(1.,.45,smoothstep(12.,60.,z));
  float saut=m*step(.8,g)*abs(sin(uT*9.+i))*.16, but=0.; for(int j=0;j<${M};j++){ vec2 q=p-vec2(uOr[j*4],uOr[j*4+1]); but=max(but,uOr[j*4+3]*exp(-dot(q,q)*2.6)); }
  float bleu=step(.9-.25*but,h1(i*.913))*max(smoothstep(.25,.75,m),step(.35,but)*(.75+.25*sin(uT*1.3)));
  if(ombre<g&&bleu<.5&&saut<.05){cache();return;}
  vec2 q=proj(vec3(p.x,hh+saut,z)); for(int j=0;j<${M};j++){ vec2 c=vec2(uOr[j*4],uOr[j*4+1]); if(uOr[j*4+2]>.02&&z>c.y&&length(q-proj(vec3(c.x,dune(c)-.75+uOr[j*4+2]*1.40,c.y)))<.68/c.y*F*1.01){cache();return;} }
  float flou=smoothstep(60.,8.,z); pose(uR*.5+q*S,1.15+.75*flou+bleu*.9,bleu>.5?vec4(.02,.36,.66,1.):vec4(mix(vec3(.60,.44,.30),brun,flou*ombre),.55+.45*flou));
}`
  const echelle = () => Math.max(s.h, s.l * .62), va = (a, b, k) => CALME ? b : a + (b - a) * k
  const s = Scene(toile, {
    sommet, grains: s => 1500 * M + 800 + Math.round(borne(s.l * s.h / 7, 30000, 150000)),
    avant(s, dt) {
      B.forEach((b, i) => {
        const t = L[i]
        if (b.etat !== 'la' && !(t.fini && b.etat === 'dessous')) {
          const vient = b.etat === 'vient'; if (vient) { [b.bx, b.bz] = b.ou; if (Math.hypot(b.bx - b.x, b.bz - b.z) < .35) arrive(i) }
          else if (Math.hypot(b.bx - b.x, b.bz - b.z) < 1.2) { const k = petit() ? .5 : 1; b.bx = Math.sin(s.t * 1.7 + i * 2.1) * (4.2 + i) * k; b.bz = 8 + i * 1.6 + 4 * Math.abs(Math.cos(s.t * 1.1 + i)) }
          if (!CALME && b.etat !== 'la') {
            const v = vient ? 4.8 : VITESSE[i], w = Math.atan2(b.bz - b.z, b.bx - b.x); let da = w - b.a; da = Math.atan2(Math.sin(da), Math.cos(da)); b.a += borne(da, -1, 1) * dt * (vient ? 4.8 : 1.3); const o = b.a + Math.sin(s.t * 3 + i) * .28
            b.x += Math.cos(o) * v * dt; b.z = Math.max(5, b.z + Math.sin(o) * v * dt); if ((b.pas += v * dt) > .6) { b.pas = 0; for (let k = T - 1; k > 0; k--) b.tr[k] = b.tr[k - 1] } b.tr[0] = [b.x, b.z]
          }
        }
        const dehors = b.etat === 'la'; b.h = va(b.h, dehors ? 1 : 0, 1 - Math.exp(-dt * 2.6)); if (b.h < .004) b.h = 0; b.force = va(b.force, dehors || (t.fini && b.etat === 'dessous') ? 0 : 1, 1 - Math.exp(-dt * 3)); b.butte = va(b.butte, t.fini && !t.vu && b.etat === 'dessous' ? 1 : 0, 1 - Math.exp(-dt * 1.6))
        const c = [0, 0]; b.tr.forEach(([x, z], k) => { const o = (i * T + k) * 3; tr[o] = x; tr[o + 1] = z; tr[o + 2] = b.force * (1 - k / T); c[0] += x / T; c[1] += z / T })
        let r = 0; b.tr.forEach(([x, z]) => r = Math.max(r, Math.hypot(x - c[0], z - c[1]))); bo.set([c[0], c[1], b.force < .02 ? 0 : (r + 1.7) ** 2], i * 3); or.set([b.x, b.z, b.h, b.butte], i * 4)
      })
      s.pose('uTr', tr); s.pose('uBo', bo); s.pose('uOr', or); s.pose('uCo', coup[0], coup[1], CALME ? 9 : s.t - coup[2]); s.pose('uS2', echelle())
    }
  })
  /* Où remonter : à l'endroit frappé s'il est libre, sinon à la place réservée à cette tâche */
  const libre = (x, z, i) => Math.abs(x / z - QUI[0] / QUI[1]) > .68 / z + .035 && B.every((b, k) => { if (k === i) return true; const o = b.etat === 'vient' ? b.ou : b.etat === 'la' || b.butte > .1 || L[k].fini && !L[k].vu ? [b.x, b.z] : null; return !o || Math.abs(o[0] / o[1] - x / z) > .72 / o[1] + .72 / z })
  const appelle = (i, x, z) => {
    const b = B[i], P = petit() ? PETITES : PLACES; if (b.etat !== 'dessous') return parler(i)
    if (L[i].fini && !L[i].vu) [x, z] = [b.x, b.z]; else if (x === undefined || !libre(x, z, i)) [x, z] = [P[i], ...P].find(p => libre(...p, i)) || P[i]
    b.ou = [x, z]; coup[0] = x; coup[1] = z; coup[2] = s.t; b.etat = 'vient'; clearTimeout(b.delai)
    if (CALME) return arrive(i); b.delai = setTimeout(() => b.etat === 'vient' && arrive(i), 4500); lit(); s.redessine()   // si la scène est hors de l'écran, elle arrive quand même
  }
  const arrive = i => { const b = B[i]; clearTimeout(b.delai);[b.x, b.z] = b.ou; b.etat = 'la'; parler(i); s.redessine() }
  const parler = i => { parle = i; lit(true) }
  const repart = i => { const b = B[i]; b.etat = 'dessous'; b.a = Math.PI / 2; b.bx = b.x * 1.4; b.bz = b.z + 5; if (L[i].fini) L[i].vu = true; b.tr = b.tr.map(() => [b.x, b.z]); parle = B.findIndex(x => x.etat === 'la'); lit(true); s.redessine() }
  const proche = (x, z) => B.map((b, i) => [Math.hypot(b.x - x, b.z - z), i]).filter(([, i]) => B[i].etat === 'dessous' && !L[i].vu).sort((a, b) => a[0] - b[0])[0]?.[1] ?? -1
  const frappe = (x, z) => { const i = proche(x ?? QUI[0], z ?? QUI[1]); if (i >= 0) appelle(i, x, z) }

  boites.innerHTML = L.map((t, i) => `<button type="button" value="${i}"><b>${t.nom}</b><span></span><i aria-hidden="true"></i></button>`).join('')
  const ETAT = (t, b) => b.etat === 'vient' ? 'elle arrive' : t.attend ? 'attend ta réponse' : t.fini ? t.vu ? 'fini, et lu' : 'fini' : b.etat === 'la' ? 'elle t’écoute' : Math.floor(t.p * 100) + '\u00a0%'
  const lit = parole => {
    ;[...boites.children].forEach((b, i) => { const t = L[i], e = ETAT(t, B[i]); if (b.children[1].textContent !== e) b.children[1].textContent = e; b.style.setProperty('--p', t.p); b.setAttribute('aria-pressed', parle === i); b.disabled = !!t.vu; b.classList.toggle('appelle', !!t.attend) })
    const t = parle < 0 ? null : L[parle], txt = t ? parole ? TACHES.parole(t) : ecrit : TACHES.ambiance(L); if (txt !== ecrit) dit.textContent = ecrit = txt
    const veut = t ? t.attend ? t.demande.choix.map((c, k) => ['c' + k, c]) : [['r', t.fini ? 'Merci, repose-toi' : 'La laisser redescendre']] : L.every(t => t.vu) ? [['n', 'Relancer les trois tâches']] : [['f', 'Frapper le sol']], cle = veut.map(v => v.join()).join('|')
    if (gestes.dataset.k !== cle) { const f = gestes.contains(document.activeElement); gestes.dataset.k = cle; gestes.innerHTML = veut.map(([v, x]) => `<button type="button" value="${v}">${x}</button>`).join(''); if (f) gestes.firstChild.focus({ preventScroll: true }) }
    const f = gestes.querySelector('[value=f]'); if (f) f.disabled = proche(...QUI) < 0
  }
  gestes.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const v = b.value
    if (v === 'f') frappe(); else if (v === 'r') repart(parle); else if (v === 'n') { L = TACHES.neuves(); L.forEach(t => t.p = 0); parle = -1; B.forEach(b => b.etat = 'dessous'); lit(true); s.redessine() }
    else { const t = L[parle]; t.reponse = +v[1]; t.attend = false; repart(parle) }
  }
  boites.onclick = e => { const b = e.target.closest('button'); if (b) appelle(+b.value) }
  toile.addEventListener('click', e => { const r = toile.getBoundingClientRect(), S = echelle(), y = (r.height / 2 - (e.clientY - r.top)) / S, x = (e.clientX - r.left - r.width / 2) / S; if (y > .03) return; const z = borne(1.55 * 1.05 / (.13 - y), 4.8, 12); frappe(borne(x / 1.05 * z, -5.5, 5.5), z) })
  /* Le travail avance au vrai temps, même si la scène n'est pas à l'écran */
  const tic = dt => { let neuf = false; L.forEach((t, i) => { const r = TACHES.avance(t, dt, B[i].etat !== 'dessous'); if (r) neuf = true; if (r === 'demande') appelle(i) }); lit(); if (neuf || CALME) s.redessine() }
  setInterval(() => { const n = Date.now(); tic(Math.min(2, (n - der) / 1000)); der = n }, 250); lit(true)
  globalThis.SABLE = { s, B, get L() { return L }, get parle() { return parle }, tic, proche, ou: (x, z) => { const r = toile.getBoundingClientRect(), S = echelle(); return [r.left + r.width / 2 + x / z * 1.05 * S, r.top + r.height / 2 - (.13 - 1.55 * 1.05 / z) * S] } }
}
