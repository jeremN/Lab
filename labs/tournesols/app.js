'use strict'
{ /* Tournesols, en plein écran : le vrai soleil du jour, et un champ qui le suit. */
  const { TAU, F, FL, FE, choisit, peint, petale, lum } = FLEURS, { soleil, lune, jour, heure, regard, lisse, moment } = SOLEIL
  const S = $('scene'), C = $('champ'), cc = C.getContext('2d'), K = $('ciel'), ck = K.getContext('2d'), loin = document.createElement('canvas'), cl = loin.getContext('2d'), LIEU = SOLEIL.lieu(), SUD = LIEU.lat < 0, barre = $('barre'), regle = $('regle')
  let L = 0, H = 0, D = 1, s = 1, W = 1600, X0 = 0, R0 = 60, fl = [], prets = false, t = 0, av = 0, rq = 0, sale = true, cielSale = true, FC = {}
  /* ---- l'heure : celle de l'appareil, sauf si on tire le soleil ou la règle ---- */
  let minutes = 0, direct = true, joue = false, retour = null, base = new Date(), J = jour(base, LIEU), P = null, Q = null
  const maintenant = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60 }, dateDe = m => new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, Math.round(m * 60))
  const cale = () => { const d = new Date(); if (d.getDate() !== base.getDate()) { base = d; J = jour(base, LIEU); trace() } P = soleil(dateDe(minutes), LIEU); Q = lune(dateDe(minutes), LIEU); cielSale = true; ecran() }
  /* Du ciel à l'écran : l'heure donne la place de gauche à droite (à l'envers dans l'hémisphère sud, où l'on regarde le nord), la hauteur donne la hauteur */
  const ligne = x => 516 - 92 * Math.pow(Math.min(1.25, Math.abs((x - 800) / (W / 2))), 2.3), enX = p => (p - X0) / s, enY = p => (p - H + 1000 * s) / s, DEMI = () => L * .5 * (L < 700 ? .84 : .9)
  const place = p => { const x = L / 2 + (SUD ? -1 : 1) * p.H / 130 * DEMI(), yh = H - (1000 - ligne(enX(borne(x, 0, L)))) * s, haut = R0 * 1.5 + 34; return [x, p.el >= 0 ? yh - Math.max(40, yh - haut) * Math.pow(Math.min(1, Math.sin(p.el * Math.PI / 180) / .95), .8) : yh - p.el / 6 * R0 * 2] }

  /* ---- le champ : des rangs jusqu'à l'horizon, chaque fleur sur sa tige ---- */
  const seme = () => {
    W = L / s; const r = hasard(12), V = ['orange0', 'jaune0', 'orange1', 'miel0', 'jaune1', 'rouge0', 'miel1', 'rouge1'], vieux = new Map(fl.map(f => [f.id, f])); fl = []
    for (let R = 8, j = 0; R < 128; R *= 1.21, j++) {
      const pas = R * (1.5 + 1.5 * lisse(20, 95, R)), n = Math.ceil((W + 4 * R) / pas)
      for (let i = 0; i <= n; i++) { const x = 800 - W / 2 - 2 * R + (i + (j % 2) * .5) * pas + (r() - .5) * pas * .34, q = r(), g = R * (.86 + .3 * r()), leve = R > 30 ? (r() - .42) * R * 1.5 : (r() - .5) * R * .6; fl.push({ id: j + ':' + i, x, y: ligne(x) + (R - 8) * 1.75 - leve, R: g, rg: j, k: V[r() * 8 | 0], h: R < 27 ? g * (4.6 + r()) : 1020 - (ligne(x) + (R - 8) * 1.75 - leve), a: r() * TAU, ph: r() * TAU, o: r(), pl: (r() - .5) * .9, loin: R < 27, fond: R < 46, fe: Array.from({ length: R > 26 ? 3 : 1 }, () => [r(), r() * 5 | 0, r()]) }) }
    }
    for (const [u, y, R, k] of [[-.44, 392, 60, 'orange0'], [-.335, 452, 48, 'rouge0'], [.36, 440, 50, 'miel1'], [.455, 380, 62, 'orange1']]) { const x = 800 + u * W, m = W < 900 ? .72 : 1; fl.push({ id: 'b' + u, x, y: y + (W < 900 ? 50 : 0), R: R * m, rg: 10.5, k, h: 700, a: r() * TAU, ph: r() * TAU, o: r(), pl: (r() - .5) * .6, fe: Array.from({ length: 5 }, () => [r(), r() * 5 | 0, r()]) }) }
    /* la mauve, seule de sa couleur, se tient devant et rien ne la cache */
    const m = { id: 'mauve', x: 800 + W * .06, y: 712, R: 112, rg: 99, k: 'mauve0', h: 560, a: 1.1, ph: 2, o: .4, pl: .3, fe: [[.2, 1, .5], [.5, 2, .4], [.3, 4, .6]] }; fl = fl.filter(f => !(f.R > 40 && Math.hypot(f.x - m.x, f.y - m.y) < m.R + f.R * .55)); fl.push(m)
    fl = fl.filter(f => f.x > 800 - W / 2 - f.R * 2.6 && f.x < 800 + W / 2 + f.R * 2.6).sort((a, b) => a.rg - b.rg || a.x - b.x); for (const f of fl) { const v = vieux.get(f.id), n = v ? v.n : [SUD ? .6 : -.6, .1, .7]; Object.assign(f, { n: [...n], w: [0, 0], de: -1, tour: -1, vu: [9, 9] }) } sale = true
  }
  /* La tige part du sol, monte, puis se courbe derrière la tête : vers le soleil le jour, en crosse la nuit */
  const tige = (c, f, hx, hy, ba) => {
    const [nx, ny] = f.n, R = f.R, bx = f.x - f.pl * R, by = f.y + f.h, ex = hx - nx * R * .22, ey = hy - ny * R * .22, k = Math.min(1.5, 1.05 + Math.max(0, ny) * .9) * R, a = [bx, by], b = [bx + f.pl * R * .5, by - f.h * .55], d = [ex - nx * k + ba * R, ey - ny * k + R * .35 * (1 - Math.max(0, ny))], e = [ex, ey], B = q => { const u = 1 - q; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * q * b[i] + 3 * u * q * q * d[i] + q * q * q * e[i]) }
    const trait = (dx, w, coul, tr) => { c.strokeStyle = coul; c.lineWidth = w; c.setLineDash(tr || []); c.beginPath(); c.moveTo(a[0] + dx, a[1]); c.bezierCurveTo(b[0] + dx, b[1], d[0] + dx, d[1], e[0] + dx * .5, e[1]); c.stroke() }
    c.lineCap = 'round'; const w = Math.max(1.6, R * .17); if (R > 26) { trait(w * .16, w * 1.18, '#134a40'); trait(0, w, R > 62 ? '#3a9d5e' : '#2a7f55') } else trait(0, w, '#2b7d57')
    if (R > 26) { trait(-w * .24, w * .2, R > 62 ? '#8fd0a0' : '#5fae83', [R * .16, R * .09, R * .05, R * .12]); trait(w * .22, w * .22, '#17594f', [R * .2, R * .14]); c.setLineDash([]) }
    f.fe.forEach(([o, i, l], q) => { const u = .2 + .42 * (q + .5 * o) / f.fe.length, [x, y] = B(u), G = q % 2 ? 1 : -1, T = R * (R > 26 ? .82 - .3 * u : 1.1 - .5 * u) * (.85 + .3 * l), im = choisit(FE[i], T * 2 * s * D); c.save(); c.translate(x, y); if (G < 0) c.scale(-1, 1); c.rotate(-.62 + .7 * o + ba * 1.6 * (q % 2 ? 1 : -1)); c.drawImage(im, -T * .1, -T, T * 2, T * 2); c.restore() })
  }
  const fleur = (c, f) => {
    const R = f.R, [nx, ny, nz] = f.n, d = R * 2 * s * D, A = FL[f.k], vent = calme.matches || f.fond ? 0 : Math.sin(t * .9 + f.ph * .35 + f.x * .005) * .03 + Math.sin(t * 2.1 + f.ph) * .008, hx = f.x + vent * f.h * .32 + nx * R * .5, hy = f.y + ny * R * .42
    tige(c, f, hx, hy, vent); c.save(); c.translate(hx, hy)
    let q = f.tour >= 0 ? Math.cos(TAU * (f.tour * f.tour * (3 - 2 * f.tour))) : 1; const dos = q < 0; q = Math.max(.04, Math.abs(q)); const phi = Math.atan2(ny, nx), z = Math.max(.42, nz)
    const pose = (im, dx, dy, e, r2) => { c.save(); c.translate(dx, dy); c.scale(q, 1); c.rotate(phi); c.scale(e, 1); c.rotate(f.a + vent - phi); c.drawImage(im, -r2, -r2, r2 * 2, r2 * 2); c.restore() }
    if (dos) pose(choisit(A.d, d), 0, 0, z, R)
    else if (f.loin) pose(choisit(FC[f.k], d), 0, 0, z, R)
    else { const i = 1 - z; if (i > .1) pose(choisit(A.d, d), -nx * R * .16, -ny * R * .16, z, R * .97); pose(choisit(A.f, d), 0, 0, z, R); pose(choisit(A.c, d), nx * R * .1, ny * R * .1, z + i * .22, R) }
    c.restore()
  }
  const repere = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, C.width, C.height); c.setTransform(D * s, 0, 0, D * s, X0 * D, (H - 1000 * s) * D) }
  const dessine = () => {
    if (!L || !prets) return; const a = 800 - W / 2, b = 800 + W / 2
    if (sale) { repere(cl); const g = cl.createLinearGradient(0, 480, 0, 1000); g.addColorStop(0, '#2d7a60'); g.addColorStop(.4, '#1d5b55'); g.addColorStop(1, '#12413f'); cl.fillStyle = g; cl.beginPath(); cl.moveTo(a - 5, 1002); for (let x = a - 5; x <= b + 20; x += 20) cl.lineTo(x, ligne(x) + 4); cl.lineTo(b + 20, 1002); cl.fill(); for (const f of fl) if (f.fond) { fleur(cl, f); f.vu = [f.n[0], f.n[1]] } sale = false }
    repere(cc); cc.setTransform(1, 0, 0, 1, 0, 0); cc.drawImage(loin, 0, 0); cc.setTransform(D * s, 0, 0, D * s, X0 * D, (H - 1000 * s) * D); for (const f of fl) if (!f.fond) fleur(cc, f)
    /* la lumière : chaude du côté du soleil quand il est bas, fraîche de l'autre */
    const [sx, sy] = place(P), bas = lisse(-5, 1, P.el) * (1 - lisse(9, 30, P.el)); cc.setTransform(D, 0, 0, D, 0, 0); if (bas > .02) { cc.globalCompositeOperation = 'source-atop'; const g = cc.createRadialGradient(sx, sy, 0, sx, sy, Math.hypot(L, H) * .95); g.addColorStop(0, `rgba(255,190,96,${.36 * bas})`); g.addColorStop(.45, `rgba(240,110,60,${.2 * bas})`); g.addColorStop(1, `rgba(44,38,96,${.34 * bas})`); cc.fillStyle = g; cc.fillRect(0, 0, L, H); cc.globalCompositeOperation = 'source-over' }
    const nuit = 1 - lisse(-9, 2, P.el); if (nuit > .02) { cc.globalCompositeOperation = 'source-atop'; cc.fillStyle = `rgba(38,52,128,${.36 * nuit})`; cc.fillRect(0, 0, L, H); cc.globalCompositeOperation = 'source-over' }
  }

  /* ---- le ciel ---- */
  const CIEL = [[-16, '#0c1533', '#22315f'], [-8, '#18265a', '#54508c'], [-2.5, '#41579a', '#f0936a'], [3, '#79aecb', '#ffc98a'], [11, '#9dd2de', '#dcecd8'], [28, '#a6d8e3', '#c2e5ea']], hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), entre = (a, b, k) => hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * k)), rgb = (a, o = 1) => `rgba(${a.join()},${o})`
  const couleurs = el => { let i = 0; while (i < CIEL.length - 2 && el > CIEL[i + 1][0]) i++; const k = borne((el - CIEL[i][0]) / (CIEL[i + 1][0] - CIEL[i][0]), 0, 1); return [1, 2].map(q => entre(CIEL[i][q], CIEL[i + 1][q], k)) }
  const ETOILES = (r => Array.from({ length: 130 }, () => [r(), r() ** 1.3 * .72, r(), r()]))(hasard(4))
  const ciel = () => {
    cielSale = false; const [h, b] = couleurs(P.el), [x, y] = place(P), nuit = 1 - lisse(-13, -3, P.el), jr = lisse(-6, 2, P.el), l = K.width, u = l / L, ht = K.height; ck.setTransform(1, 0, 0, 1, 0, 0); let g = ck.createLinearGradient(0, 0, 0, (H - (1000 - ligne(800)) * s) * u); g.addColorStop(0, rgb(h)); g.addColorStop(1, rgb(b)); ck.fillStyle = g; ck.fillRect(0, 0, l, ht); ck.scale(u, u)
    if (jr > 0) { const ch = P.el < 9 ? [255, 214, 140] : [255, 250, 226], r = R0 * 5.4; g = ck.createRadialGradient(x, y, R0 * .6, x, y, r); g.addColorStop(0, rgb(ch, .78 * jr)); g.addColorStop(1, rgb(ch, 0)); ck.fillStyle = g; ck.fillRect(0, 0, L, H)
      const al = hasard(9); ck.lineCap = 'round'; for (let i = 0; i < 26; i++) { const q = R0 * (1.75 + i * .62); ck.strokeStyle = rgb(i % 3 ? ch : [255, 255, 255], (.34 - i * .011) * jr); ck.lineWidth = 1.5 + al() * 2.2; ck.setLineDash([12 + al() * 46, 16 + al() * 60, 4 + al() * 18, 20 + al() * 40]); ck.lineDashOffset = al() * 200; ck.beginPath(); ck.arc(x, y, q, 0, TAU); ck.stroke() } ck.setLineDash([]) }
    if (nuit > 0) { ck.lineCap = 'round'; for (const [a, c, d, e] of ETOILES) { ck.strokeStyle = d < .2 ? rgb([255, 217, 140], nuit * .9) : rgb([240, 238, 255], nuit * (.35 + .6 * e)); ck.lineWidth = 1 + 1.6 * e; const X = a * L, Y = c * H; ck.beginPath(); ck.moveTo(X, Y); ck.lineTo(X + 1 + e * 2, Y + (d - .5) * 2); ck.stroke() } }
  }
  /* Le soleil et la lune sont peints comme les fleurs, puis seulement déplacés */
  const astres = () => {
    const met = (id, m) => { const k = $(id); k.width = k.height = 512; k.getContext('2d').drawImage(m[0], 0, 0, 512, 512) }, disque = (x, r, R, coul, n, cl2, fo) => { x.beginPath(); for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, q = R * (1 + (r() - .5) * .025); x.lineTo(Math.cos(a) * q, Math.sin(a) * q) } x.closePath(); x.fillStyle = coul; x.fill(); x.save(); x.clip(); x.lineCap = 'round'; for (let i = 0; i < n; i++) { const q = R * Math.sqrt(r()), a = r() * TAU, e = .12 + .5 * r(); x.strokeStyle = r() < .55 ? cl2 : fo; x.globalAlpha = .3 + .5 * r(); x.lineWidth = 2 + 4 * r(); x.setLineDash([6 + 20 * r(), 3 + 9 * r()]); x.beginPath(); x.arc(0, 0, q, a, a + e); x.stroke() } x.restore() }
    for (const [id, a, b, coul, cl2, fo] of [['rayons', '#ffb52e', '#ffd25e', '#ffd451', '#fff0b0', '#ffab1c'], ['braise', '#ff7d3a', '#f4553a', '#ff8a4a', '#ffc98a', '#e8502c']]) { met(id, peint(x => { const r = hasard(21); for (let i = 0; i < 28; i++) petale(x, r, i / 28 * TAU + (r() - .5) * .06, F * .5, F * (i % 2 ? .3 : .46) * (.92 + .14 * r()), F * (i % 2 ? .034 : .05), i % 2 ? b : a, { traits: 8 }) })); met(id + '2', peint(x => disque(x, hasard(3), F * .455, coul, 230, cl2, fo))) }
    met('lune', peint(x => { const R = F * .62, r = hasard(8), e = Q.age * TAU; x.save(); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fillStyle = '#ffffff12'; x.fill(); x.beginPath(); const d = (SUD ? -1 : 1) * (Q.age < .5 ? 1 : -1); x.arc(0, 0, R, -Math.PI / 2, Math.PI / 2, d < 0); x.ellipse(0, 0, Math.abs(Math.cos(e)) * R, R, 0, Math.PI / 2, -Math.PI / 2, Math.cos(e) > 0 === d > 0); x.closePath(); x.clip(); disque(x, r, R, '#f3ead2', 170, '#fffaf0', '#cdbfa6'); x.fillStyle = '#c9bda63d'; for (const [a, b, q] of [[-.3, -.25, .2], [.22, .1, .27], [-.12, .42, .14], [.35, -.4, .1]]) { x.beginPath(); x.arc(a * R, b * R, q * R, 0, TAU); x.fill() } x.restore() }))
  }
  let titreDit = '', titreFin = 0
  const TI = $('titre'), titre = x => { clearTimeout(titreFin); if (x !== titreDit) { titreDit = x; TI.textContent = ''; x.split(' ').forEach((m, i) => { const e = document.createElement('span'); e.textContent = m; e.style.transitionDelay = i * 70 + 'ms'; TI.append(i ? ' ' : '', e) }); const a = P.el > -5 ? place(P) : Q.el > 0 ? place(Q) : [-999, 0], h = Math.max(L < 700 && H > 480 ? 74 : H < 480 ? 12 : 40, H * .06), ht = TI.offsetHeight; TI.style.textAlign = ''; const gene = Math.abs(a[0] - L / 2) < TI.lastChild.offsetLeft + TI.lastChild.offsetWidth - TI.clientWidth / 2 + R0 * 1.4 && a[1] - R0 * 1.5 < h + ht; if (gene && L > H * 1.5) TI.style.textAlign = a[0] > L / 2 ? 'left' : 'right'; TI.style.top = (gene && L <= H * 1.5 && a[1] + R0 * 1.7 + ht < H * .5 ? a[1] + R0 * 1.7 : h) + 'px'; TI.offsetWidth } TI.classList.add('la'); titreFin = setTimeout(() => TI.classList.remove('la'), 4200) }
  /* Ce qui se pose sur l'écran à chaque changement d'heure */
  const ecran = () => {
    if (!L) return; const [x, y] = place(P), A = $('astre'), B = $('lune'), [mx, my] = place(Q), nuit = 1 - lisse(-9, 2, P.el); A.style.transform = `translate(${x - R0 * 2.2}px,${y - R0 * 2.2}px)`; A.style.width = A.style.height = R0 * 4.4 + 'px'; A.style.visibility = P.el < -9 ? 'hidden' : 'visible'; A.style.setProperty('--b', 1 - lisse(0, 9, P.el)); B.style.transform = `translate(${mx - R0 * 1.4}px,${my - R0 * 1.4}px)`; B.style.width = B.style.height = R0 * 2.8 + 'px'; B.style.opacity = Q.el < -7 ? 0 : .28 + .72 * nuit; S.dataset.nuit = P.el < -3 ? 1 : 0
    C.style.filter = nuit > .01 ? `brightness(${(1 - .4 * nuit).toFixed(3)})` : ''; $('lucioles').style.opacity = lisse(-4, -9, P.el) || (P.el < -9 ? 1 : 0)
    const m = Math.round((minutes % 1440 + 1440) % 1440) % 1440, h = heure(m); if (barre.dataset.m !== String(m)) { barre.dataset.m = m; $('heure').textContent = h; if (document.activeElement !== regle || direct || joue) regle.value = m; regle.setAttribute('aria-valuetext', h + (P.el > 0 ? ', soleil levé' : ', soleil couché')) } const q = moment(P.el, P.H); if (q !== titreDit && prets) titre(q)
  }
  const trace = () => { const a = v => (v / 1440 * 100).toFixed(2) + '%'; regle.style.setProperty('--l', J.toujours === 'nuit' ? '50%' : J.toujours ? '0%' : a(J.lever)); regle.style.setProperty('--c', J.toujours === 'nuit' ? '50%' : J.toujours ? '100%' : a(J.coucher)); $('ou').textContent = (LIEU.nom ? LIEU.nom + ', ' : '') + (J.toujours === 'jour' ? 'le soleil ne se couche pas' : J.toujours ? 'le soleil ne se lève pas' : `lever ${heure(J.lever)}, coucher ${heure(J.coucher)}`) }
  const etat = () => { $('direct').hidden = direct; $('jouer').setAttribute('aria-pressed', String(joue)); $('jouer').textContent = joue ? 'Pause' : 'Voir la journée'; barre.dataset.direct = +direct }
  const va = m => { direct = false; retour = null; minutes = (m % 1440 + 1440) % 1440; cale(); etat(); lance() }

  /* ---- le temps qui passe ---- */
  const pas = n => {
    rq = 0; if (document.hidden) { av = 0; return } const brut = av ? (n - av) / 1e3 : .016; if (direct && !vif && brut < .031 && !calme.matches) { rq = requestAnimationFrame(pas); return } av = n; const dt = Math.min(.05, brut); t += dt
    if (joue) { minutes += dt * 1440 / 36; if (minutes >= 1440) minutes -= 1440; cale() } else if (retour) { retour.t = Math.min(1, retour.t + dt / 1.5); minutes = retour.a + (retour.b - retour.a) * retour.t * retour.t * (3 - 2 * retour.t); if (retour.t === 1 || calme.matches) { retour = null; direct = true; minutes = maintenant(); etat() } cale() } else if (direct && n - vuA > 5e3) { vuA = n; minutes = maintenant(); cale() }
    const [px, py] = place(P), sx = enX(px), sy = enY(py); let bouge = 0; vif = joue || !!retour
    for (const f of fl) {
      const c = regard(f.x, f.y, sx, sy, P.el, P.H, J.H0, SUD), e = f.n, k = 9 + 9 * f.o, a = 5.2 + 2 * f.o; if (calme.matches) { e[0] = c[0]; e[1] = c[1] } else for (let i = 0; i < 2; i++) { f.w[i] += ((c[i] - e[i]) * k - f.w[i] * a) * dt; e[i] += f.w[i] * dt } e[2] = Math.sqrt(Math.max(.08, 1 - e[0] * e[0] - e[1] * e[1])); if (Math.abs(f.w[0]) + Math.abs(f.w[1]) > .02) vif = true
      if (f.de >= 0) { f.de -= dt; vif = true; if (f.de < 0) f.tour = 0 } if (f.tour >= 0) { f.tour += dt / 1.15; vif = true; if (f.fond) sale = true; if (f.tour >= 1) f.tour = -1 } if (f.fond) bouge = Math.max(bouge, Math.abs(e[0] - f.vu[0]) + Math.abs(e[1] - f.vu[1]))
    }
    if (bouge > (joue ? .05 : .02)) sale = true; if (cielSale) ciel(); dessine(); if (!calme.matches || joue || retour) rq = requestAnimationFrame(pas)
  }
  let vif = true, vuA = -1e9; const lance = () => { if (!rq && L && prets) rq = requestAnimationFrame(pas) }
  /* Toucher une fleur : elle fait un tour sur elle-même et entraîne le champ */
  const vague = (x, y) => { if (calme.matches) return; for (const f of fl) if (f.tour < 0) f.de = Math.hypot(f.x - x, (f.y - y) * 1.5) / 1000 + f.o * .09; lance() }

  /* ---- les gestes ---- */
  let tire = false, x0 = 0, dort; const eveille = () => { barre.classList.remove('dort'); $('retour').classList.remove('dort'); clearTimeout(dort); dort = setTimeout(() => { if (joue || barre.contains(document.activeElement) && document.activeElement.matches(':focus-visible') || barre.matches(':hover')) return eveille(); barre.classList.add('dort'); $('retour').classList.add('dort') }, 6500) }
  const pres = e => { if (!L || !P) return false; const [x, y] = place(P); return P.el > -5 && Math.hypot(e.clientX - x, e.clientY - y) < R0 * 1.5 }
  S.addEventListener('pointermove', e => { eveille(); if (tire) { joue = false; const x = e.clientX - x0; va(J.midi + (SUD ? -1 : 1) * borne((x - L / 2) / DEMI() * 130, -179, 179) * 4) } else S.style.cursor = pres(e) ? 'grab' : '' })
  S.addEventListener('pointerdown', e => { eveille(); if (e.target.closest('#barre,#retour')) return; if (pres(e)) { tire = true; x0 = e.clientX - place(P)[0]; S.setPointerCapture(e.pointerId); S.style.cursor = 'grabbing'; e.preventDefault(); return } let q = null; const x = enX(e.clientX), y = enY(e.clientY); for (const f of fl) if (Math.hypot(f.x - x, f.y - y) < f.R * .9) q = f; if (q) vague(q.x, q.y) })
  const lache = () => { tire = false; S.style.cursor = '' }; S.addEventListener('pointerup', lache); S.addEventListener('pointercancel', lache); addEventListener('keydown', eveille); addEventListener('focusin', eveille)
  regle.oninput = () => { joue = false; va(+regle.value) }; $('jouer').onclick = () => { joue = !joue; if (joue) { direct = false; retour = null } etat(); av = 0; lance() }
  $('direct').onclick = () => { joue = false; const b = maintenant(); let a = minutes; if (a - b > 720) a -= 1440; else if (b - a > 720) a += 1440; retour = { a, b, t: 0 }; etat(); $('jouer').focus({ preventScroll: true }); lance() }
  const grand = $('grand'); if (!document.documentElement.requestFullscreen) grand.hidden = true; else { grand.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); document.addEventListener('fullscreenchange', () => { const p = !!document.fullscreenElement; grand.setAttribute('aria-pressed', String(p)); grand.setAttribute('aria-label', p ? 'Quitter le plein écran' : 'Plein écran') }) }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { vuA = -1e9; av = 0; lance() } }); if (calme.matches) setInterval(() => { if (direct) { vuA = -1e9; lance() } }, 2e4)

  const h = /^(\d{1,2})[:h](\d{2})$/.exec(new URLSearchParams(location.search).get('heure') || ''); minutes = maintenant(); if (h && +h[1] < 24 && +h[2] < 60) { minutes = +h[1] * 60 + +h[2]; direct = false }
  trace(); etat()
  surTaille(S, (l, ht, un) => {
    L = l; H = ht; D = Math.min(2, devicePixelRatio || 1, Math.sqrt(5.2e6 / (l * ht))); s = Math.min(Math.max(l / 1600, ht * .0009), ht * .00125); X0 = l / 2 - 800 * s; R0 = borne(Math.min(l, ht) * .082, 34, 84); C.width = loin.width = Math.round(l * D); C.height = loin.height = Math.round(ht * D); K.width = Math.round(l * Math.min(D, 1.25)); K.height = Math.round(ht * Math.min(D, 1.25))
    if (!prets) { FLEURS.peins(); for (const k in FL) FC[k] = peint(x => { x.drawImage(FL[k].f[0], -F, -F); x.drawImage(FL[k].c[0], -F, -F) }) } cale(); if (!prets) astres(); prets = true; seme(); cale(); ciel(); dessine(); eveille(); if (un) S.dataset.pret = '1'; lance()
  })
  globalThis.CHAMP = { va, vague, place, get P() { return P }, get Q() { return Q }, get J() { return J }, get fl() { return fl }, get minutes() { return minutes }, get direct() { return direct }, LIEU }
}
