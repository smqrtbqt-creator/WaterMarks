<script lang="ts">
	import DepotSujets from '$lib/components/DepotSujets.svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<DepotSujets filiere="btsa" sujets={data.sujets} {form} />
