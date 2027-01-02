<script lang="ts">
	import { base } from '$app/paths';
	import ProjectSwitch from '$lib/components/ProjectSwitch.svelte';
	import { devoirsFilieres } from '$lib/devoirsFilieres';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	function quand(iso: string): string {
		return new Date(iso).toLocaleString('fr-FR', {
			timeZone: 'Europe/Paris',
			dateStyle: 'short',
			timeStyle: 'short'
		});
	}

	function taille(octets: number): string {
		if (octets < 1024) return `${octets} o`;
		if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
		return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
	}
</script>

<svelte:head>
	<title>Devoirs</title>
</svelte:head>

<div class="app cgea-depot">
	<header class="top">
		<div class="brand">
			<p class="mark">Travaux pratiques</p>
			<h1>Devoirs</h1>
			<ProjectSwitch current="tp" />
		</div>
	</header>

	{#if !data.ouvert}
		<p class="lede">Saisir le code pour récupérer les devoirs déposés.</p>
		<form class="cgea-form" method="POST">
			<label>
				Code
				<input name="code" type="password" autocomplete="off" required />
			</label>
			{#if form?.message}
				<p class="cgea-error" role="alert">{form.message}</p>
			{/if}
			<button class="primary" type="submit">Ouvrir les devoirs</button>
		</form>
	{:else}
		<p class="lede">Devoirs déposés. Chaque fichier se télécharge séparément.</p>
		{#each devoirsFilieres as filiere (filiere.id)}
			{@const sujets = data.sujets.filter((sujet) => sujet.filiere === filiere.id)}
			<section class="cgea-list" aria-labelledby="devoirs-{filiere.id}">
				<h2 id="devoirs-{filiere.id}">{filiere.label}</h2>
				{#if sujets.length === 0}
					<p class="lede">Aucun devoir déposé pour l’instant.</p>
				{:else}
					<ul>
						{#each sujets as sujet (sujet.id)}
							<li>
								<p class="cgea-title">{sujet.titre}</p>
								<p class="cgea-meta">{sujet.eleve} · {quand(sujet.deposeLe)} · {taille(sujet.octets)}</p>
								<a href="{base}/tp/devoirs/fichier/{sujet.id}">{sujet.fichier}</a>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		{/each}
	{/if}
</div>
