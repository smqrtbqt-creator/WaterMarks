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
	<p class="lede">
		Dépôt des sujets :
		<a href="{base}/stav">1re STAV</a>,
		<a href="{base}/cce">Seconde CCE</a>,
		<a href="{base}/cgea">1re CGEA</a>,
		<a href="{base}/sapat">SAPAT</a>,
		<a href="{base}/btsa">BTSA GEMEAU</a>,
		<a href="{base}/aqua">Aqua</a>.
		<a href="{base}/tp/examen">Examen</a>.
		<a href="{base}/tp/devoirs">Récupérer les devoirs</a>
	</p>
	<TpCatalog />
</div>
