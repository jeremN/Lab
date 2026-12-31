'use strict'
/* Le champ de saisie des Saisons : écrire, dicter un exemple, joindre, envoyer. Rien ne quitte la page.
   coup(u, f) prévient le décor : u est la place dans le champ, f la force. */
const CHAMP = ({ boite, exemple, coup }) => {
  const txt = $('mots'), regle = document.createElement('canvas').getContext('2d'); let dictee = 0
  const caret = () => { const c = getComputedStyle(txt), W = boite.clientWidth; regle.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const l = txt.clientWidth - 8; return borne((txt.offsetLeft + regle.measureText(txt.value.slice(0, txt.selectionEnd)).width % Math.max(40, l)) / W, .05, .95) }
  const mesure = () => { txt.style.height = 'auto'; txt.style.height = Math.min(150, txt.scrollHeight) + 'px'; $('envoi').disabled = !txt.value.trim() }
  const stop = () => { clearTimeout(dictee); dictee = 0; $('dicte').setAttribute('aria-pressed', false) }
  txt.addEventListener('input', () => { stop(); mesure(); coup(caret(), .55) }); txt.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); envoie() } })
  $('dicte').onclick = () => { if (dictee) return stop(); const t = exemple(); if (calme.matches) { txt.value = t; mesure(); return } txt.value = ''; mesure(); $('dicte').setAttribute('aria-pressed', true); let i = 0; const f = () => { txt.value = t.slice(0, ++i); txt.setSelectionRange(i, i); mesure(); coup(caret(), .5); if (i < t.length) dictee = setTimeout(f, 46 + 60 * Math.random() + (t[i] === ' ' ? 50 : 0)); else stop() }; dictee = setTimeout(f, 260) }
  const envoie = () => { const t = txt.value.trim(); if (!t) return; stop(); coup(.5, 1.6); if (!calme.matches) { const g = document.createElement('p'); g.className = 'parti'; g.setAttribute('aria-hidden', 'true'); g.textContent = t; g.style.width = txt.clientWidth + 'px'; boite.append(g); g.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: 'translateY(-64px)', opacity: 0, filter: 'blur(7px)' }], { duration: 900, easing: 'cubic-bezier(.3,.1,.3,1)' }).onfinish = () => g.remove() } txt.value = ''; mesure(); $('dire').textContent = ''; setTimeout(() => { $('dire').textContent = 'Demande envoyée.' }, 50) }
  boite.addEventListener('submit', e => { e.preventDefault(); envoie() }); $('plus').onclick = () => $('fichier').click(); $('fichier').onchange = () => { const f = $('fichier').files; $('joint').textContent = f.length ? f.length > 1 ? f.length + ' fichiers' : f[0].name : ''; $('joint').hidden = !f.length }
  mesure(); return { stop, caret }
}
