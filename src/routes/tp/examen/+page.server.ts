import { listExamensActifs } from '$lib/server/examenSujets';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { examens: await listExamensActifs() };
};
