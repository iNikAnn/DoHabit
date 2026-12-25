import { afterEach, describe, expect, test, vi } from 'vitest';
import type { SharedHabitSnapshotV1 } from '@entities/habit';
import { encryptJsonWithPassword } from '@shared/lib/crypto';
import { loadSharedHabit } from './loadSharedHabit';

const shareId = 'share-1';
const shareKey = 'share-key-1';
const code = `DH1.${shareId}.${shareKey}`;

const snapshot: SharedHabitSnapshotV1 = {
	schemaVersion: 1,
	title: 'Read',
	iconTitle: 'book',
	colorIndex: 1,
	completedDays: ['2026-01-02', '2026-01-01']
};

async function mockEncryptedSnapshot(
	value: unknown,
	password = shareKey,
	revision = 2
) {
	const encryptedSnapshot = await encryptJsonWithPassword(
		JSON.stringify(value),
		password
	);

	const fetchMock = vi.fn().mockResolvedValue({
		ok: true,
		status: 200,
		json: () => Promise.resolve({ shareId, encryptedSnapshot, revision })
	});

	vi.stubGlobal('fetch', fetchMock);

	return fetchMock;
}

describe('loadSharedHabit', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('loads, decrypts, and validates a shared habit', async () => {
		const fetchMock = await mockEncryptedSnapshot(snapshot, shareKey, 3);

		await expect(loadSharedHabit(code)).resolves.toEqual({
			status: 'ok',
			shareId,
			shareKey,
			revision: 3,
			snapshot
		});
		expect(fetchMock).toHaveBeenCalledWith(`/api/shared-habits/get?shareId=${shareId}`);
	});

	test('trims the code before parsing', async () => {
		await mockEncryptedSnapshot(snapshot);

		await expect(loadSharedHabit(`  ${code}  `)).resolves.toMatchObject({
			status: 'ok'
		});
	});

	test('rejects invalid share codes without fetching', async () => {
		const fetchMock = vi.fn();
		vi.stubGlobal('fetch', fetchMock);

		for (const invalidCode of ['', 'DH2.id.key', 'DH1.id', 'DH1.id.key.extra']) {
			await expect(loadSharedHabit(invalidCode)).resolves.toEqual({
				status: 'invalid-code'
			});
		}

		expect(fetchMock).not.toHaveBeenCalled();
	});

	test('reports missing or revoked share', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
			ok: false,
			status: 404
		}));

		await expect(loadSharedHabit(code)).resolves.toEqual({
			status: 'not-found'
		});
	});

	test('reports network errors', async () => {
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

		await expect(loadSharedHabit(code)).resolves.toEqual({
			status: 'network-error'
		});
	});

	test('reports decryption errors', async () => {
		await mockEncryptedSnapshot(snapshot, 'other-key');

		await expect(loadSharedHabit(code)).resolves.toEqual({
			status: 'decrypt-error'
		});
	});

	test('reports invalid snapshots', async () => {
		await mockEncryptedSnapshot({ schemaVersion: 1, title: 'Read' });

		await expect(loadSharedHabit(code)).resolves.toEqual({
			status: 'invalid-snapshot'
		});
	});
});
