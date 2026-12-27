import { t } from 'i18next';
import { sharedHabitsStore } from '@entities/shared-habit';
import { confirmDialog } from '@shared/ui';
import { cancelSharedHabitRefresh } from './refreshSharedHabit';

/**
 * Removes a shared habit from the local list after confirmation.
 */
async function removeSharedHabit(shareId: string) {
	const confirmed = await confirmDialog({
		status: 'warning',
		align: 'center',
		title: t('habits.shared.deleteTitle'),
		subTitle: t('habits.shared.deleteDescription'),
		confirmLabel: t('habits.shared.delete'),
		confirmVariant: 'danger'
	});

	if (!confirmed) return;

	cancelSharedHabitRefresh(shareId);
	sharedHabitsStore.getState().sharedHabitsDispatch({
		type: 'deleteSharedHabit',
		payload: { shareId }
	});
}

export { removeSharedHabit };
