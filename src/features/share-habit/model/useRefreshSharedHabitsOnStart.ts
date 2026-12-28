import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSharedHabitsStore } from '@entities/shared-habit';
import { countRemovedSharedHabits } from '../lib/countRemovedSharedHabits';
import { useRefreshSharedHabit } from './useRefreshSharedHabit';

/**
 * Refreshes persisted shared habits once after store hydration.
 */
function useRefreshSharedHabitsOnStart() {
	const { t } = useTranslation();
	const sharedHabits = useSharedHabitsStore((s) => s.sharedHabits);
	const isReady = useSharedHabitsStore((s) => s._hasHydrated);
	const refreshSharedHabit = useRefreshSharedHabit();
	const hasStarted = useRef(false);

	// Mark cards as refreshing before the first hydrated paint
	useLayoutEffect(() => {
		if (!isReady || hasStarted.current) return;

		hasStarted.current = true;

		void Promise.allSettled(
			sharedHabits.map((sharedHabit) => refreshSharedHabit(sharedHabit))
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
	}, [isReady, refreshSharedHabit, sharedHabits, t]);
}

export { useRefreshSharedHabitsOnStart };
