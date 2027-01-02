<script lang="ts">
	import { base } from '$app/paths';
	import ProjectSwitch from '$lib/components/ProjectSwitch.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	function taille(octets: number): string {
		if (octets < 1024) return `${octets} o`;
		if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
		return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
	}
</script>

<svelte:head>
	<title>Examen</title>
</svelte:head>

<div class="app cgea-depot">
	<header class="top">
		<div class="brand">
			<p class="mark">Travaux pratiques</p>
			<h1>Examen</h1>
			<ProjectSwitch current="tp" />
		</div>
	</header>

	<p class="lede">Sujets d’examen disponibles. Chaque fichier se télécharge séparément.</p>

	<section class="cgea-list" aria-labelledby="examen-liste">
		<h2 id="examen-liste">Sujets</h2>
		{#if data.examens.length === 0}
			<p class="lede">Aucun sujet d’examen n’est ouvert pour l’instant.</p>
		{:else}
			<ul>
				{#each data.examens as sujet (sujet.id)}
					<li>
						<p class="cgea-title">{sujet.titre}</p>
						<p class="cgea-meta">{sujet.classe} · {taille(sujet.octets)}</p>
						<a href="{base}/tp/examen/fichier/{sujet.id}">{sujet.fichier}</a>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>
