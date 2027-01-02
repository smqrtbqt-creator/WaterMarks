import { chargerDepot, deposerSujet } from '$lib/server/depotSujets';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => chargerDepot('stav');

export const actions: Actions = {
	default: async ({ request }) => deposerSujet('stav', request)
};
