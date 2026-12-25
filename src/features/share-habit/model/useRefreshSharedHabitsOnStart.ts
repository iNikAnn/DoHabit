import { useLayoutEffect, useRef } from 'react';
import { useSharedHabitsStore } from '@entities/shared-habit';
import { useRefreshSharedHabit } from './useRefreshSharedHabit';

/**
 * Refreshes persisted shared habits once after store hydration.
 */
function useRefreshSharedHabitsOnStart() {
	const sharedHabits = useSharedHabitsStore((s) => s.sharedHabits);
	const isReady = useSharedHabitsStore((s) => s._hasHydrated);
	const refreshSharedHabit = useRefreshSharedHabit();
	const hasStarted = useRef(false);

	// Mark cards as refreshing before the first hydrated paint
	useLayoutEffect(() => {
		if (!isReady || hasStarted.current) return;

		hasStarted.current = true;

		sharedHabits.forEach((sharedHabit) => {
			void refreshSharedHabit(sharedHabit);
		});
	}, [isReady, refreshSharedHabit, sharedHabits]);
}

export { useRefreshSharedHabitsOnStart };
