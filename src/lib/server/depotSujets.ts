import { fail } from '@sveltejs/kit';
import type { FiliereId } from '$lib/devoirsFilieres';
import {
	CGEA_MAX_BYTES,
	allowedExtension,
	cleanText,
	listSujets,
	saveSujet
} from '$lib/server/cgeaSujets';

export async function chargerDepot(filiere: FiliereId) {
	return { sujets: await listSujets(filiere) };
}

export async function deposerSujet(filiere: FiliereId, request: Request) {
	const form = await request.formData();
	const eleve = cleanText(String(form.get('eleve') ?? ''), 80);
	const titre = cleanText(String(form.get('titre') ?? ''), 140);
	const fichier = form.get('fichier');

	if (eleve.length < 2) return fail(400, { message: 'Indique ton nom.', eleve, titre });
	if (titre.length < 2) return fail(400, { message: 'Indique le titre du sujet.', eleve, titre });
	if (!(fichier instanceof File) || fichier.size === 0) {
		return fail(400, { message: 'Choisis le fichier du sujet.', eleve, titre });
	}
	if (!allowedExtension(fichier.name)) {
		return fail(400, {
			message: 'Formats acceptés : PDF, LibreOffice, Word, tableur, présentation, texte.',
			eleve,
			titre
		});
	}
	if (fichier.size > CGEA_MAX_BYTES) {
		return fail(400, { message: 'Le fichier dépasse 15 Mo.', eleve, titre });
	}

	const bytes = new Uint8Array(await fichier.arrayBuffer());
	await saveSujet(filiere, { eleve, titre, fichier: fichier.name, bytes });
	return { ok: true };
}
