import { afterEach, describe, expect, test, vi } from 'vitest';
import { updateSharedHabit } from './updateSharedHabit';

describe('updateSharedHabit', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('posts the encrypted snapshot with the owner secret', async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: () => Promise.resolve({ shareId: 'share-1', revision: 2 })
		});
		vi.stubGlobal('fetch', fetchMock);

		await expect(updateSharedHabit({
			shareId: 'share-1',
			encryptedSnapshot: 'encrypted-snapshot'
		}, 'owner-secret')).resolves.toEqual({
			shareId: 'share-1',
			revision: 2
		});

		expect(fetchMock).toHaveBeenCalledWith('/api/shared-habits/update', {
			method: 'PUT',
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

		await expect(updateSharedHabit({
			shareId: 'share-1',
			encryptedSnapshot: 'encrypted-snapshot'
		}, 'owner-secret')).rejects.toThrow('Failed to update shared habit');
	});
});
