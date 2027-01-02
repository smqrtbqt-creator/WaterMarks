import { fail } from '@sveltejs/kit';
import { listTousSujets } from '$lib/server/cgeaSujets';
import { codeDevoirsValide, devoirsOuverts, ouvrirDevoirs } from '$lib/server/devoirsAcces';
import {
	EXAMEN_MAX_BYTES,
	allowedExtension,
	classeExamenValide,
	cleanText,
	listExamens,
	saveExamen,
	setExamenActif
} from '$lib/server/examenSujets';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies }) => {
	const ouvert = devoirsOuverts(cookies);
	return {
		ouvert,
		sujets: ouvert ? await listTousSujets() : [],
		examens: ouvert ? await listExamens() : []
	};
};

function exigerCode(cookies: Parameters<typeof devoirsOuverts>[0]) {
	if (!devoirsOuverts(cookies)) return fail(403, { message: 'Code requis.' });
	return null;
}

export const actions: Actions = {
	ouvrir: async ({ request, cookies }) => {
		const form = await request.formData();
		const code = String(form.get('code') ?? '').trim();
		if (!codeDevoirsValide(code)) {
			return fail(403, { message: 'Code incorrect.' });
		}
		ouvrirDevoirs(cookies);
		return { ok: true };
	},
	deposer: async ({ request, cookies }) => {
		const refuse = exigerCode(cookies);
		if (refuse) return refuse;
		const form = await request.formData();
		const titre = cleanText(String(form.get('titre') ?? ''), 140);
		const classe = cleanText(String(form.get('classe') ?? ''), 40);
		const fichier = form.get('fichier');

		if (titre.length < 2) return fail(400, { message: 'Indique le titre du sujet.', titre, classe });
		if (!classeExamenValide(classe)) {
			return fail(400, { message: 'Choisis la classe.', titre, classe });
		}
		if (!(fichier instanceof File) || fichier.size === 0) {
			return fail(400, { message: 'Choisis le fichier du sujet.', titre, classe });
		}
		if (!allowedExtension(fichier.name)) {
			return fail(400, {
				message: 'Formats acceptés : PDF, LibreOffice, Word, tableur, présentation, texte.',
				titre,
				classe
			});
		}
		if (fichier.size > EXAMEN_MAX_BYTES) {
			return fail(400, { message: 'Le fichier dépasse 15 Mo.', titre, classe });
		}

		const bytes = new Uint8Array(await fichier.arrayBuffer());
		await saveExamen({ titre, classe, fichier: fichier.name, bytes });
		return { ok: true, depose: true };
	},
	basculer: async ({ request, cookies }) => {
		const refuse = exigerCode(cookies);
		if (refuse) return refuse;
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const actif = String(form.get('actif') ?? '') === '1';
		const sujet = await setExamenActif(id, actif);
		if (!sujet) return fail(404, { message: 'Sujet d’examen introuvable.' });
		return { ok: true, examen: true };
	}
};
