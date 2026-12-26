import { HttpError } from './http';

/** Extracts the token from a Bearer Authorization header. */
function getBearerToken(request: Request): string | null {
	const header = request.headers.get('Authorization');
	return header?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? null;
}

/** Returns a lowercase hex SHA-256 digest for owner secrets. */
async function sha256Hex(value: string): Promise<string> {
	const digest = await crypto.subtle.digest(
		'SHA-256',
		new TextEncoder().encode(value)
	);

	return Array.from(new Uint8Array(digest))
		.map((byte) => byte.toString(16).padStart(2, '0'))
		.join('');
}

/**
 * Reads the owner secret from the Authorization header and returns its hash.
 */
export async function requireOwnerTokenHash(request: Request): Promise<string> {
	const ownerSecret = getBearerToken(request);

	if (!ownerSecret) {
		throw new HttpError(401, 'Unauthorized');
	}

	return sha256Hex(ownerSecret);
}
