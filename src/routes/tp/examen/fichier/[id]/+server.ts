import { error } from '@sveltejs/kit';
import { examenDownload, readExamenFile } from '$lib/server/examenSujets';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const found = await readExamenFile(params.id, { actifSeulement: true });
	if (!found) throw error(404, 'Sujet introuvable');
	return examenDownload(found.sujet, found.bytes);
};
