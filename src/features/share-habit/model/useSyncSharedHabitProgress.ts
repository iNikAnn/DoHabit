import { useEffect, useRef, useState } from 'react';
import type { Habit, SharedHabitSyncStatus } from '@entities/habit';
import { updateSharedHabit } from '../api/updateSharedHabit';
import { prepareSharedSnapshot } from '../lib/prepareSharedHabit';

const SYNC_DELAY_MS = 1000;
const IDLE_STATUS: SharedHabitSyncStatus = 'idle';

async function syncSharedHabit(habit: Habit): Promise<void> {
	if (!habit.share) return;

	const { shareId, shareKey, ownerSecret } = habit.share;
	const encryptedSnapshot = await prepareSharedSnapshot(habit, shareKey);
	await updateSharedHabit({ shareId, encryptedSnapshot }, ownerSecret);
}

/**
 * Synchronizes a shared habit when its completed-day count changes.
 */
function useSyncSharedHabitProgress(habit: Habit): SharedHabitSyncStatus {
	const [status, setStatus] = useState<SharedHabitSyncStatus>(IDLE_STATUS);
	const daysCount = habit.completedDays.length;
	const lastDaysCount = useRef(daysCount);
	const habitRef = useRef(habit);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const requestId = useRef(0);

	useEffect(() => {
		habitRef.current = habit;

		// Reset when sharing is removed
		if (!habit.share) {
			clearTimeout(timer.current);
			requestId.current += 1;
			lastDaysCount.current = daysCount;
			return;
		}

		if (lastDaysCount.current === daysCount) return;
		lastDaysCount.current = daysCount;

		const id = ++requestId.current;
		setStatus('pending');

		// Debounce: only the last change within the delay is sent
		clearTimeout(timer.current);
		timer.current = setTimeout(async () => {
			setStatus('syncing');

			try {
				await syncSharedHabit(habitRef.current);

				// Ignore result if a newer sync started
				if (id === requestId.current) setStatus(IDLE_STATUS);
			} catch (error) {
				console.error('Failed to update shared habit:', error);

				if (id === requestId.current) setStatus('error');
			}
		}, SYNC_DELAY_MS);
	}, [habit, daysCount]);

	return habit.share ? status : IDLE_STATUS;
}

export { useSyncSharedHabitProgress };
