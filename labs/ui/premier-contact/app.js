'use strict'
{
  const $ = i => document.getElementById(i), CALME = matchMedia('(prefers-reduced-motion:reduce)').matches, { QUESTIONS, DETAILS, dit, echo, avis, mail, net, resume } = FRANC
  const fen = $('fen'), vue = $('vue'), col = $('col'), pan = $('pan'), conv = $('conv'), carte = $('carte'), dans = $('dans'), pied2 = $('pied2'), compte = $('compte'), parcours = $('parcours'), lance = $('lance')
  const dors = ms => new Promise(r => setTimeout(r, CALME ? 0 : ms)), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e }, FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  const DOUX = 'cubic-bezier(.22,.9,.24,1)'
  let r = {}, etape = -1, tour = 0, ouvert = false   // tour : change dès qu'on ferme, reprend ou recommence, pour arrêter ce qui s'écrivait
  const joue = (e, k, o) => CALME ? null : e.animate(k, { easing: DOUX, fill: 'backwards', ...o })

  /* Ouvrir : la page se floute et glisse à gauche, son texte change, la colonne de droite se déplie */
  const ouvre = async (v, rend = true) => {
    if (ouvert === v) return; ouvert = v; const t = ++tour, y0 = parcours.getBoundingClientRect(), part = $(v ? 'accueil' : 'bio'), vient = $(v ? 'bio' : 'accueil')
    if (!CALME) { col.animate([{ filter: 'blur(0)', opacity: 1 }, { filter: 'blur(7px)', opacity: .25 }], { duration: 150, easing: 'ease-in' }); await dors(140) }
    fen.dataset.ouvert = +v; part.hidden = true; vient.hidden = false; col.scrollTop = 0; pan.inert = !v
    const y1 = parcours.getBoundingClientRect(); joue(parcours, [{ transform: `translateY(${Math.min(170, y0.top - y1.top)}px)`, filter: 'blur(5px)', opacity: .3 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 520 }); joue(vient, [{ filter: 'blur(8px)', opacity: 0 }, { filter: 'blur(0)', opacity: 1 }], { duration: 480 })
    if (fen.clientWidth < 760) col.inert = v
    lance.firstChild.textContent = etape > 0 || r.etat ? 'Reprendre' : 'Démarrer un projet'
    if (v) { if (etape < 0) await debute(tour); else { joue(carte, [{ transform: 'translateX(-30px)', filter: 'blur(6px)', opacity: 0 }, { transform: 'none', filter: 'blur(0)', opacity: 1 }], { duration: 480, delay: 90 }); if (!carte.childElementCount || carte.hidden) reprend() ; vise() } } else if (rend) lance.focus({ preventScroll: true })
  }
  /* Une phrase qui arrive mot à mot. Le lecteur d'écran, lui, la reçoit d'un coup. */
  const ecris = async (texte, classe, t) => {
    const p = el('p', 'parole ' + (classe || '')), v = el('span'); v.setAttribute('aria-hidden', 'true'); p.append(el('span', 'invisible', texte), v); const mots = texte.split(' ').map((m, i) => { const s = el('span', '', (i ? ' ' : '') + m); v.append(s); return s }); conv.append(p); bas()
    for (const m of mots) { if (t !== tour) { mots.forEach(x => x.classList.add('la')); return } m.classList.add('la'); await dors(/[.,:]$/.test(m.textContent) ? 130 : 46) }
  }
  const bas = () => { conv.scrollTo({ top: conv.scrollHeight, behavior: 'auto' }) }
  const bulle = cles => {   // le résumé de ce que la personne vient de répondre
    const b = el('div', 'recu'), d = el('dl'); b.dataset.cles = cles[0]; for (const c of cles) { d.append(el('dt', '', [...QUESTIONS, ...DETAILS].find(q => q.cle === c).q), el('dd', '', dit(c, r))) } const m = el('button', 'modif', 'Modifier'); m.type = 'button'; m.setAttribute('aria-label', 'Modifier ces réponses'); m.onclick = () => { ++tour; const k = [...conv.children].indexOf(b); [...conv.children].slice(k).forEach(e => e.remove()); etape = cles[0] === 'etat' ? 0 : 3; montre(0); vise() }; b.append(d, m); conv.append(b)
    const h = b.offsetHeight; joue(b, [{ opacity: 0, filter: 'blur(5px)', transform: 'translateY(26px)', marginBottom: -h + 'px' }, { opacity: 1, filter: 'blur(0)', transform: 'none', marginBottom: '0px' }], { duration: 520 }); suisBas(540); return dors(560)
  }
  const suisBas = ms => { const fin = performance.now() + ms, f = () => { bas(); if (performance.now() < fin) requestAnimationFrame(f) }; f() }

  /* La carte : ancrée en bas, elle ne grandit que vers le haut */
  const TOUTES = [...QUESTIONS, ...DETAILS]
  const vise = () => { if (carte.hidden) return; const f = carte.querySelector('input:not([hidden])') || carte.querySelector('.opt[aria-checked=true]') || carte.querySelector('.opt') || carte.querySelector('button'); f?.focus({ preventScroll: true }) }
  const montre = sens => {
    const q = TOUTES[etape], h0 = carte.hidden ? 0 : carte.offsetHeight, neuve = carte.hidden; carte.hidden = compte.hidden = false; dans.textContent = ''; pied2.textContent = ''; carte.dataset.q = q.cle
    const n = etape < 3 ? 3 : DETAILS.length, i = etape < 3 ? etape : etape - 3; compte.dataset.f = etape < 3 ? 'n' : 'r'; compte.querySelector('span').textContent = `${i + 1}/${n}`; compte.style.setProperty('--p', i / n); compte.setAttribute('aria-label', `Question ${i + 1} sur ${n}`); fen.style.setProperty('--av', (etape + 1) / 6)
    const h = el('h2', '', q.q); h.id = 'intitule'; dans.append(h)
    if (q.o) {
      const g = el('div', 'opts'); g.setAttribute('role', q.plusieurs ? 'group' : 'radiogroup'); g.setAttribute('aria-labelledby', 'intitule')
      q.o.forEach(([v, txt], k) => { const b = el('button', 'opt'); b.type = 'button'; b.value = v; b.setAttribute('role', q.plusieurs ? 'checkbox' : 'radio'); b.setAttribute('aria-checked', String(q.plusieurs ? (r[q.cle] || []).includes(v) : r[q.cle] === v)); b.innerHTML = `<i class="${q.plusieurs ? 'car' : 'rond'}">${q.plusieurs ? OK : ''}</i><span></span><b aria-hidden="true"><em>${k + 1}</em>${q.plusieurs ? '' : `<u>${FL}</u>`}</b>`; b.children[1].textContent = txt; b.onclick = () => choisit(q, v, b); g.append(b) }); dans.append(g)
      if (q.cle === 'cout' && r.cout === 'autre') ouvreAutre()
    } else {
      const f = el('input'); f.type = q.t; f.id = 'champ'; f.placeholder = q.p; f.autocomplete = q.auto; f.maxLength = q.t === 'email' ? 80 : 24; f.setAttribute('aria-labelledby', 'intitule'); f.value = r[q.cle] || ''; f.oninput = () => { f.removeAttribute('aria-invalid'); $('faute')?.remove(); maj() }; f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); suit() } }; dans.append(f)
    }
    if (i > 0) { const b = el('button', 'retour'); b.type = 'button'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 7l-5 5 5 5"/></svg>Revenir'; b.onclick = () => { etape--; montre(-1); vise() }; pied2.append(b) }
    if (q.plusieurs || !q.o) { const b = el('button', 'envoi'); b.type = 'button'; b.id = 'suivant'; b.setAttribute('aria-label', 'Continuer'); b.innerHTML = FL; b.onclick = suit; pied2.append(b) }
    pied2.hidden = !pied2.childElementCount; maj()
    const h1 = carte.offsetHeight; if (neuve) joue(carte, [{ opacity: 0, filter: 'blur(8px)', transform: 'translateX(-34px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 480 }); else if (h0 !== h1) joue(carte, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 340 }); if (!neuve) joue(dans, [{ opacity: .2, transform: `translateY(${sens * 7}px)` }, { opacity: 1, transform: 'none' }], { duration: 240 })
    voile(h1)
    if (etape === 0 || etape > 2) place(h1)   // pendant les trois questions, la phrase d'accueil ne bouge pas : la carte passe devant
  }
  const voile = h => conv.style.setProperty('--h', (carte.hidden ? 70 : (h || carte.offsetHeight) + (compte.hidden ? 66 : 96)) + 'px')   // la conversation s'efface en passant sous la carte
  const place = h => { voile(h); conv.style.paddingBottom = (carte.hidden ? 76 : (h || carte.offsetHeight) + 118) + 'px'; suisBas(CALME ? 0 : 420) }
  const maj = () => { const b = $('suivant'), q = TOUTES[etape]; if (b) b.disabled = q.plusieurs ? !(r[q.cle] || []).length : !net($('champ').value) }
  const ouvreAutre = () => { const b = dans.querySelector('.opt[value=autre]'); if ($('autre')) return $('autre').focus({ preventScroll: true }); const h0 = carte.offsetHeight, l = el('div', 'libre'), f = el('input'); f.id = 'autre'; f.maxLength = 60; f.placeholder = 'Dis-moi en quelques mots…'; f.setAttribute('aria-label', 'Autre chose : dis-moi en quelques mots'); f.value = r.autre || ''; const g = el('button', 'envoi'); g.type = 'button'; g.setAttribute('aria-label', 'Continuer'); g.innerHTML = FL; const m = () => { g.disabled = !net(f.value) }, va = () => { if (!net(f.value)) return; r.cout = 'autre'; r.autre = net(f.value); suit() }; m(); f.oninput = m; f.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); va() } }; g.onclick = va; l.append(f, g); b.after(l); b.setAttribute('aria-checked', 'true'); const h1 = carte.offsetHeight; voile(h1); joue(carte, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 300 }); f.focus({ preventScroll: true }) }
  const choisit = async (q, v, b) => {
    if (q.plusieurs) { let l = r[q.cle] || []; l = l.includes(v) ? l.filter(x => x !== v) : v === 'saispas' ? [v] : [...l.filter(x => x !== 'saispas'), v]; r[q.cle] = q.o.map(o => o[0]).filter(x => l.includes(x)); for (const o of b.parentNode.children) o.setAttribute('aria-checked', String(r[q.cle].includes(o.value))); return maj() }
    if (b.parentNode.dataset.pris) return; for (const o of b.parentNode.querySelectorAll('.opt')) o.setAttribute('aria-checked', String(o === b)); if (v === 'autre') return ouvreAutre()
    b.parentNode.dataset.pris = 1; r[q.cle] = v; const t = tour, e = etape; await dors(190); if (t === tour && e === etape) suit()
  }
  const suit = async () => {
    const q = TOUTES[etape], f = $('champ')
    if (f) { if (!net(f.value)) return; if (q.t === 'email' && !mail(f.value)) { f.setAttribute('aria-invalid', 'true'); if (!$('faute')) { const x = el('p', 'faute', 'Il manque un bout à cette adresse.'); x.id = 'faute'; x.setAttribute('role', 'alert'); f.after(x); f.setAttribute('aria-describedby', 'faute') } joue(f, [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 260 }); return f.focus() } r[q.cle] = net(f.value) }
    if (q.plusieurs && !(r[q.cle] || []).length) return
    if (etape === 2) return envoie(); if (etape === 5) return conclut(); etape++; montre(1); vise()
  }
  /* La carte se dissout, la conversation redescend prendre sa place */
  const dissous = async () => { const a = joue(carte, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(9px)' }], { duration: 190, fill: 'none' }); compte.hidden = true; if (a) await a.finished; carte.hidden = true; pan.focus({ preventScroll: true }); place(); await dors(300) }
  const envoie = async () => { const t = ++tour; etape = 3; await dissous(); if (t !== tour) return; await bulle(['etat', 'cout', 'besoin']); if (t !== tour) return; await ecris(echo(r), '', t); if (t !== tour) return; await ecris('Quelques détails, et je te dis si je suis la bonne personne.', 'gris', t); if (t !== tour) return; await dors(220); if (t !== tour) return; montre(1); vise() }
  const conclut = async () => { const t = ++tour; etape = 6; await dissous(); if (t !== tour) return; await bulle(['nom', 'mail', 'quand']); if (t !== tour) return; await dors(420); if (t !== tour) return; await ecris(avis(r).texte, '', t); if (t !== tour) return; fin() }
  const fin = () => {
    const a = avis(r); carte.hidden = false; compte.hidden = true; dans.textContent = pied2.textContent = ''; carte.dataset.q = 'fin'; carte.dataset.v = a.v; fen.style.setProperty('--av', 1); dans.append(el('h2', '', a.titre), el('p', 'sous', a.duree ? a.duree[0].toUpperCase() + a.duree.slice(1) + '. Démo\u00a0: rien n’est envoyé.' : 'Démo\u00a0: rien n’est envoyé.')); const c = el('button', 'retour', 'Copier le résumé'), n = el('button', 'retour fort', 'Recommencer'); c.type = n.type = 'button'
    c.onclick = async () => { try { await navigator.clipboard.writeText(resume(r)); c.textContent = 'Résumé copié' } catch { c.textContent = 'Copie impossible ici' } setTimeout(() => { c.textContent = 'Copier le résumé' }, 1800) }; n.onclick = neuf; pied2.hidden = false; pied2.append(c, n); joue(carte, [{ opacity: 0, filter: 'blur(8px)', transform: 'translateY(20px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 460 }); place()
  }
  /* Rouvrir après avoir fermé en pleine écriture : on finit d'un coup ce qui manquait */
  const reprend = () => { const a = conv.querySelector('.recu[data-cles=etat]'), b = conv.querySelector('.recu[data-cles=nom]'), dejaDit = x => [...conv.querySelectorAll('.parole>.invisible')].some(p => p.textContent === x), pose = async x => { if (!dejaDit(x)) { const p = el('p', 'parole'); p.textContent = x; conv.append(p) } }; if (etape >= 3 && !a) bulle(['etat', 'cout', 'besoin']); if (etape >= 3) { pose(echo(r)); if (etape < 6) pose('Quelques détails, et je te dis si je suis la bonne personne.') } if (etape === 6) { if (!b) bulle(['nom', 'mail', 'quand']); pose(avis(r).texte); fin() } else montre(1) }
  const debute = async t => { conv.textContent = ''; etape = 0; r = {}; montre(1); vise(); const h = carte.offsetHeight; conv.style.paddingBottom = h + 118 + 'px'; await dors(420); await ecris('Trois questions sur ton produit, puis quelques détails. Je te dirai franchement si je suis la bonne personne.', '', t) }
  const neuf = async () => { const t = ++tour; if (!carte.hidden) { const a = joue(carte, [{ opacity: 1 }, { opacity: 0, filter: 'blur(6px)' }], { duration: 160 }); if (a) await a.finished } carte.hidden = true; if (t === tour) debute(t) }

  lance.onclick = () => ouvre(true); $('chat').onclick = () => ouvre(!ouvert); $('ferme').onclick = () => ouvre(false); $('neuf').onclick = neuf
  $('lune').onclick = () => { const j = fen.dataset.t !== 'jour'; fen.dataset.t = j ? 'jour' : 'nuit'; $('lune').setAttribute('aria-pressed', String(j)) }
  pan.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); return ouvre(false) } if (e.target.matches('input') || e.metaKey || e.ctrlKey || e.altKey) return; const o = [...dans.querySelectorAll('.opt')], i = o.indexOf(document.activeElement)
    if (/^[1-9]$/.test(e.key) && o[e.key - 1] && !carte.hidden) { e.preventDefault(); o[e.key - 1].focus(); o[e.key - 1].click() } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && o.length) { e.preventDefault(); o[(i + (e.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length].focus() } else if (e.key === 'ArrowLeft') pied2.querySelector('.retour')?.click()
  })
  /* Le paysage derrière la fenêtre, peint à petites touches */
  const peins = () => {
    const c = $('peinture'), l = c.clientWidth, h = c.clientHeight; if (!l || !h) return; const d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = l * d; c.height = h * d; g.scale(d, d); g.lineCap = 'round'; let s = 5; const al = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }, un = L => L[Math.floor(al() * L.length)]
    const touche = (x, y, L, lg, ep, a, o) => { g.globalAlpha = o; g.strokeStyle = un(L); g.lineWidth = ep * (.5 + al()); g.beginPath(); g.moveTo(x, y); const b = a + (al() - .5) * .7, k = lg * (.5 + al()); g.quadraticCurveTo(x + Math.cos(b) * k * .5 + (al() - .5) * 8, y + Math.sin(b) * k * .5 + (al() - .5) * 8, x + Math.cos(b) * k, y + Math.sin(b) * k); g.stroke() }
    const f = g.createLinearGradient(0, 0, 0, h); [[0, '#d9d5cd'], [.45, '#e6dfcf'], [.62, '#a9a6a4'], [.72, '#b9b06a'], [1, '#c3b765']].forEach(x => f.addColorStop(...x)); g.fillStyle = f; g.fillRect(0, 0, l, h); const crete = x => h * (.42 + .07 * Math.sin(x / l * 7) + .05 * Math.sin(x / l * 17 + 2))
    for (let i = 0; i < 700; i++) touche(al() * l, al() * h * .5, ['#cfcac6', '#e9e3d6', '#dcd3c4', '#c5c3c6', '#efe6d4'], 70, 16, -.1, .32)
    for (let i = 0; i < 800; i++) { const x = al() * l, y0 = crete(x); touche(x, y0 + al() * (h * .7 - y0), ['#8d8c92', '#a5a2a3', '#76777f', '#b5afa8', '#989890'], 34, 12, 1.1, .4) }
    for (let i = 0; i < 1500; i++) { const y = h * (.64 + .36 * al()); touche(al() * l, y, ['#c9bd62', '#a8a552', '#d8cb84', '#8b9148', '#e0d6a0', '#b7a24a'], 30 + (y / h - .6) * 60, 9, -.12, .5) }
    for (let i = 0; i < 9; i++) { const x = al() * l, y = h * (.76 + .22 * al()); for (let k = 0; k < 26; k++) touche(x + (al() - .5) * 90, y + (al() - .5) * 26, ['#a7a4ac', '#c4bfc0', '#85838e', '#d8d2c8'], 24, 10, .15, .5) }
    for (const X of [.012, .03, .982]) for (let k = 0; k < 150; k++) { const v = al(); touche(l * X + (al() - .5) * 60 * v, h * (.40 + .32 * v), ['#6f7a3c', '#8f8b3e', '#c0a243', '#55633a', '#d3b85c'], 13, 7, 1.3, .55) }
  }
  peins(); let att; addEventListener('resize', () => { clearTimeout(att); att = setTimeout(() => { peins(); if (ouvert) place() }, 160) })
  pan.inert = true
  globalThis.CONTACT = { ouvre, get r() { return r }, get etape() { return etape }, get ouvert() { return ouvert } }
}
