'use strict'
{
  const { TRAITS, LONG } = GENES, toile = $('foret'), scene = $('scene'), dit = $('dit'), prevu = $('prevu'), gens = $('gens'), legs = $('legs'), traits = $('traits'), naitre = $('naitre'), suite = $('suite'), raz = $('raz')
  const petit = matchMedia('(max-width:760px)').matches, PLACES = 14, MAX = petit ? 3 : 4, LIENS = 20, TEINTE = ['#f4ead0', '#e8a02c', '#d9502f', '#4b8f63']
  const fixe = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  /* Un arbre : un tronc et 22 branches, les plus longs chromosomes en bas. Chaque branche a deux brins, un par parent, enroulés comme une hélice. */
  const TR = petit ? 900 : 1500, BR = 34, FR = 46, PAR = TR + 22 * 2 * BR + 3 * 2 * FR, FOND = petit ? 15 : 24, GF = petit ? 700 : 1000, GL = 420, total = PLACES * PAR + FOND * GF + LIENS * GL
  const A = new Float32Array(total * 3), T = new Float32Array(total * 4), O = new Float32Array(total), al = fixe(11), no = () => (al() + al() + al() - 1.5) / 1.5
  const quoi = []   // pour un arbre : la copie et la place de chaque grain, afin de le teinter par ancêtre
  for (let p = 0; p < PLACES; p++) {
    let i = p * PAR; const ph = al() * 6, X = s => .035 * Math.sin(s * 2.6 + ph) * s, Z = s => .035 * Math.cos(s * 2.1 + ph) * s, met = (x, y, z, k, s, u) => { A.set([x, y, z], i * 3); T.set([p, s, al(), k], i * 4); if (!p) quoi.push(u); i++ }
    for (let k = 0; k < TR; k++) { const s = al(), e = (.006 + .017 * (1 - s) ** 6) * (al() < .8 ? 1 : 2.6); met(X(s) + no() * e, s, Z(s) + no() * e, 0, s, null) }
    const bout = (c, h, u, j = 0) => { const s0 = .26 + .72 * c / 21, tour = c * 2.399963 + ph, L = .17 + .36 * LONG[c] / LONG[0], r = L * .66 * u ** 1.5, y = s0 + L * 1.02 * u - r * .1, w = u * 17 + h * Math.PI, e = .011 * Math.sin(Math.min(1, u * 5) * 1.57), ca = Math.cos(tour), sa = Math.sin(tour); return [X(s0) + ca * r - sa * Math.cos(w) * e + no() * j, y + Math.sin(w) * e + no() * j, Z(s0) + sa * r + ca * Math.cos(w) * e + no() * j, Math.min(1, s0 + u * .3)] }
    for (let c = 0; c < 22; c++) for (let h = 0; h < 2; h++) for (let k = 0; k < BR; k++) { const u = (k + .5) / BR, q = bout(c, h, u, .0016); met(q[0], q[1], q[2], 1, q[3], [h, c, u]) }
    TRAITS.forEach((t, n) => { for (let h = 0; h < 2; h++) for (let k = 0; k < FR; k++) { const q = bout(t.c, h, t.u * .96 + .02), y = 1 - 2 * (k + .5) / FR, r = Math.sqrt(1 - y * y), a = 2.399963 * k, R = .021; met(q[0] + Math.cos(a) * r * R + (h ? .017 : -.017), q[1] + y * R, q[2] + Math.sin(a) * r * R, 3 + n, q[3], [h, n]) } })   // la braise d'un gène, à sa vraie place
  }
  for (let f = 0; f < FOND; f++) { let i = PLACES * PAR + f * GF; const x = (al() - .5) * 13, z = 7 + al() * 5.5, h = 1.6 + al() * 1.7, ph = al() * 6; for (let k = 0; k < GF; k++, i++) { const b = al() < .5; let s = al(), px = .05 * Math.sin(s * 2.4 + ph) * s, py = s * h, pz = 0; if (b) { const j = Math.floor(al() * 11), s0 = .3 + .06 * j, a = j * 2.4 + ph, u = al(), r = .42 * u ** 1.6; px = .05 * Math.sin(s0 * 2.4 + ph) * s0 + Math.cos(a) * r; py = s0 * h + .6 * u; pz = Math.sin(a) * r } A.set([x + px + no() * .01, py, z + pz], i * 3); T.set([99, s, al(), 9], i * 4) } }
  for (let l = 0; l < LIENS; l++) for (let k = 0; k < GL; k++) { const i = PLACES * PAR + FOND * GF + l * GL + k; A.set([(k + al()) / GL, no(), no()], i * 3); T.set([l, 0, al(), 8], i * 4) }
  const sommet = `
in vec3 aA; in vec4 aT; in float aO; uniform float uPl[${PLACES * 4}],uV[${PLACES * 2}],uL[${LIENS * 4}],uK[${LIENS}]; uniform float uC,uS,uB,uPasse,uIs,uTr;   // une place : x, z, hauteur, croissance ; puis présence et mise en avant
const float H=.98;
vec3 teinte(float o){ return o<.5?vec3(.98,.93,.80):o<1.5?vec3(1.,.62,.13):o<2.5?vec3(.95,.27,.13):o<3.5?vec3(.27,.60,.36):vec3(.46,.38,.31); }
void main(){
  float i0=float(gl_VertexID), al=aT.z, k=aT.w; int t=int(aT.x); vec3 p, col; float a, ta=1.7;
  if(k>8.5){ p=aA; col=vec3(.80,.62,.42); a=.17; p.x+=.02*sin(uT*.4+p.y*2.+p.z)*p.y; }
  else if(k>7.5){                                                  // les racines : ce qui passe d'un parent à son enfant
    float pr=uK[t]; if(pr<=.003){cache();return;} vec2 d=vec2(uL[t*4],uL[t*4+1]), f=vec2(uL[t*4+2],uL[t*4+3]); float u=aA.x; if(u>pr){cache();return;}
    float m=smoothstep(0.,1.,u); vec2 q=mix(d,f,vec2(m,u))+vec2(aA.y,aA.z)*.014+vec2(.05*sin(u*9.+aT.x*2.),0.)*u*(1.-u)*2.; p=vec3(q.x,.006+.01*al,q.y);
    float onde=fract(u-uT*.22+floor(al*3.)/3.), tete=smoothstep(.07,0.,pr-u)*step(pr,.995); col=mix(vec3(.86,.64,.40),vec3(1.,.90,.70),max(tete,smoothstep(.86,1.,onde))); a=.26+.75*smoothstep(.86,1.,onde)+tete; ta=1.6+tete; }
  else {
    vec4 P=vec4(uPl[t*4],uPl[t*4+1],uPl[t*4+2],uPl[t*4+3]); float vue=uV[t*2], choisi=uV[t*2+1]; if(vue<.01||aT.y>P.w){cache();return;}
    p=aA; p.x+=.016*sin(uT*.5+p.y*2.+aT.x*1.7)*p.y; p*=P.z; p.xz+=P.xy; float tete=smoothstep(.07,0.,P.w-aT.y)*step(P.w,.995);
    if(k<.5){ col=vec3(.92,.80,.62); a=mix(.17,.34,smoothstep(3.,4.3,P.y)); }
    else if(k<1.5){ col=teinte(aO); a=(aO>3.5?.46:.86)*mix(.62,1.,smoothstep(3.,4.3,P.y)); ta=1.9; if(uIs>-.5){ float m=step(abs(uIs-aO),.5); a*=mix(.10,1.35,m); ta+=m*.5; } if(uTr>-.5) a*=.26; }
    else { if(uTr<-.5||abs(uTr+3.-k)>.4||aO<.5){cache();return;} float v=.8+.2*sin(uT*2.+aT.x); col=aO>1.5?vec3(1.,.50,.20):vec3(.80,.42,.24); a=(aO>1.5?1.:.55)*v*mix(.6,1.,smoothstep(3.,4.3,P.y)); ta=aO>1.5?2.7:1.9; }   // 2 : le trait se voit ; 1 : il dort
    a*=vue*mix(.80,1.25,choisi); if(uTr>-.5&&k<1.5&&aO>=0.) a*=1.; a+=tete*.5*vue; col=mix(col,vec3(1.,.93,.8),tete*.6); }
  if(uPasse>.5){ p.y=-p.y; p.x+=.02*sin(p.y*30.+uT*1.5)*(.3-p.y*.3); }
  p.x-=uC*(p.z-3.)*.16; float z=p.z; if(z<.4){cache();return;} vec2 q=vec2(p.x/z,(p.y-H)/z)*1.5; float fl=max(0.,abs(z-3.6)*.42-1.25);
  a*=smoothstep(14.,3.,z)*.75+.35; ta=ta*clamp(4./z,.72,1.35)+fl*2.; a/=1.+fl*fl*1.6; if(uPasse>.5) a*=.30*exp(p.y*1.3);
  if(a<.07){ if(h1(i0*.77)>a/.07){cache();return;} a=.07; }
  pose(uR*.5+q*uS+vec2(0.,uB*uS),clamp(ta,1.,11.),vec4(col,min(a,1.)*.9));
}`
  /* Le monde : qui est là, et à quel rang. Rang 0 : les enfants, 1 : les parents, 2 : les grands-parents, 3 : ceux qui s'éloignent */
  let hasard = Math.random, monde = [], choix = null, isole = -1, trait = -1, rang = 1, px = 0
  const RANG = [[3.05, .86], [4.25, 1.42], [5.9, 2.15], [9, 2.6]], S = () => Math.min(s.h, s.l * 1.5), LEVE = -.035
  const FILLES = ['Nour', 'Lise', 'Maud', 'Anaïs', 'Zoé', 'Inès', 'Rose', 'Salomé', 'Elsa', 'Jade'], GARS = ['Léo', 'Sami', 'Noé', 'Émile', 'Yanis', 'Marius', 'Oscar', 'Aymen', 'Basile', 'Hugo'], VENUS = { f: ['Clara', 'Awa', 'Judith', 'Mei'], m: ['Rayan', 'Pierre', 'Tiago', 'Ivan'] }, AIEUX = { f: ['Odette', 'Fatou', 'Hélène', 'Lin'], m: ['Marcel', 'Issa', 'René', 'Wen'] }
  let pris = new Set(), venu = 0; const nom = L => { const l = L.filter(n => !pris.has(n)), n = (l.length ? l : L)[Math.floor(hasard() * (l.length || L.length))]; pris.add(n); return n }
  const cote = (r, i, n) => r === 0 ? (i - (n - 1) / 2) * (n > 1 ? (petit ? Math.min(.165, .33 / (n - 1)) : n > 3 ? .1 : .12) : 0) : r === 1 ? (i ? .31 : -.31) : [-.42, -.2, .2, .42][i] ?? 0   // en part de la largeur, pour que rien ne se cache
  const range = () => { for (const r of [0, 1, 2]) { const l = monde.filter(a => a.r === r); l.forEach((a, i) => { a.f = cote(r, a.i ?? i, l.length) }) } }
  const libre = () => { for (let p = 0; p < PLACES; p++) if (!monde.some(a => a.p === p)) return p; const v = monde.findIndex(a => a.r === 3 || a.part); return monde.splice(v, 1)[0].p }
  const plante = (qui, r, i, pousse = 0) => { const a = { qui, r, i, p: libre(), f: 0, x: null, z: RANG[r][0], h: RANG[r][1], g: pousse, v: 0, av: 0 }; monde.push(a); teint(a); return a }
  const teint = a => { const t = new Float32Array(PAR); quoi.forEach((q, i) => { if (!q) return; if (q.length === 3) { const f = GENES.origine(a.qui, q[0], q[1], q[2])[1]; t[i] = f < 4 ? f : 4 } else { const e = GENES.alleles(a.qui, TRAITS[q[1]]); t[i] = e[q[0]] ? GENES.etat(a.qui, TRAITS[q[1]]) === 'visible' ? 2 : 1 : 0 } }); O.set(t, a.p * PAR); s.donne('aO', t, a.p * PAR) }
  const P = new Float32Array(PLACES * 4), V = new Float32Array(PLACES * 2), Lk = new Float32Array(LIENS * 4), Kk = new Float32Array(LIENS), va = (a, b, k) => CALME ? b : a + (b - a) * k
  const s = Scene(toile, {
    sommet, grains: total, lumiere: true, passes: 2, donnees: { aA: [3, A], aT: [4, T], aO: [1, O] },
    avant(s, dt) {
      const e = 1 - Math.exp(-dt * 2.4), sc = S(); px = va(px, s.px, 1 - Math.exp(-dt * 3)); V.fill(0); Kk.fill(0)
      monde = monde.filter(a => !(a.part && a.v < .012))
      for (const a of monde) {
        const [z, h] = RANG[a.r], x = a.f * s.l * z / (1.5 * sc); if (a.x === null) a.x = x; a.z = va(a.z, z, e); a.h = va(a.h, h, e); a.x = va(a.x, x, e); a.v = va(a.v, a.part || a.r === 3 ? 0 : 1, 1 - Math.exp(-dt * (a.part ? 1.6 : 4))); if (a.attend > 0) a.attend -= dt; else a.g = CALME ? 1.001 : Math.min(1.001, a.g + dt / 2.6)
        a.av = va(a.av, a === choix ? 1 : choix && a.r === 0 ? .1 : .35, e); P.set([a.x, a.z, a.h, CALME ? 1.001 : a.attend > 0 ? 0 : doux(a.g) * 1.001], a.p * 4); V.set([a.v, a.av], a.p * 2)
      }
      let l = 0; for (const a of monde) for (const q of [a.qui.mere, a.qui.pere]) { const b = q && monde.find(x => x.qui === q); if (!b || l >= LIENS) continue; a.lien = CALME ? 1 : Math.min(1, (a.lien || 0) + dt * .42); Lk.set([b.x, b.z, a.x, a.z], l * 4); Kk[l++] = doux(a.lien) * (a.v > .5 && b.v > .5 ? 1 : 0) }
      s.pose('uPl', P); s.pose('uV', V); s.pose('uL', Lk); s.pose('uK', Kk); s.pose('uC', px); s.pose('uS', sc); s.pose('uB', LEVE); s.pose('uIs', isole); s.pose('uTr', trait); place(sc)
    }
  })
  /* Les noms sont des boutons au pied des arbres */
  const place = sc => { for (const a of monde) { const b = a.b; if (!b) continue; const X = s.l / 2 + (a.x - px * (a.z - 3) * .16) / a.z * 1.5 * sc, Y = s.h / 2 - (-.98 / a.z * 1.5 + LEVE) * sc; b.style.transform = `translate(${X.toFixed(1)}px,${Math.min(Y, s.h - 40).toFixed(1)}px) translateX(-50%)`; b.style.opacity = a.part || a.r === 3 ? 0 : a.attend > 0 ? 0 : 1 } }
  const nomme = () => {
    for (const b of [...gens.children]) { const a = monde.find(a => a.b === b); if (!a || a.part || a.r === 3) { b.remove(); if (a) a.b = null } }
    for (const a of monde) { if (a.part || a.r === 3) continue; if (!a.b) { const b = a.b = document.createElement('button'); b.type = 'button'; b.className = 'nu'; b.textContent = a.qui.nom; b.onclick = () => { choix = choix === a ? null : a; dis(); s.redessine() }; gens.append(b) } const t = trait < 0 ? '' : GENES.etat(a.qui, TRAITS[trait]); a.b.setAttribute('aria-pressed', String(a === choix)); a.b.dataset.t = t; a.b.setAttribute('aria-label', a.qui.nom + (t === 'visible' ? ', ' + TRAITS[trait].a(a.qui.g) : t === 'cache' ? ', porte le gène sans que ça se voie' : '')) }
  }
  const couple = () => { const [m, p] = monde.filter(a => a.r === 1).map(a => a.qui); return m.g === 'f' ? [m, p] : [p, m] }, enfants = () => monde.filter(a => a.r === 0 && !a.part)
  const pc = v => (v * 100 < 1 && v > 0 ? 'moins de 1' : Math.round(v * 100)) + '\u00a0%', N = ['Personne', 'Une personne', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix']
  let FOND4 = []
  const portrait = (q, neuf) => {
    const p = GENES.parts(q), l = FOND4.map((a, i) => [p.get(a.f) || 0, a]).sort((a, b) => b[0] - a[0]), ne = neuf ? `${q.nom} est ${q.g === 'f' ? 'née' : 'né'}. ${q.g === 'f' ? 'Elle' : 'Il'} tient` : `${q.nom} tient`, reste = l.filter(x => x[0] > 0), rien = l.filter(x => !x[0]).map(x => GENES.de(x[1].nom))
    if (FOND4.includes(q)) return `${q.nom} est ${q.g === 'f' ? 'l’une' : 'l’un'} des quatre d’où tout part.`
    if (FOND4.includes(q.mere)) return `${q.nom} est ${q.g === 'f' ? 'la fille' : 'le fils'} ${GENES.de(q.mere.nom)} et ${GENES.de(q.pere.nom)}, moitié-moitié.`
    if (!reste.length) return `${q.nom} vient d’ailleurs. Rien, chez ${q.g === 'f' ? 'elle' : 'lui'}, des quatre du début.`
    if (reste[0][0] < .025) return `${neuf ? `${q.nom} est ${q.g === 'f' ? 'née' : 'né'}. ` : ''}Des quatre du début, il ne ${neuf ? 'lui reste presque rien.' : `reste presque rien chez ${q.nom}.`}`
    if (rien.length) return `${ne} encore ${pc(reste[0][0])} ${GENES.de(reste[0][1].nom)}. ${rien.length > 1 ? rien.slice(0, -1).join(', ') + ' et ' + rien[rien.length - 1] : rien[0]}, plus rien.`.replace(/\. d(e |’)/, (m, x) => '. D' + x)
    if (l[3][0] > l[0][0] * .82) return `${ne} presque autant de chacun des quatre.`
    return `${ne} ${pc(l[0][0])} ${GENES.de(l[0][1].nom)}, mais seulement ${pc(l[3][0])} ${GENES.de(l[3][1].nom)}.`
  }
  const dis = (neuf, texte) => {
    const k = enfants(), [m, p] = couple(), t = TRAITS[trait]
    if (texte) dit.textContent = texte
    else if (t && !neuf) { const la = monde.filter(a => !a.part && a.r < 3), v = la.filter(a => GENES.etat(a.qui, t) === 'visible').length, c = la.filter(a => GENES.etat(a.qui, t) === 'cache').length; const un = la.find(a => GENES.etat(a.qui, t) === 'visible'); dit.textContent = `${v === 1 ? `${un.qui.nom} est ${t.a(un.qui.g)}.` : `${v ? N[v] : 'Personne'} ${v > 1 ? t.n[2] : v ? t.n[1] : t.n[0]} ici.`}${c ? ` ${N[c]} ${c > 1 ? 'portent' : 'porte'} le gène sans le savoir.` : t.deux ? ' Et plus personne ne porte le gène.' : ''}` }
    else if (neuf || choix) { const q = (neuf || choix).qui; dit.textContent = portrait(q, !!neuf) + (t && GENES.etat(q, t) === 'visible' ? ` Et ${q.g === 'f' ? 'elle est' : 'il est'} ${t.a(q.g)}.` : t && GENES.etat(q, t) === 'cache' ? ' Le gène est là, endormi.' : '') }
    else dit.textContent = rang === 1 && !k.length ? 'Quatre grands-parents, deux parents. Il manque quelqu’un.' : 'Touche un arbre pour voir ce qu’il a reçu.'
    // en bleu, la seule chose que la machine sache dire : les chances
    prevu.textContent = k.length >= MAX ? 'La clairière est pleine. À la génération suivante.' : t ? `Prochain enfant : ${GENES.enMots(GENES.chance(m, p, t))} ${t.etre}.` : 'Prochain enfant : la moitié de chaque parent, c’est sûr. Laquelle, personne ne le sait.'
    const vu = choix || k[k.length - 1], q = vu ? GENES.parts(vu.qui) : null, pm = GENES.parts(m), pp = GENES.parts(p)
    ;[...legs.children].forEach((b, i) => { const v = q ? q.get(i) || 0 : 0, at = ((pm.get(i) || 0) + (pp.get(i) || 0)) / 2; b.setAttribute('aria-pressed', isole === i); b.querySelector('b').textContent = q ? pc(v) : ''; b.style.setProperty('--v', v); b.style.setProperty('--at', at) }); $('de-qui').textContent = vu ? `Ce que ${vu.qui.nom} a reçu` : 'Les quatre du début'
    ;[...traits.children].forEach(b => b.setAttribute('aria-pressed', +b.value === trait)); naitre.disabled = k.length >= MAX; suite.disabled = !k.length; suite.textContent = k.length ? `Faire grandir ${(choix && choix.r === 0 ? choix : k[k.length - 1]).qui.nom}` : 'Génération suivante'; raz.hidden = rang === 1 && !k.length; nomme()
  }
  const commence = () => {
    monde.forEach(a => a.b?.remove()); monde = []; pris = new Set(); rang = 1; choix = null; GENES.ANCETRES.length = 0
    const a = GENES.ancetre('Adèle', 'f', { roux: [0, 1], o: [0, 0], lait: [1, 0] }), b = GENES.ancetre('Lucien', 'm', { roux: [0, 0], o: [1, 0], lait: [0, 0] }), c = GENES.ancetre('Iris', 'f', { roux: [0, 0], o: [0, 1], lait: [0, 1] }), d = GENES.ancetre('Paul', 'm', { roux: [1, 0], o: [0, 0], lait: [0, 0] }); FOND4 = [a, b, c, d]
    // les parents du départ sont tirés au sort jusqu'à ce que chacun porte le roux et le groupe O sans que ça se voie
    let m, p, n = 0; do { const r = fixe(++n); m = GENES.enfant(a, b, 'Jeanne', 'f', r); p = GENES.enfant(c, d, 'Tom', 'm', r) } while (['roux', 'o'].some(k => [m, p].some(q => GENES.etat(q, TRAITS.find(t => t.cle === k)) !== 'cache')))
    FOND4.forEach((q, i) => plante(q, 2, i)); [m, p].forEach((q, i) => { const x = plante(q, 1, i); x.attend = CALME ? 0 : 1.2; x.lien = -.3 }); range()
  }
  naitre.onclick = () => { const k = enfants(); if (k.length >= MAX) return; const [m, p] = couple(), g = hasard() < .5 ? 'f' : 'm', a = plante(GENES.enfant(m, p, nom(g === 'f' ? FILLES : GARS), g, hasard), 0); a.attend = CALME ? 0 : 1.6; choix = a; range(); dis(a); s.redessine(); if (naitre.disabled) suite.focus({ preventScroll: true }) }
  suite.onclick = () => {
    const k = enfants(); if (!k.length) return; const c = choix && choix.r === 0 ? choix : k[k.length - 1], g = c.qui.g === 'f' ? 'm' : 'f', al2 = () => ({ roux: [0, 0].map(() => +(hasard() < .25)), o: [0, 0].map(() => +(hasard() < .6)), lait: [0, 0].map(() => +(hasard() < .45)) }), i = venu++ % 4
    const pa = GENES.ancetre(AIEUX.f[i], 'f', al2()), pb = GENES.ancetre(AIEUX.m[i], 'm', al2()), q = GENES.enfant(pa, pb, VENUS[g][i], g, hasard)
    monde.forEach(a => { if (a === c) return; if (a.r === 2) { a.r = 3; a.part = true } else if (a.r === 1) { a.r = 2; a.i = a.i ? 1 : 0 } else { a.part = true } }); c.r = 1; c.i = 0; plante(q, 1, 1).attend = CALME ? 0 : 1; plante(pa, 2, 2).attend = CALME ? 0 : .5; plante(pb, 2, 3).attend = CALME ? 0 : .5
    choix = null; rang++; range(); dis(null, `${c.qui.nom} a grandi, et rencontre ${q.nom}, qui vient d’ailleurs. Génération ${rang + 1}.`); s.redessine(); naitre.focus({ preventScroll: true })
  }
  raz.onclick = () => { commence(); dis(); s.redessine(); naitre.focus({ preventScroll: true }) }
  legs.innerHTML = ['Adèle', 'Lucien', 'Iris', 'Paul'].map((n, i) => `<button type="button" value="${i}" style="--c:${TEINTE[i]}"><i></i><span>${n}</span><b></b><u></u></button>`).join('')
  legs.onclick = e => { const b = e.target.closest('button'); if (!b) return; isole = isole === +b.value ? -1 : +b.value; if (isole >= 0) trait = -1; dis(); s.redessine() }
  traits.innerHTML = TRAITS.map((t, i) => `<button type="button" value="${i}">${t.nom}</button>`).join('')
  traits.onclick = e => { const b = e.target.closest('button'); if (!b) return; trait = trait === +b.value ? -1 : +b.value; if (trait >= 0) isole = -1; dis(); s.redessine() }
  scene.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = scene.getBoundingClientRect(); s.px = ((e.clientX - r.left) / r.width - .5) * 2; s.redessine() })
  toile.addEventListener('click', e => { const r = toile.getBoundingClientRect(), x = e.clientX - r.left; let m = 46, k = null; for (const a of monde) { if (a.part || a.r === 3) continue; const X = s.l / 2 + a.x / a.z * 1.5 * S(), d = Math.abs(X - x) + a.r * 3; if (d < m) { m = d; k = a } } choix = choix === k ? null : k; dis(); s.redessine() })
  const montre = () => { const r = scene.getBoundingClientRect(); if (r.bottom - Math.max(0, r.top) < r.height * .6) scene.scrollIntoView({ block: 'start', behavior: CALME ? 'auto' : 'smooth' }) }   // sur téléphone, l'effet se voit plus haut que le bouton
  for (const e of [legs, traits, naitre, suite]) e.addEventListener('click', montre)
  commence(); dis(); s.redessine()
  globalThis.LIGNEE = { s, GENES, get monde() { return monde }, get choix() { return choix }, get rang() { return rang }, get O() { return O }, PAR, sort(r) { hasard = r }, fixe }
}
