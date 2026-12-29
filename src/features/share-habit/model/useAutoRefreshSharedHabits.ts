import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { type SharedHabit, useSharedHabitsStore } from '@entities/shared-habit';
import { countRemovedSharedHabits } from '../lib/countRemovedSharedHabits';
import { shouldRefreshSharedHabit } from './refreshSharedHabit';
import { subscribeToAppForeground } from './subscribeToAppForeground';
import { useRefreshSharedHabit } from './useRefreshSharedHabit';

/**
 * Refreshes shared habits once after hydration and when the app returns to foreground.
 */
function useAutoRefreshSharedHabits() {
	const { t } = useTranslation();
	const sharedHabits = useSharedHabitsStore((s) => s.sharedHabits);
	const isReady = useSharedHabitsStore((s) => s._hasHydrated);
	const refreshSharedHabit = useRefreshSharedHabit();
	const hasStarted = useRef(false);

	const refreshHabits = useCallback((habits: SharedHabit[]) => {
		if (habits.length === 0) return;

		void Promise.allSettled(
			habits.map((sharedHabit) => refreshSharedHabit(sharedHabit))
		).then((results) => {
			const removedCount = countRemovedSharedHabits(
				results.map((result) => (
					result.status === 'fulfilled' ? result.value : null
				))
			);

			if (removedCount === 0) return;

			if (removedCount === 1) {
				toast.info(t('habits.shared.revokedInfo'));
				return;
			}

			toast.info(t('habits.shared.revokedBatch', { count: removedCount }));
		});
	}, [refreshSharedHabit, t]);

	// Mark cards as refreshing before the first hydrated paint
	useLayoutEffect(() => {
		if (!isReady || hasStarted.current) return;

		hasStarted.current = true;
		refreshHabits(sharedHabits);
	}, [isReady, refreshHabits, sharedHabits]);

	useEffect(() => {
		if (!isReady) return;

		// Resubscribes when the list changes so the handler uses fresh shares
		return subscribeToAppForeground(() => {
			const habits = sharedHabits.filter(({ shareId }) => shouldRefreshSharedHabit(shareId));

			refreshHabits(habits);
		});
	}, [isReady, refreshHabits, sharedHabits]);
}

export { useAutoRefreshSharedHabits };
