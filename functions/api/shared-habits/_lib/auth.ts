/* eslint-disable i18next/no-literal-string */

export function getBearerToken(request: Request): string | null {
	const header = request.headers.get('Authorization');
	return header?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? null;
}

export async function sha256Hex(value: string): Promise<string> {
	const digest = await crypto.subtle.digest(
		'SHA-256',
		new TextEncoder().encode(value)
	);

	return Array.from(new Uint8Array(digest))
		.map((byte) => byte.toString(16).padStart(2, '0'))
		.join('');
}