<script lang="ts">
	import ProjectSwitch from '$lib/components/ProjectSwitch.svelte';
	import { filiereById, type FiliereId } from '$lib/devoirsFilieres';

	type Sujet = {
		id: string;
		eleve: string;
		titre: string;
		fichier: string;
		deposeLe: string;
		octets: number;
	};

	type FormState = {
		message?: string;
		eleve?: string;
		titre?: string;
		ok?: boolean;
	} | null;

	let {
		filiere,
		sujets,
		form
	}: {
		filiere: FiliereId;
		sujets: Sujet[];
		form: FormState;
	} = $props();

	const infos = $derived(filiereById(filiere));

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
	<title>{infos.label} — dépôt des sujets</title>
</svelte:head>

<div class="app cgea-depot">
	<header class="top">
		<div class="brand">
			<p class="mark">{infos.marque}</p>
			<h1>Dépôt des sujets</h1>
			<ProjectSwitch current={filiere} />
		</div>
	</header>

	<p class="lede">
		Les élèves de {infos.eleves} déposent ici le fichier de leur sujet. Indique ton nom, le titre, puis le fichier.
	</p>

	<form class="cgea-form" method="POST" enctype="multipart/form-data">
		<label>
			Nom et prénom
			<input name="eleve" maxlength="80" required value={form?.eleve ?? ''} autocomplete="name" />
		</label>
		<label>
			Titre du sujet
			<input name="titre" maxlength="140" required value={form?.titre ?? ''} />
		</label>
		<label>
			Fichier
			<input
				name="fichier"
				type="file"
				required
				accept=".pdf,.odt,.docx,.doc,.xlsx,.ods,.odp,.pptx,.txt,.csv"
			/>
		</label>
		<p class="cgea-hint">PDF, LibreOffice, Word, tableur ou présentation. 15 Mo au plus.</p>
		{#if form?.message}
			<p class="cgea-error" role="alert">{form.message}</p>
		{/if}
		{#if form?.ok}
			<p class="cgea-ok" role="status">Sujet déposé.</p>
		{/if}
		<button class="primary" type="submit">Déposer le sujet</button>
	</form>

	<section class="cgea-list" aria-labelledby="sujets-deposes">
		<h2 id="sujets-deposes">Sujets déposés</h2>
		{#if sujets.length === 0}
			<p class="lede">Aucun sujet déposé pour l’instant.</p>
		{:else}
			<ul>
				{#each sujets as sujet (sujet.id)}
					<li>
						<p class="cgea-title">{sujet.titre}</p>
						<p class="cgea-meta">{sujet.eleve} · {quand(sujet.deposeLe)} · {taille(sujet.octets)}</p>
						<p class="cgea-meta">{sujet.fichier}</p>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>
