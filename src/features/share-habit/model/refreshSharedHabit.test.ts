import { afterEach, describe, expect, test, vi } from 'vitest';
import type { SharedHabitSnapshotV1 } from '@entities/habit';
import type { SharedHabit, SharedHabitState } from '@entities/shared-habit';
import { encryptJsonWithPassword } from '@shared/lib/crypto';
import { refreshSharedHabit } from './refreshSharedHabit';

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
		revision: 1,
		snapshot: initialSnapshot,
		title: 'Read',
		iconTitle: 'book',
		colorIndex: 1,
		addedAt: 100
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
		vi.unstubAllGlobals();
	});

	test('updates the shared habit snapshot and revision', async () => {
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
			revision: 2,
			snapshot: updatedSnapshot
		});
		expect(fetchMock).toHaveBeenCalledWith(
			`/api/shared-habits/get?shareId=${shareId}`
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
					revision: 2,
					snapshot: updatedSnapshot,
					title: updatedSnapshot.title,
					iconTitle: updatedSnapshot.iconTitle,
					colorIndex: updatedSnapshot.colorIndex,
					addedAt: sharedHabit.addedAt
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
