import { chargerDepot, deposerSujet } from '$lib/server/depotSujets';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => chargerDepot('aqua');

export const actions: Actions = {
	default: async ({ request }) => deposerSujet('aqua', request)
};
