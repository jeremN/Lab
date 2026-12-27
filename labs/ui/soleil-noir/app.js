'use strict'
{
  const toile = $('soleil'), scene = $('scene'), page = $('page'), encre_ = $('encre'), dit = $('dit'), sol = $('astre'), mode = $('mode'), suite = $('suite'), vide = $('vide'), MAX = 900
  let d = PLUME.ouvre(PLUME.LETTRE), eclaire = false, auteur = 'h', origines = null, presse = null, ecrit = 0, mots = [], mesure = ''
  const passe = new Map()   // chaque texte déjà vu garde ses auteurs : annuler ne ment pas
  const pos = { x: .5, y: .4 }, but = { x: .5, y: .4 }, jets = new Float32Array(20).fill(-99); let k = 0, tenu = false, touche = false, taille = 0
  const sommet = `
uniform vec4 uSo; uniform float uJ[20]; uniform float uM,uCl;      // uSo : x, y, rayon, portée
void main(){
  float i=float(gl_VertexID), a=h1(i*.731), b=h1(i*1.317+.3), c=h1(i*.177+.7);
  if(i<9000.){                                                  // le disque et ses rayons noirs
    if(uSo.z<1.){cache();return;} float r=uSo.z*sqrt((i+.5)/4200.), th=2.399963*i;
    if(i>4200.){ float f=fract(c+uT*(.05+.06*b)); th=floor(b*96.)/96.*6.2831853+(a-.5)*.05+.25*sin(uT*.1); r=uSo.z*(1.02+f*f*(uSo.w/uSo.z)*(.35+.65*h1(floor(b*96.)))); if(f>h1(i*.93)){cache();return;} }
    pose(uSo.xy+vec2(cos(th),sin(th))*r, i>4200.?1.3:max(2.5,uSo.z*.062), vec4(.03,.03,.03,i>4200.?.6*uCl:1.)); return;
  }
  float j=floor((i-9000.)/((uN-9000.)/5.)); int o=int(min(j,4.))*4;    // cinq gerbes d'encre : l'inverse d'un feu d'artifice
  float t=uT-uJ[o+2]; if(uJ[o+2]<-50.||t<0.||t>6.){cache();return;}
  float br=floor(a*34.), dir=br/34.*6.2831853+uJ[o+3]+(h1(br+uJ[o+3])-.5)*.25, le=.5+.5*h1(br*3.1+uJ[o+3]), queue=pow(b,1.7), av=1.-exp(-t*1.5);
  float r=uM*.30*le*av*(1.-queue*.72*exp(-t*.35)); vec2 p=vec2(uJ[o],uJ[o+1])+vec2(cos(dir),sin(dir))*r;
  p+=vec2(-sin(dir),cos(dir))*sin(r*.045-t*2.2+br)*(4.+r*.05); p+=(vec2(h1(i*.51),h1(i*.87))-.5)*(1.5+r*.045)*(1.-b*.5)*(.4+t*.35)*2.; p.y-=t*t*2.2*(.3+c);
  if(c>.86){ float q=6.2831853*b; p=vec2(uJ[o],uJ[o+1])+vec2(cos(q),sin(q)*.9)*uM*.10*av*(1.+.12*sin(t*3.+q*6.))*sqrt(h1(i*.29)); }
  float vie=smoothstep(6.,2.2,t); if(c>vie){cache();return;}
  pose(p,1.3+1.5*(1.-queue)*vie,vec4(.03,.03,.03,.95));
}`
  const encre = (x, y) => { if (CALME) return; jets[k * 4] = x; jets[k * 4 + 1] = s.h - y; jets[k * 4 + 2] = s.t; jets[k * 4 + 3] = Math.random() * 6; k = (k + 1) % 5 }
  const s = Scene(toile, {
    sommet, grains: s => s.l > 700 ? 64000 : 44000,
    avant(s, dt) {
      if (eclaire && !touche && !CALME) { but.x = .5 + .33 * Math.sin(s.t * .42 - 1); but.y = .44 + .24 * Math.sin(s.t * .61) }
      const f = CALME ? 1 : 1 - Math.exp(-dt * (tenu ? 18 : eclaire ? 6 : 4)), R = borne(s.l * .05, 30, 58), P = borne(s.l * .23, 120, 270)
      pos.x += (but.x - pos.x) * f; pos.y += (but.y - pos.y) * f; taille += ((eclaire ? 1 : 0) - taille) * (CALME ? 1 : 1 - Math.exp(-dt * 5)); if (taille < .01) taille = 0
      const X = pos.x * s.l, Y = pos.y * s.h
      s.pose('uSo', X, s.h - Y, R * taille, P); s.pose('uCl', taille); s.pose('uM', Math.min(s.h, s.l)); s.pose('uJ', jets); sol.style.transform = `translate(${X}px,${Y}px)`
      if (!taille && !mots.some(m => m.q !== undefined)) return
      const c = mesure + s.l + '/' + s.h; if (mots.length && mots[0].c !== c) { const v = toile.getBoundingClientRect(); for (const m of mots) { const r = m.e.getBoundingClientRect(); m.x = r.left - v.left + r.width / 2; m.y = r.top - v.top + r.height / 2; m.c = c } }
      for (const m of mots) { // loin du soleil, tout le monde a la même encre ; près de lui, la main pâlit et la machine noircit
        if (!taille) { m.e.style.color = m.e.style.webkitTextStroke = ''; m.q = undefined; continue }
        const e = Math.hypot(m.x - X, m.y - Y), q = e < R * .92 * taille ? 25 : Math.round(doux(1.25 - e / P) * 24), z = q + taille; if (z === m.q) continue; m.q = z
        if (q > 24) { m.e.style.color = m.o === 'm' ? '#f3f3f2' : m.o === 'c' ? '#9a9a9a' : '#080808'; m.e.style.webkitTextStroke = ''; continue }
        const g = q / 24, base = 24 + 84 * taille, n = Math.round(m.o === 'm' ? base * (1 - g) : m.o === 'c' ? base + (150 - base) * g : base + (226 - base) * g)
        m.e.style.color = `rgb(${n},${n},${n})`; m.e.style.webkitTextStroke = m.o === 'm' && g > .1 ? `${(g * .9).toFixed(2)}px rgb(${n},${n},${n})` : ''; m.e.style.textDecoration = m.o === 'c' && g > .3 ? 'underline dotted 1px' : ''
      }
    }
  })
  /* La zone de texte reste vraie et invisible ; dessous, une copie porte l'encre, découpée par auteur */
  let version = 0, presseLa = null   // presseLa : faire finir la phrase tout de suite
  const copie = () => {
    encre_.textContent = ''; mots = []; const f = document.createDocumentFragment(); let i = 0
    while (i < d.texte.length) { const blanc = /\s/.test(d.texte[i]); let j = i + 1; while (j < d.texte.length && /\s/.test(d.texte[j]) === blanc && (blanc || d.qui[j] === d.qui[i])) j++; const t = d.texte.slice(i, j); if (blanc) f.append(t); else { const e = document.createElement('span'); e.textContent = t; f.append(e); mots.push({ e, o: d.qui[i] }) } i = j }
    f.append('\u200b'); encre_.append(f); mesure = ++version + ':'
  }
  const lit = () => { const r = PLUME.compte(d); dit.textContent = eclaire ? PLUME.phrase(d) : ecrit ? 'La machine continue ta phrase.' : r.mots ? 'À l’œil nu, rien ne les distingue. Allume le soleil.' : 'Écris une phrase, puis laisse la machine continuer.'; vide.textContent = d.texte ? 'Page blanche' : 'Reprendre la lettre'; suite.disabled = !!ecrit || d.texte.length > MAX - 90; vide.disabled = !!ecrit }
  const pose = n => { d = n; passe.set(d.texte, d.qui); if (passe.size > 400) passe.delete(passe.keys().next().value); copie(); s.redessine() }
  page.addEventListener('input', e => {
    const h = /^history/.test(e.inputType || '') && passe.get(page.value), colle = /Paste|Drop/.test(e.inputType || '')
    pose(h ? { texte: page.value, qui: h } : PLUME.change(d, page.value, auteur === 'm' ? 'm' : colle ? 'c' : 'h', page.selectionEnd, colle ? origines : null)); origines = null; if (!ecrit) lit()
  })
  const choisi = () => { const a = page.selectionStart, b = page.selectionEnd; if (b > a) presse = { t: page.value.slice(a, b), q: d.qui.slice(a, b) } }
  page.addEventListener('copy', choisi); page.addEventListener('cut', choisi)
  page.addEventListener('paste', e => { const t = e.clipboardData?.getData('text/plain'); origines = presse && presse.t === t ? presse.q : null })   // recoller son propre texte ne change pas son auteur
  const ajoute = t => { auteur = 'm'; page.setSelectionRange(page.value.length, page.value.length); if (document.activeElement !== page || !document.execCommand('insertText', false, t)) { page.value += t; page.dispatchEvent(new Event('input')) } auteur = 'h' }
  const fin = () => { const r = toile.getBoundingClientRect(), m = mots[mots.length - 1]?.e.getBoundingClientRect(); return m ? [m.right - r.left, m.top - r.top + m.height / 2] : [s.l / 2, s.h / 2] }
  suite.onclick = () => {
    const t = PLUME.suite(d.texte); if (!t) return; choisitMode(false); if (CALME) { ajoute(t); return lit() }
    const L = t.match(/\s*\S+/g); let i = 0; ecrit = 1; page.readOnly = true; lit()
    const pas = tout => { page.readOnly = false; if (tout === true) { ajoute(L.slice(i).join('')); i = L.length } else ajoute(L[i++]); page.readOnly = true; if (i === 2) encre(...fin()); if (i < L.length) return ecrit = setTimeout(pas, 70 + Math.random() * 60); ecrit = 0; page.readOnly = false; lit() }; presseLa = () => { clearTimeout(ecrit); pas(true) }; pas()
  }
  vide.onclick = () => { const n = d.texte ? { texte: '', qui: '' } : PLUME.ouvre(PLUME.LETTRE); page.value = n.texte; pose(n); choisitMode(false); if (!n.texte) page.focus({ preventScroll: true }) }
  const choisitMode = m => { eclaire = m; scene.classList.toggle('eclaire', m);[...mode.children].forEach(b => b.setAttribute('aria-pressed', (b.value === '1') === m)); sol.hidden = !m; page.readOnly = m; page.tabIndex = m ? -1 : 0; if (m) { touche = false; if (CALME) { but.x = .5; but.y = .4 } } lit(); s.redessine() }
  mode.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (ecrit) presseLa(); choisitMode(b.value === '1') }
  const va = e => { const r = toile.getBoundingClientRect(); touche = true; but.x = borne((e.clientX - r.left) / r.width, .02, .98); but.y = borne((e.clientY - r.top) / r.height, .03, .97); s.redessine() }
  scene.addEventListener('pointermove', e => { if (eclaire && (e.pointerType === 'mouse' || tenu)) va(e) })
  scene.addEventListener('pointerdown', e => { if (eclaire && e.target !== sol) va(e) }); scene.addEventListener('click', e => { if (!eclaire || e.target === sol && !e.detail) return; const r = toile.getBoundingClientRect(); encre(e.clientX - r.left, e.clientY - r.top) })
  sol.addEventListener('pointerdown', e => { tenu = touche = true; sol.setPointerCapture(e.pointerId) }); for (const n of ['pointerup', 'pointercancel']) sol.addEventListener(n, () => tenu = false)
  sol.addEventListener('keydown', e => { const v = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.07], ArrowDown: [0, .07] }[e.key]; if (!v) return; e.preventDefault(); touche = true; but.x = borne(but.x + v[0], .02, .98); but.y = borne(but.y + v[1], .03, .97); s.redessine() })
  page.maxLength = MAX; page.value = d.texte; pose(d); choisitMode(false); document.fonts?.ready.then(() => { mesure = ++version + ':'; s.redessine() })
  globalThis.SOLEIL = { s, pos, but, get d() { return d }, get mots() { return mots }, get ecrit() { return ecrit } }
}
