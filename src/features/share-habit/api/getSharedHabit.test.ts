import { afterEach, describe, expect, test, vi } from 'vitest';
import { getSharedHabit } from './getSharedHabit';

describe('getSharedHabit', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('gets the encrypted shared habit by encoded share id', async () => {
		const record = {
			shareId: 'share 1',
			encryptedSnapshot: 'encrypted-snapshot',
			revision: 3
		};
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			json: () => Promise.resolve(record)
		});
		vi.stubGlobal('fetch', fetchMock);

		await expect(getSharedHabit('share 1')).resolves.toEqual(record);
		expect(fetchMock).toHaveBeenCalledWith('/api/shared-habits/get?shareId=share%201', {
			signal: undefined
		});
	});

	test('returns null when the share is not found', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
			ok: false,
			status: 404
		}));

		await expect(getSharedHabit('missing')).resolves.toBeNull();
	});

	test('throws when the API rejects the request', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
			ok: false,
			status: 500
		}));

		await expect(getSharedHabit('share-1'))
			.rejects.toThrow('Failed to get shared habit');
	});
});
