import { fail } from '@sveltejs/kit';
import { listTousSujets } from '$lib/server/cgeaSujets';
import { codeDevoirsValide, devoirsOuverts, ouvrirDevoirs } from '$lib/server/devoirsAcces';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies }) => {
	const ouvert = devoirsOuverts(cookies);
	return { ouvert, sujets: ouvert ? await listTousSujets() : [] };
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const form = await request.formData();
		const code = String(form.get('code') ?? '').trim();
		if (!codeDevoirsValide(code)) {
			return fail(403, { message: 'Code incorrect.' });
		}
		ouvrirDevoirs(cookies);
		return { ok: true };
	}
};
