import { t } from 'i18next';
import { habitsStore } from '@entities/habit';
import { notesStore } from '@entities/note';
import { revokeSharedHabit } from '@features/share-habit';
import { confirmDialog, dialogStore } from '@shared/ui';

/**
 * Deletes a habit and all associated notes.
 *
 * Triggers confirmation before performing the deletion and revokes an active
 * share first, so the share code stops working.
 */
async function removeHabit(habitId: string, onSuccess?: () => void) {
	const habitsState = habitsStore.getState();
	const habitsDispatch = habitsState.habitsDispatch;
	const notesDispatch = notesStore.getState().notesDispatch;

	const confirmed = await confirmDialog({
		status: 'warning',
		align: 'center',
		title: t('habits.dialogs.deleteTitle'),
		subTitle: t('habits.dialogs.deleteDescription'),
		confirmLabel: t('common.confirm'),
		confirmVariant: 'danger'
	});

	if (!confirmed) return;

	const share = habitsState.habits.find((habit) => habit.id === habitId)?.share;

	if (share) {
		try {
			await revokeSharedHabit(share.shareId, share.ownerSecret);
		} catch (error) {
			console.error('Failed to revoke shared habit:', error);

			dialogStore.getState().open({
				status: 'error',
				align: 'center',
				title: t('habits.shareProgress.revokeErrorTitle'),
				subTitle: t('habits.shareProgress.revokeErrorDescription')
			});

			return;
		}
	}

	const payload = { habitId };

	habitsDispatch({ type: 'deleteHabit', payload });
	notesDispatch({ type: 'deleteHabitNotes', payload });

	onSuccess?.();
}

export { removeHabit };
