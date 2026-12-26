import { t } from 'i18next';
import { dialogStore } from '@shared/ui';
import { AddSharedHabitDialogContent } from '../ui/AddSharedHabitDialogContent';

/**
 * Opens the dialog for adding a shared habit by code.
 */
function openAddSharedHabitDialog() {
	dialogStore.getState().open({
		title: t('habits.addByCode.title'),
		subTitle: t('habits.addByCode.description'),
		children: <AddSharedHabitDialogContent />,
		hideCloseAction: true
	});
}

export { openAddSharedHabitDialog };
