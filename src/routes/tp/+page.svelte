<script lang="ts">
	import { base } from '$app/paths';
	import ProjectSwitch from '$lib/components/ProjectSwitch.svelte';
	import TpCatalog from '$lib/components/TpCatalog.svelte';
</script>

<svelte:head>
	<title>TP</title>
</svelte:head>

<div class="app tp-docs">
	<header class="top">
		<div class="brand">
			<p class="mark">Travaux pratiques</p>
			<h1>TP</h1>
			<ProjectSwitch current="tp" />
		</div>
	</header>
	<p class="lede"><a href="{base}/tp/devoirs">Récupérer les devoirs</a></p>
	<TpCatalog />
</div>
