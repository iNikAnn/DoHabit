import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Habit } from '@entities/habit';
import { updateSharedHabit } from '../api/updateSharedHabit';
import { syncSharedHabit } from './syncSharedHabit';

const store = vi.hoisted(() => ({ habits: [] as Habit[] }));

vi.mock('@entities/habit', () => ({
	habitsStore: { getState: () => store }
}));
vi.mock('../api/updateSharedHabit', () => ({ updateSharedHabit: vi.fn() }));
vi.mock('../lib/prepareSharedHabit', () => ({
	prepareSharedSnapshot: (habit: Habit) => Promise.resolve(`days:${habit.completedDays.length}`)
}));

const updateMock = vi.mocked(updateSharedHabit);
const networkError = new Error('offline');

function createHabit(days: number, isShared = true): Habit {
	return {
		id: 'habit-1',
		completedDays: Array.from({ length: days }, (_, i) => ({ date: `2026-01-0${i + 1}` })),
		share: isShared
			? { shareId: 'share-1', shareKey: 'key', ownerSecret: 'secret' }
			: undefined
	} as Habit;
}

describe('syncSharedHabit', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		updateMock.mockReset();
		store.habits = [createHabit(1)];
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	test('retries with increasing delay and sends the latest snapshot', async () => {
		updateMock
			.mockRejectedValueOnce(networkError)
			.mockRejectedValueOnce(networkError)
			.mockResolvedValue({ shareId: 'share-1', revision: 2 });

		const sync = syncSharedHabit('habit-1', new AbortController().signal);

		await vi.advanceTimersByTimeAsync(1999);
		expect(updateMock).toHaveBeenCalledTimes(1);
		await vi.advanceTimersByTimeAsync(1);
		expect(updateMock).toHaveBeenCalledTimes(2);

		store.habits = [createHabit(3)];

		await vi.advanceTimersByTimeAsync(3999);
		expect(updateMock).toHaveBeenCalledTimes(2);
		await vi.advanceTimersByTimeAsync(1);

		await expect(sync).resolves.toBeUndefined();
		expect(updateMock).toHaveBeenCalledTimes(3);
		expect(updateMock).toHaveBeenLastCalledWith(
			{ shareId: 'share-1', encryptedSnapshot: 'days:3' },
			'secret'
		);
	});

	test('rejects right after the last failed attempt', async () => {
		updateMock.mockRejectedValue(networkError);

		const onError = vi.fn();
		void syncSharedHabit('habit-1', new AbortController().signal).catch(onError);

		await vi.advanceTimersByTimeAsync(61_999);
		expect(onError).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(1);

		expect(onError).toHaveBeenCalledWith(networkError);
		expect(updateMock).toHaveBeenCalledTimes(6);
	});

	test('stops retrying when aborted', async () => {
		updateMock.mockRejectedValue(networkError);

		const controller = new AbortController();
		const onError = vi.fn();
		void syncSharedHabit('habit-1', controller.signal).catch(onError);

		await vi.advanceTimersByTimeAsync(0);
		controller.abort();
		await vi.advanceTimersByTimeAsync(120_000);

		expect(onError).toHaveBeenCalled();
		expect(updateMock).toHaveBeenCalledTimes(1);
	});

	test('stops retrying when sharing is removed', async () => {
		updateMock.mockRejectedValue(networkError);

		const sync = syncSharedHabit('habit-1', new AbortController().signal);

		await vi.advanceTimersByTimeAsync(0);
		store.habits = [createHabit(1, false)];
		await vi.advanceTimersByTimeAsync(2000);

		await expect(sync).resolves.toBeUndefined();
		expect(updateMock).toHaveBeenCalledTimes(1);
	});
});
