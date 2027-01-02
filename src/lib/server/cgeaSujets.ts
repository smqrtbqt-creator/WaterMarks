import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { devoirsFilieres, type FiliereId } from '$lib/devoirsFilieres';

export const CGEA_MAX_BYTES = 15 * 1024 * 1024;

const ALLOWED = new Set(['.pdf', '.odt', '.docx', '.doc', '.xlsx', '.ods', '.odp', '.pptx', '.txt', '.csv']);

export type CgeaSujet = {
	id: string;
	eleve: string;
	titre: string;
	fichier: string;
	deposeLe: string;
	octets: number;
};

export type SujetDepose = CgeaSujet & {
	filiere: FiliereId;
};

type IndexFile = {
	sujets: CgeaSujet[];
};

const DIRS: Record<FiliereId, { env: string; folder: string }> = {
	stav: { env: 'STAV_SUJETS_DIR', folder: 'sujets-stav' },
	cce: { env: 'CCE_SUJETS_DIR', folder: 'sujets-cce' },
	cgea: { env: 'CGEA_SUJETS_DIR', folder: 'sujets-cgea' },
	sapat: { env: 'SAPAT_SUJETS_DIR', folder: 'sujets-sapat' },
	btsa: { env: 'BTSA_SUJETS_DIR', folder: 'sujets-btsa' },
	aqua: { env: 'AQUA_SUJETS_DIR', folder: 'sujets-aqua' }
};

export function sujetsDir(filiere: FiliereId): string {
	const spec = DIRS[filiere];
	return process.env[spec.env] ?? join(process.cwd(), 'data', spec.folder);
}

function indexPath(filiere: FiliereId): string {
	return join(sujetsDir(filiere), 'index.json');
}

export function extensionOf(filename: string): string {
	const match = filename.toLowerCase().match(/(\.[a-z0-9]+)$/);
	return match?.[1] ?? '';
}

export function allowedExtension(filename: string): boolean {
	return ALLOWED.has(extensionOf(filename));
}

export function cleanText(value: string, max: number): string {
	return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

export async function listSujets(filiere: FiliereId): Promise<CgeaSujet[]> {
	try {
		const raw = await readFile(indexPath(filiere), 'utf8');
		const parsed = JSON.parse(raw) as IndexFile;
		return Array.isArray(parsed.sujets) ? parsed.sujets : [];
	} catch {
		return [];
	}
}

export async function listTousSujets(): Promise<SujetDepose[]> {
	const groupes = await Promise.all(
		devoirsFilieres.map(async (filiere) => {
			const sujets = await listSujets(filiere.id);
			return sujets.map((sujet) => ({ ...sujet, filiere: filiere.id }));
		})
	);
	return groupes.flat().sort((a, b) => b.deposeLe.localeCompare(a.deposeLe));
}

export async function saveSujet(
	filiere: FiliereId,
	input: {
		eleve: string;
		titre: string;
		fichier: string;
		bytes: Uint8Array;
	}
): Promise<CgeaSujet> {
	const dir = sujetsDir(filiere);
	await mkdir(dir, { recursive: true });
	const id = crypto.randomUUID();
	const stored = `${id}${extensionOf(input.fichier)}`;
	await writeFile(join(dir, stored), input.bytes);
	const sujet: CgeaSujet = {
		id,
		eleve: input.eleve,
		titre: input.titre,
		fichier: input.fichier,
		deposeLe: new Date().toISOString(),
		octets: input.bytes.byteLength
	};
	const sujets = await listSujets(filiere);
	sujets.unshift(sujet);
	await writeFile(indexPath(filiere), JSON.stringify({ sujets }, null, '\t'));
	return sujet;
}

export async function readSujetFile(id: string): Promise<{ sujet: SujetDepose; bytes: Buffer } | null> {
	if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
	for (const filiere of devoirsFilieres) {
		const sujet = (await listSujets(filiere.id)).find((item) => item.id === id);
		if (!sujet) continue;
		try {
			const bytes = await readFile(join(sujetsDir(filiere.id), `${sujet.id}${extensionOf(sujet.fichier)}`));
			return { sujet: { ...sujet, filiere: filiere.id }, bytes };
		} catch {
			return null;
		}
	}
	return null;
}

export function contentType(filename: string): string {
	const ext = extensionOf(filename);
	if (ext === '.pdf') return 'application/pdf';
	if (ext === '.txt') return 'text/plain; charset=utf-8';
	if (ext === '.csv') return 'text/csv; charset=utf-8';
	return 'application/octet-stream';
}
