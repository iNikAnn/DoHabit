import { describe, expect, test } from 'vitest';
import { requireOwnerTokenHash } from './auth';

const OWNER_HASH = '930bbdc51b6aed5c2a5678fd6e28dee7a05e8a4b643cfc0b4427c3efb86c0d94';

describe('requireOwnerTokenHash', () => {
	test('returns SHA-256 hash of bearer token', async () => {
		const request = new Request('https://example.com', {
			headers: { Authorization: 'Bearer secret-token' }
		});

		const hash = await requireOwnerTokenHash(request);

		expect(hash).toBe(OWNER_HASH);
	});

	test.each(['bearer secret-token', 'BEARER   secret-token', 'Bearer\tsecret-token'])(
		'accepts bearer header "%s"',
		async (header) => {
			const request = new Request('https://example.com', {
				headers: { Authorization: header }
			});

			await expect(requireOwnerTokenHash(request)).resolves.toBe(OWNER_HASH);
		}
	);

	test.each([undefined, 'Basic abc', 'Bearer', 'Bearer secret token'])(
		'throws 401 for invalid authorization header "%s"',
		async (header) => {
			const request = new Request('https://example.com', {
				headers: header ? { Authorization: header } : {}
			});

			await expect(requireOwnerTokenHash(request)).rejects.toMatchObject({
				status: 401,
				message: 'Unauthorized'
			});
		}
	);
});
