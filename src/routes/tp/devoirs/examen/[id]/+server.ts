import { error } from '@sveltejs/kit';
import { devoirsOuverts } from '$lib/server/devoirsAcces';
import { examenDownload, readExamenFile } from '$lib/server/examenSujets';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, cookies }) => {
	if (!devoirsOuverts(cookies)) throw error(403, 'Code requis');
	const found = await readExamenFile(params.id);
	if (!found) throw error(404, 'Sujet introuvable');
	return examenDownload(found.sujet, found.bytes);
};
