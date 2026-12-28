'use strict'
{ /* Élan : les albums, la main, les chargements et le modèle qu'on regarde penser. */
  const { TAILLES, INDICES, NB, CHARGE, SEUIL, Geste, Reseau, Mesure, main, trajet, apprend, exemple, vise, dedans } = ELAN, TAU = Math.PI * 2, NB_ = '\u00a0'
  const DISQUES = [['Marée lente', 'Ondine Carrel'], ['Kiosque', 'Club Sardine'], ['Dimanche long', 'Tandem Bleu'], ['Radiateur', 'Moka & Fils'], ['Les phares', 'Ida Morvan'], ['Sucre glace', 'Petit Bolide'], ['Nuit blanche', 'Orso Lune'], ['Verger', 'Les Cousins Prune'], ['Boussole', 'Nadir'], ['Plein tarif', 'Gare du Midi'], ['Papier peint', 'Colette Volt'], ['Brasero', 'Santal'], ['Grand large', 'Ondine Carrel'], ['Chambre 12', 'Hôtel Pivoine'], ['Mandarine', 'Soda Club'], ['Pollen', 'Mina Tzar'], ['Orage sec', 'Basse Tension'], ['Corniche', 'Les Virages'], ['Minuit pile', 'Orso Lune'], ['Paravent', 'Sœurs Kobalt'], ['Turbine', 'Atelier Neuf'], ['Belvédère', 'Ida Morvan'], ['Confettis', 'Petit Bolide'], ['Dernier métro', 'Gare du Midi']]
  const TONS = [['#0f4c5c', '#f2b880', '#e36414'], ['#f7d6bf', '#d1495b', '#2e294e'], ['#ffd23f', '#ee4266', '#3bceac'], ['#d7263d', '#f7b8a0', '#1b1b3a'], ['#1d3557', '#f1faee', '#f4a259'], ['#ffc9de', '#ff5d8f', '#7a28cb'], ['#14142b', '#cbb9ff', '#6a5acd'], ['#2a7f62', '#f6e27f', '#c1121f'], ['#f1e3d3', '#2d6a78', '#e07a5f'], ['#3d348b', '#f7b801', '#f35b04'], ['#8ecae6', '#fb8500', '#023047'], ['#3a0d12', '#ff7b00', '#ffd000']]
  const Z = $('zone'), G0 = $('grille'), TR = $('trait'), ct = TR.getContext('2d'), RX = $('reseau'), cr = RX.getContext('2d')

  /* ---- les pochettes, peintes ici ---- */
  const pochette = (k, i) => {
    const c = k.getContext('2d'), r = hasard(i * 77 + 5), [a, b, d] = TONS[i % 12], T = k.width, inv = i > 11, [F, X, Y] = inv ? [d, a, b] : [a, b, d]; c.save(); c.scale(T, T); c.fillStyle = F; c.fillRect(0, 0, 1, 1); c.lineCap = 'round'
    const rond = (x, y, q, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill() }
    ;[() => { for (let j = 9; j > 0; j--) rond(.5 + .02 * j, 1.02, j * .105, j % 2 ? X : Y) },
    () => { rond(.66, .36, .2, X); for (let j = 0; j < 4; j++) { c.fillStyle = j % 2 ? X : Y; c.globalAlpha = .55 + .15 * j; c.beginPath(); c.moveTo(0, 1); for (let x = 0; x <= 1.01; x += .04) c.lineTo(x, .56 + j * .11 + Math.sin(x * (4 + j) + j * 2.1 + i) * .06); c.lineTo(1, 1); c.fill() } c.globalAlpha = 1 },
    () => { c.lineWidth = .018; for (let j = 0; j < 24; j++) { c.strokeStyle = j % 5 ? X : Y; c.beginPath(); for (let x = -.05; x <= 1.06; x += .025) { const y = .06 + j * .04 + Math.sin(x * 7 + j * .22 + i) * .05 * Math.exp(-((x - .5) ** 2) * 6); c.lineTo(x, y) } c.stroke() } },
    () => { for (let j = 0; j < 520; j++) { const z = 1 - 2 * (j + .5) / 520, q = Math.sqrt(1 - z * z), h = j * 2.39996 + i; const X1 = Math.cos(h) * q, Z1 = Math.sin(h) * q; if (Z1 < -.1) continue; rond(.5 + X1 * .36, .5 + z * .36, .004 + .009 * Math.max(0, Z1), X1 + z > .5 ? Y : X) } },
    () => { for (const [n, R, w, f] of [[12, .43, .09, X], [12, .29, .06, Y]]) for (let j = 0; j < n; j++) { c.save(); c.translate(.5, .5); c.rotate((j + (R < .4 ? .5 : 0)) / n * TAU); c.fillStyle = f; c.beginPath(); c.ellipse(0, -R * .58, w, R * .46, 0, 0, TAU); c.fill(); c.restore() } rond(.5, .5, .09, F) },
    () => { c.lineWidth = .07; for (let j = 0; j < 7; j++) { c.strokeStyle = j % 2 ? X : Y; c.beginPath(); c.moveTo(-.1, .12 + j * .15); c.bezierCurveTo(.4, .02 + j * .15, .35, .52 + j * .13, 1.1, .3 + j * .13); c.stroke() } },
    () => { c.save(); c.translate(.5, .56); c.rotate(-.12); c.fillStyle = X; c.font = '800 1.02px Geist,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(DISQUES[i][0][0], 0, 0); c.restore(); rond(.78, .22, .09, Y) },
    () => { const g = c.createLinearGradient(0, 0, 0, .62); g.addColorStop(0, F); g.addColorStop(1, Y); c.fillStyle = g; c.fillRect(0, 0, 1, .62); rond(.5, .4, .17, X); c.fillStyle = F; c.fillRect(0, .62, 1, .38); c.strokeStyle = X; c.lineWidth = .014; for (let j = 0; j < 9; j++) { const w = .2 * (1 - j / 12) * (.6 + .6 * r()); c.beginPath(); c.moveTo(.5 - w, .67 + j * .034); c.lineTo(.5 + w * (.6 + .6 * r()), .67 + j * .034); c.stroke() } }][(i * 3 + (i / 8 | 0)) % 8]()
    c.globalAlpha = .07; for (let j = 0; j < 900; j++) { c.fillStyle = r() < .5 ? '#fff' : '#000'; c.fillRect(r(), r(), .007, .007) } c.restore()
  }
  const albums = DISQUES.map(([t, a], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'album'; b.innerHTML = '<span class="poch"><canvas width="260" height="260" aria-hidden="true"></canvas><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15"/></svg><i class="pct"></i><i class="etat"></i></span><span class="nom"></span>'; b.querySelector('.nom').textContent = t; b.setAttribute('aria-label', `${t}, ${a}`); b.tabIndex = i ? -1 : 0; G0.append(b); return { i, t, a, b, k: b.querySelector('canvas'), pc: b.querySelector('.pct'), et: b.querySelector('.etat'), deb: 0, etat: '', p: 0 } })

  /* ---- la mémoire du moment ---- */
  let C = [], n = 24, joue = -1, sur = false, geste = new Geste(), mesure = new Mesure(), film = [], e = null, P = null, chef = -1, dernier = 0, rq = 0, methode = 'modele', source = '', totaux = null, appris = 0, actif = 0, trace = [], L = 0, H = 0, D = 1, RL = 0, RH = 0
  const R = new Reseau(POIDS), alea = hasard(31), vue = TAILLES.map(k => new Float32Array(k)), delta = new Float32Array(NB); let lueur = 0, pVue = 0, chefVu = -1
  const pct = v => Math.round(v * 100) + NB_ + '%', noms = { survol: 'Attendre le survol', vitesse: 'Prolonger la vitesse', modele: 'Le modèle' }
  const raz = () => { totaux = { n: 0, survol: [0, 0], vitesse: [0, 0], modele: [0, 0] }; affiche() }
  const vient = s => { if (source !== s) { source = s; raz(); efface() } }
  const pose = (a, etat) => { if (a.etat !== etat) { a.etat = etat; a.b.dataset.e = etat; a.et.textContent = etat === 'pret' ? 'prêt' : '' } }
  const efface = () => { for (const a of albums) { a.deb = 0; pose(a, '') } mesure = new Mesure(); film = [] }
  const charge = (a, t) => { if (!a.deb && a.i !== joue) { a.deb = t; pose(a, 'charge') } }

  /* ---- regarder le geste, juger, charger ---- */
  const pense = t => {
    if (t - dernier < 12) return; dernier = t; const q = geste.etat(t); if (!q) return; e = { ...q, u: [...q.u] }; film.push(e); if (film.length > 80) film.shift()
    const j = R.juge(e, C); P = j.p; mesure.voit(t, e, C, P, joue); chef = -1; for (let i = 0; i < n; i++) if (chef < 0 || P[i] > P[chef]) chef = i
    R.note(j.F, chef * 9); actif = t
    /* L'écran montre exactement ce que la mesure compte : les albums lancés, puis jetés s'ils ne servent pas. */
    const M = mesure.debut[methode]; for (let i = 0; i < n; i++) { const a = albums[i], q = M.get(i); if (q && !a.deb) charge(a, q.d); else if (!q && a.deb) { a.deb = 0; pose(a, '') } }
    /* Au doigt, s'arrêter sur un album vaut un clic : pas besoin de lever le doigt. */
    if (doigt !== null && e.pose > 160) { const i = vise.survol(e, C); if (i >= 0 && i !== joue && i !== origine && film.length > 8) { choisit(i, t, true); origine = -1 } } else if (doigt !== null && origine >= 0 && vise.survol(e, C) !== origine) origine = -1
  }
  const choisit = (i, t, humain) => {
    const a = albums[i]; if (i === joue) return; const la = a.deb ? t - a.deb : 0, attente = Math.max(0, CHARGE - la), ok = attente < 1
    if (P && film.length > 3) {
      const b = mesure.bilan(t, i); totaux.n++; for (const m of Object.keys(noms)) { totaux[m][0] += b[m].attente; totaux[m][1] += b[m].inutiles }
      if (humain) { const w = R.w.slice(); if (apprend(R, film.slice(-64), C, i, alea)) { appris++; let M = 0; for (let k = 0; k < NB; k++) { delta[k] = Math.abs(R.w[k] - w[k]); M = Math.max(M, delta[k]) } for (let k = 0; k < NB; k++) delta[k] /= M || 1; lueur = 1 } }
      affiche()
    }
    joue = i; efface(); for (const o of albums) { o.b.setAttribute('aria-pressed', String(o === a)); o.b.classList.remove('gagne') } a.b.offsetWidth; a.b.classList.add('gagne'); a.et.textContent = la > 0 ? `+${Math.round(Math.min(la, CHARGE))}${NB_}ms` : 'à froid'; clearTimeout(a.fin); a.fin = setTimeout(() => { a.b.classList.remove('gagne'); if (!a.etat) a.et.textContent = '' }, 1500); lecteur(a, attente, ok); lance()
  }
  let tL = 0; const LE = $('lecteur')
  const lecteur = (a, attente, ok) => {
    clearTimeout(tL); LE.dataset.e = ok ? 'la' : 'attend'; $('titreA').textContent = a.t; $('artiste').textContent = a.a; $('mini').getContext('2d').drawImage(a.k, 0, 0, 112, 112); $('verdict').textContent = ok ? 'Prêt avant ton clic' : `${Math.round(attente)}${NB_}ms d’attente`; if (source !== 'main') $('dire').textContent = `${a.t}, ${a.a}. ` + (ok ? 'Prêt avant le clic.' : `${Math.round(attente)} millisecondes d’attente.`); onde(a); if (!ok) tL = setTimeout(() => { LE.dataset.e = 'la' }, attente)
  }
  const onde = a => { const k = $('onde'), l = k.clientWidth, h = k.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!l) return; k.width = l * d; k.height = h * d; const c = k.getContext('2d'), r = hasard(a.i + 40); c.scale(d, d); c.fillStyle = '#f6eefb'; const q = [r() * 6, r() * 6, 1 + r() * 2]; for (let x = 2; x < l; x += 5) { const v = Math.abs(Math.sin(x * .021 * q[2] + q[0]) * Math.sin(x * .053 + q[1])) * .8 + .12 + .12 * r(), m = Math.round(v * h / 2 / 5); for (let y = -m; y <= m; y++) { c.globalAlpha = 1 - Math.abs(y) / (m + 1) * .7; c.beginPath(); c.arc(x, h / 2 + y * 5, 1.25, 0, TAU); c.fill() } } }

  /* ---- les mots et les chiffres ---- */
  const affiche = () => {
    const T = totaux, v = T.n; for (const m in noms) { const w = $('m-' + m), a = v ? T[m][0] / v : 0; w.querySelector('.att').textContent = v ? `${Math.round(a)}${NB_}ms` : '–'; w.querySelector('.inu').textContent = v ? nombre(T[m][1] / v, 1) : '–'; w.style.setProperty('--w', v ? a / CHARGE : 0) }
    $('mesure').textContent = !v ? `${matchMedia('(hover: none)').matches ? 'Ouvre' : 'Clique'} quelques albums pour comparer. Chaque album met ${CHARGE}${NB_}ms à charger.` : `Mesuré sur ${source === 'main' ? 'la main simulée' : 'ta main'}, ${pluriel(v, 'choix').replace('choixs', 'choix')}. Chaque album met ${CHARGE}${NB_}ms à charger.`
    $('appris').textContent = appris ? `Il s’est ajusté à ta main sur ${pluriel(appris, 'geste')}.` : 'Entraîné sur des gestes simulés. Il s’ajuste à chacun de tes choix.'; $('oublie').hidden = !appris
  }
  let ditP = ''; const parle = () => {
    let a = '', b = ''; if (!P || pVue < .02) { a = '–'; b = 'Bouge la souris vers un album.'; if (matchMedia('(hover: none)').matches) b = 'Glisse d’un album à l’autre. Arrête-toi, il s’ouvre.' } else { const p = P[chef]; a = pct(p); let s = -1; for (let i = 0; i < n; i++) if (i !== chef && (s < 0 || P[i] > P[s])) s = i; b = chef === joue ? `Toujours sur ${albums[chef].t}.` : p >= SEUIL ? `Il parie sur ${albums[chef].t}.` : p > .16 && P[s] > .1 ? `Il hésite : ${albums[chef].t} ou ${albums[s].t}\u202f?` : 'Il ne sait pas encore.' }
    if (a + b !== ditP) { ditP = a + b; $('sur').textContent = a; $('pari').textContent = b }
  }

  /* ---- dessiner : la trace, le pari, le réseau ---- */
  const JAUNE = [255, 223, 107], LILAS = [185, 163, 204], rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
  const dessineTrait = t => {
    ct.setTransform(D, 0, 0, D, 0, 0); ct.clearRect(0, 0, L, H); while (trace.length && t - trace[0][2] > 620) trace.shift()
    /* la trace : un point par lecture, donc serrés quand la main freine */
    for (const [x, y, q] of trace) { const a = 1 - (t - q) / 620; ct.fillStyle = `rgba(28,18,34,${.7 * a})`; ct.beginPath(); ct.arc(x, y, 3.6, 0, TAU); ct.fill(); ct.fillStyle = `rgba(255,255,255,${a})`; ct.beginPath(); ct.arc(x, y, 2, 0, TAU); ct.fill() }
    if (!e || !sur || !P) return; const vif = borne(e.v / .1, 0, 1); ct.lineCap = 'round'
    if (methode === 'vitesse' && vif > .1) { const x = e.x + e.u[0] * e.v * 120, y = e.y + e.u[1] * e.v * 120; ct.setLineDash([.1, 8]); ct.beginPath(); ct.moveTo(e.x, e.y); ct.lineTo(x, y); ct.strokeStyle = 'rgba(28,18,34,.8)'; ct.lineWidth = 7; ct.stroke(); ct.strokeStyle = rgba(JAUNE, 1); ct.lineWidth = 3.6; ct.stroke(); ct.setLineDash([]); ct.fillStyle = rgba(JAUNE, 1); ct.beginPath(); ct.arc(x, y, 4, 0, TAU); ct.fill() }
    if (methode === 'modele') for (let i = 0; i < n; i++) { const p = P[i], c = C[i], d = Math.hypot(c.x - e.x, c.y - e.y); if (p < .08 || d < c.s * .5) continue; const o = borne(.3 + p, .35, 1) * (.45 + .55 * vif); ct.setLineDash([.1, 8]); ct.lineDashOffset = calme.matches ? 0 : -t * .045; ct.beginPath(); ct.moveTo(e.x, e.y); ct.quadraticCurveTo(e.x + e.u[0] * d * .55, e.y + e.u[1] * d * .55, c.x, c.y); ct.strokeStyle = `rgba(28,18,34,${.8 * o})`; ct.lineWidth = 6 + 2.5 * p; ct.stroke(); ct.strokeStyle = rgba(JAUNE, o); ct.lineWidth = 2.6 + 2.4 * p; ct.stroke(); ct.setLineDash([]) }
  }
  const SPH = k => Array.from({ length: k }, (_, i) => { const z = 1 - 2 * (i + .5) / k, q = Math.sqrt(1 - z * z), h = i * 2.39996; return [Math.cos(h) * q, z, Math.sin(h) * q] }), PETIT = SPH(38), GRAND = SPH(150)
  const orbe = (x, y, r, f, pts, tour, s) => { const c = Math.cos(tour), S = Math.sin(tour), K = Math.min(1, Math.abs(f)), col = f > 0 ? LILAS.map((v, i) => v + (JAUNE[i] - v) * Math.min(1, K * 1.5)) : LILAS.map(v => v + (246 - v) * K); for (const [a, b, d] of pts) { const X = a * c + d * S, Z = d * c - a * S; cr.fillStyle = rgba(col, (.16 + .84 * (Z * .5 + .5)) * (.42 + .58 * K)); cr.beginPath(); cr.arc(x + X * r, y + b * r, s * (.65 + .5 * (Z * .5 + .5)), 0, TAU); cr.fill() } }
  let place = []
  const dispose = () => { const g = RL < 380 ? 82 : 92, d = RL - 46; place = TAILLES.map((k, c) => Array.from({ length: k }, (_, i) => [[g + 14, g + (d - g) * .4, g + (d - g) * .71, d][c], k === 1 ? RH / 2 : 15 + (RH - 30) * (c === 2 ? (i + .9) / (k + .8) : i / (k - 1))])) }
  const dessineReseau = t => {
    const petit = Math.min(1, (RH - 30) / 11 / 23);
    cr.setTransform(D, 0, 0, D, 0, 0); cr.clearRect(0, 0, RL, RH); cr.lineCap = 'round'; const w = R.w; let o = 0; const tour = calme.matches ? .6 : t * .0007
    for (let c = 1; c < 4; c++) { const m = TAILLES[c - 1]; for (let j = 0; j < TAILLES[c]; j++) { for (let i = 0; i < m; i++) { const v = w[o + i] * vue[c - 1][i], k = Math.min(1, Math.abs(v) * (c === 3 ? .4 : .62)), l = lueur * delta[o + i], A = place[c - 1][i], B = place[c][j], mx = (A[0] + B[0]) / 2; if (k < .2 && l < .12) { cr.strokeStyle = 'rgba(185,163,204,.1)'; cr.lineWidth = 1; cr.beginPath(); cr.moveTo(...A); cr.bezierCurveTo(mx, A[1], mx, B[1], ...B); cr.stroke(); continue }
      cr.strokeStyle = l > .12 ? `rgba(255,255,255,${.25 + .75 * l})` : rgba(v > 0 ? JAUNE : LILAS, .12 + .75 * k); cr.lineWidth = 1.2 + 1.5 * Math.max(k, l); cr.setLineDash([.1, 6]); cr.lineDashOffset = calme.matches ? 0 : l > .12 ? t * .09 : -t * .03 * (1 + k); cr.beginPath(); cr.moveTo(...A); cr.bezierCurveTo(mx, A[1], mx, B[1], ...B); cr.stroke(); cr.setLineDash([]) } o += m + 1 } }
    cr.font = '500 13px Geist,sans-serif'; cr.textBaseline = 'middle'; cr.textAlign = 'right'
    place.forEach((col, c) => col.forEach(([x, y], i) => { const v = c === 3 ? pVue : c ? vue[c][i] : borne(vue[0][i], -1, 1); if (c === 3) orbe(x, y, 22 + 18 * pVue, pVue, GRAND, tour * 1.6, 1.4); else { cr.fillStyle = '#1c1222'; cr.beginPath(); cr.arc(x, y, 10 * petit, 0, TAU); cr.fill(); orbe(x, y, (7.5 + 4.5 * Math.min(1, Math.abs(v))) * petit, v, PETIT, tour + i, 1.12 * Math.sqrt(petit)) } if (!c) { cr.fillStyle = rgba([246, 238, 251], .62 + .38 * Math.min(1, Math.abs(v))); cr.fillText(INDICES[i], x - 17, y) } }))
  }
  const boucle = t => {
    rq = 0; if (document.hidden) return; t = performance.now(); if (demo) joueDemo(t); if (sur) pense(t)
    const la = sur && P && t - actif < 200, but = la ? P[chef] : 0, k = calme.matches ? 1 : .22; pVue += (but - pVue) * k; if (pVue < .004) pVue = 0; for (let c = 0; c < 4; c++) for (let i = 0; i < vue[c].length; i++) vue[c][i] += ((la ? R.act[c][i] : 0) - vue[c][i]) * k; lueur = calme.matches ? 0 : Math.max(0, lueur - .018)
    for (const a of albums) { const p = la && methode === 'modele' && a.i < n && a.i !== joue ? P[a.i] : 0, q = p < .05 ? 0 : p; if (q !== a.p) { a.p = q; a.b.style.setProperty('--p', q.toFixed(2)); a.pc.textContent = q ? pct(q) : '' } if (a.etat === 'charge' && t - a.deb >= CHARGE) pose(a, 'pret') }
    dessineTrait(t); dessineReseau(t); parle(); if (demo || sur && t - bouge < 2500 || lueur || pVue || trace.length) lance()
  }
  const lance = () => { if (!rq && L) rq = requestAnimationFrame(boucle) }

  /* ---- la main : souris, doigt, clavier ---- */
  let bouge = 0, demo = null, doigt = null, glisse = 0, depart = null, origine = -1
  const entre = (x, y, t) => { if (!sur) { sur = true; geste = new Geste(); efface() } geste.bouge(x, y, t); trace.push([x, y, t]); if (trace.length > 160) trace.shift(); bouge = performance.now(); lance() }
  const sort = () => { if (!sur) return; sur = false; e = P = null; efface(); lance() }
  const lit = ev => { const r = Z.getBoundingClientRect(); for (const q of ev.getCoalescedEvents?.().length ? ev.getCoalescedEvents() : [ev]) entre(q.clientX - r.left, q.clientY - r.top, q.timeStamp || performance.now()) }
  Z.addEventListener('pointermove', ev => { if (ev.pointerType === 'touch' && doigt !== ev.pointerId) return; if (demo) { if (Math.hypot(ev.movementX || 0, ev.movementY || 0) < 1) return; arrete() } vient('toi'); lit(ev) })
  Z.addEventListener('pointerleave', ev => { if (ev.pointerType !== 'touch' && !demo) sort() })
  Z.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse') return; if (demo) arrete(); vient('toi'); doigt = ev.pointerId; sort(); lit(ev); depart = [ev.clientX, ev.clientY]; const r = Z.getBoundingClientRect(); origine = C.findIndex(c => dedans(c, ev.clientX - r.left, ev.clientY - r.top)) })
  Z.addEventListener('contextmenu', ev => { if (doigt !== null) ev.preventDefault() })
  Z.addEventListener('pointerup', ev => { if (ev.pointerId !== doigt) return; doigt = null; const d = Math.hypot(ev.clientX - depart[0], ev.clientY - depart[1]); if (d > 14 || origine < 0) { glisse = performance.now(); pense(glisse + 13); const r = Z.getBoundingClientRect(), i = C.findIndex(c => dedans(c, ev.clientX - r.left, ev.clientY - r.top)); if (i >= 0) choisit(i, glisse, true) } setTimeout(() => { if (doigt === null && !demo) sort() }, 60) })
  Z.addEventListener('pointercancel', () => { doigt = null; sort() })
  albums.forEach(a => {
    a.b.addEventListener('click', ev => { const t = performance.now(); if (t - glisse < 120) return; if (ev.detail === 0) { if (demo) arrete(); vient('toi'); P = null; film = [] } choisit(a.i, t, true); foc(a.i, false) })
    a.b.addEventListener('focus', () => { if (a.b.matches(':focus-visible')) { if (demo) arrete(); sort(); charge(a, performance.now()); lance(); setTimeout(lance, CHARGE + 20) } })
  })
  /* Au clavier, le focus dit déjà l'intention : on charge dès qu'on arrive sur un album. */
  const foc = (i, va = true) => { albums.forEach(a => { a.b.tabIndex = a.i === i ? 0 : -1 }); if (va) albums[i].b.focus() }
  G0.addEventListener('keydown', ev => { const i = albums.findIndex(a => a.b === document.activeElement), k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[ev.key]; if (i < 0 || !k) return; ev.preventDefault(); const j = i + k; if (j >= 0 && j < n) { for (const a of albums) if (a.i !== joue) { a.deb = 0; pose(a, '') } foc(j) } })

  /* ---- la main simulée : elle montre l'idée avant qu'on y touche, et sert aux écrans sans souris ---- */
  const FA = $('fantome'), rd = hasard(8)
  const geste_ = t => { let i; do i = rd() * n | 0; while (i === joue); const T = trajet(rd, demo.x, demo.y, C[i], main(rd), 8); demo.g = { T, i, t0: t, k: 0 } }
  const joueDemo = t => { if (t < demo.att) { return } if (!demo.g) { geste_(t); return } const { T, i, t0 } = demo.g; while (demo.g.k < T.pts.length && t0 + T.pts[demo.g.k][2] <= t) { const q = T.pts[demo.g.k++]; demo.x = q[0]; demo.y = q[1]; entre(q[0], q[1], t0 + q[2]) } FA.style.transform = `translate(${demo.x}px,${demo.y}px)`; if (t >= t0 + T.fin) { pense(t); choisit(i, t, false); FA.classList.remove('clic'); FA.offsetWidth; FA.classList.add('clic'); demo.g = null; demo.att = t + 950 } }
  const demarre = () => { if (demo || !L) return; vient('main'); sort(); demo = { x: L * .5, y: H * .96, att: performance.now() + 500, g: null }; FA.style.transform = `translate(${demo.x}px,${demo.y}px)`; FA.hidden = false; $('demo').setAttribute('aria-pressed', 'true'); $('demo').textContent = 'Arrêter la main simulée'; lance() }
  const arrete = () => { if (!demo) return; demo = null; FA.hidden = true; $('demo').setAttribute('aria-pressed', 'false'); $('demo').textContent = 'Lancer la main simulée'; sort() }
  $('demo').onclick = () => demo ? arrete() : demarre()
  for (const m in noms) $('m-' + m).querySelector('input').onchange = () => { methode = m; for (const a of albums) { a.deb = 0; pose(a, '') } $('cadre').dataset.m = m; lance() }
  $('oublie').onclick = () => { R.w.set(POIDS); appris = 0; delta.fill(1); lueur = 1; raz(); $('demo').focus({ preventScroll: true }); lance() }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (demo) { demo.g = null; demo.att = performance.now() + 600 } sort() } else lance() })

  let cols = 6, vuUne = false
  const mesureTout = (l, h, un) => {
    L = l; H = h; D = Math.min(2, devicePixelRatio || 1); TR.width = l * D; TR.height = h * D; const z = Z.getBoundingClientRect(), v = albums.filter(a => a.b.offsetWidth); n = v.length; C = v.map(a => { const r = a.k.getBoundingClientRect(); return { x: r.left - z.left + r.width / 2, y: r.top - z.top + r.height / 2, s: r.width } }); cols = C.filter(c => Math.abs(c.y - C[0].y) < 4).length; if (joue >= n) joue = -1; if (demo) demo.g = null; efface()
    if (un) { raz(); albums.forEach(a => pochette(a.k, a.i)); document.fonts?.ready.then(() => { albums.forEach(a => pochette(a.k, a.i)); lance() }); if (!calme.matches) new IntersectionObserver(([q], o) => { if (q.isIntersecting && !vuUne) { vuUne = true; o.disconnect(); setTimeout(() => { if (!source) demarre() }, 700) } }, { threshold: .35 }).observe(Z) } lance()
  }
  surTaille(Z, mesureTout); surTaille(RX.parentElement, (l, h) => { RL = l; RH = h; const d = Math.min(2, devicePixelRatio || 1); RX.width = l * d; RX.height = h * d; dispose(); if (joue >= 0) onde(albums[joue]); lance() }); $('cadre').dataset.m = methode
  globalThis.PENSE = { get P() { return P }, get C() { return C }, get totaux() { return totaux }, get appris() { return appris }, get demo() { return !!demo }, get joue() { return joue }, get etats() { return albums.map(a => a.etat) }, get w() { return R.w }, arrete, demarre }
}
