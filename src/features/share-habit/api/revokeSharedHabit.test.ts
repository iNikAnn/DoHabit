import { afterEach, describe, expect, test, vi } from 'vitest';
import { revokeSharedHabit } from './revokeSharedHabit';

describe('revokeSharedHabit', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('deletes the shared habit with the owner secret', async () => {
		const fetchMock = vi.fn().mockResolvedValue({ ok: true });
		vi.stubGlobal('fetch', fetchMock);

		await expect(revokeSharedHabit('share-1', 'owner-secret'))
			.resolves.toBeUndefined();

		expect(fetchMock).toHaveBeenCalledWith('/api/shared-habits/revoke', {
			method: 'DELETE',
			headers: {
				Authorization: 'Bearer owner-secret',
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ shareId: 'share-1' })
		});
	});

	test('throws when the API rejects the request', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

		await expect(revokeSharedHabit('share-1', 'owner-secret'))
			.rejects.toThrow('Failed to revoke shared habit');
	});
});
