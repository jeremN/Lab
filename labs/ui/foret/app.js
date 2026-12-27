'use strict'
{
  const { H, S } = PREUVES, toile = $('foret'), scene = $('scene'), dit = $('dit'), choixs = $('hypotheses'), liste = $('sources'), noms = $('noms')
  const petit = matchMedia('(max-width:760px)').matches, PLACE = [[-1.75, .5], [-.62, -.5], [.55, .85], [1.75, -.25]]
  /* Les arbres : A la place, T [arbre, hauteur, hasard], K la sorte (tronc 0, branche 1, déduction 2), E la source qui la porte */
  const A = [], T = [], K = [], E = []
  const al = hasardFixe(7), no = () => (al() + al() + al() - 1.5) / 1.5
  function hasardFixe(g) { return () => (g = (g * 16807) % 2147483647) / 2147483647 }
  const met = (x, y, z, t, s, k, e) => { A.push(x, y, z); T.push(t, s, al()); K.push(k); E.push(e) }
  const arbre = (t, x0, z0, h, dense, preuves = []) => {
    const p1 = al() * 6, amp = .05 + al() * .06, X = s => x0 + amp * Math.sin(s * 2.4 + p1) * s, Z = s => z0 + amp * Math.cos(s * 2 + p1) * s, haut = 1.9 * h
    for (let i = 0; i < (preuves.length ? 3400 : 4600) * dense * h; i++) { const s = al(), e = (.0055 + .018 * (1 - s) ** 6) * (al() < .75 ? 1 : 3); met(X(s) + no() * e, s * haut, Z(s) + no() * e, t, s, 0, -1) }
    const rameau = (s0, a, L, n, e, tombe, ouvre) => { // une palme : elle monte si elle soutient, elle retombe si elle contredit
      for (let i = 0; i < n; i++) { const u = al() ** .85, r = L * ouvre * u ** (tombe ? .9 : 1.7), y = tombe ? L * (.42 * u - 1.15 * u ** 2.2) : L * 1.25 * u - r * .12; met(X(s0) + Math.cos(a) * r + no() * .004, Math.max(.01, s0 * haut + y), Z(s0) + Math.sin(a) * r + no() * .004, t, Math.min(1, s0 + u * .35), 1, e) }
    }
    const nb = Math.round((preuves.length ? 4 : 8 + al() * 4) * h) + 3
    for (let j = 0; j < nb; j++) { const s0 = .28 + .6 * al(); rameau(s0, al() * 6.28, (.25 + .5 * al()) * (1.15 - s0 * .5) * h * (preuves.length ? .7 : 1), 640 * dense, -1, false, .62) }
    preuves.forEach(([s, deduit, p], k) => {
      const f = Math.abs(p), s0 = p < 0 ? .62 + .3 * (k + .5) / preuves.length : .34 + .5 * (k + .5) / preuves.length, tour = k * 2.4 + t
      if (!deduit) { const m = 3 + Math.round(f * 2); for (let q = 0; q < m; q++) rameau(s0 + .02 * q * (p < 0 ? 1 : .8), tour + (q - m / 2) * .17, (.40 + .13 * f) * (1 - .06 * q), Math.round(300 * dense), s, p < 0, p < 0 ? .5 : .58) }
      else { const sens = Math.cos(tour) < 0 ? -1 : 1, L = .34 + .3 * f; for (const etage of [0, -.045, .05]) { const l = L * (etage ? .45 + .4 * al() : 1), m = Math.round(l * 46); for (let q = 0; q < m; q++) for (let i = 0; i < 11; i++) { const u = q / m; if (al() < .1) continue; met(X(s0) + sens * (.02 + l * u) + no() * .004, s0 * haut + etage + no() * .004 + (q % 5 === 4 ? .018 : 0), Z(s0) + no() * .004, t, Math.min(1, s0 + .1 + u * .1), 2, s) } } }
    })
  }
  H.forEach((h, t) => arbre(t, ...PLACE[t], 1, petit ? .7 : 1, PREUVES.pesent(t)))
  for (let i = 0; i < 46; i++) { const a = al() * 6.28, r = 1.9 + al() * 3.6; arbre(4, Math.cos(a) * r, Math.sin(a) * r, .6 + al() * .75, petit ? .24 : .34) } // la forêt autour
  const n = K.length, sommet = `
in vec3 aA; in vec3 aT; in float aK,aE; uniform float uG[5],uF[5],uH[5],uE[8]; uniform float uC,uSe,uPx,uPasse,uS,uVi; uniform vec3 uCa;
void main(){
  float i0=float(gl_VertexID); int t=int(aT.x); float g=uG[t], f=uF[t]; if(aT.y>g){cache();return;}
  vec3 p=aA; float al=aT.z, e=aE<-.5?0.:uE[int(aE)];
  p.y*=uH[t];
  float bord=al*.55+(1.-aT.y)*.3, chute=smoothstep(bord,bord+.35,f);              // écarté : l'arbre retombe en sable, par le haut
  chute=max(chute,smoothstep(al*.6,al*.6+.4,e));                                  // contestée : seule sa branche tombe
  float vol=chute*(1.-chute)*4.; p.y=mix(p.y,.004+.05*al*al,chute*chute); float ec=chute*(.10+.42*sqrt(h1(al*91.))); float an=6.2831853*h1(al*37.); p.xz+=vec2(cos(an),sin(an))*ec; p.x+=vol*.05*sin(al*60.+uT);
  p.x+=.018*sin(uT*.5+p.y*2.+p.z)*p.y*(1.-chute);
  if(uPasse>.5){ p.y=-p.y; p.x+=.02*sin(p.y*34.+uT*1.6)*(.3-p.y*.3); }
  float c=cos(uC),s=sin(uC); p.xz=mat2(c,-s,s,c)*p.xz; p.x-=uPx; float z=p.z+uCa.x; if(z<.35){cache();return;}
  vec2 q=vec2(p.x/z,(p.y-uCa.y)/z)*1.5; float fl=abs(z-uCa.x+.2)*.55; fl=max(0.,fl-.35); if(z<2.2) fl*=2.2;
  float vis=uSe<-.5?1.:(abs(uSe-aT.x)<.5?1.3:.34); if(uVi>-.5) vis=abs(uVi-aE)<.5?2.6:.22;
  vec3 col=aK<.5?vec3(1.,.90,.72):aK<1.5?(aE<-.5?vec3(.86,.66,.44):vec3(1.,.66,.30)):vec3(.16,.58,.95);
  float tete=smoothstep(.06,0.,g-aT.y)*step(g,.995);
  float a=(aT.x>3.5?.30:.95)*(aK<.5?(aT.x>3.5?1.:.62):aK<1.5?(aE<-.5?.42:.80):.62)*(1.-chute*.72)*vis+tete*.6; col=mix(col,vec3(.62,.50,.38),chute);
  if(aK>.5&&aK<1.5){ float b=fract(al*7.+uT*.12); a*=.55+.9*smoothstep(.93,1.,b); }
  float br=smoothstep(9.,1.6,z); a*=.42+.75*br; float ta=(1.75+aK*step(1.5,aK)*.4)*(2.9/z)+fl*3.; a/=1.+fl*fl*3.;
  if(uPasse>.5) a*=.34*exp(p.y*1.1);
  if(a<.07){ if(h1(i0*.77)>a/.07){cache();return;} a=.07; }       // jamais trop pâle : sinon l'arrondi des couleurs vire au rouge
  pose(uR*.5+q*uS+vec2(0.,uCa.z*uS),clamp(ta,1.,13.),vec4(col,min(a,1.)*.92));
}`
  const conteste = new Set(); let j = PREUVES.juge(conteste), avant = j, age = CALME ? 99 : 0, choix = -1, vise = -1, cam = -.2, dep = 0, prise = null, vu = { d: 0, x: 0 }
  const F = new Float32Array(5), G = new Float32Array(5), He = new Float32Array(5).fill(1), Ev = new Float32Array(8)
  const vers = (a, b, v) => CALME ? b : Math.abs(b - a) < v ? b : a + Math.sign(b - a) * v, glisse = (a, b, k) => CALME ? b : a + (b - a) * k
  const loin = () => s.l < 700 ? 4.6 : 3.9, echelle = () => s.l < 700 ? Math.min(s.h, s.l * 1.45) : Math.max(s.h * .92, s.l * .42), leve = () => -.03
  const tourne = i => { const c = Math.cos(s.c), q = Math.sin(s.c), [x, z] = PLACE[i]; return [c * x + q * z - vu.x, -q * x + c * z + loin() - vu.d] }
  const s = Scene(toile, {
    sommet, grains: n, lumiere: true, passes: 2, donnees: { aA: [3, new Float32Array(A)], aT: [3, new Float32Array(T)], aK: [1, new Float32Array(K)], aE: [1, new Float32Array(E)] },
    avant(s, dt) {
      age += dt; H.forEach((h, i) => { G[i] = CALME ? 1.001 : doux((age - .2 - i * .35) / 3.4) * 1.001; F[i] = vers(F[i], j.etat[i] === 'ecartee' && age > 3.6 + i * .3 ? 1 : 0, dt / 2.6); He[i] = glisse(He[i], .56 + .32 * j.c[i], dt * 1.6) }); G[4] = 1
      S.forEach((_, i) => Ev[i] = vers(Ev[i], conteste.has(i) ? 1 : 0, dt / 1.8))
      if (!prise) dep *= 1 - dt * .3; s.c = cam + .20 * Math.sin(s.t * .11) + dep
      const but = choix < 0 ? 0 : Math.cos(s.c) * PLACE[choix][0] + Math.sin(s.c) * PLACE[choix][1]; vu.x = glisse(vu.x, but * .8, dt * 2.2); vu.d = glisse(vu.d, choix < 0 ? 0 : .7, dt * 2.2)
      s.pose('uG', G); s.pose('uF', F); s.pose('uH', He); s.pose('uE', Ev); s.pose('uSe', choix); s.pose('uVi', vise); s.pose('uC', s.c); s.pose('uPx', vu.x); s.pose('uCa', loin() - vu.d, .66, leve()); s.pose('uS', echelle())
      etiquette()
    }
  })
  // chaque nom suit le pied de son arbre ; deux noms qui se toucheraient ne s'affichent pas ensemble
  noms.innerHTML = H.map(h => `<span>${h.nom}</span>`).join(''); const ns = [...noms.children]; let larges = null
  const etiquette = () => {
    larges ||= ns.map(e => e.offsetWidth); const pris = [], S_ = echelle(), ordre = H.map((_, i) => i).sort((a, b) => (b === choix) - (a === choix) || tourne(a)[1] - tourne(b)[1])
    for (const i of ordre) { const [x, z] = tourne(i), X = s.l / 2 + x / z * 1.5 * S_, Y = s.h / 2 - ((-.10 - .66) / z * 1.5 + leve()) * S_, w = larges[i] / 2 + 8, libre = pris.every(p => Math.abs(p[0] - X) > p[2] + w || Math.abs(p[1] - Y) > 26), la = z > .9 && X > w && X < s.l - w && libre && age > 2.2 + i * .35 && (choix < 0 || choix === i); if (la) pris.push([X, Y, w]); ns[i].style.transform = `translate(${X.toFixed(1)}px,${Math.min(Y, s.h - 30).toFixed(1)}px) translateX(-50%)`; ns[i].classList.toggle('la', la); ns[i].classList.toggle('ecartee', j.etat[i] === 'ecartee' && F[i] > .4) }
  }
  document.fonts?.ready.then(() => larges = null)

  const pc = v => Math.min(99, Math.max(1, Math.round(v * 100))) + ' %'
  choixs.innerHTML = H.map((h, i) => `<button type="button" aria-pressed="false" value="${i}"><span>${h.nom}</span><b></b></button>`).join('')
  liste.innerHTML = S.map((x, i) => `<li data-i="${i}"><div><small>${x.d}</small><p>${x.t}</p>${x.suite ? `<p class="suite">${x.suite.t}</p>` : ''}</div><button type="button" value="${i}"></button></li>`).join('')
  const lit = () => {
    ;[...choixs.children].forEach((b, i) => { b.setAttribute('aria-pressed', i === choix); b.className = j.etat[i]; b.lastChild.textContent = pc(j.c[i]) })
    ;[...liste.children].forEach((l, i) => { const p = choix < 0 ? null : [S[i].p[choix] || 0, S[i].suite?.p[choix] || 0], c = conteste.has(i), b = l.querySelector('button'); l.hidden = !!p && !p[0] && !p[1]; l.classList.toggle('contestee', c); l.classList.toggle('contre', !!p && p[0] + p[1] < 0); l.querySelector('.suite')?.toggleAttribute('hidden', !!p && !p[1]); b.textContent = c ? 'Rétablir' : 'Contester'; b.setAttribute('aria-label', `${b.textContent} : ${S[i].d}`) })
    $('titre-sources').textContent = choix < 0 ? 'Ce qu’elle a lu' : `Ce qui pèse sur ${H[choix].court}`
  }
  const change = () => { // on dit ce qui a bougé, puis la conclusion
    avant = j; j = PREUVES.juge(conteste); const m = H.flatMap((h, i) => avant.etat[i] === 'ecartee' && j.etat[i] !== 'ecartee' ? [`${h.court} repousse`] : avant.etat[i] !== 'ecartee' && j.etat[i] === 'ecartee' ? [`${h.court} retombe`] : []), t = m.join(', ')
    dit.textContent = (t ? t[0].toUpperCase() + t.slice(1) + '. ' : '') + PREUVES.conclut(conteste, j); $('raz').hidden = !conteste.size; lit(); s.redessine()
  }
  const prend = i => { choix = choix === i ? -1 : i; lit(); s.redessine() }
  choixs.onclick = e => { const b = e.target.closest('button'); if (b) prend(+b.value) }
  liste.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.value; conteste.has(i) ? conteste.delete(i) : conteste.add(i); age = Math.max(age, 9); change() }
  const montre = i => { if (vise !== i) { vise = i; s.redessine() } }, sous = e => { const l = e.target.closest('li'); montre(l && !conteste.has(+l.dataset.i) ? +l.dataset.i : -1) }
  liste.addEventListener('pointerover', e => e.pointerType === 'mouse' && sous(e)); liste.addEventListener('pointerleave', () => montre(-1)); liste.addEventListener('focusin', e => e.target.matches(':focus-visible') && sous(e)); liste.addEventListener('focusout', () => montre(-1)); liste.addEventListener('click', () => montre(-1))
  $('raz').onclick = () => { conteste.clear(); change(); choixs.children[Math.max(0, choix)].focus({ preventScroll: true }) }
  let bouge = 0
  toile.addEventListener('pointerdown', e => { prise = [e.clientX, dep]; bouge = 0; toile.setPointerCapture(e.pointerId) })
  toile.addEventListener('pointermove', e => { if (!prise) return; bouge = Math.max(bouge, Math.abs(e.clientX - prise[0])); dep = prise[1] + (e.clientX - prise[0]) * .003; s.redessine() })
  toile.addEventListener('pointerup', e => { const p = prise; prise = null; if (!p || bouge > 6) return; const r = toile.getBoundingClientRect(), X = (e.clientX - r.left - r.width / 2) / echelle(); let m = .1, k = -1; H.forEach((h, i) => { const [x, z] = tourne(i), d = Math.abs(x / z * 1.5 - X); if (d < m) { m = d; k = i } }); if (k >= 0) prend(k) })
  toile.addEventListener('pointercancel', () => prise = null)
  lit(); dit.textContent = PREUVES.conclut(conteste, j)
  globalThis.FORET = { s, n, F, Ev, get choix() { return choix }, get j() { return j }, vieillit(a) { age = a }, ou: i => { const [x, z] = tourne(i), r = toile.getBoundingClientRect(); return [r.left + r.width / 2 + x / z * 1.5 * echelle(), r.top + r.height * .45] } }
}
