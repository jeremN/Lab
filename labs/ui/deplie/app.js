'use strict'
{
  const { ouvre, carte } = PLI, S = $('serie'), C = $('pan'), L = $('lampe'), Q = $('essai'); let W = innerWidth, k = 0, cible = 0, rq = 0, av = 0, lu = false
  const lit = () => { cible = ouvre(S.getBoundingClientRect().top / innerHeight) }
  const dessine = () => { const c = carte(k, W); C.style.clipPath = `inset(0 ${c.marge.toFixed(2)}px round ${c.rayon.toFixed(2)}px ${c.rayon.toFixed(2)}px 0 0)`; L.style.transform = `translate3d(${-c.glisse.toFixed(2)}px,0,0) scale(${c.taille.toFixed(4)})`; /* le texte attend que la carte soit ouverte, et repart un peu plus tard qu'il n'arrive */ lu = lu ? k > .72 : k > .93; S.classList.toggle('vu', lu) }
  const tour = n => { rq = 0; const dt = av ? Math.min(.05, (n - av) / 1e3) : .016; av = n; k += (cible - k) * (calme.matches ? 1 : 1 - Math.exp(-dt * 12)); if (Math.abs(cible - k) < 1e-4) k = cible; dessine(); if (k !== cible) rq = requestAnimationFrame(tour); else av = 0 }
  const lance = () => { lit(); if (!rq) rq = requestAnimationFrame(tour) }
  addEventListener('scroll', lance, { passive: true }); surTaille(S, (w, h, premier) => { W = w; lit(); if (premier || calme.matches) k = cible; dessine(); lance() })
  Q.onclick = () => { const o = Q.getAttribute('aria-pressed') !== 'true'; Q.setAttribute('aria-pressed', o); Q.textContent = o ? 'C’est noté' : 'Réserver un essai' }
  document.documentElement.classList.add('pret'); globalThis.DEPLIE = { get k() { return k }, get cible() { return cible }, get lu() { return lu } }
}
