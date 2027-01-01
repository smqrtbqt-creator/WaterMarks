import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';

const COOKIE = 'devoirs';

export function devoirsToken(): string {
	return createHmac('sha256', 'flow').update('devoirs-cgea').digest('hex');
}

export function codeDevoirsValide(code: string): boolean {
	const attendu = Buffer.from('flow');
	const recu = Buffer.from(code);
	if (attendu.length !== recu.length) return false;
	return timingSafeEqual(attendu, recu);
}

export function devoirsOuverts(cookies: Cookies): boolean {
	const recu = cookies.get(COOKIE) ?? '';
	const attendu = devoirsToken();
	const a = Buffer.from(recu);
	const b = Buffer.from(attendu);
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}

export function ouvrirDevoirs(cookies: Cookies): void {
	cookies.set(COOKIE, devoirsToken(), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: 60 * 60 * 8
	});
}
