import { useEffect, useRef } from 'react';
import type { Habit } from '@entities/habit/model/types';
import { updateSharedHabit } from '../api/updateSharedHabit';
import { prepareSharedSnapshot } from './prepareSharedHabit';

const SYNC_DELAY_MS = 1000;

async function syncSharedHabit(habit: Habit): Promise<void> {
	if (!habit.share) return;

	const { shareId, shareKey, ownerSecret } = habit.share;

	try {
		const encryptedSnapshot = await prepareSharedSnapshot(habit, shareKey);
		await updateSharedHabit({ shareId, encryptedSnapshot }, ownerSecret);
	} catch (error) {
		console.error('Failed to update shared habit:', error);
	}
}

/**
 * Synchronizes a shared habit when its completed-day count changes.
 */
function useSyncSharedHabitProgress(habit: Habit): void {
	const daysCount = habit.completedDays.length;
	const lastDaysCount = useRef(daysCount);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	useEffect(() => {
		if (lastDaysCount.current === daysCount) return;

		lastDaysCount.current = daysCount;

		// Debounce: only the last change within the delay is sent
		clearTimeout(timer.current);
		timer.current = setTimeout(() => void syncSharedHabit(habit), SYNC_DELAY_MS);
	}, [habit, daysCount]);
}

export { useSyncSharedHabitProgress };