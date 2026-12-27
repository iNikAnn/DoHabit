import { t } from 'i18next';
import { habitsStore } from '@entities/habit';
import { confirmDialog } from '@shared/ui';

/**
 * Archives a habit and executes a success callback.
 *
 * Shows a confirmation dialog before changing the habit's status.
 */
async function archiveHabit(habitId: string, onSuccess?: () => void) {
	const habitsDispatch = habitsStore.getState().habitsDispatch;

	const confirmed = await confirmDialog({
		status: 'info',
		align: 'center',
		title: t('habits.dialogs.archiveTitle'),
		subTitle: t('habits.dialogs.archiveDescription'),
		confirmLabel: t('common.confirm')
	});

	if (confirmed) {
		habitsDispatch({
			type: 'setHabitArchiveStatus',
			payload: { habitId, isArchived: true }
		});

		onSuccess?.();
	}
}

export { archiveHabit };
