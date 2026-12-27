'use strict'
/* Qui a écrit quoi, lettre par lettre. `qui` a la même longueur que le texte : h écrit à la main, m par la machine, c collé d'ailleurs. */
const PLUME = (() => {
  const LETTRE = 'Chère Inès, je t’écris depuis la terrasse, il fait encore chaud à neuf heures. [J’espère que ce message te trouve en pleine forme.] Le toit est réparé, enfin, et le chat a décidé que l’échelle était à lui. [N’hésite pas à revenir vers moi pour convenir d’un moment qui te conviendrait.] Papa demande si tu viens pour les figues. Il ne le dira pas, mais il a repeint ta chambre. [Au plaisir de te retrouver très prochainement.] Je t’embrasse, Malo.'
  const ouvre = balise => { let texte = '', qui = '', m = false; for (const c of balise) if (c === '[') m = true; else if (c === ']') m = false; else { texte += c; qui += m ? 'm' : 'h' } return { texte, qui } }
  /* Le curseur dit où finit ce qui vient d'être écrit : sans lui, taper un « l » à côté d'un « l » serait ambigu */
  const change = (d, neuf, auteur, curseur = neuf.length, origines) => {
    const a = d.texte; let f = neuf.length - curseur; if (f > a.length || neuf.slice(curseur) !== a.slice(a.length - f)) { f = 0; while (f < a.length && f < neuf.length && a[a.length - 1 - f] === neuf[neuf.length - 1 - f]) f++ }
    let p = 0; const max = Math.min(a.length, neuf.length) - f; while (p < max && a[p] === neuf[p]) p++
    const n = neuf.length - f - p; return { texte: neuf, qui: d.qui.slice(0, p) + (origines && origines.length === n ? origines : auteur.repeat(Math.max(0, n))) + d.qui.slice(a.length - f) }
  }
  /* Un mot appartient à qui a tapé le plus de ses lettres. Retouché : plusieurs mains y sont passées. */
  const compte = d => {
    const r = { h: 0, m: 0, c: 0, retouches: 0, mots: 0 }
    for (const x of d.texte.matchAll(/[\p{L}\p{N}]+/gu)) { const q = d.qui.slice(x.index, x.index + x[0].length), n = { h: 0, m: 0, c: 0 }; for (const c of q) n[c]++; const k = ['h', 'm', 'c'].sort((a, b) => n[b] - n[a])[0]; r[k]++; r.mots++; if (n[k] < q.length) r.retouches++ }
    return r
  }
  const phrase = d => {
    const r = compte(d), s = (n, a, b) => `${n} ${n > 1 ? b : a}`; if (!r.mots) return 'Rien à éclairer pour l’instant.'
    const l = [r.h && s(r.h, 'mot écrit à la main', 'mots écrits à la main'), r.m && (r.h ? `${r.m} par la machine` : s(r.m, 'mot écrit par la machine', 'mots écrits par la machine')), r.c && s(r.c, 'collé, venu d’ailleurs', 'collés, venus d’ailleurs')].filter(Boolean)
    return l.join(', ') + '.' + (r.retouches ? ` ${s(r.retouches, 'a été retouché', 'ont été retouchés')}.` : '')
  }
  /* La machine : des phrases toutes faites, choisies d'après les mots de la dernière phrase */
  const SUITES = [[/\?\s*$/, 'C’est une excellente question, et je te remercie de l’avoir posée.'], [/merci/i, 'Je tenais à te témoigner toute ma reconnaissance pour ta disponibilité.'], [/toit|maison|travaux|répar|chambre|jardin/i, 'C’est toujours un plaisir de voir un projet aboutir.'], [/figue|manger|dîner|repas|cuisin|gâteau/i, 'Ce sera l’occasion de partager un moment gourmand et convivial.'], [/triste|malade|mort|perdu|peur|fatigu/i, 'Sache que je suis de tout cœur avec toi dans cette période.'], [/train|voyage|part|vien|venir|arriv/i, 'N’hésite pas à me faire part de tes disponibilités.'], [/travail|réunion|bureau|projet|client/i, 'Je reste à ta disposition pour en échanger de vive voix.'], [/chat|chien|enfant|bébé/i, 'Ces petits bonheurs du quotidien n’ont pas de prix.'], [/pluie|soleil|chaud|froid|neige|temps/i, 'Le temps semble décidément nous réserver bien des surprises.'], [/aime|embrass|manque/i, 'Ta présence compte énormément à mes yeux.']]
  const RESTE = ['J’espère que ce message te trouve en pleine forme.', 'Il est important de prendre le temps d’apprécier ces instants.', 'N’hésite pas à revenir vers moi si besoin.', 'J’ai hâte d’en découvrir davantage à ce sujet.', 'Chaque étape nous rapproche un peu plus de l’essentiel.', 'Au plaisir de te retrouver très prochainement.']
  const FINS = [', ce qui est une très bonne nouvelle.', ', comme tu peux l’imaginer.', ', et c’est tout à fait normal.']
  const suite = texte => {
    const t = texte.trimEnd(), libre = l => l.find(p => !texte.includes(p)); if (!t) return RESTE[0]
    if (!/[.!?…»]$/.test(t)) return /[,;:]$/.test(t) ? ' et je voulais prendre un instant pour te le dire.' : libre(FINS) || '.'
    const fin = t.split(/(?<=[.!?…])\s+/).slice(-2).join(' '), p = libre(SUITES.filter(([r]) => r.test(fin)).map(x => x[1])) || libre(RESTE) || libre(SUITES.map(x => x[1])); return p ? (texte === t ? ' ' : '') + p : ''
  }
  return { LETTRE, ouvre, change, compte, phrase, suite }
})()
if (typeof module !== 'undefined') module.exports = PLUME
