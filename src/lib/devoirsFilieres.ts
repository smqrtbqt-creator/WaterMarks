export const devoirsFilieres = [
	{ id: 'stav', href: '/stav', label: '1re STAV', marque: 'Première STAV', eleves: '1re STAV' },
	{ id: 'cce', href: '/cce', label: 'Seconde CCE', marque: 'Seconde CCE', eleves: 'Seconde CCE' },
	{ id: 'cgea', href: '/cgea', label: '1re CGEA', marque: 'Première CGEA', eleves: '1re CGEA' },
	{ id: 'sapat', href: '/sapat', label: 'SAPAT', marque: 'SAPAT', eleves: 'SAPAT' },
	{ id: 'btsa', href: '/btsa', label: 'BTSA GEMEAU', marque: 'BTSA GEMEAU', eleves: 'BTSA GEMEAU' },
	{ id: 'aqua', href: '/aqua', label: 'Aqua', marque: 'Seconde Aquaculture', eleves: 'Seconde Aquaculture' }
] as const;

export type FiliereId = (typeof devoirsFilieres)[number]['id'];

export function filiereById(id: FiliereId) {
	return devoirsFilieres.find((filiere) => filiere.id === id)!;
}
