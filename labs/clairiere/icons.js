'use strict'
const icons={
 undo:['M14 7 6 14l8 6M7 14Q27 9 26 25'],
 redo:['M18 7l8 7-8 6M25 14Q5 9 6 25'],
 center:['M4 13V5h8m8 0h8v8m0 6v8h-8m-8 0H4v-8','tM20 11l-2 7-7 3 3-8Z'],
 sky:['yM22 16a6 6 0 1 1-12 0 6 6 0 1 1 12 0','M16 3v3m0 20v3M3 16h3m20 0h3M7 7l2 2m14 14 2 2M7 25l2-2M23 9l2-2'],
 menu:['yM7 5l17-2 2 24-17 2Z','M11 5l2 23m2-18 6-1m-6 5 5-.6M5 10h5m-4 6h4m-4 6h5'],
 Vue:['tM2 17Q16-2 30 17Q16 34 2 17Z','wM22 16a6 6 0 1 1-12 0 6 6 0 1 1 12 0','M16 14v4'],
 Bâtir:['wM6 14l9-10 11 11v12H6Z','rM2 15 15 2l15 13-3 2L15 7 5 18Z','yM12 27v-6a3 3 0 0 1 6 0v6Z','M22 19v3'],
 Mur:['yM3 9l6 1v4l4 1V9l6-1v5l5-1V6l5-1v19l-15 4-11-3Z','M4 19l10 2 15-3m-15-3v13m7-8v5M9 15v4'],
 Tracer:['gM3 26l6-11 5 5 8-12 8 18Z','yM5 29q3-5 12-7T15 16q17 2 6 8l-3 5Z'],
 Jardin:['gM16 26C1 25 3 15 7 14Q5 6 12 7Q16-2 23 7Q30 8 26 16Q32 26 16 26Z','M16 29V13m0 8 6-6m-6 4-5-5'],
 Relief:['gM2 26Q8 4 16 18Q24-6 30 26Z','M8 8h7M11.5 4v8M17 18l3 5'],
 Ajuster:['yM5 27l1-7L22 4l6 6-16 16Z','rM19 7l4-4q5 0 6 6l-4 4Z','M6 20l6 6M3 29h26'],
 Effacer:['rM3 21 17 5q2-2 4 0l8 7-14 16H11Z','wM3 21l7-8 11 9-6 6h-4Z','M15 28h14']
}
function icon(name){
 const colors={t:'#8bc8bd',g:'#a9c876',y:'#f5c46e',w:'#fffdf3',r:'#e58460'}
 return '<svg viewBox="0 0 32 32" aria-hidden="true">'+icons[name].map(p=>'<path fill="'+(colors[p[0]]||'none')+'" d="'+p.slice(p.indexOf('M'))+'"/>').join('')+'</svg>'
}
icons.Tourner=['tM6 17A10 10 0 1 1 15 26L16 22A6 6 0 1 0 10 17L14 17L8 24L2 17Z']
icons.Miroir=['yM12 6L3 25H12Z','tM20 6L29 25H20Z','M16 3V29']
icons.Dupliquer=['tM5 6H19V21H5Z','wM12 12H27V27H12Z','M16 20H23M19 16V24']

icons.move=['M16 3V29M3 16H29M11 8L16 3L21 8M11 24L16 29L21 24M8 11L3 16L8 21M24 11L29 16L24 21']
icons.orbit=['tM10 15a6 6 0 1 1 12 0a6 6 0 1 1-12 0','M8 12C-6 16 6 25 19 24C31 23 34 15 24 12M14 20L19 24L15 28']
