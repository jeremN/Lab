'use strict'
{
  const { borne: B, cou, pont, bosse, etiquette, Ressort } = LIENS, S = 'http://www.w3.org/2000/svg'
  const actives = new Set(); let rq = 0, av = 0
  const tour = n => { rq = 0; let dt = av ? Math.min(.05, (n - av) / 1e3) : .016; av = n; for (const f of [...actives]) if (!f(dt)) actives.delete(f); if (actives.size) rq = requestAnimationFrame(tour); else av = 0 }
  const lance = f => { actives.add(f); if (!rq) rq = requestAnimationFrame(tour) }, vibre = () => navigator.vibrate?.(9)
  const API = globalThis.ATTACHES = {}

  { /* ---- les trois panneaux ---- */
    const Z = $('pile'), F = $('formes'), P = [...Z.querySelectorAll('.pan')].map((e, i) => ({ e, i, plus: e.querySelector('.plus'), o: new Ressort(0, 130), y: new Ressort(0, 300, .82), x: new Ressort(0, 300, .82), base: 0, ex: 0, h: 0 })), L = [0, 1].map(() => ({ relie: true, m: new Ressort(1, 90), bo: 0, a: 0, g: 0 }))
    const REPOS = 20, FERME = 3, CASSE = 92; let H = 0, W = 0, l = 0, ouvert = 1, prise = null, ph = 1
    const opt = () => ({ large: l * .372, fin: 9, repos: REPOS, casse: CASSE, max: l / 2 - 20 })
    const maisons = () => { const g = L.map((k, i) => !k.relie ? FERME - 1 : k.m.p < .75 && k.m.c === 1 ? FERME : FERME + (REPOS - FERME) * Math.max(P[i].o.p, P[i + 1].o.p)), t = P.reduce((s, p) => s + p.h, 0) + g[0] + g[1]; let y = (H - t) / 2 + 6; return P.map((p, i) => { const r = y; y += p.h + (g[i] || 0); return r }) }
    const vise = () => {
      for (const p of P) p.h = p.base + p.ex * p.o.p; const m = maisons(), D = [0, 0, 0], X = [0, 0, 0]
      if (prise?.g) { const j = prise.i, s = Math.sign(prise.dy) || 1, lien = L[s > 0 ? j - 1 : j], tient = lien && lien.relie; let d = prise.dy * (tient ? .88 : 1); d = B(d, 20 - m[j] - P[j].h * .3, H - 20 - m[j] - P[j].h * .7); D[j] = d; X[j] = prise.dx * (tient ? .22 : .5); for (let i = j + s; i >= 0 && i < 3; i += s) { if (!L[s > 0 ? i - 1 : i].relie) { /* un panneau séparé est poussé seulement s'il est touché */ const dedans = s > 0 ? m[i - 1] + D[i - 1] + P[i - 1].h + 2 - m[i] : m[i + 1] + D[i + 1] - P[i].h - 2 - m[i]; D[i] = s > 0 ? Math.max(0, dedans) : Math.min(0, dedans) } else { D[i] = D[i - s]; X[i] = X[i - s] * .8 } } if (tient) { const i = j - s; D[i] = d * .05 } }
      P.forEach((p, i) => { p.y.c = m[i] + D[i]; p.x.c = X[i] })
    }
    const formes = () => {
      let t = ''; const c = W / 2; L.forEach((k, i) => { const u = P[i], v = P[i + 1], y0 = u.y.p + u.h, y1 = v.y.p, g = k.g = y1 - y0, r = Math.min(15, Math.max(1, g / 2)); if (k.relie) { k.a = cou(g, opt()) * B(k.m.p, 0, 1); if (g > .3 && k.a > .5) t += pont(c + u.x.p, y0, c + v.x.p, y1, k.a, r) } else if (k.bo > .3) { const w = k.bo, q = Math.min(13, w); t += bosse(c + u.x.p, y0, w, q, 1) + bosse(c + v.x.p, y1, w, q, -1) } }); F.setAttribute('d', t)
      for (const p of P) { p.e.style.transform = `translate(${p.x.p}px,${p.y.p}px)`; p.e.style.height = p.h + 'px'; p.plus.style.opacity = B(p.o.p * 1.6 - .6, 0, 1) }
    }
    const pas = dt => {
      const n = Math.ceil(dt / .006), h = dt / n; for (let q = 0; q < n; q++) { for (const p of P) { p.o.c = p.i === ouvert ? 1 : 0; calme.matches ? p.o.pose() : p.o.avance(h) } vise(); for (const p of P) { p.y.k = prise?.g ? 900 : 300; p.y.z = prise?.g ? 1 : .82; if (calme.matches) { p.y.pose(); p.x.pose() } else { p.y.avance(h); p.x.avance(h) } }
        L.forEach((k, i) => { const g = P[i + 1].y.p - P[i].y.p - P[i].h; if (k.relie && g > CASSE && k.m.p > .5) { k.relie = false; k.bo = 13; vibre(); etat() } else if (!k.relie && g < FERME + .6 && !(prise?.g && Math.abs(prise.dy) > 34)) { k.relie = true; k.m.p = 0; k.m.v = 0; k.bo = 0; vibre(); etat() } k.m.c = 1; calme.matches ? k.m.pose() : k.m.avance(h); k.bo *= Math.exp(-h * 15); if (calme.matches) k.bo = 0 }) }
      formes(); return prise || !P.every(p => p.o.calme && p.y.calme && p.x.calme) || !L.every(k => k.m.calme && k.bo < .3)
    }
    const etat = () => { const n = L.filter(k => !k.relie).length; $('dit').textContent = n ? 'Séparés.' : 'Rattachés.' }
    const ouvre = i => { if (i === ouvert) return; ouvert = i; lance(pas) }
    P.forEach((p, i) => {
      p.e.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !prise) ouvre(i) }); p.e.addEventListener('focus', () => { if (p.e.matches(':focus-visible')) ouvre(i) })
      p.e.addEventListener('pointerdown', e => { if (e.button || prise) return; ouvre(i); prise = { i, x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId, g: 0 }; p.e.setPointerCapture(e.pointerId); lance(pas) })
      p.e.addEventListener('pointermove', e => { if (!prise || prise.id !== e.pointerId) return; prise.dx = e.clientX - prise.x; prise.dy = e.clientY - prise.y; if (!prise.g && Math.hypot(prise.dx, prise.dy) > 4) { prise.g = 1; Z.classList.add('tire') } lance(pas) })
      const fin = e => { if (!prise || prise.id !== e.pointerId) return; prise = null; Z.classList.remove('tire'); lance(pas) }; p.e.addEventListener('pointerup', fin); p.e.addEventListener('pointercancel', fin); p.e.addEventListener('lostpointercapture', fin)
      p.e.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const q = P[i + (e.key === 'ArrowDown' ? 1 : -1)]; if (q) { e.preventDefault(); q.e.focus(); ouvre(q.i) } } else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); seul(i) } })
    })
    /* Au clavier : le panneau tire tout seul, casse son attache, puis revient */
    const seul = i => { if (prise) return; const s = i === 0 ? -1 : 1, t0 = performance.now(), o = prise = { i, dx: 0, dy: 0, id: -1, g: 1 }; const f = () => { if (prise !== o) return; const t = (performance.now() - t0) / 1e3; o.dy = s * 150 * Math.min(1, t / .5); if (t < .95) requestAnimationFrame(f); else prise = null; lance(pas) }; f() }
    surTaille(Z, (w, h) => { W = w; H = h; l = Math.min(w * .56, 330); l = Math.max(l, Math.min(250, w - 60)); F.parentNode.setAttribute('viewBox', `0 0 ${w} ${h}`); for (const p of P) { p.e.style.width = l + 'px'; p.e.style.left = (w - l) / 2 + 'px'; p.e.style.height = 'auto'; const t = p.e.firstElementChild; p.ex = p.plus.offsetHeight; p.base = t.offsetHeight - p.ex } for (const p of P) { p.o.c = p.i === ouvert ? 1 : 0; if (ph) p.o.pose() } vise(); for (const p of P) { p.y.pose(); p.x.pose() } ph = 0; formes() })
    API.pile = { P, L, get ouvert() { return ouvert }, get prise() { return prise } }
  }

  { /* ---- l'étiquette et son talon ---- */
    const Z = $('tag'), C = $('c1'), Q = $('c2'), im = $('mer1'), im2 = $('mer2'), g2 = $('gt'), T = $('talon'), num = $('no'), an = $('an'), x = new Ressort(0, 260, .8), y = new Ressort(0, 260, .8), ro = new Ressort(0, 120, .5), at = new Ressort(1, 100); let W = 0, H = 0, k = 1, c = 0, R = 0, h = [], ty = 0, relie = true, bo = 0, prise = null, px = 0, repos = 0, garde = null
    /* L'étirement compte aussi quand on tire de côté */
    const tend = () => { const g = ty + y.p - h[3]; return repos + Math.hypot(Math.max(0, g - repos), x.p) + Math.min(0, g - repos) }
    const dessine = () => {
      const g = tend(), a = relie ? cou(g, { large: R * .36, fin: 3, repos, casse: repos * 3.4, max: R * .62 }) * B(at.p, 0, 1) : bo, r = relie ? B(repos * .52, 3, 14) * B(a / (R * .2), .2, 1) : Math.min(8, bo * 1.1 + .1)
      C.setAttribute('d', etiquette({ c, R, h, a: R * .36, r: repos * .52 + 3 }, { a, r, y: ty + y.p, dx: x.p, relie })); const s = 2 * R, q = R * .16; Q.setAttribute('d', relie ? `M${c - R} ${ty + q}q0-${q} ${q}-${q}h${s - 2 * q}q${q} 0 ${q} ${q}v${s - 2 * q}q0 ${q}-${q} ${q}h-${s - 2 * q}q-${q} 0-${q}-${q}Z` : `M${c - R} ${ty + q}q0-${q} ${q}-${q}h${s / 2 - q - bo * 1.6}` + (bo > .4 ? `q${bo * .6} 0 ${bo * .6}-${bo * .6}a${bo} ${bo} 0 0 1 ${2 * bo} 0q0 ${bo * .6} ${bo * .6} ${bo * .6}` : `h${bo * 3.2}`) + `H${c + R - q}q${q} 0 ${q} ${q}v${s - 2 * q}q0 ${q}-${q} ${q}h-${s - 2 * q}q-${q} 0-${q}-${q}Z`)
      const t = `translate(${x.p} ${y.p}) rotate(${ro.p} ${c} ${ty + R})`; g2.setAttribute('transform', t); T.style.transform = `translate(${c - R + x.p}px,${ty + y.p}px) rotate(${ro.p}deg)`
    }
    const pas = dt => {
      const n = Math.ceil(dt / .006), q = dt / n; for (let i = 0; i < n; i++) { if (prise?.g) { const f = relie ? .82 : 1; x.c = (garde ? garde.x : 0) + prise.dx * (relie ? .7 : 1); y.c = (garde ? garde.y : 0) + prise.dy * f; if (relie) y.c = Math.max(-repos * .7, y.c); y.c = B(y.c, -ty + 6, H - ty - 2 * R - 6); x.c = B(x.c, 6 - c + R, W - c - R - 6) } else if (relie) x.c = y.c = 0; x.k = y.k = prise?.g ? 700 : 260; x.z = y.z = prise?.g ? 1 : .8; const vx = x.v; ro.c = relie ? 0 : prise?.g ? B(vx * .02, -16, 16) : garde ? garde.r : 0; for (const s of [x, y, ro, at]) calme.matches ? s.pose() : s.avance(q)
        const g = ty + y.p - h[3]; if (relie && tend() > repos * 3.4 && at.p > .5) { relie = false; bo = R * .14; garde = { x: 0, y: 0, r: 0 }; vibre(); etat() } else if (!relie && !prise && garde && Math.abs(x.p) < R * .5 && g > -repos && g < repos * 1.5 && y.calme) rattache() ; bo *= Math.exp(-q * 14) }
      dessine(); return prise || ![x, y, ro, at].every(s => s.calme) || bo > .2
    }
    const rattache = () => { if (relie) return; relie = true; garde = null; at.p = 0; at.v = 0; at.c = 1; etat(); lance(pas) }
    const etat = () => { Z.dataset.e = relie ? '' : 'libre'; $('mot2').innerHTML = relie ? 'Chaque veste part avec son numéro. <b>Tire le talon</b> pour le garder.' : 'Le talon est à toi. <b>La veste 0058</b> t’attend à l’atelier.'; $('remet').hidden = relie; $('dit').textContent = relie ? 'Talon rattaché.' : 'Talon détaché.' }
    T.addEventListener('pointerdown', e => { if (e.button || prise) return; prise = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId, g: 0 }; T.setPointerCapture(e.pointerId); lance(pas) })
    T.addEventListener('pointermove', e => { if (!prise || prise.id !== e.pointerId) return; prise.dx = e.clientX - prise.x; prise.dy = e.clientY - prise.y; if (Math.hypot(prise.dx, prise.dy) > 3) prise.g = 1; lance(pas) })
    const fin = e => { if (!prise || prise.id !== e.pointerId) return; const o = prise; prise = null; if (!relie) garde = { x: x.c, y: y.c, r: o.g ? B(x.c * .05, -9, 9) : garde.r }; if (!relie) { x.c = garde.x; y.c = garde.y } lance(pas) }
    T.addEventListener('pointerup', fin); T.addEventListener('pointercancel', fin); T.addEventListener('lostpointercapture', fin)
    T.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); if (relie) detache(); else rattache() } }); $('remet').onclick = () => { rattache(); T.focus({ preventScroll: true }) }
    const detache = () => { relie = false; bo = R * .14; garde = { x: R * .5, y: Math.min(repos * 2.6, H - ty - 2 * R - 8), r: 7 }; x.c = garde.x; y.c = garde.y; vibre(); etat(); lance(pas) }
    surTaille(Z, (w, q) => { W = w; H = q; k = q / 1188; R = B(58 * k, 31, 42); c = w < 460 ? w * .74 : w * .5; const haut = 152 * k + 8, long = q * .735; repos = Math.max(16, 29 * k); const s = 2 * R, reste = long - s - repos - repos * 1.1, p1 = reste * .43; h = [haut, haut + p1, haut + p1 + repos * 1.1, haut + p1 + repos * 1.1 + reste - p1]; ty = h[3] + repos; $('svg2').setAttribute('viewBox', `0 0 ${w} ${q}`); for (const e of [im, im2]) { const hh = ty + s - haut + 60, ww = hh * .75; e.setAttribute('x', c - ww / 2); e.setAttribute('y', haut - 4); e.setAttribute('width', ww); e.setAttribute('height', hh) } T.style.width = T.style.height = s + 'px'; num.style.transform = `translate(${c}px,${(h[2] + h[3]) / 2 + 6}px) translate(-50%,-50%) rotate(90deg)`; if (garde) { garde.x = B(garde.x, 6 - c + R, w - c - R - 6); garde.y = B(garde.y, 0, q - ty - s - 6); x.c = garde.x; y.c = garde.y; x.pose(); y.pose() } dessine() })
    API.tag = { x, y, get relie() { return relie }, get garde() { return garde }, get repos() { return repos }, detache, rattache }
  }
}
