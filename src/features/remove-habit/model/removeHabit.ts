import { t } from 'i18next';
import { habitsStore } from '@entities/habit';
import { notesStore } from '@entities/note';
import { confirmDialog } from '@shared/ui';

/**
 * Deletes a habit and all associated notes.
 *
 * Triggers confirmation before performing the deletion.
 */
async function removeHabit(habitId: string, onSuccess?: () => void) {
	const habitsDispatch = habitsStore.getState().habitsDispatch;
	const notesDispatch = notesStore.getState().notesDispatch;

	const confirmed = await confirmDialog({
		status: 'warning',
		align: 'center',
		title: t('habits.dialogs.deleteTitle'),
		subTitle: t('habits.dialogs.deleteDescription'),
		confirmLabel: t('common.confirm'),
		confirmVariant: 'danger'
	});

	if (confirmed) {
		const payload = { habitId };

		habitsDispatch({ type: 'deleteHabit', payload });
		notesDispatch({ type: 'deleteHabitNotes', payload });

		onSuccess?.();
	}
}

export { removeHabit };
