// Stable across reloads. Every five nights include one of each encounter.
export const nights=[
 ['Veilleurs','Les équipes au travail attirent les Veilleurs. Mets une rue menacée au repos pour éviter 2 points de force supplémentaires.'],
 ['Brume','La brume retire 2 de portée dans les rues attaquées, puis 1 dès la Couronne. Un relais relié ou un rayon reçu dissipe le brouillard.'],
 ['Marée noire','Une brèche ajoute 2 de corruption et en propage 1 à la rue suivante, dans le sens horaire. Un bastion occupé ou les secours arrêtent la propagation.'],
 ['Silence','Les éclaireurs s’immobilisent et le repos ne calme plus la peur. Les sanctuaires et la veillée commune restent efficaces.'],
 ['Éclipse','Le foyer ne produit plus ses deux huiles et les rues demandent 2 de chaleur. Toutes les dix nuits, les six quartiers sont attaqués.']
]
export function night(s){
 const slot=(s.day-1)%5
 if(slot===4)return 4
 const cycle=Math.floor((s.day-1)/5)
 return (slot+cycle*(1+((s.seed>>>0)%3)))%4
}
