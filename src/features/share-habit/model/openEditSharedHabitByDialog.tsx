import { t } from 'i18next';
import type { SharedHabit } from '@entities/shared-habit';
import { dialogStore } from '@shared/ui';
import { EditSharedHabitByDialogContent } from '../ui/EditSharedHabitByDialogContent';

/**
 * Opens the dialog for changing the optional author label.
 */
function openEditSharedHabitByDialog(sharedHabit: SharedHabit) {
	dialogStore.getState().open({
		title: t('habits.shared.byTitle'),
		subTitle: t('habits.shared.byDescription'),
		children: (
			<EditSharedHabitByDialogContent
				shareId={sharedHabit.shareId}
				by={sharedHabit.by}
			/>
		),
		hideCloseAction: true
	});
}

export { openEditSharedHabitByDialog };
