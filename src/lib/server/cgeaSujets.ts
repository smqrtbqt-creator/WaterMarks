import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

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

type IndexFile = {
	sujets: CgeaSujet[];
};

export function sujetsDir(): string {
	return process.env.CGEA_SUJETS_DIR ?? join(process.cwd(), 'data', 'sujets-cgea');
}

function indexPath(): string {
	return join(sujetsDir(), 'index.json');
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

export async function listSujets(): Promise<CgeaSujet[]> {
	try {
		const raw = await readFile(indexPath(), 'utf8');
		const parsed = JSON.parse(raw) as IndexFile;
		return Array.isArray(parsed.sujets) ? parsed.sujets : [];
	} catch {
		return [];
	}
}

export async function saveSujet(input: {
	eleve: string;
	titre: string;
	fichier: string;
	bytes: Uint8Array;
}): Promise<CgeaSujet> {
	const dir = sujetsDir();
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
	const sujets = await listSujets();
	sujets.unshift(sujet);
	await writeFile(indexPath(), JSON.stringify({ sujets }, null, '\t'));
	return sujet;
}

export async function readSujetFile(id: string): Promise<{ sujet: CgeaSujet; bytes: Buffer } | null> {
	if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
	const sujet = (await listSujets()).find((item) => item.id === id);
	if (!sujet) return null;
	try {
		const bytes = await readFile(join(sujetsDir(), `${sujet.id}${extensionOf(sujet.fichier)}`));
		return { sujet, bytes };
	} catch {
		return null;
	}
}

export function contentType(filename: string): string {
	const ext = extensionOf(filename);
	if (ext === '.pdf') return 'application/pdf';
	if (ext === '.txt') return 'text/plain; charset=utf-8';
	if (ext === '.csv') return 'text/csv; charset=utf-8';
	return 'application/octet-stream';
}
