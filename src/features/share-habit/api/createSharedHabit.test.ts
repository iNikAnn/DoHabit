import { afterEach, describe, expect, test, vi } from 'vitest';
import { createSharedHabit } from './createSharedHabit';

describe('createSharedHabit', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('posts the encrypted snapshot with the owner secret', async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: () => Promise.resolve({ shareId: 'share-1', revision: 1 })
		});
		vi.stubGlobal('fetch', fetchMock);

		await expect(createSharedHabit({
			shareId: 'share-1',
			encryptedSnapshot: 'encrypted-snapshot'
		}, 'owner-secret')).resolves.toEqual({
			shareId: 'share-1',
			revision: 1
		});

		expect(fetchMock).toHaveBeenCalledWith('/api/shared-habits/create', {
			method: 'POST',
			headers: {
				Authorization: 'Bearer owner-secret',
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				shareId: 'share-1',
				encryptedSnapshot: 'encrypted-snapshot'
			})
		});
	});

	test('throws when the API rejects the request', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

		await expect(createSharedHabit({
			shareId: 'share-1',
			encryptedSnapshot: 'encrypted-snapshot'
		}, 'owner-secret')).rejects.toThrow('Failed to create shared habit');
	});
});
