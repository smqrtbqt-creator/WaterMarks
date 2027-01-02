import { error } from '@sveltejs/kit';
import { contentType, readSujetFile } from '$lib/server/cgeaSujets';
import { devoirsOuverts } from '$lib/server/devoirsAcces';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, cookies }) => {
	if (!devoirsOuverts(cookies)) throw error(403, 'Code requis');
	const found = await readSujetFile(params.id);
	if (!found || found.sujet.filiere !== 'sapat') throw error(404, 'Sujet introuvable');
	const filename = found.sujet.fichier.replace(/["\r\n]/g, '');
	return new Response(found.bytes, {
		headers: {
			'content-type': contentType(filename),
			'content-disposition': `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
			'content-length': String(found.bytes.byteLength)
		}
	});
};
