import { afterEach, describe, expect, test, vi } from 'vitest';
import type { SharedHabitSnapshotV1 } from '@entities/habit';
import type { SharedHabit, SharedHabitState } from '@entities/shared-habit';
import { encryptJsonWithPassword } from '@shared/lib/crypto';
import {
	cancelSharedHabitRefresh,
	refreshSharedHabit,
	shouldRefreshSharedHabit
} from './refreshSharedHabit';

const initialSnapshot: SharedHabitSnapshotV1 = {
	schemaVersion: 1,
	title: 'Read',
	iconTitle: 'book',
	colorIndex: 1,
	completedDays: ['2026-01-01']
};

const updatedSnapshot: SharedHabitSnapshotV1 = {
	...initialSnapshot,
	completedDays: ['2026-01-02', '2026-01-01']
};

function createSharedHabit(shareId: string, shareKey: string): SharedHabit {
	return {
		shareId,
		shareKey,
		snapshot: initialSnapshot
	};
}

async function createRecord(shareId: string, shareKey: string, revision: number) {
	const encryptedSnapshot = await encryptJsonWithPassword(
		JSON.stringify(updatedSnapshot),
		shareKey
	);

	return {
		shareId,
		encryptedSnapshot,
		revision
	};
}

describe('refreshSharedHabit', () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	test('updates the shared habit snapshot', async () => {
		const shareId = 'refresh-success';
		const shareKey = 'share-key';
		const sharedHabit = createSharedHabit(shareId, shareKey);
		const record = await createRecord(shareId, shareKey, 2);
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			json: () => Promise.resolve(record)
		});
		vi.stubGlobal('fetch', fetchMock);

		const dispatch = vi.fn<SharedHabitState['sharedHabitsDispatch']>();
		const setRefreshing = vi.fn<SharedHabitState['setSharedHabitRefreshing']>();

		const result = await refreshSharedHabit({
			sharedHabit,
			dispatch,
			setRefreshing
		});

		expect(result).toEqual({
			status: 'ok',
			shareId,
			shareKey,
			snapshot: updatedSnapshot
		});
		expect(fetchMock).toHaveBeenCalledWith(
			`/api/shared-habits/get?shareId=${shareId}`,
			{ signal: expect.any(AbortSignal) }
		);
		expect(setRefreshing.mock.calls).toEqual([
			[shareId, true],
			[shareId, false]
		]);
		expect(dispatch).toHaveBeenCalledTimes(1);
		expect(dispatch).toHaveBeenCalledWith({
			type: 'addSharedHabit',
			payload: {
				sharedHabit: {
					shareId,
					shareKey,
					snapshot: updatedSnapshot
				}
			}
		});
	});

	test('keeps the snapshot untouched on load errors', async () => {
		const shareId = 'refresh-error';
		const sharedHabit = createSharedHabit(shareId, 'share-key');
		vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

		const dispatch = vi.fn<SharedHabitState['sharedHabitsDispatch']>();
		const setRefreshing = vi.fn<SharedHabitState['setSharedHabitRefreshing']>();

		const result = await refreshSharedHabit({
			sharedHabit,
			dispatch,
			setRefreshing
		});

		expect(result).toEqual({ status: 'network-error' });
		expect(dispatch).not.toHaveBeenCalled();
		expect(setRefreshing.mock.calls).toEqual([
			[shareId, true],
			[shareId, false]
		]);
	});


	test('removes the shared habit when the share is not found', async () => {
		const shareId = 'refresh-not-found';
		const sharedHabit = createSharedHabit(shareId, 'share-key');
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
			ok: false,
			status: 404
		}));

		const dispatch = vi.fn<SharedHabitState['sharedHabitsDispatch']>();
		const setRefreshing = vi.fn<SharedHabitState['setSharedHabitRefreshing']>();

		const result = await refreshSharedHabit({
			sharedHabit,
			dispatch,
			setRefreshing
		});

		expect(result).toEqual({ status: 'not-found' });
		expect(dispatch).toHaveBeenCalledTimes(1);
		expect(dispatch).toHaveBeenCalledWith({
			type: 'deleteSharedHabit',
			payload: { shareId }
		});
		expect(setRefreshing.mock.calls).toEqual([
			[shareId, true],
			[shareId, false]
		]);
	});

	test('aborts an active refresh and resolves without updating the store', async () => {
		const shareId = 'refresh-cancel';
		const sharedHabit = createSharedHabit(shareId, 'share-key');
		const fetchMock = vi.fn(
			(_url: string, init?: RequestInit) => new Promise((_resolve, reject) => {
				init?.signal?.addEventListener('abort', () => {
					reject(new DOMException('Aborted', 'AbortError'));
				});
			})
		);
		vi.stubGlobal('fetch', fetchMock);

		const dispatch = vi.fn<SharedHabitState['sharedHabitsDispatch']>();
		const setRefreshing = vi.fn<SharedHabitState['setSharedHabitRefreshing']>();

		const promise = refreshSharedHabit({ sharedHabit, dispatch, setRefreshing });
		cancelSharedHabitRefresh(shareId);

		await expect(promise).resolves.toBeNull();
		expect(dispatch).not.toHaveBeenCalled();
		expect(setRefreshing.mock.calls).toEqual([
			[shareId, true],
			[shareId, false]
		]);
	});

	test('throttles automatic refreshes per share', async () => {
		vi.useFakeTimers();
		const now = 1_000_000;
		vi.setSystemTime(now);

		const shareId = 'refresh-throttle';
		const shareKey = 'share-key';
		const sharedHabit = createSharedHabit(shareId, shareKey);
		const record = await createRecord(shareId, shareKey, 2);
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			json: () => Promise.resolve(record)
		}));

		const dispatch = vi.fn<SharedHabitState['sharedHabitsDispatch']>();
		const setRefreshing = vi.fn<SharedHabitState['setSharedHabitRefreshing']>();

		expect(shouldRefreshSharedHabit(shareId, now)).toBe(true);

		await refreshSharedHabit({ sharedHabit, dispatch, setRefreshing });

		expect(shouldRefreshSharedHabit(shareId, now + 5 * 60 * 1000)).toBe(false);
		expect(shouldRefreshSharedHabit(shareId, now + 10 * 60 * 1000)).toBe(true);
	});

	test('does not throttle explicit refreshes', async () => {
		const shareId = 'refresh-manual';
		const shareKey = 'share-key';
		const sharedHabit = createSharedHabit(shareId, shareKey);
		const record = await createRecord(shareId, shareKey, 2);
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			status: 200,
			json: () => Promise.resolve(record)
		});
		vi.stubGlobal('fetch', fetchMock);

		const dispatch = vi.fn<SharedHabitState['sharedHabitsDispatch']>();
		const setRefreshing = vi.fn<SharedHabitState['setSharedHabitRefreshing']>();

		await refreshSharedHabit({ sharedHabit, dispatch, setRefreshing });
		await refreshSharedHabit({ sharedHabit, dispatch, setRefreshing });

		expect(fetchMock).toHaveBeenCalledTimes(2);
	});

	test('reuses the active request for concurrent refreshes of one share', async () => {
		const shareId = 'refresh-concurrent';
		const shareKey = 'share-key';
		const sharedHabit = createSharedHabit(shareId, shareKey);
		const record = await createRecord(shareId, shareKey, 2);
		let resolveFetch: (value: {
			ok: boolean;
			status: number;
			json: () => Promise<typeof record>;
		}) => void = () => {};

		const fetchPromise = new Promise<{
			ok: boolean;
			status: number;
			json: () => Promise<typeof record>;
		}>((resolve) => {
			resolveFetch = resolve;
		});
		const fetchMock = vi.fn().mockReturnValue(fetchPromise);
		vi.stubGlobal('fetch', fetchMock);

		const dispatch = vi.fn<SharedHabitState['sharedHabitsDispatch']>();
		const setRefreshing = vi.fn<SharedHabitState['setSharedHabitRefreshing']>();

		const first = refreshSharedHabit({ sharedHabit, dispatch, setRefreshing });
		const second = refreshSharedHabit({ sharedHabit, dispatch, setRefreshing });

		resolveFetch({
			ok: true,
			status: 200,
			json: () => Promise.resolve(record)
		});

		await first;
		await second;

		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(dispatch).toHaveBeenCalledTimes(1);
		expect(setRefreshing.mock.calls).toEqual([
			[shareId, true],
			[shareId, false]
		]);
	});
});
