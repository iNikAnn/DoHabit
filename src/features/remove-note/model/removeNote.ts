import { t } from 'i18next';
import { notesStore, type DeleteNote } from '@entities/note';
import { confirmDialog } from '@shared/ui';

type NoteId = DeleteNote['payload']['noteId'];

/**
 * Delete one or multiple notes with confirmation.
 */
async function removeNote(noteId: NoteId, onSuccess?: () => void) {
	const notesDispatch = notesStore.getState().notesDispatch;

	const count = typeof noteId === 'string'
		? 1
		: noteId instanceof Set ? noteId.size : noteId.length;

	const confirmed = await confirmDialog({
		status: 'warning',
		align: 'center',
		title: t('notes.dialogs.deleteTitle', { count }),
		subTitle: t('notes.dialogs.deleteDescription', { count }),
		confirmLabel: t('common.confirm'),
		confirmVariant: 'danger'
	});

	if (confirmed) {
		notesDispatch({
			type: 'deleteNote',
			payload: {
				noteId: noteId
			}
		});

		onSuccess?.();
	}
}

export { removeNote };
