import { t } from 'i18next';
import { sharedHabitsStore } from '@entities/shared-habit';
import { cancelSharedHabitRefresh } from './refreshSharedHabit';

/**
 * Removes a shared habit from the local list after confirmation.
 */
function removeSharedHabit(shareId: string) {
	if (!window.confirm(t('habits.shared.deleteConfirm'))) return;

	cancelSharedHabitRefresh(shareId);
	sharedHabitsStore.getState().sharedHabitsDispatch({
		type: 'deleteSharedHabit',
		payload: { shareId }
	});
}

export { removeSharedHabit };
