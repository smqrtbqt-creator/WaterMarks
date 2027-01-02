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
		<form class="cgea-form" method="POST" action="?/ouvrir">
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

		<section class="cgea-list examen-admin" aria-labelledby="devoirs-examen">
			<h2 id="devoirs-examen">Examen</h2>
			<p class="lede">
				Dépose ici les sujets au dernier moment. Un sujet inactif reste invisible pour les élèves.
				Les sujets actifs apparaissent sur la page Examen.
			</p>

			<form class="cgea-form" method="POST" action="?/deposer" enctype="multipart/form-data">
				<label>
					Titre du sujet
					<input name="titre" maxlength="140" required value={form?.titre ?? ''} />
				</label>
				<label>
					Classe
					<select name="classe" required>
						<option value="">Choisir la classe</option>
						<option value="Toutes les classes" selected={form?.classe === 'Toutes les classes'}>
							Toutes les classes
						</option>
						{#each devoirsFilieres as filiere (filiere.id)}
							<option value={filiere.label} selected={form?.classe === filiere.label}>{filiere.label}</option>
						{/each}
					</select>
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
				<p class="cgea-hint">PDF, LibreOffice, Word, tableur ou présentation. 15 Mo au plus. Le sujet est déposé inactif.</p>
				{#if form?.message}
					<p class="cgea-error" role="alert">{form.message}</p>
				{/if}
				{#if form?.ok && form?.depose}
					<p class="cgea-ok" role="status">Sujet d’examen déposé. Il est inactif.</p>
				{/if}
				<button class="primary" type="submit">Déposer le sujet d’examen</button>
			</form>

			{#if data.examens.length === 0}
				<p class="lede">Aucun sujet d’examen déposé pour l’instant.</p>
			{:else}
				<ul>
					{#each data.examens as sujet (sujet.id)}
						<li>
							<p class="cgea-title">{sujet.titre}</p>
							<p class="cgea-meta">{sujet.classe} · {quand(sujet.deposeLe)} · {taille(sujet.octets)}</p>
							<p class="cgea-meta">{sujet.fichier}</p>
							<p class="examen-etat" class:actif={sujet.actif}>{sujet.actif ? 'Actif' : 'Inactif'}</p>
							<div class="examen-actions">
								<a href="{base}/tp/devoirs/examen/{sujet.id}">{sujet.fichier}</a>
								<form method="POST" action="?/basculer">
									<input type="hidden" name="id" value={sujet.id} />
									<input type="hidden" name="actif" value={sujet.actif ? '0' : '1'} />
									<button class="ghost" type="submit">
										{sujet.actif ? 'Rendre inactif' : 'Rendre actif'}
									</button>
								</form>
							</div>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/if}
</div>
