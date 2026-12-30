'use strict'
{
  const { ecart, arc, diagonale, bombe, Ressort, borne: B } = GEO, IMG = n => `../paysages/${n}.webp`, el = (t, c, o) => { const e = document.createElement(t); e.className = c || ''; if (o) o.append(e); return e }
  /* ---- une seule horloge pour les quatre galeries ---- */
  const actives = new Set(); let rq = 0, av = 0
  const tour = n => { rq = 0; const dt = av ? Math.min(.05, (n - av) / 1e3) : .016; av = n; for (const f of [...actives]) if (!f(dt)) actives.delete(f); if (actives.size) rq = requestAnimationFrame(tour); else av = 0 }
  const lance = f => { actives.add(f); if (!rq) rq = requestAnimationFrame(tour) }
  /* Un nombre dont chaque chiffre roule, et un texte qui en chasse un autre */
  const rouleau = (e, n) => { e.textContent = ''; const c = [...Array(n)].map((_, i) => { const x = el('span', 'ch', e), r = el('span', 'rl', x); for (let k = 0; k < 10; k++) el('i', '', r).textContent = k; r.style.transitionDelay = i * .06 + 's'; return r }); e.setAttribute('role', 'img'); return v => { e.setAttribute('aria-label', v); String(v).padStart(n, '0').split('').forEach((k, i) => { c[i].style.transform = `translateY(${-k * 10}%)` }) } }
  const chasse = e => { let la = null; return (t, s) => { const x = el('span', 'tx', e); x.textContent = t; if (la) { const o = la; o.setAttribute('aria-hidden', 'true'); if (calme.matches) o.remove(); else { o.animate([{ transform: 'none' }, { transform: `translateY(${-s * 102}%)` }], { duration: 420, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).onfinish = () => o.remove(); x.animate([{ transform: `translateY(${s * 102}%)` }, { transform: 'none' }], { duration: 620, delay: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }) } } la = x } }
  /* Glisser : le doigt défile la page à la verticale et la galerie à l'horizontale ; la souris fait les deux */
  const glisse = (z, r, pas, { max, axeY, choix, change, clic }) => {
    let t = null; const lis = e => ({ x: e.clientX, y: e.clientY })
    z.addEventListener('pointerdown', e => { if (e.button) return; touche(z); t = { ...lis(e), p: r.p, d: 0, q: r.p, m: performance.now(), v: 0, s: e.pointerType === 'mouse', el: e.target } })
    z.addEventListener('pointermove', e => { if (!t) return; const a = lis(e), dx = a.x - t.x, dy = a.y - t.y, d = axeY && t.s && Math.abs(dy) > Math.abs(dx) ? dy : dx; if (!t.g && Math.abs(d) < 6) return; if (!t.g) { t.g = 1; z.setPointerCapture(e.pointerId); z.classList.add('tenu') } t.d = Math.max(t.d, Math.abs(d)); let q = t.p - d / pas(); if (max) q = q < 0 ? q * .3 : q > max() ? max() + (q - max()) * .3 : q; const n = performance.now(); t.v = t.v * .6 + .4 * (q - t.q) / Math.max(4, n - t.m) * 1e3; t.q = q; t.m = n; r.c = q; r.vif = 1; change() })
    const fin = e => { if (!t) return; const o = t; t = null; z.classList.remove('tenu'); r.vif = 0; if (o.g) { const el = performance.now() - o.m > 90 ? 0 : o.v; let c = Math.round(o.q + B(el * .16, -1.4, 1.4)); if (c === Math.round(o.p) && o.d > 40 && e.type === 'pointerup') c += Math.sign(o.q - o.p); choix(max ? B(c, 0, max()) : c) } else if (e.type === 'pointerup') clic(o.el) }
    z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin)
  }
  /* Chaque galerie fait un pas toute seule quand on la découvre, sauf si on y a déjà touché */
  const vues = new Map(), touche = z => vues.set(z.closest('.g'), 1)
  const decouvre = (g, f) => { if (calme.matches) return; new IntersectionObserver((q, o) => { if (!q[0].isIntersecting) return; o.disconnect(); setTimeout(() => { if (!vues.get(g)) f() }, 1100 + 500 * [...document.querySelectorAll('.g')].indexOf(g)) }, { threshold: .6 }).observe(g); g.addEventListener('focusin', () => touche(g)); g.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') touche(g) }) }
  const photo = (o, n, c) => { const e = el('div', 'ph ' + (c || ''), o); e.style.backgroundImage = `url(${IMG(n)})`; return e }
  const API = globalThis.GALERIES = {}

  { /* ---- l'arc ---- */
    const L = [['voilier', 86, 'La grande baie', 'Par l’ancienne voie ferrée, puis retour au-dessus des falaises.'], ['vallee', 48, 'Les gorges vertes', 'Une montée courte à l’ombre, avec une fontaine au sommet.'], ['bivouac', 112, 'La nuit dehors', 'On part après dîner et on plante la tente avant minuit.'], ['sapins', 37, 'Le bois brumeux', 'De la terre souple, aucun bruit, à faire de bon matin.'], ['cimes', 64, 'Le col fermé', 'Douze lacets dans la neige, réservés aux jours sans vent.'], ['dunes', 95, 'Le cordon de sable', 'Tout plat, mais face au vent les trente derniers kilomètres.']]
    const g = $('g1'), z = $('arc'), r = new Ressort(0, 34), n = L.length, km = rouleau($('km'), 3), nom = chasse($('nom1')), dit = chasse($('dit1')); let W = 0, H = 0, la = 0
    const R = L.map((x, i) => { const e = photo(z, x[0], 'rond'); e.dataset.i = i; return e }), trait = $('trait')
    const dessine = () => { const k = Math.min(H, W * .98), Ry = .53 * k, cx = W * (W < 480 ? .66 : .755), cy = H * (W < 480 ? .43 : .52); R.forEach((e, i) => { const a = arc(ecart(i, r.p, n), .53 * k, Ry); e.style.opacity = B((a.t - 1.2) / 2, 0, 1); e.style.width = e.style.height = a.t + 'px'; e.style.transform = `translate(${cx + a.x - a.t / 2}px,${cy + a.y - a.t / 2}px)`; e.style.backgroundColor = '#111'; e.style.zIndex = Math.round(a.t) }); trait.setAttribute('d', `M${cx + Ry} ${cy - Ry}A${Ry} ${Ry} 0 0 0 ${cx + Ry} ${cy + Ry}`) }
    const pas = dt => { if (r.vif) { r.v = 0; r.p += (r.c - r.p) * (1 - Math.exp(-dt * 26)) } else r.avance(dt); dessine(); return r.vif ? Math.abs(r.c - r.p) > 1e-3 : !r.calme }
    const va = c => { const s = Math.sign(c - la) || 1, a = ((la % n) + n) % n, m = ((c % n) + n) % n; r.c = c; la = c; if (m !== a) { km(L[m][1]); nom(L[m][2], s); dit(L[m][3], s) } if (calme.matches) r.pose(c); lance(pas) }
    km(L[0][1]); nom(L[0][2], 1); dit(L[0][3], 1); $('haut1').onclick = () => { touche(g); va(la - 1) }; $('bas1').onclick = () => { touche(g); va(la + 1) }
    glisse(z, r, () => Math.min(H, W) * .38, { axeY: 1, choix: va, change: () => lance(pas), clic: e => { if (e.dataset.i !== undefined) { const d = Math.round(ecart(+e.dataset.i, la, n)); va(la + (d || 1)) } } })
    surTaille(g, (w, h) => { W = w; H = h; trait.parentNode.setAttribute('viewBox', `0 0 ${w} ${h}`); dessine() }); decouvre(g, () => va(la + 1)); API.arc = { r, va, get i() { return ((la % n) + n) % n } }
  }
  { /* ---- la diagonale ---- */
    const L = [['dunes', 'Premier jour', 'Du sable jusqu’aux chevilles, et une seule source.'], ['sapins', 'Deuxième jour', 'La forêt commence d’un coup, on la traverse en silence.'], ['cimes', 'Troisième jour', 'Le col à midi, la neige tient encore à l’ombre.'], ['vallee', 'Quatrième jour', 'Mille mètres de descente, les freins sentent le chaud.'], ['voilier', 'Cinquième jour', 'La mer au bout de la route, et un bain avant dîner.']]
    const g = $('g2'), z = $('diag'), r = new Ressort(0, 30), n = L.length, num = rouleau($('jour'), 2), nom = chasse($('nom2')), dit = chasse($('dit2')); let W = 0, H = 0, la = 0, X = 0, Y = 0, l = 0, h = 0
    const R = L.map((x, i) => { const e = photo(z, x[0], 'cadre'); e.dataset.i = i; return e })
    const dessine = () => diagonale(r.p, n, l, h, X, 9).forEach((c, i) => { const s = R[i].style; s.visibility = c.l < 1 ? 'hidden' : ''; s.width = c.l + 'px'; s.height = c.h + 'px'; s.transform = `translate(${c.x}px,${Y + c.y}px)`; s.borderRadius = Math.min(8, c.l * .06) + 'px' })
    const pas = dt => { if (r.vif) { r.v = 0; r.p += (r.c - r.p) * (1 - Math.exp(-dt * 26)) } else r.avance(dt); dessine(); return r.vif ? Math.abs(r.c - r.p) > 1e-3 : !r.calme }
    const va = c => { c = B(c, 0, n - 1); const s = Math.sign(c - la) || 1; if (c !== la) { num(c + 1); nom(L[c][1], s); dit(L[c][2], s) } la = r.c = c; if (calme.matches) r.pose(c); z.setAttribute('aria-valuenow', c + 1); z.setAttribute('aria-valuetext', L[c][1]); lance(pas) }
    num(1); nom(L[0][1], 1); dit(L[0][2], 1)
    glisse(z, r, () => l * .8, { max: () => n - 1, choix: va, change: () => lance(pas), clic: e => { const i = e.dataset.i; if (i !== undefined) va(+i === la ? (la + 1) % n : +i) } })
    z.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); va(la + d) } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); va(e.key === 'Home' ? 0 : n - 1) } })
    surTaille(g, (w, k) => { W = w; H = k; const t = w < 480; h = t ? k * .53 : k * .64; l = Math.min(h * .75, w * .56); h = l / .75; X = t ? w * .22 : w * .358; Y = t ? 92 : k - h - 14; g.style.setProperty('--x', X + 'px'); g.style.setProperty('--x2', X + l + 10 + 'px'); g.style.setProperty('--y', Y + 'px'); dessine() }); decouvre(g, () => va(la + 1)); API.diagonale = { r, va, get i() { return la } }
  }
  { /* ---- les colonnes ---- */
    const L = [['dunes', 'Les crêtes'], ['cimes', 'Le refuge'], ['bivouac', 'Les nuits'], ['mer', 'La mer']], g = $('g3'), z = $('cols'), titre = $('titre3').innerHTML; let ici = -1, dx = 1, px = null, W = 0
    const C = L.map(([im, t], i) => { const b = el('button', 'col', z); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); const a = el('span', 'lb', b); a.textContent = t; const v = el('span', 'vo', b); v.setAttribute('aria-hidden', 'true'); const f = photo(v, im); el('span', 'lb', v).textContent = t; if (i === 2) el('span', 'titre clair', v).innerHTML = titre; return { b, v, f, g: new Ressort(0, 60), d: new Ressort(0, 60) } })
    const dessine = () => C.forEach(c => { const a = B(1 - c.g.p, 0, 1) * 100, b = B(1 - c.d.p, 0, 1) * 100; c.v.style.clipPath = `polygon(0 ${a}%,100% ${b}%,100% 100%,0 100%)`; c.v.style.visibility = a > 99.9 && b > 99.9 ? 'hidden' : ''; c.f.style.transform = `scale(${1.18 - .09 * (c.g.p + c.d.p)})` })
    const pas = dt => { let k = true; for (const c of C) { c.g.avance(dt); c.d.avance(dt); k = k && c.g.calme && c.d.calme } dessine(); return !k }
    const ouvre = (i, s) => { if (i === ici) return; const o = C[ici], c = C[i]; if (o) { o.b.setAttribute('aria-pressed', 'false'); o[s > 0 ? 'd' : 'g'].k = 95; o[s > 0 ? 'g' : 'd'].k = 26; o.g.c = o.d.c = 0 } if (c) { c.b.setAttribute('aria-pressed', 'true'); c[s > 0 ? 'g' : 'd'].k = 95; c[s > 0 ? 'd' : 'g'].k = 26; c.g.c = c.d.c = 1 } ici = i; if (calme.matches) for (const k of C) { k.g.pose(k.g.c); k.d.pose(k.d.c) } lance(pas) }
    const suit = e => { const q = z.getBoundingClientRect(), x = e.clientX - q.left; if (px !== null && Math.abs(x - px) > .5) dx = Math.sign(x - px); px = x; ouvre(B(Math.floor(x / q.width * 4), 0, 3), dx) }
    let tap = -1; z.addEventListener('pointerdown', e => { touche(z); tap = e.pointerType === 'mouse' ? -1 : ici; if (tap >= 0) px = null; suit(e) }); z.addEventListener('pointermove', suit); z.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { ouvre(-1, dx); px = null } })
    C.forEach((c, i) => { c.b.addEventListener('focus', () => { if (c.b.matches(':focus-visible')) ouvre(i, i >= ici ? 1 : -1) }); c.b.addEventListener('click', e => { if (e.detail === 0) ouvre(i === ici ? -1 : i, 1); else if (tap === i) { ouvre(-1, 1); tap = -1 } }) })
    dessine(); decouvre(g, () => ouvre(2, 1)); API.colonnes = { C, ouvre, get i() { return ici } }
  }
  { /* ---- la bande à masques ---- */
    const L = [['bivouac', 'Dernière lueur'], ['cimes', 'Face nord'], ['voilier', 'Plein large'], ['vallee', 'Fond de vallée'], ['sapins', 'Sous les sapins'], ['mer', 'Après la pluie']], g = $('g4'), z = $('bande'), r = new Ressort(1, 30), n = L.length, num = rouleau($('num4'), 2), nom = chasse($('nom4')); let W = 0, H = 0, la = 1, l = 0, h = 0, m = 0, pz = 0, e_ = 0
    const R = L.map((x, i) => { const e = photo(z, x[0], 'masque'); e.dataset.i = i; return e })
    const dessine = () => { const t = l + pz, p = bombe(l + 2 * m, h + 2 * m, m, Math.min(14, l * .07), e_); R.forEach((e, i) => { const d = ecart(i, r.p, n), x = W / 2 + d * t - l / 2 - m, dehors = Math.abs(d * t) > W / 2 + l; e.style.visibility = dehors ? 'hidden' : ''; if (dehors) return; e.style.transform = `translate(${x}px,${H * .455 - h / 2 - m}px)`; e.style.clipPath = `path("${p}")` }) }
    const taille = () => R.forEach(e => { e.style.width = l + 2 * m + 'px'; e.style.height = h + 2 * m + 'px' })
    const pas = dt => { const a = r.p; if (r.vif) { r.v = 0; r.p += (r.c - r.p) * (1 - Math.exp(-dt * 26)) } else r.avance(dt); const v = Math.abs(r.p - a) / dt; e_ += (Math.min(1, v * .30) * h * .042 - e_) * (1 - Math.exp(-dt * 13)); if (e_ < .05 && v < .01) e_ = 0; dessine(); return !(e_ === 0 && (r.vif ? Math.abs(r.c - r.p) < 1e-3 : r.calme)) }
    const va = c => { const s = Math.sign(c - la) || 1, a = ((la % n) + n) % n, k = ((c % n) + n) % n; la = r.c = c; if (k !== a) { num(k + 1); nom(L[k][1], s) } if (calme.matches) r.pose(c); lance(pas) }
    num(2); nom(L[1][1], 1); $('av4').onclick = () => { touche(g); va(la - 1) }; $('ap4').onclick = () => { touche(g); va(la + 1) }
    glisse(z, r, () => l + pz, { choix: va, change: () => lance(pas), clic: e => { const i = e.dataset.i; if (i !== undefined) va(la + Math.round(ecart(+i, la, n))) } })
    surTaille(g, (w, k) => { W = w; H = k; h = k * .6; l = Math.min(h * .725, w * .62); h = l / .725; pz = l * .33; m = l * .1; taille(); dessine() }); decouvre(g, () => va(la + 1)); API.bande = { r, va, get i() { return ((la % n) + n) % n }, get e() { return e_ } }
  }
}
