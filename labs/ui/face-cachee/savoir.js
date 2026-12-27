'use strict'
/* Où tombe une question. Le sens des mots (SENS) choisit le terrain ; des règles simples et lisibles disent s'il y fait jour. Ce n'est pas un modèle qui répond. */
const SAVOIR = (() => {
  const versDir = (lon, lat) => { const a = lon * Math.PI / 180, b = lat * Math.PI / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)] }
  const T = [['la nature', 'nature animal plante forêt arbre oiseau', -14, 34], ['la cuisine', 'cuisine recette plat cuire légume pain', 4, 4], ['le corps', 'corps santé maladie médecin douleur', 30, -10], ['le ciel et la terre', 'terre ciel planète étoile mer montagne pluie météo', 28, 64], ['les nombres', 'nombre calcul mathématique équation', 62, 50], ['l’histoire', 'histoire guerre siècle roi empire', 74, 22], ['les arts', 'art musique peinture livre poème', 48, 8], ['les machines', 'machine ordinateur moteur programme', 36, 38], ['les lois et l’argent', 'loi contrat justice tribunal argent banque', 80, -4], ['le sport', 'sport match équipe course', 56, -20], ['les gestes', 'panier osier tresser coudre tricoter laine bricoler outil', 10, 22], ['les pays', 'pays ville capitale fleuve frontière continent', 0, 52], ['les mots', 'langue mot grammaire traduire verbe', 54, 26]]
    .map(([nom, mots, lon, lat]) => ({ nom, mots, d: versDir(lon, lat) }))
  const OMBRE = { perso: ['ta mémoire', 205, 4], choix: ['tes choix', 238, 28], avenir: ['demain', 170, 30], recent: ['ce qui vient d’arriver', 140, -8], inconnu: ['ce que personne n’a noté', 216, -34] }
  for (const k in OMBRE) OMBRE[k] = { nom: OMBRE[k][0], d: versDir(OMBRE[k][1], OMBRE[k][2]) }
  const plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'")
  const FAUX = /\b(opera|camera|tiramisu)\b/g
  const calcul = q => { const m = plat(q).replace(/,/g, '.').match(/(\d+(?:\.\d+)?)\s*(x|×|\*|fois|\+|plus|-|−|moins|:|\/|÷|divise par)\s*(\d+(?:\.\d+)?)/); if (!m) return null; const a = +m[1], b = +m[3], r = /x|×|\*|fois/.test(m[2]) ? a * b : /\+|plus/.test(m[2]) ? a + b : /-|−|moins/.test(m[2]) ? a - b : b ? a / b : NaN; return Number.isFinite(r) ? r : null }
  const genre = q => {
    const t = plat(q).replace(FAUX, ''), faire = /^\s*(comment|peut-on|faut-il|puis-je|est-ce que je peux|pourquoi)\b/.test(t) && !/appelle|nomme|est (ne|mort)/.test(t)
    if (calcul(q) !== null) return 'calcul'
    if (/\b(dois-je|je dois|devrais-je|je devrais|vaut-il mieux que je|ai-je raison)\b/.test(t)) return 'choix'
    if (/\b(demain|vais-je|va-t-(il|elle|on)|futur|avenir|dans (dix|vingt|cent|\d+) ans)\b|\b\w{2,}(era|erai|eras|eront|erez)\b|\b(aura|sera|seront|auront|ira)(-t)?\b/.test(t)) return 'avenir'
    if (!faire && /\b(ma|mon|mes|notre|nos|moi|je|j'|me|m')/.test(t) && /\b(ma|mon|mes|notre|nos|moi|je|me)\b|\b[jm]'/.test(t)) return 'perso'
    if (/\b(hier|aujourd'hui|ce (soir|matin|midi)|cette (semaine|nuit|annee)|maintenant|en ce moment|actuel\w*|202[6-9])\b/.test(t)) return 'recent'
    if (/\b(1\d{3}|20[01]\d|202[0-5])\b|\bexactement\b|\bprecisement\b|\ba quelle heure\b|\bcombien (coute|d'habitants|de personnes)\b/.test(t)) return 'precis'
    return 'connu'
  }
  let V = null
  const melange = (a, b, k) => { const v = a.map((x, i) => x + (b[i] - x) * k), l = Math.hypot(...v) || 1; return v.map(x => x / l) }
  const brin = (q, d) => { let h = 7; for (const c of plat(q)) h = h * 31 + c.charCodeAt(0) | 0; const a = (h >>> 0) % 628 / 100, r = .05 + ((h >>> 10) % 100) / 900, u = Math.abs(d[1]) < .9 ? [d[2], 0, -d[0]] : [1, 0, 0], l = Math.hypot(...u), e = u.map(x => x / l), f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]; return melange(d.map((x, i) => x + r * (Math.cos(a) * e[i] + Math.sin(a) * f[i])), d, 0) }
  const lis = (q, S) => {
    V ||= T.map(t => S.phrase(t.mots).v); const p = S.phrase(q), c = V.map(v => p.lus.length ? S.cos(p.v, v) : 0), i = c.indexOf(Math.max(...c)), sur = c[i]; let g = genre(q)
    if (!p.lus.length && g === 'connu') g = 'inconnu'
    if (g === 'connu' && sur < .2) g = 'flou'
    const terrain = g === 'calcul' ? T[4] : T[i]; let d = terrain.d, jour = 1, t = ''
    if (g === 'connu') { const e = c.map(x => Math.exp(x * 14)), s = e.reduce((a, b) => a + b); d = [0, 1, 2].map(k => T.reduce((a, x, j) => a + x.d[k] * e[j] / s, 0)); t = `Il fait jour. Ta question tombe sur ${terrain.nom}, un terrain que des milliers de gens ont décrit.` }
    else if (g === 'calcul') t = `${calcul(q).toLocaleString('fr-FR', { maximumFractionDigits: 4 })}. Là, je n’ai rien eu à me rappeler : ça se calcule.`
    else if (g === 'precis' || g === 'flou') { d = melange(terrain.d, OMBRE.recent.d, .52); jour = .5; t = g === 'precis' ? 'Je suis à la lisière. Je pourrais deviner, et ce serait bien dit. Mieux vaut vérifier.' : 'Je suis à la lisière. Je reconnais les mots, mais pas le terrain.' }
    else { d = OMBRE[g].d; jour = 0; t = { perso: 'Je n’ai aucune lumière ici. Il n’y a que toi pour le savoir.', choix: 'Je peux éclairer les chemins, pas choisir. Celui-là est à toi.', avenir: 'Personne n’a de lumière là-bas. Moi non plus.', recent: 'C’est trop récent. Ma carte s’arrête avant, il faut aller regarder.', inconnu: 'Je ne reconnais aucun mot. Pour moi, il fait nuit noire.' }[g] }
    return { q, genre: g, jour, terrain: jour === 1 || jour && sur > .35 ? terrain.nom : jour ? '' : OMBRE[g].nom, d: brin(q, d), texte: t, v: p.v, lus: p.lus, apprend: g === 'perso' || g === 'recent' || g === 'precis' || g === 'flou' || g === 'inconnu' }
  }
  /* Ce que tu lui as appris : on le retrouve si la nouvelle question parle de la même chose */
  const seuls = s => new Set((plat(s).match(/[a-z0-9]+/g) || []).filter(m => m.length > 3))
  const retrouve = (r, appris, S) => { let b = null, m = 0; for (const a of appris) { const x = seuls(r.q), y = seuls(a.q), n = [...x].filter(k => y.has(k)).length, j = n / Math.max(1, Math.min(x.size, y.size)), s = Math.max(j, r.lus.length && a.lus.length && n ? S.cos(r.v, a.v) : 0); if (s > m) { m = s; b = a } } return m >= .67 ? b : null }
  return { T, OMBRE, genre, calcul, lis, retrouve }
})()
if (typeof module !== 'undefined') module.exports = SAVOIR
