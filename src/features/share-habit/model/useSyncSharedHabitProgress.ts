import { useEffect, useRef, useState } from 'react';
import type { Habit, SharedHabitSyncStatus } from '@entities/habit';
import { syncSharedHabit } from './syncSharedHabit';

const SYNC_DELAY_MS = 1000;
const IDLE_STATUS: SharedHabitSyncStatus = 'idle';

/**
 * Synchronizes a shared habit when its completed-day count changes.
 * The status becomes `error` only after all retries fail.
 */
function useSyncSharedHabitProgress(habit: Habit): SharedHabitSyncStatus {
	const [status, setStatus] = useState<SharedHabitSyncStatus>(IDLE_STATUS);
	const daysCount = habit.completedDays.length;
	const lastDaysCount = useRef(daysCount);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const controller = useRef<AbortController>(undefined);

	useEffect(() => {
		// Reset when sharing is removed
		if (!habit.share) {
			clearTimeout(timer.current);
			controller.current?.abort();
			lastDaysCount.current = daysCount;
			return;
		}

		if (lastDaysCount.current === daysCount) return;
		lastDaysCount.current = daysCount;

		// A newer change replaces the running sync and its retries
		controller.current?.abort();
		controller.current = new AbortController();
		const { signal } = controller.current;
		setStatus('pending');

		// Debounce: only the last change within the delay is sent
		clearTimeout(timer.current);
		timer.current = setTimeout(async () => {
			setStatus('syncing');

			try {
				await syncSharedHabit(habit.id, signal);

				// Ignore result if a newer sync started
				if (!signal.aborted) setStatus(IDLE_STATUS);
			} catch (error) {
				if (signal.aborted) return;

				console.error('Failed to update shared habit:', error);
				setStatus('error');
			}
		}, SYNC_DELAY_MS);
	}, [habit, daysCount]);

	return habit.share ? status : IDLE_STATUS;
}

export { useSyncSharedHabitProgress };
