import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { devoirsFilieres } from '$lib/devoirsFilieres';
import { CGEA_MAX_BYTES, allowedExtension, cleanText, contentType, extensionOf } from '$lib/server/cgeaSujets';

export const EXAMEN_MAX_BYTES = CGEA_MAX_BYTES;

export type ExamenSujet = {
	id: string;
	titre: string;
	classe: string;
	fichier: string;
	deposeLe: string;
	octets: number;
	actif: boolean;
};

type IndexFile = {
	sujets: ExamenSujet[];
};

export function examenDir(): string {
	return process.env.EXAMEN_SUJETS_DIR ?? join(process.cwd(), 'data', 'sujets-examen');
}

function indexPath(): string {
	return join(examenDir(), 'index.json');
}

export function classeExamenValide(classe: string): boolean {
	if (classe === 'Toutes les classes') return true;
	return devoirsFilieres.some((filiere) => filiere.label === classe);
}

export async function listExamens(): Promise<ExamenSujet[]> {
	try {
		const raw = await readFile(indexPath(), 'utf8');
		const parsed = JSON.parse(raw) as IndexFile;
		if (!Array.isArray(parsed.sujets)) return [];
		return parsed.sujets.map((sujet) => ({ ...sujet, actif: Boolean(sujet.actif) }));
	} catch {
		return [];
	}
}

export async function listExamensActifs(): Promise<ExamenSujet[]> {
	return (await listExamens()).filter((sujet) => sujet.actif);
}

async function writeIndex(sujets: ExamenSujet[]): Promise<void> {
	await mkdir(examenDir(), { recursive: true });
	await writeFile(indexPath(), JSON.stringify({ sujets }, null, '\t'));
}

export async function saveExamen(input: {
	titre: string;
	classe: string;
	fichier: string;
	bytes: Uint8Array;
}): Promise<ExamenSujet> {
	const dir = examenDir();
	await mkdir(dir, { recursive: true });
	const id = crypto.randomUUID();
	const stored = `${id}${extensionOf(input.fichier)}`;
	await writeFile(join(dir, stored), input.bytes);
	const sujet: ExamenSujet = {
		id,
		titre: input.titre,
		classe: input.classe,
		fichier: input.fichier,
		deposeLe: new Date().toISOString(),
		octets: input.bytes.byteLength,
		actif: false
	};
	const sujets = await listExamens();
	sujets.unshift(sujet);
	await writeIndex(sujets);
	return sujet;
}

export async function setExamenActif(id: string, actif: boolean): Promise<ExamenSujet | null> {
	if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
	const sujets = await listExamens();
	const sujet = sujets.find((item) => item.id === id);
	if (!sujet) return null;
	sujet.actif = actif;
	await writeIndex(sujets);
	return sujet;
}

export async function readExamenFile(
	id: string,
	options: { actifSeulement?: boolean } = {}
): Promise<{ sujet: ExamenSujet; bytes: Buffer } | null> {
	if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
	const sujet = (await listExamens()).find((item) => item.id === id);
	if (!sujet) return null;
	if (options.actifSeulement && !sujet.actif) return null;
	try {
		const bytes = await readFile(join(examenDir(), `${sujet.id}${extensionOf(sujet.fichier)}`));
		return { sujet, bytes };
	} catch {
		return null;
	}
}

export function examenDownload(sujet: ExamenSujet, bytes: Buffer): Response {
	const filename = sujet.fichier.replace(/["\r\n]/g, '');
	return new Response(bytes, {
		headers: {
			'content-type': contentType(filename),
			'content-disposition': `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
			'content-length': String(bytes.byteLength)
		}
	});
}

export { allowedExtension, cleanText };
