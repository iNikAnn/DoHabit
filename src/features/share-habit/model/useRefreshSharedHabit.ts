import { useCallback } from 'react';
import { type SharedHabit, useSharedHabitsStore } from '@entities/shared-habit';
import { refreshSharedHabit } from './refreshSharedHabit';

/**
 * Returns a handler that refreshes one shared habit through the app store.
 */
function useRefreshSharedHabit() {
	const sharedHabitsDispatch = useSharedHabitsStore((s) => s.sharedHabitsDispatch);
	const setSharedHabitRefreshing = useSharedHabitsStore((s) => s.setSharedHabitRefreshing);

	return useCallback((sharedHabit: SharedHabit) => refreshSharedHabit({
		sharedHabit,
		dispatch: sharedHabitsDispatch,
		setRefreshing: setSharedHabitRefreshing
	}), [setSharedHabitRefreshing, sharedHabitsDispatch]);
}

export { useRefreshSharedHabit };
