import { chargerDepot, deposerSujet } from '$lib/server/depotSujets';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => chargerDepot('sapat');

export const actions: Actions = {
	default: async ({ request }) => deposerSujet('sapat', request)
};
